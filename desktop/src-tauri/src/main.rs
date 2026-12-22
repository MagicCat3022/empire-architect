// A release build on Windows runs without a console window.
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

mod accelerators;
mod clipboard;
mod fingerprint;
mod locate;
mod serve;
mod sidecar;
mod window_state;

use serde::{Deserialize, Serialize};
use sha2::{Digest, Sha256};
use sidecar::Core;
use std::ffi::OsString;
use std::fs;
use std::io::Write;
use std::path::{Path, PathBuf};
use std::sync::{LazyLock, Mutex, MutexGuard};
use std::thread;
use std::time::{Duration, Instant};
use tauri::webview::{NewWindowResponse, PageLoadEvent};
use tauri::window::{Color, ProgressBarState, ProgressBarStatus};
use tauri::{
    AppHandle, Emitter, Manager, Theme, Url, WebviewUrl, WebviewWindowBuilder, WindowEvent, Wry,
};
use tauri_plugin_dialog::{DialogExt, MessageDialogButtons, MessageDialogKind};
use tauri_plugin_opener::OpenerExt;
use tauri_plugin_updater::{Update, UpdaterBuilder, UpdaterExt};

const TITLE: &str = "Empire Architect";
const WINDOW: &str = "main";
const ABOUT: &str = "about";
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
    /// The app version that built the data. Empty in a file without this field.
    #[serde(default)]
    app_version: String,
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
    /// The folder that holds the logs. It is the data folder unless that folder is read-only.
    log_dir: PathBuf,
    /// Identifies the generator, so a new app build or core build makes the old data out of date.
    generator_version: LazyLock<String, Box<dyn FnOnce() -> String + Send>>,
    started: Instant,
    window_state: Mutex<window_state::WindowState>,
    window_saved: Mutex<Instant>,
    inner: Mutex<Inner>,
}

impl Shared {
    pub fn lock(&self) -> MutexGuard<'_, Inner> {
        self.inner.lock().unwrap()
    }

    pub fn log_path(&self, name: &str) -> PathBuf {
        self.log_dir.join(name)
    }

    pub fn log(&self, message: &str) {
        let path = self.log_path("app.log");
        sidecar::rotate_log(&path);
        if let Ok(mut file) = fs::OpenOptions::new().create(true).append(true).open(path) {
            let _ = writeln!(file, "{} {message}", now());
        }
    }
}

/// Probes a folder by writing a small file. Returns the reason it cannot be written.
fn writable_error(folder: &Path) -> Option<String> {
    if let Err(error) = fs::create_dir_all(folder) {
        return Some(error.to_string());
    }
    let probe = folder.join(format!(".write-test-{}", std::process::id()));
    let result = fs::write(&probe, b"ok").map_err(|error| error.to_string());
    let _ = fs::remove_file(&probe);
    result.err()
}

fn ensure_data_folders(shared: &Shared) -> Result<(), String> {
    for folder in [&shared.data, &shared.builds] {
        if let Some(reason) = writable_error(folder) {
            return Err(format!(
                "The app cannot write to its data folder. {}\n\n{reason}\n\nCheck the folder permissions, then click Retry.",
                folder.display()
            ));
        }
    }
    Ok(())
}

fn read_log_tail(path: &Path, lines: usize) -> Option<String> {
    let text = fs::read_to_string(path).ok()?;
    let tail: Vec<&str> = text.lines().collect();
    let start = tail.len().saturating_sub(lines);
    Some(tail[start..].join("\n"))
}

