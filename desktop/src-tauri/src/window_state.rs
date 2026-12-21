//! Remembers the main window's size and position in window.json.

use serde::{Deserialize, Serialize};
use std::fs;
use std::path::Path;
use tauri::{AppHandle, PhysicalPosition, PhysicalSize};

pub const MIN_WIDTH: u32 = 800;
pub const MIN_HEIGHT: u32 = 600;

#[derive(Clone, Copy, Debug, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct WindowState {
    pub x: i32,
    pub y: i32,
    pub width: u32,
    pub height: u32,
    #[serde(default)]
    pub maximized: bool,
}

impl Default for WindowState {
    fn default() -> Self {
        WindowState {
            x: 0,
            y: 0,
            width: 1440,
            height: 900,
            maximized: false,
        }
    }
}

/// Reads the saved state, dropping a position that no longer overlaps a monitor.
pub fn load(data: &Path, app: &AppHandle) -> Option<WindowState> {
    let text = fs::read_to_string(data.join("window.json")).ok()?;
    let state: WindowState = serde_json::from_str(text.trim_start_matches('\u{feff}')).ok()?;
    if state.width < MIN_WIDTH || state.height < MIN_HEIGHT {
        return None;
    }
    let monitors = app.available_monitors().ok()?;
    let visible = monitors.iter().any(|monitor| {
        let point = monitor.position();
        let size = monitor.size();
        let overlap_x =
            (state.x + state.width as i32).min(point.x + size.width as i32) - state.x.max(point.x);
        let overlap_y = (state.y + state.height as i32).min(point.y + size.height as i32)
            - state.y.max(point.y);
        overlap_x >= 120 && overlap_y >= 80
    });
    visible.then_some(state)
}

/// Applies a saved state to a window that is still hidden.
pub fn apply(window: &tauri::WebviewWindow, state: Option<WindowState>) {
    let Some(state) = state else {
        return;
    };
    let _ = window.set_size(PhysicalSize::new(state.width, state.height));
    let _ = window.set_position(PhysicalPosition::new(state.x, state.y));
    if state.maximized {
        let _ = window.maximize();
    }
}

/// Reads the current outer position and size, keeping the last normal bounds while maximized.
pub fn capture(window: &tauri::WebviewWindow, previous: WindowState) -> WindowState {
    let maximized = window.is_maximized().unwrap_or(false);
    if maximized {
        return WindowState {
            maximized: true,
            ..previous
        };
    }
    let Ok(position) = window.outer_position() else {
        return previous;
    };
    let Ok(size) = window.inner_size() else {
        return previous;
    };
    if size.width < MIN_WIDTH || size.height < MIN_HEIGHT {
        return previous;
    }
    WindowState {
        x: position.x,
        y: position.y,
        width: size.width,
        height: size.height,
        maximized: false,
    }
}

pub fn save(data: &Path, state: &WindowState) {
    let file = data.join("window.json");
    let temp = data.join("window.json.tmp");
    if let Ok(bytes) = serde_json::to_vec_pretty(state)
        && fs::write(&temp, bytes).is_ok()
    {
        let _ = fs::rename(temp, file);
    }
}
