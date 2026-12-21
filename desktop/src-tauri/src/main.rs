// A release build on Windows runs without a console window.
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

mod accelerators;
mod fingerprint;
mod locate;
mod serve;
mod sidecar;

use serde::{Deserialize, Serialize};
use sha2::{Digest, Sha256};
use sidecar::Core;
use std::ffi::OsString;
use std::fs;
use std::io::Write;
use std::path::{Path, PathBuf};
use std::sync::{LazyLock, Mutex, MutexGuard};
use std::thread;
use std::time::Instant;
use tauri::menu::{Menu, MenuBuilder, MenuItemBuilder, SubmenuBuilder};
use tauri::webview::{NewWindowResponse, PageLoadEvent};
use tauri::window::{Color, ProgressBarState, ProgressBarStatus};
use tauri::{AppHandle, Emitter, Manager, Url, WebviewUrl, WebviewWindowBuilder, Wry};
use tauri_plugin_dialog::{DialogExt, MessageDialogButtons, MessageDialogKind};
use tauri_plugin_opener::OpenerExt;

const TITLE: &str = "Stellaris Empire Planner";
const WINDOW: &str = "main";
/// The first build has no earlier run to estimate from. These come from an 8-mod playset.
const FIRST_ESTIMATE: Estimate = Estimate {
    seconds: 35.0,
    icons: 2800,
};

#[derive(Clone, Copy, Default, Serialize)]
struct Estimate {
    seconds: f64,
    icons: usize,
}

#[derive(Clone, Default)]
pub struct Locations {
    pub game_root: Option<PathBuf>,
    game_source: Option<&'static str>,
    pub user_dir: Option<PathBuf>,
    expected_user_dir: PathBuf,
}

/// The last finished build, kept in current.json.
#[derive(Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Current {
    pub build: String,
    hash: String,
    seconds: f64,
    icons: usize,
    mods: Vec<String>,
    game_version: String,
    game_root: PathBuf,
    user_dir: PathBuf,
    built_at: String,
}

/// The folders the user chose, kept in settings.json.
#[derive(Default, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
struct Settings {
    #[serde(skip_serializing_if = "Option::is_none")]
    game_root: Option<PathBuf>,
    #[serde(skip_serializing_if = "Option::is_none")]
    user_dir: Option<PathBuf>,
}

/// What the progress page shows.
#[derive(Clone, Default, Serialize)]
#[serde(rename_all = "camelCase")]
struct Status {
    state: &'static str,
    estimate: Estimate,
    phase: &'static str,
    icons: usize,
    seconds: f64,
    fraction: f64,
    mods: Option<Vec<String>>,
    error: Option<String>,
    game_root: Option<PathBuf>,
    user_dir: Option<PathBuf>,
    expected_user_dir: PathBuf,
}

pub struct Inner {
    pub locations: Locations,
    pub current: Option<Current>,
    /// The build folder the open page reads. It follows `current` when the page loads again.
    pub served: Option<String>,
    rebuilding: bool,
    status: Status,
}

pub struct Shared {
    /// The planner data, settings and logs.
    pub data: PathBuf,
    pub builds: PathBuf,
    /// The planner's code and styles.
    pub planner: PathBuf,
    pub core: Core,
    app_version: String,
    /// Identifies the generator, so a new app build or core build makes the old data out of date.
    generator_version: LazyLock<String, Box<dyn FnOnce() -> String + Send>>,
    started: Instant,
    inner: Mutex<Inner>,
}

impl Shared {
    pub fn lock(&self) -> MutexGuard<'_, Inner> {
        self.inner.lock().unwrap()
    }

    pub fn log(&self, message: &str) {
        if let Ok(mut file) = fs::OpenOptions::new()
            .create(true)
            .append(true)
            .open(self.data.join("app.log"))
        {
            let _ = writeln!(file, "{} {message}", now());
        }
    }
}

fn now() -> String {
    time::OffsetDateTime::now_utc()
        .format(&time::format_description::well_known::Rfc3339)
        .unwrap_or_default()
}

