//! Serves the planner on the `planner` URI scheme. Code and styles come from the app's planner
//! folder, the generated data from the build folder the page reads, and `api/…` requests go to the
//! planner core's server. The app itself answers `api/builds`.

use crate::Shared;
use std::fs;
use std::io::{self, Read, Write};
use std::net::TcpStream;
use std::path::{Component, Path};
use tauri::http::header::{CACHE_CONTROL, CONTENT_TYPE};
use tauri::http::{Request, Response, StatusCode};

/// The generator's output files besides icons/.
const GENERATED: [&str; 3] = ["/data.js", "/glossary.js", "/scripts.js"];

const NOT_FOUND_HTML: &str = include_str!("../../ui/not-found.html");
const NOT_FOUND_CSS: &str = include_str!("../../ui/not-found.css");
const APP_MENU_CSS: &str = include_str!("../../ui/app-menu.css");
const APP_MENU_JS: &str = include_str!("../../ui/app-menu.js");

fn not_found() -> Response<Vec<u8>> {
    answer(
        StatusCode::NOT_FOUND,
        "text/html; charset=utf-8",
        NOT_FOUND_HTML.as_bytes().to_vec(),
    )
}

fn content_type(file: &Path) -> &'static str {
    match file.extension().and_then(|extension| extension.to_str()) {
        Some("html") => "text/html; charset=utf-8",
        Some("js") => "text/javascript; charset=utf-8",
        Some("css") => "text/css; charset=utf-8",
        Some("svg") => "image/svg+xml",
        Some("webp") => "image/webp",
        Some("png") => "image/png",
        Some("ttf") => "font/ttf",
        Some("json") => "application/json",
        _ => "application/octet-stream",
    }
}

fn answer(status: StatusCode, kind: &str, body: Vec<u8>) -> Response<Vec<u8>> {
    Response::builder()
        .status(status)
        .header(CONTENT_TYPE, kind)
        .header(CACHE_CONTROL, "no-cache")
        .body(body)
        .unwrap()
}

fn error(status: StatusCode, message: &str) -> Response<Vec<u8>> {
    answer(
        status,
        "application/json; charset=utf-8",
        serde_json::json!({ "error": message })
            .to_string()
            .into_bytes(),
    )
}

/// Answers with the file at `path` under `root`. A path that leaves `root` gets 404.
fn file(root: &Path, path: &str) -> Response<Vec<u8>> {
    let decoded =
        percent_encoding::percent_decode_str(path.trim_start_matches('/')).decode_utf8_lossy();
    let relative = Path::new(decoded.as_ref());
    let inside = relative
        .components()
        .all(|component| matches!(component, Component::Normal(_)));
    match inside.then(|| fs::read(root.join(relative))) {
        Some(Ok(body)) => answer(StatusCode::OK, content_type(relative), body),
        _ => not_found(),
    }
}

/// Sends `request` to the core server on `port`. The server is Python's http.server, which closes
/// the connection after a request with `Connection: close`.
fn forward(port: u16, request: &Request<Vec<u8>>) -> io::Result<Response<Vec<u8>>> {
    let mut stream = TcpStream::connect(("127.0.0.1", port))?;
    let target = request
        .uri()
        .path_and_query()
        .map_or("/", |target| target.as_str());
    let mut head = format!(
        "{} {target} HTTP/1.1\r\nHost: 127.0.0.1:{port}\r\nConnection: close\r\nContent-Length: {}\r\n",
        request.method(),
        request.body().len()
    );
    if let Some(kind) = request
        .headers()
        .get(CONTENT_TYPE)
        .and_then(|kind| kind.to_str().ok())
    {
        head.push_str(&format!("Content-Type: {kind}\r\n"));
    }
    head.push_str("\r\n");
    stream.write_all(head.as_bytes())?;
    stream.write_all(request.body())?;
    let mut reply = Vec::new();
    stream.read_to_end(&mut reply)?;
    let invalid = || io::Error::new(io::ErrorKind::InvalidData, "the answer is not HTTP");
    let end = reply
        .windows(4)
        .position(|window| window == b"\r\n\r\n")
        .ok_or_else(invalid)?;
    let head = String::from_utf8_lossy(&reply[..end]);
    let mut lines = head.split("\r\n");
    let status = lines
        .next()
        .and_then(|line| line.split(' ').nth(1))
        .and_then(|code| code.parse().ok())
        .ok_or_else(invalid)?;
    let kind = lines
        .filter_map(|line| line.split_once(':'))
        .find(|(name, _)| name.eq_ignore_ascii_case("content-type"))
        .map_or("application/json", |(_, kind)| kind.trim());
    Ok(answer(
        StatusCode::from_u16(status).map_err(|_| invalid())?,
        kind,
        reply[end + 4..].to_vec(),
    ))
}

