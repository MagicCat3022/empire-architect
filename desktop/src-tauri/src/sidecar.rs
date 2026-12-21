//! Runs the planner core, the frozen Python part of the app: the generator, and the server that
//! reads and writes the game's saved empire designs.

use std::ffi::{OsStr, OsString};
use std::fs::{self, File};
use std::io::{self, BufRead, BufReader};
use std::path::Path;
use std::process::{Child, Command, Stdio};
use std::sync::Mutex;
use std::thread;
use std::time::{Duration, Instant};

/// A log larger than this is moved aside to `<name>.1` when the app starts a new one.
const MAX_LOG_BYTES: u64 = 1_000_000;

/// Moves a full log aside, keeping one previous file.
pub fn rotate_log(path: &Path) {
    if !fs::metadata(path).is_ok_and(|data| data.len() > MAX_LOG_BYTES) {
        return;
    }
    let mut name = path.file_name().unwrap_or_default().to_os_string();
    name.push(".1");
    let backup = path.with_file_name(name);
    let _ = fs::remove_file(&backup);
    let _ = fs::rename(path, &backup);
}

pub struct Progress {
    /// "read", "icons" or "write".
    pub phase: &'static str,
    pub icons: usize,
    pub seconds: f64,
}

struct Server {
    child: Child,
    port: u16,
}

pub struct Core {
    /// The program and its leading arguments, such as [planner-core.exe] or [python, planner_core.py].
    command: Vec<OsString>,
    server: Mutex<Option<Server>>,
}

/// The last 40 lines of a log, which hold the Python traceback when the core fails.
fn tail(log: &Path) -> String {
    let text = String::from_utf8_lossy(&fs::read(log).unwrap_or_default()).into_owned();
    let lines: Vec<&str> = text.trim().lines().collect();
    lines[lines.len().saturating_sub(40)..].join("\n")
}

fn count_files(folder: &Path) -> usize {
    fs::read_dir(folder)
        .into_iter()
        .flatten()
        .flatten()
        .map(|entry| match entry.file_type() {
            Ok(kind) if kind.is_dir() => count_files(&entry.path()),
            Ok(kind) if kind.is_file() => 1,
            _ => 0,
        })
        .sum()
}

/// The generator's progress, from the files it has written to `out` so far.
fn progress(out: &Path, started: Instant) -> Progress {
    let icons = count_files(&out.join("icons"));
    // generate.py writes the .js files last, each through a .js.tmp file.
    let writing = fs::read_dir(out)
        .into_iter()
        .flatten()
        .flatten()
        .any(|entry| {
            let name = entry.file_name();
            let name = name.to_string_lossy();
            name.ends_with(".js") || name.ends_with(".js.tmp")
        });
    let phase = if writing {
        "write"
    } else if icons > 0 {
        "icons"
    } else {
        "read"
    };
    Progress {
        phase,
        icons,
        seconds: started.elapsed().as_secs_f64(),
    }
}

impl Core {
    pub fn new(command: Vec<OsString>) -> Self {
        Core {
            command,
            server: Mutex::new(None),
        }
    }

    /// Starts the core with `log` for its messages. The core exits when its standard input
    /// closes, which happens when the app quits or crashes.
    fn start(&self, args: &[&OsStr], log: &Path, pipe_stdout: bool) -> io::Result<Child> {
        rotate_log(log);
        let log = File::create(log)?;
        let stdout = if pipe_stdout {
            Stdio::piped()
        } else {
            Stdio::from(log.try_clone()?)
        };
        let mut command = Command::new(&self.command[0]);
        command
            .args(&self.command[1..])
            .arg("--watch-stdin")
            .args(args)
            .stdin(Stdio::piped())
            .stdout(stdout)
            .stderr(log);
        #[cfg(windows)]
        {
            use std::os::windows::process::CommandExt;
            const CREATE_NO_WINDOW: u32 = 0x0800_0000;
            command.creation_flags(CREATE_NO_WINDOW);
        }
        command.spawn()
    }

    /// Generates the planner data into `out`, with the generator's messages in `log`. Calls
    /// `on_progress` every 750 ms. Fails with the end of the generator's messages.
    pub fn generate(
        &self,
        out: &Path,
        game_root: &Path,
        user_dir: &Path,
        log: &Path,
        mut on_progress: impl FnMut(Progress),
    ) -> Result<Progress, String> {
        let started = Instant::now();
        let args = [
            "generate".as_ref(),
            "--out".as_ref(),
            out.as_os_str(),
            "--game-root".as_ref(),
            game_root.as_os_str(),
            "--user-dir".as_ref(),
            user_dir.as_os_str(),
        ];
        let mut child = self
            .start(&args, log, false)
            .map_err(|error| format!("The planner core does not start: {error}"))?;
        let mut reported = started;
        let status = loop {
            if let Some(status) = child.try_wait().map_err(|error| error.to_string())? {
                break status;
            }
            if reported.elapsed() >= Duration::from_millis(750) {
                on_progress(progress(out, started));
                reported = Instant::now();
            }
            thread::sleep(Duration::from_millis(50));
        };
        if status.success() {
            for name in ["data.js", "glossary.js", "scripts.js"] {
                if fs::metadata(out.join(name)).map_or(true, |data| data.len() == 0) {
                    return Err(format!(
                        "The planner core stopped without writing {name}. Open the log for details."
                    ));
                }
            }
            return Ok(progress(out, started));
        }
        let messages = tail(log);
        Err(if messages.is_empty() {
            format!("The generator stopped with {status}.")
        } else {
            messages
        })
    }

    /// Starts the designs API server on first use and returns its localhost port.
    pub fn api_port(&self, game_root: &Path, user_dir: &Path, log: &Path) -> Result<u16, String> {
        let mut server = self.server.lock().unwrap();
        if let Some(running) = server.as_mut()
            && matches!(running.child.try_wait(), Ok(None))
        {
            return Ok(running.port);
        }
        *server = None;
        let args = [
            "serve".as_ref(),
            "--game-root".as_ref(),
            game_root.as_os_str(),
            "--user-dir".as_ref(),
            user_dir.as_os_str(),
        ];
        let mut child = self
            .start(&args, log, true)
            .map_err(|error| format!("The planner core does not start: {error}"))?;
        let mut lines = BufReader::new(child.stdout.take().expect("piped stdout")).lines();
        // The server prints {"port": N} once it listens.
        let port = lines
            .by_ref()
            .map_while(Result::ok)
            .find_map(|line| {
                serde_json::from_str::<serde_json::Value>(&line)
                    .ok()?
                    .get("port")?
                    .as_u64()
            })
            .and_then(|port| u16::try_from(port).ok());
        let Some(port) = port else {
            let status = child
                .wait()
                .map_or_else(|error| error.to_string(), |status| status.to_string());
            let messages = tail(log);
            return Err(if messages.is_empty() {
                format!("The designs server stopped with {status}.")
            } else {
                messages
            });
        };
        // Reading the rest of the output keeps the pipe from filling up.
        thread::spawn(move || lines.for_each(drop));
        *server = Some(Server { child, port });
        Ok(port)
    }

    /// Stops the designs API server, which caches the playset it read first.
    pub fn stop_server(&self) {
        if let Some(mut server) = self.server.lock().unwrap().take() {
            let _ = server.child.kill();
            let _ = server.child.wait();
        }
    }
}