fn read_json<T: serde::de::DeserializeOwned>(file: &Path) -> Option<T> {
    let text = fs::read_to_string(file).ok()?;
    serde_json::from_str(text.trim_start_matches('\u{feff}')).ok()
}

fn write_json(file: &Path, value: &impl Serialize) -> std::io::Result<()> {
    let temp = file.with_extension("json.tmp");
    fs::write(&temp, serde_json::to_vec_pretty(value)?)?;
    fs::rename(temp, file)
}

fn find_locations(app: &AppHandle, data: &Path) -> Locations {
    let settings: Settings = read_json(&data.join("settings.json")).unwrap_or_default();
    let home = app.path().home_dir().unwrap_or_default();
    // The Documents known folder follows a OneDrive move.
    let documents = app
        .path()
        .document_dir()
        .unwrap_or_else(|_| home.join("Documents"));
    let game = match settings
        .game_root
        .filter(|folder| locate::is_game_root(folder))
    {
        Some(path) => Some(locate::Game {
            path,
            source: "chosen",
        }),
        None => locate::find_game(&home),
    };
    let expected_user_dir = locate::default_user_dir(&documents, &home);
    let user_dir = settings
        .user_dir
        .filter(|folder| locate::is_user_dir(folder))
        .or_else(|| locate::is_user_dir(&expected_user_dir).then(|| expected_user_dir.clone()));
    Locations {
        game_root: game.as_ref().map(|game| game.path.clone()),
        game_source: game.map(|game| game.source),
        user_dir,
        expected_user_dir,
    }
}

/// The planner's address. Windows serves a custom scheme on http://<scheme>.localhost.
fn planner_url() -> Url {
    let url = if cfg!(windows) {
        "http://planner.localhost/index.html"
    } else {
        "planner://localhost/index.html"
    };
    Url::parse(url).unwrap()
}

fn is_planner(url: &Url) -> bool {
    url.scheme() == "planner" || url.host_str() == Some("planner.localhost")
}

/// True for the planner and the progress page, which Tauri serves on its own scheme, or from the
/// development server in a development run.
fn is_app_page(url: &Url) -> bool {
    is_planner(url)
        || url.scheme() == "tauri"
        || url.host_str() == Some("tauri.localhost")
        || (tauri::is_dev() && matches!(url.host_str(), Some("localhost" | "127.0.0.1")))
}

fn open_external(app: &AppHandle, url: &Url) {
    if matches!(url.scheme(), "http" | "https") {
        let _ = app.opener().open_url(url.as_str(), None::<&str>);
    }
}

fn show_planner(app: &AppHandle) {
    if let Some(window) = app.get_webview_window(WINDOW) {
        let _ = window.navigate(planner_url());
    }
}

fn message(
    app: &AppHandle,
    kind: MessageDialogKind,
    title: &str,
    text: impl Into<String>,
) -> tauri_plugin_dialog::MessageDialogBuilder<Wry> {
    let dialog = app.dialog().message(text).title(title).kind(kind);
    match app.get_webview_window(WINDOW) {
        Some(window) => dialog.parent(&window),
        None => dialog,
    }
}

/// Shows a message box from a thread of its own, since a blocking dialog on the main thread hangs the app.
fn tell(app: &AppHandle, kind: MessageDialogKind, text: String) {
    let app = app.clone();
    thread::spawn(move || {
        message(&app, kind, TITLE, text).blocking_show();
    });
}

fn set_status(app: &AppHandle, update: impl FnOnce(&mut Status)) {
    let shared = app.state::<Shared>();
    let status = {
        let mut guard = shared.lock();
        let inner = &mut *guard;
        update(&mut inner.status);
        inner.status.game_root = inner.locations.game_root.clone();
        inner.status.user_dir = inner.locations.user_dir.clone();
        inner.status.expected_user_dir = inner.locations.expected_user_dir.clone();
        inner.status.clone()
    };
    let _ = app.emit("status", status);
}

