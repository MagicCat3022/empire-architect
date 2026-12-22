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

/// Applies a saved state to a window that is still hidden, and keeps the window clear of the taskbar.
pub fn apply(window: &tauri::WebviewWindow, state: Option<WindowState>) {
    if let Some(state) = state {
        let _ = window.set_size(PhysicalSize::new(state.width, state.height));
        let _ = window.set_position(PhysicalPosition::new(state.x, state.y));
    }
    fit_to_work_area(window);
    if state.is_some_and(|state| state.maximized) {
        let _ = window.maximize();
    }
}

fn fit_to_work_area(window: &tauri::WebviewWindow) {
    let (Ok(Some(monitor)), Ok(position), Ok(outer), Ok(inner)) = (
        window.current_monitor(),
        window.outer_position(),
        window.outer_size(),
        window.inner_size(),
    ) else {
        return;
    };
    let area = monitor.work_area();
    let (x, width) = fit(position.x, outer.width, area.position.x, area.size.width);
    let (y, height) = fit(position.y, outer.height, area.position.y, area.size.height);
    if (width, height) != (outer.width, outer.height) {
        // set_size takes the content size, without the title bar and borders.
        let _ = window.set_size(PhysicalSize::new(
            inner.width.saturating_sub(outer.width - width),
            inner.height.saturating_sub(outer.height - height),
        ));
    }
    if (x, y) != (position.x, position.y) {
        let _ = window.set_position(PhysicalPosition::new(x, y));
    }
}

/// Shortens and moves one side of the window so it lies inside the free area.
fn fit(start: i32, length: u32, area_start: i32, area_length: u32) -> (i32, u32) {
    let length = length.min(area_length);
    let last_start = area_start + (area_length - length) as i32;
    (start.clamp(area_start, last_start), length)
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

#[cfg(test)]
mod tests {
    use super::fit;

    #[test]
    fn a_window_taller_than_the_free_area_is_shortened_and_moved_inside() {
        assert_eq!(fit(-10, 843, 0, 775), (0, 775));
        assert_eq!(fit(300, 700, 0, 775), (75, 700));
        assert_eq!(fit(40, 700, 0, 1032), (40, 700));
    }
}
