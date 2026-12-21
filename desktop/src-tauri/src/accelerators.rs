//! Handles F1 About and F11 full screen before WebView2 sees them as browser accelerators.

use tauri::AppHandle;

#[cfg(windows)]
use webview2_com::Microsoft::Web::WebView2::Win32::{
    COREWEBVIEW2_KEY_EVENT_KIND, COREWEBVIEW2_KEY_EVENT_KIND_KEY_DOWN,
    COREWEBVIEW2_KEY_EVENT_KIND_SYSTEM_KEY_DOWN,
};

#[cfg(windows)]
const VK_F1: u32 = 0x70;
#[cfg(windows)]
const VK_F11: u32 = 0x7A;

/// True for a key-down event of F1 or F11.
#[cfg(windows)]
fn is_shortcut_keydown(key: u32, kind: COREWEBVIEW2_KEY_EVENT_KIND) -> bool {
    matches!(key, VK_F1 | VK_F11)
        && matches!(
            kind,
            COREWEBVIEW2_KEY_EVENT_KIND_KEY_DOWN | COREWEBVIEW2_KEY_EVENT_KIND_SYSTEM_KEY_DOWN
        )
}

/// Routes F1 to About and F11 to full screen in the window's WebView2 controller.
#[cfg(windows)]
pub fn install(window: &tauri::WebviewWindow, app: AppHandle) -> tauri::Result<()> {
    use webview2_com::AcceleratorKeyPressedEventHandler;

    window.with_webview(move |webview| {
        let controller = webview.controller();
        let handler = AcceleratorKeyPressedEventHandler::create(Box::new(move |_, args| {
            let Some(args) = args else {
                return Ok(());
            };
            let mut key = 0u32;
            unsafe { args.VirtualKey(&mut key) }?;
            if key != VK_F1 && key != VK_F11 {
                return Ok(());
            }
            let mut kind = COREWEBVIEW2_KEY_EVENT_KIND::default();
            unsafe { args.KeyEventKind(&mut kind) }?;
            if is_shortcut_keydown(key, kind) {
                if key == VK_F1 {
                    crate::open_about(&app);
                } else {
                    crate::toggle_full_screen(&app);
                }
            }
            unsafe { args.SetHandled(true) }?;
            Ok(())
        }));
        let mut token = 0;
        let _ = unsafe { controller.add_AcceleratorKeyPressed(&handler, &mut token) };
    })
}

/// No WebView2 controller outside Windows.
#[cfg(not(windows))]
pub fn install(_window: &tauri::WebviewWindow, _app: AppHandle) -> tauri::Result<()> {
    Ok(())
}

#[cfg(all(test, windows))]
mod tests {
    use super::*;
    use webview2_com::Microsoft::Web::WebView2::Win32::{
        COREWEBVIEW2_KEY_EVENT_KIND_KEY_UP, COREWEBVIEW2_KEY_EVENT_KIND_SYSTEM_KEY_UP,
    };

    #[test]
    fn shortcuts_toggle_on_key_down_only() {
        assert!(is_shortcut_keydown(
            VK_F1,
            COREWEBVIEW2_KEY_EVENT_KIND_KEY_DOWN
        ));
        assert!(is_shortcut_keydown(
            VK_F1,
            COREWEBVIEW2_KEY_EVENT_KIND_SYSTEM_KEY_DOWN
        ));
        assert!(is_shortcut_keydown(
            VK_F11,
            COREWEBVIEW2_KEY_EVENT_KIND_KEY_DOWN
        ));
        assert!(is_shortcut_keydown(
            VK_F11,
            COREWEBVIEW2_KEY_EVENT_KIND_SYSTEM_KEY_DOWN
        ));
        assert!(!is_shortcut_keydown(
            VK_F1,
            COREWEBVIEW2_KEY_EVENT_KIND_KEY_UP
        ));
        assert!(!is_shortcut_keydown(
            VK_F1,
            COREWEBVIEW2_KEY_EVENT_KIND_SYSTEM_KEY_UP
        ));
        assert!(!is_shortcut_keydown(
            VK_F11,
            COREWEBVIEW2_KEY_EVENT_KIND_KEY_UP
        ));
        assert!(!is_shortcut_keydown(
            VK_F11,
            COREWEBVIEW2_KEY_EVENT_KIND_SYSTEM_KEY_UP
        ));
        assert!(!is_shortcut_keydown(
            0x7B,
            COREWEBVIEW2_KEY_EVENT_KIND_KEY_DOWN
        ));
    }
}