fn remove_old_builds(shared: &Shared) {
    let keep: Vec<String> = {
        let inner = shared.lock();
        [
            inner.current.as_ref().map(|current| current.build.clone()),
            inner.served.clone(),
        ]
        .into_iter()
        .flatten()
        .collect()
    };
    for entry in fs::read_dir(&shared.builds).into_iter().flatten().flatten() {
        if !keep.iter().any(|build| entry.file_name() == build.as_str()) {
            let _ = fs::remove_dir_all(entry.path());
        }
    }
}

/// Runs the generator into a new build folder and returns the new current build.
fn build(
    app: &AppHandle,
    build: &str,
    game_root: &Path,
    user_dir: &Path,
    estimate: Estimate,
    background: bool,
) -> Result<Current, String> {
    let shared = app.state::<Shared>();
    let window = app.get_webview_window(WINDOW);
    let print = fingerprint::fingerprint(&shared.generator_version, game_root, user_dir);
    shared.log(&format!(
        "Building {build}: {} mods, {} mod files, game {}, user {}",
        print.mods.len(),
        print.files,
        game_root.display(),
        user_dir.display()
    ));
    set_status(app, |status| status.mods = Some(print.mods.clone()));
    let built = shared.core.generate(
        &shared.builds.join(build),
        game_root,
        user_dir,
        &shared.data.join("generator.log"),
        |progress| {
            let fraction = if progress.phase == "write" {
                0.97
            } else {
                (progress.seconds / estimate.seconds)
                    .max(progress.icons as f64 / estimate.icons as f64)
                    .min(0.95)
            };
            let percent = (fraction * 100.0).round() as u64;
            if let Some(window) = &window {
                let _ = window.set_progress_bar(ProgressBarState {
                    status: Some(ProgressBarStatus::Normal),
                    progress: Some(percent),
                });
                if background {
                    let _ = window.set_title(&format!("{TITLE}: rebuilding the data, {percent}%"));
                }
            }
            set_status(app, |status| {
                status.phase = progress.phase;
                status.icons = progress.icons;
                status.seconds = progress.seconds;
                status.fraction = fraction;
            });
        },
    )?;
    let launcher: Option<serde_json::Value> = read_json(&game_root.join("launcher-settings.json"));
    let current = Current {
        build: build.to_owned(),
        hash: print.hash,
        seconds: built.seconds,
        icons: built.icons,
        mods: print.mods,
        game_version: launcher
            .as_ref()
            .and_then(|launcher| launcher.get("rawVersion")?.as_str())
            .unwrap_or("unknown")
            .to_owned(),
        game_root: game_root.to_owned(),
        user_dir: user_dir.to_owned(),
        built_at: now(),
    };
    write_json(&shared.data.join("current.json"), &current)
        .map_err(|error| format!("The app cannot write current.json: {error}"))?;
    Ok(current)
}