/// Keeps a copy of the page's builds for tools/empire.js. The file time tells when they changed,
/// so the same builds leave the file alone.
fn keep_builds(folder: &Path, body: &[u8]) -> io::Result<()> {
    let file = folder.join("app.json");
    if fs::read(&file).is_ok_and(|kept| kept == body) {
        return Ok(());
    }
    fs::create_dir_all(folder)?;
    let temp = folder.join("app.json.tmp");
    fs::write(&temp, body)?;
    fs::rename(temp, file)
}

fn api(shared: &Shared, request: &Request<Vec<u8>>) -> Response<Vec<u8>> {
    let locations = shared.lock().locations.clone();
    let (Some(game_root), Some(user_dir)) = (&locations.game_root, &locations.user_dir) else {
        return error(
            StatusCode::SERVICE_UNAVAILABLE,
            "The app cannot find Stellaris or its user folder. Choose the folder in the app menu.",
        );
    };
    let reply = shared
        .core
        .api_port(game_root, user_dir, &shared.data.join("server.log"))
        .and_then(|port| forward(port, request).map_err(|failure| failure.to_string()));
    reply.unwrap_or_else(|failure| {
        shared.log(&format!("Designs server failed: {failure}"));
        error(
            StatusCode::BAD_GATEWAY,
            &format!("The planner core does not answer: {failure}"),
        )
    })
}

pub fn handle(shared: &Shared, request: Request<Vec<u8>>) -> Response<Vec<u8>> {
    let path = request.uri().path();
    if path == "/api/builds" {
        return match keep_builds(&shared.data.join("planner-builds"), request.body()) {
            Ok(()) => answer(StatusCode::OK, "application/json", b"{}".to_vec()),
            Err(failure) => {
                shared.log(&format!("Cannot copy the builds: {failure}"));
                error(StatusCode::INTERNAL_SERVER_ERROR, &failure.to_string())
            }
        };
    }
    if path.starts_with("/api/") {
        return api(shared, &request);
    }
    let path = if path == "/" { "/index.html" } else { path };
    if path == "/not-found.css" {
        return answer(
            StatusCode::OK,
            "text/css; charset=utf-8",
            NOT_FOUND_CSS.as_bytes().to_vec(),
        );
    }
    if path == "/app-menu.css" {
        return answer(
            StatusCode::OK,
            "text/css; charset=utf-8",
            APP_MENU_CSS.as_bytes().to_vec(),
        );
    }
    if path == "/app-menu.js" {
        return answer(
            StatusCode::OK,
            "text/javascript; charset=utf-8",
            APP_MENU_JS.as_bytes().to_vec(),
        );
    }
    if GENERATED.contains(&path) || path.starts_with("/icons/") {
        let served = shared.lock().served.clone();
        return match served {
            Some(build) => file(&shared.builds.join(build), path),
            None => not_found(),
        };
    }
    if path == "/index.html" {
        // The page keeps one build folder until it loads again, so a background build never mixes two data sets.
        let mut inner = shared.lock();
        inner.served = inner.current.as_ref().map(|current| current.build.clone());
    }
    file(&shared.planner, path)
}

#[cfg(test)]
mod tests {
    use super::keep_builds;
    use std::fs;

    #[test]
    fn the_copy_holds_the_last_builds_of_the_page() {
        let data = tempfile::tempdir().unwrap();
        let folder = data.path().join("planner-builds");
        keep_builds(&folder, b"first").unwrap();
        keep_builds(&folder, b"second").unwrap();
        assert_eq!(fs::read(folder.join("app.json")).unwrap(), b"second");
    }
}