fn log_text(shared: &Shared) -> String {
    let mut parts = Vec::new();
    for (title, name) in [
        ("Application log", "app.log"),
        ("Generator log", "generator.log"),
    ] {
        if let Some(text) = read_log_tail(&shared.log_path(name), 250)
            && !text.trim().is_empty()
        {
            parts.push(format!("== {title}\n{text}"));
        }
    }
    parts.join("\n\n")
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
    ensure_data_folders(&shared)?;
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
        app_version: shared.app_version.clone(),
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

/// Rebuilds the planner data on a thread of its own. A background build keeps the planner on screen
/// and offers a reload at the end; otherwise the progress page shows the build and the planner opens.
fn rebuild(app: &AppHandle, background: bool) {
    let shared = app.state::<Shared>();
    let (locations, estimate) = {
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
        (inner.locations.clone(), estimate)
    };
    let (Some(game_root), Some(user_dir)) = (locations.game_root.clone(), locations.user_dir)
    else {
        set_status(app, |status| {
            *status = Status {
                state: "missing",
                ..Status::default()
            }
        });
        if background {
            let missing = if locations.game_root.is_some() {
                "The app cannot find the Stellaris user folder."
            } else {
                "The app cannot find Stellaris."
            };
            tell(
                app,
                MessageDialogKind::Warning,
                format!("{missing}\n\nChoose the folder in the app menu."),
            );
        }
        return;
    };
    if let Err(error) = ensure_data_folders(&shared) {
        shared.lock().rebuilding = false;
        set_status(app, |status| {
            *status = Status {
                state: "failed",
                error: Some(error),
                ..Status::default()
            }
        });
        return;
    }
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
    let background = locations.game_root.is_some() && locations.user_dir.is_some();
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
    rebuild(app, background);
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
struct AboutInfo {
    version: String,
    license: &'static str,
    built_at: Option<String>,
    build_seconds: Option<f64>,
    game_version: Option<String>,
    mods: Vec<String>,
    game_root: Option<PathBuf>,
    user_dir: Option<PathBuf>,
    data_dir: PathBuf,
}

pub fn open_about(app: &AppHandle) {
    if let Some(window) = app.get_webview_window(ABOUT) {
        let _ = window.unminimize();
        let _ = window.set_focus();
        return;
    }
    let navigation = app.clone();
    let built = WebviewWindowBuilder::new(app, ABOUT, WebviewUrl::App("about.html".into()))
        .title(format!("About {TITLE}"))
        .inner_size(600.0, 480.0)
        .resizable(false)
        .maximizable(false)
        .theme(Some(Theme::Dark))
        .visible(false)
        .center()
        .background_color(Color(14, 17, 22, 255))
        .on_navigation(move |url| {
            let allowed = is_app_page(url);
            if !allowed {
                open_external(&navigation, url);
            }
            allowed
        })
        .build();
    if let Err(error) = built {
        let shared = app.state::<Shared>();
        shared.log(&format!("The About window failed: {error}"));
    }
}

/// Sizes the About window to the height of its page and shows it centered.
#[tauri::command]
fn fit_about(app: AppHandle, height: f64) {
    let Some(window) = app.get_webview_window(ABOUT) else {
        return;
    };
    let height = height.clamp(320.0, 1000.0).round();
    let _ = window.set_size(tauri::LogicalSize::new(600.0, height));
    let _ = window.center();
    let _ = window.show();
    let _ = window.set_focus();
}

#[tauri::command]
fn about_info(shared: tauri::State<'_, Shared>) -> AboutInfo {
    let (current, locations) = {
        let inner = shared.lock();
        (inner.current.clone(), inner.locations.clone())
    };
    AboutInfo {
        version: shared.app_version.clone(),
        license: "MIT",
        built_at: current.as_ref().map(|current| current.built_at.clone()),
        build_seconds: current.as_ref().map(|current| current.seconds),
        game_version: current.as_ref().map(|current| current.game_version.clone()),
        mods: current
            .as_ref()
            .map(|current| current.mods.clone())
            .unwrap_or_default(),
        game_root: locations.game_root,
        user_dir: locations.user_dir,
        data_dir: shared.data.clone(),
    }
}

#[tauri::command]
fn close_about(app: AppHandle) {
    if let Some(window) = app.get_webview_window(ABOUT) {
        let _ = window.close();
    }
}

fn toggle_full_screen(app: &AppHandle) {
    if let Some(window) = app.get_webview_window(WINDOW) {
        let _ = window.set_fullscreen(!window.is_fullscreen().unwrap_or(false));
    }
}

#[tauri::command]
fn rebuild_data(app: AppHandle) {
    app.state::<Shared>().log("App menu: rebuild the data");
    rebuild(&app, true);
}

#[tauri::command]
async fn show_about(app: AppHandle) {
    app.state::<Shared>().log("App menu: About");
    open_about(&app);
}

#[tauri::command]
fn open_data_folder(app: AppHandle, shared: tauri::State<'_, Shared>) -> Result<(), String> {
    shared.log("App menu: open the data folder");
    app.opener()
        .open_path(shared.data.to_string_lossy().into_owned(), None::<&str>)
        .map_err(|error| format!("The data folder cannot be opened: {error}"))
}

#[tauri::command]
fn reload_planner(app: AppHandle) {
    app.state::<Shared>().log("App menu: Reload");
    if let Some(window) = app.get_webview_window(WINDOW) {
        let _ = window.reload();
    }
}

#[tauri::command]
fn full_screen(app: AppHandle) {
    app.state::<Shared>().log("App menu: Full screen");
    toggle_full_screen(&app);
}

#[tauri::command]
fn exit_app(app: AppHandle) {
    app.state::<Shared>().log("App menu: Exit");
    remember_window(&app, true);
    app.exit(0);
}

/// The endpoint override exists for the update test in Windows Sandbox only.
fn updater_builder(app: &AppHandle) -> Result<UpdaterBuilder, String> {
    let builder = app.updater_builder().timeout(Duration::from_secs(30));
    if let Ok(endpoint) = std::env::var("EMPIRE_ARCHITECT_UPDATE_ENDPOINT") {
        let url = Url::parse(endpoint.trim()).map_err(|error| error.to_string())?;
        return builder
            .endpoints(vec![url])
            .map_err(|error| error.to_string());
    }
    Ok(builder)
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
struct UpdateInfo {
    available: bool,
    current_version: String,
    version: Option<String>,
    notes: Option<String>,
    date: Option<String>,
}

fn describe_update(current_version: String, update: Option<Update>) -> UpdateInfo {
    match update {
        Some(update) => UpdateInfo {
            available: true,
            current_version,
            version: Some(update.version.clone()),
            notes: update.body.clone(),
            date: update.date.and_then(|date| {
                date.format(&time::format_description::well_known::Rfc3339)
                    .ok()
            }),
        },
        None => UpdateInfo {
            available: false,
            current_version,
            version: None,
            notes: None,
            date: None,
        },
    }
}

#[tauri::command]
async fn check_update(app: AppHandle) -> Result<UpdateInfo, String> {
    let updater = updater_builder(&app)?
        .build()
        .map_err(|error| error.to_string())?;
    let current_version = app.package_info().version.to_string();
    let update = updater.check().await.map_err(|error| error.to_string())?;
    Ok(describe_update(current_version, update))
}

#[derive(Clone, Serialize)]
#[serde(rename_all = "camelCase")]
struct UpdateProgress {
    phase: &'static str,
    downloaded: u64,
    total: Option<u64>,
}

#[tauri::command]
async fn install_update(app: AppHandle) -> Result<(), String> {
    let updater = updater_builder(&app)?
        .build()
        .map_err(|error| error.to_string())?;
    let update = updater
        .check()
        .await
        .map_err(|error| error.to_string())?
        .ok_or_else(|| "No update is available.".to_owned())?;
    let progress = app.clone();
    let mut downloaded = 0u64;
    let mut reported = 0u64;
    let mut last = Instant::now();
    let bytes = update
        .download(
            |chunk, total| {
                downloaded += chunk as u64;
                let done = total.is_some_and(|total| downloaded >= total);
                if done
                    || downloaded - reported >= 512 * 1024
                    || last.elapsed() >= Duration::from_millis(100)
                {
                    let _ = progress.emit(
                        "update-progress",
                        UpdateProgress {
                            phase: "downloading",
                            downloaded,
                            total,
                        },
                    );
                    reported = downloaded;
                    last = Instant::now();
                }
            },
            || {},
        )
        .await
        .map_err(|error| error.to_string())?;
    let _ = app.emit(
        "update-progress",
        UpdateProgress {
            phase: "installing",
            downloaded,
            total: Some(downloaded),
        },
    );
    app.state::<Shared>()
        .log(&format!("Installing update {}", update.version));
    tauri::async_runtime::spawn_blocking(move || update.install(bytes))
        .await
        .map_err(|error| error.to_string())?
        .map_err(|error| error.to_string())
}

#[tauri::command]
fn status(shared: tauri::State<'_, Shared>) -> Status {
    shared.lock().status.clone()
}

#[tauri::command]
fn retry(app: AppHandle) {
    rebuild(&app, false);
}

#[tauri::command]
fn choose(app: AppHandle, kind: String) {
    thread::spawn(move || pick_folder(&app, kind == "game"));
}

#[tauri::command]
fn open_log(app: AppHandle, shared: tauri::State<'_, Shared>) -> Result<(), String> {
    let generator = shared.log_path("generator.log");
    let path = if generator.is_file() {
        generator
    } else {
        shared.log_path("app.log")
    };
    app.opener()
        .open_path(path.to_string_lossy().into_owned(), None::<&str>)
        .map_err(|error| format!("The log cannot be opened: {error}"))
}

#[tauri::command]
fn copy_log(shared: tauri::State<'_, Shared>) -> Result<(), String> {
    let text = log_text(&shared);
    if text.trim().is_empty() {
        return Err("No log has been written yet.".to_owned());
    }
    clipboard::set_text(&text)
}

fn remember_window(app: &AppHandle, force: bool) {
    let Some(window) = app.get_webview_window(WINDOW) else {
        return;
    };
    let shared = app.state::<Shared>();
    let mut state = shared.window_state.lock().unwrap();
    *state = window_state::capture(&window, *state);
    let mut saved = shared.window_saved.lock().unwrap();
    if force || saved.elapsed() >= Duration::from_millis(300) {
        window_state::save(&shared.data, &state);
        *saved = Instant::now();
    }
}

fn start(app: &mut tauri::App, started: Instant) -> Result<(), Box<dyn std::error::Error>> {
    let data = app.path().app_local_data_dir()?;
    let builds = data.join("builds");
    let mut data_error = None;
    for folder in [&data, &builds] {
        if let Some(reason) = writable_error(folder) {
            data_error = Some(format!(
                "The app cannot write to its data folder. {}\n\n{reason}\n\nCheck the folder permissions, then click Retry.",
                folder.display()
            ));
            break;
        }
    }
    let writable = data_error.is_none();
    let log_dir = if writable {
        data.clone()
    } else {
        std::env::temp_dir().join("Empire Architect")
    };
    let _ = fs::create_dir_all(&log_dir);
    let fallback_profile = (!writable).then(|| log_dir.join("WebView2"));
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
    let app_version = app.package_info().version.to_string();
    // A build without its data.js cannot be served. The planner reads only the data its own version
    // builds, so after an update the progress page shows until the new data is ready.
    let current = read_json::<Current>(&data.join("current.json")).filter(|current| {
        writable
            && current.app_version == app_version
            && builds.join(&current.build).join("data.js").exists()
    });
    let saved_window = window_state::load(&data, app.handle());
    let locations = find_locations(app.handle(), &data);
    let version = app_version.clone();
    let generator_version = move || match core_exe {
        // The packaged core executable holds the compiled generator modules.
        Some(exe) => format!(
            "{version} {:x}",
            Sha256::digest(fs::read(exe).unwrap_or_default())
        ),
        None => format!("{version} dev"),
    };
    let missing = locations.game_root.is_none() || locations.user_dir.is_none();
    let initial_status = match (&data_error, missing) {
        (Some(error), _) => Status {
            state: "failed",
            error: Some(error.clone()),
            ..Status::default()
        },
        (None, true) => Status {
            state: "missing",
            ..Status::default()
        },
        (None, false) => Status::default(),
    };
    let shared = Shared {
        data,
        builds,
        planner,
        core: Core::new(command),
        app_version,
        log_dir,
        generator_version: LazyLock::new(Box::new(generator_version)),
        started,
        window_state: Mutex::new(saved_window.unwrap_or_default()),
        window_saved: Mutex::new(Instant::now()),
        inner: Mutex::new(Inner {
            locations: locations.clone(),
            current: current.clone(),
            served: current.as_ref().map(|current| current.build.clone()),
            rebuilding: false,
            status: initial_status,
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
    set_status(app.handle(), |_| {});

    let url = if current.is_some() && !missing {
        WebviewUrl::CustomProtocol(planner_url())
    } else {
        WebviewUrl::App("progress.html".into())
    };
    let navigation = app.handle().clone();
    let popups = app.handle().clone();
    let mut builder = WebviewWindowBuilder::new(app, WINDOW, url)
        .title(TITLE)
        .inner_size(1440.0, 900.0)
        .min_inner_size(800.0, 600.0)
        .theme(Some(Theme::Dark))
        .center()
        .visible(false)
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
        });
    if let Some(profile) = fallback_profile {
        builder = builder.data_directory(profile);
    }
    let window = builder.build()?;
    window_state::apply(&window, saved_window);
    let _ = window.show();
    accelerators::install(&window, app.handle().clone())?;
    let events = app.handle().clone();
    window.on_window_event(move |event| match event {
        WindowEvent::Moved(_) | WindowEvent::Resized(_) => remember_window(&events, false),
        WindowEvent::Focused(false) | WindowEvent::CloseRequested { .. } => {
            remember_window(&events, true);
        }
        _ => {}
    });

    let app = app.handle().clone();
    thread::spawn(move || {
        let shared = app.state::<Shared>();
        if !writable {
            return;
        }
        remove_old_builds(&shared);
        let Some(current) = current else {
            return rebuild(&app, false);
        };
        let (Some(game_root), Some(user_dir)) = (locations.game_root, locations.user_dir) else {
            return;
        };
        if fingerprint::fingerprint(&shared.generator_version, &game_root, &user_dir).hash
            != current.hash
        {
            shared.log("The game, the playset or a mod changed since the last build");
            rebuild(&app, true);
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
        .plugin(tauri_plugin_updater::Builder::new().build())
        .register_asynchronous_uri_scheme_protocol("planner", |context, request, responder| {
            let app = context.app_handle().clone();
            tauri::async_runtime::spawn_blocking(move || {
                responder.respond(serve::handle(&app.state::<Shared>(), request))
            });
        })
        .invoke_handler(tauri::generate_handler![
            status,
            retry,
            choose,
            open_log,
            copy_log,
            about_info,
            fit_about,
            close_about,
            rebuild_data,
            show_about,
            open_data_folder,
            reload_planner,
            full_screen,
            exit_app,
            check_update,
            install_update
        ])
        .setup(move |app| start(app, started))
        .run(tauri::generate_context!())
        .expect("the app runs");
}