/// Rebuilds the planner data on a thread of its own. With planner data already on screen, the build
/// runs in the background with taskbar progress and offers a reload at the end.
fn rebuild(app: &AppHandle) {
    let shared = app.state::<Shared>();
    let (background, locations, estimate) = {
        let mut inner = shared.lock();
        if inner.rebuilding {
            return;
        }
        let ready = inner.locations.game_root.is_some() && inner.locations.user_dir.is_some();
        inner.rebuilding = ready;
        let estimate = inner
            .current
            .as_ref()
            .map_or(FIRST_ESTIMATE, |current| Estimate {
                seconds: current.seconds,
                icons: current.icons,
            });
        (inner.current.is_some(), inner.locations.clone(), estimate)
    };
    let (Some(game_root), Some(user_dir)) = (locations.game_root.clone(), locations.user_dir)
    else {
        set_status(app, |status| status.state = "missing");
        if background {
            let missing = if locations.game_root.is_some() {
                "The app cannot find the Stellaris user folder."
            } else {
                "The app cannot find Stellaris."
            };
            tell(
                app,
                MessageDialogKind::Warning,
                format!("{missing}\n\nChoose the folder in the Planner menu."),
            );
        }
        return;
    };
    set_status(app, |status| {
        *status = Status {
            state: "building",
            estimate,
            phase: "read",
            ..Status::default()
        }
    });
    let app = app.clone();
    thread::spawn(move || {
        let shared = app.state::<Shared>();
        let window = app.get_webview_window(WINDOW);
        let name = now().replace([':', '.'], "-");
        let result = build(&app, &name, &game_root, &user_dir, estimate, background);
        if let Some(window) = &window {
            let _ = window.set_progress_bar(ProgressBarState {
                status: Some(ProgressBarStatus::None),
                progress: None,
            });
            let _ = window.set_title(TITLE);
        }
        match result {
            Ok(current) => {
                shared.log(&format!(
                    "Built {name} in {:.1} s with {} icons",
                    current.seconds, current.icons
                ));
                shared.lock().current = Some(current);
                shared.core.stop_server();
                remove_old_builds(&shared);
                shared.lock().rebuilding = false;
                if !background {
                    return show_planner(&app);
                }
                let reload = message(
                    &app,
                    MessageDialogKind::Info,
                    TITLE,
                    "The planner data matches your game and playset again.\n\nReload the planner to use it. Your draft and saved empires stay.",
                )
                .buttons(MessageDialogButtons::OkCancelCustom("Reload".into(), "Later".into()))
                .blocking_show();
                if reload {
                    show_planner(&app);
                }
            }
            Err(error) => {
                let _ = fs::remove_dir_all(shared.builds.join(&name));
                shared.log(&format!("Build failed: {error}"));
                shared.lock().rebuilding = false;
                if background {
                    message(
                        &app,
                        MessageDialogKind::Error,
                        TITLE,
                        format!("The planner data could not be rebuilt. The planner keeps the data from the last build.\n\n{error}"),
                    )
                    .blocking_show();
                } else {
                    set_status(&app, |status| {
                        status.state = "failed";
                        status.error = Some(error);
                    });
                }
            }
        }
    });
}

/// Asks for the Stellaris folder or the user folder, keeps it in settings.json and rebuilds.
fn pick_folder(app: &AppHandle, game: bool) {
    let shared = app.state::<Shared>();
    let locations = shared.lock().locations.clone();
    let start = if game {
        locations.game_root
    } else {
        Some(locations.user_dir.unwrap_or(locations.expected_user_dir))
    };
    let title = if game {
        "Choose the Stellaris installation folder"
    } else {
        "Choose the Stellaris user folder"
    };
    let mut dialog = app.dialog().file().set_title(title);
    if let Some(window) = app.get_webview_window(WINDOW) {
        dialog = dialog.set_parent(&window);
    }
    if let Some(start) = start.filter(|folder| folder.exists()) {
        dialog = dialog.set_directory(start);
    }
    let Some(folder) = dialog
        .blocking_pick_folder()
        .and_then(|folder| folder.into_path().ok())
    else {
        return;
    };
    if !(if game {
        locate::is_game_root(&folder)
    } else {
        locate::is_user_dir(&folder)
    }) {
        let text = if game {
            "This folder has no Stellaris game files.\n\nChoose the folder that holds stellaris.exe and the common folder."
        } else {
            "This folder has no dlc_load.json.\n\nChoose the folder that holds dlc_load.json and the mod folder. The Stellaris launcher writes dlc_load.json when it starts the game."
        };
        message(app, MessageDialogKind::Warning, TITLE, text).blocking_show();
        return;
    }
    let file = shared.data.join("settings.json");
    let mut settings: Settings = read_json(&file).unwrap_or_default();
    if game {
        settings.game_root = Some(folder);
    } else {
        settings.user_dir = Some(folder);
    }
    if let Err(error) = write_json(&file, &settings) {
        shared.log(&format!("The app cannot write settings.json: {error}"));
    }
    shared.lock().locations = find_locations(app, &shared.data);
    set_status(app, |_| {});
    rebuild(app);
}

fn about(app: &AppHandle) {
    let shared = app.state::<Shared>();
    let (locations, current) = {
        let inner = shared.lock();
        (inner.locations.clone(), inner.current.clone())
    };
    let game = match (&locations.game_root, locations.game_source) {
        (Some(root), Some(source)) => format!("{} (found by {source})", root.display()),
        _ => "not found".to_owned(),
    };
    let user = locations.user_dir.map_or_else(
        || {
            format!(
                "not found, expected {}",
                locations.expected_user_dir.display()
            )
        },
        |folder| folder.display().to_string(),
    );
    let data = current.map_or_else(
        || "not built yet".to_owned(),
        |current| {
            let built = current
                .built_at
                .get(..16)
                .unwrap_or(&current.built_at)
                .replace('T', " ");
            format!(
                "Stellaris {} with {} mods, built {built} UTC in {} s",
                current.game_version,
                current.mods.len(),
                current.seconds.round()
            )
        },
    );
    let text = format!(
        "{TITLE} {}\n\nStellaris folder: {game}\nUser folder: {user}\nData: {data}\nData folder: {}",
        shared.app_version,
        shared.data.display()
    );
    message(app, MessageDialogKind::Info, "About", text).blocking_show();
}

fn menu(app: &tauri::App) -> tauri::Result<Menu<Wry>> {
    let planner = SubmenuBuilder::new(app, "Planner")
        .text("rebuild", "Rebuild the data from the playset")
        .text("choose-game", "Choose the Stellaris folder…")
        .text("choose-user", "Choose the Stellaris user folder…")
        .text("open-data", "Open the data folder")
        .separator()
        .text("about", "About")
        .quit()
        .build()?;
    let view = SubmenuBuilder::new(app, "View")
        .text("reload", "Reload")
        .item(
            &MenuItemBuilder::with_id("full-screen", "Full screen")
                .accelerator("F11")
                .build(app)?,
        )
        .build()?;
    MenuBuilder::new(app).items(&[&planner, &view]).build()
}

fn on_menu(app: &AppHandle, id: &str) {
    let window = app.get_webview_window(WINDOW);
    match id {
        "rebuild" => rebuild(app),
        "choose-game" | "choose-user" => {
            let app = app.clone();
            let game = id == "choose-game";
            thread::spawn(move || pick_folder(&app, game));
        }
        "open-data" => {
            let _ = app
                .opener()
                .open_path(app.state::<Shared>().data.to_string_lossy(), None::<&str>);
        }
        "about" => {
            let app = app.clone();
            thread::spawn(move || about(&app));
        }
        "reload" => {
            if let Some(window) = window {
                let _ = window.reload();
            }
        }
        "full-screen" => toggle_full_screen(app),
        _ => {}
    }
}

fn toggle_full_screen(app: &AppHandle) {
    if let Some(window) = app.get_webview_window(WINDOW) {
        let _ = window.set_fullscreen(!window.is_fullscreen().unwrap_or(false));
    }
}

#[tauri::command]
fn status(shared: tauri::State<'_, Shared>) -> Status {
    shared.lock().status.clone()
}

#[tauri::command]
fn retry(app: AppHandle) {
    rebuild(&app);
}

#[tauri::command]
fn choose(app: AppHandle, kind: String) {
    thread::spawn(move || pick_folder(&app, kind == "game"));
}

fn start(app: &mut tauri::App, started: Instant) -> Result<(), Box<dyn std::error::Error>> {
    let data = app.path().app_local_data_dir()?;
    let builds = data.join("builds");
    fs::create_dir_all(&builds)?;
    let (planner, command, core_exe): (PathBuf, Vec<OsString>, Option<PathBuf>) = if tauri::is_dev()
    {
        // A development run uses the repo's planner folder and runs the core from source.
        let desktop = Path::new(env!("CARGO_MANIFEST_DIR")).parent().unwrap();
        let python = std::env::var_os("PYTHON").unwrap_or_else(|| "python".into());
        (
            desktop.parent().unwrap().join("planner"),
            vec![python, desktop.join("core").join("planner_core.py").into()],
            None,
        )
    } else {
        let resources = app.path().resource_dir()?;
        let exe = resources.join("core").join(if cfg!(windows) {
            "planner-core.exe"
        } else {
            "planner-core"
        });
        (
            resources.join("planner"),
            vec![exe.clone().into()],
            Some(exe),
        )
    };
    // A build without its data.js cannot be served.
    let current = read_json::<Current>(&data.join("current.json"))
        .filter(|current| builds.join(&current.build).join("data.js").exists());
    let locations = find_locations(app.handle(), &data);
    let app_version = app.package_info().version.to_string();
    let version = app_version.clone();
    let generator_version = move || match core_exe {
        // The packaged core executable holds the compiled generator modules.
        Some(exe) => format!(
            "{version} {:x}",
            Sha256::digest(fs::read(exe).unwrap_or_default())
        ),
        None => format!("{version} dev"),
    };
    let shared = Shared {
        data,
        builds,
        planner,
        core: Core::new(command),
        app_version,
        generator_version: LazyLock::new(Box::new(generator_version)),
        started,
        inner: Mutex::new(Inner {
            locations: locations.clone(),
            current: current.clone(),
            served: current.as_ref().map(|current| current.build.clone()),
            rebuilding: false,
            status: Status::default(),
        }),
    };
    let shown = |folder: &Option<PathBuf>| {
        folder.as_ref().map_or_else(
            || "not found".to_owned(),
            |folder| folder.display().to_string(),
        )
    };
    shared.log(&format!(
        "Started {}: game {} ({}), user {}",
        shared.app_version,
        shown(&locations.game_root),
        locations.game_source.unwrap_or("not found"),
        shown(&locations.user_dir)
    ));
    app.manage(shared);
    app.set_menu(menu(app)?)?;

    let url = if current.is_some() {
        WebviewUrl::CustomProtocol(planner_url())
    } else {
        WebviewUrl::App("progress.html".into())
    };
    let navigation = app.handle().clone();
    let popups = app.handle().clone();
    let window = WebviewWindowBuilder::new(app, WINDOW, url)
        .title(TITLE)
        .inner_size(1440.0, 900.0)
        .min_inner_size(800.0, 600.0)
        .background_color(Color(14, 17, 22, 255))
        .on_navigation(move |url| {
            let allowed = is_app_page(url);
            if !allowed {
                open_external(&navigation, url);
            }
            allowed
        })
        .on_new_window(move |url, _features| {
            open_external(&popups, &url);
            NewWindowResponse::Deny
        })
        .on_page_load(|window, payload| {
            if payload.event() == PageLoadEvent::Finished && is_planner(payload.url()) {
                let shared = window.state::<Shared>();
                shared.log(&format!(
                    "Planner loaded {} ms after start",
                    shared.started.elapsed().as_millis()
                ));
            }
        })
        .build()?;
    accelerators::install(&window, app.handle().clone())?;

    let app = app.handle().clone();
    thread::spawn(move || {
        let shared = app.state::<Shared>();
        remove_old_builds(&shared);
        let Some(current) = current else {
            return rebuild(&app);
        };
        let (Some(game_root), Some(user_dir)) = (locations.game_root, locations.user_dir) else {
            return;
        };
        if fingerprint::fingerprint(&shared.generator_version, &game_root, &user_dir).hash
            != current.hash
        {
            shared.log("The game, the playset or a mod changed since the last build");
            rebuild(&app);
        }
    });
    Ok(())
}

fn main() {
    let started = Instant::now();
    tauri::Builder::default()
        .plugin(tauri_plugin_single_instance::init(|app, _args, _cwd| {
            if let Some(window) = app.get_webview_window(WINDOW) {
                let _ = window.unminimize();
                let _ = window.set_focus();
            }
        }))
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_opener::init())
        .register_asynchronous_uri_scheme_protocol("planner", |context, request, responder| {
            let app = context.app_handle().clone();
            tauri::async_runtime::spawn_blocking(move || {
                responder.respond(serve::handle(&app.state::<Shared>(), request))
            });
        })
        .invoke_handler(tauri::generate_handler![status, retry, choose])
        .on_menu_event(|app, event| on_menu(app, event.id().as_ref()))
        .setup(move |app| start(app, started))
        .run(tauri::generate_context!())
        .expect("the app runs");
}
