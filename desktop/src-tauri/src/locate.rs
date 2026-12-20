//! Finds the Stellaris installation and the Stellaris user folder that holds the playset.

use std::fs;
use std::path::{Path, PathBuf};

const STELLARIS_APP_ID: &str = "281990";

/// A Valve KeyValues value: a string, or a block of keys in file order.
enum Vdf {
    Text(String),
    Block(Vec<(String, Vdf)>),
}

impl Vdf {
    /// The value of a lowercase key; a repeated key gives its last value.
    fn get(&self, key: &str) -> Option<&Vdf> {
        match self {
            Vdf::Block(entries) => entries
                .iter()
                .rev()
                .find(|(name, _)| name == key)
                .map(|(_, value)| value),
            Vdf::Text(_) => None,
        }
    }

    fn text(&self) -> Option<&str> {
        match self {
            Vdf::Text(text) => Some(text),
            Vdf::Block(_) => None,
        }
    }

    fn values(&self) -> impl Iterator<Item = &Vdf> {
        let entries = match self {
            Vdf::Block(entries) => entries.as_slice(),
            Vdf::Text(_) => &[],
        };
        entries.iter().map(|(_, value)| value)
    }
}

enum Token {
    Text(String),
    Open,
    Close,
}

fn tokens(text: &str) -> Vec<Token> {
    let mut tokens = Vec::new();
    let mut chars = text.chars().peekable();
    while let Some(c) = chars.next() {
        match c {
            '{' => tokens.push(Token::Open),
            '}' => tokens.push(Token::Close),
            '"' => {
                let mut value = String::new();
                while let Some(c) = chars.next() {
                    match c {
                        '"' => break,
                        '\\' => match chars.next() {
                            Some('n') => value.push('\n'),
                            Some('t') => value.push('\t'),
                            Some(escaped) => value.push(escaped),
                            None => {}
                        },
                        c => value.push(c),
                    }
                }
                tokens.push(Token::Text(value));
            }
            '/' if chars.peek() == Some(&'/') => {
                for c in chars.by_ref() {
                    if c == '\n' {
                        break;
                    }
                }
            }
            c if c.is_whitespace() => {}
            c => {
                let mut value = String::from(c);
                while let Some(&next) = chars.peek() {
                    if next.is_whitespace() || matches!(next, '"' | '{' | '}') {
                        break;
                    }
                    value.push(next);
                    chars.next();
                }
                tokens.push(Token::Text(value));
            }
        }
    }
    tokens
}

fn block(tokens: &mut impl Iterator<Item = Token>) -> Vec<(String, Vdf)> {
    let mut entries = Vec::new();
    while let Some(Token::Text(key)) = tokens.next() {
        let value = match tokens.next() {
            Some(Token::Text(text)) => Vdf::Text(text),
            Some(Token::Open) => Vdf::Block(block(tokens)),
            _ => break,
        };
        entries.push((key.to_lowercase(), value));
    }
    entries
}

/// Parses Valve KeyValues text, such as libraryfolders.vdf, with lowercase keys.
fn parse_vdf(text: &str) -> Vdf {
    Vdf::Block(block(&mut tokens(text).into_iter()))
}

fn read_vdf(file: &Path) -> Vdf {
    parse_vdf(&fs::read_to_string(file).unwrap_or_default())
}

/// True for a folder the generator can read: it checks for common/pop_jobs too.
pub fn is_game_root(dir: &Path) -> bool {
    dir.join("common").join("pop_jobs").exists()
}

/// True for a Stellaris user folder with a playset file.
pub fn is_user_dir(dir: &Path) -> bool {
    dir.join("dlc_load.json").exists()
}

/// Returns the Stellaris folder in any library of the Steam installation at `steam_root`.
pub fn steam_game(steam_root: &Path) -> Option<PathBuf> {
    let folders = read_vdf(&steam_root.join("steamapps").join("libraryfolders.vdf"));
    let libraries = folders
        .get("libraryfolders")
        .into_iter()
        .flat_map(Vdf::values)
        .filter_map(|entry| entry.get("path")?.text())
        .map(PathBuf::from);
    std::iter::once(steam_root.to_path_buf())
        .chain(libraries)
        .find_map(|library| {
            let steamapps = library.join("steamapps");
            let manifest = read_vdf(&steamapps.join(format!("appmanifest_{STELLARIS_APP_ID}.acf")));
            let folder = manifest
                .get("appstate")
                .and_then(|state| state.get("installdir")?.text())
                .filter(|folder| !folder.is_empty())
                .unwrap_or("Stellaris");
            let game = steamapps.join("common").join(folder);
            is_game_root(&game).then_some(game)
        })
}

#[cfg(windows)]
fn registry_text(root: winreg::HKEY, key: &str, name: &str) -> Option<String> {
    winreg::RegKey::predef(root)
        .open_subkey(key)
        .ok()?
        .get_value(name)
        .ok()
}

#[cfg(windows)]
fn steam_roots(_home: &Path) -> Vec<PathBuf> {
    use winreg::enums::{HKEY_CURRENT_USER, HKEY_LOCAL_MACHINE};
    let registry = [
        registry_text(HKEY_CURRENT_USER, r"Software\Valve\Steam", "SteamPath"),
        registry_text(
            HKEY_LOCAL_MACHINE,
            r"SOFTWARE\WOW6432Node\Valve\Steam",
            "InstallPath",
        ),
    ];
    let program_files = [
        ("ProgramFiles(x86)", r"C:\Program Files (x86)"),
        ("ProgramFiles", r"C:\Program Files"),
    ]
    .map(|(variable, default)| {
        std::env::var_os(variable)
            .map_or_else(|| PathBuf::from(default), PathBuf::from)
            .join("Steam")
    });
    registry
        .into_iter()
        .flatten()
        .map(PathBuf::from)
        .chain(program_files)
        .collect()
}

#[cfg(target_os = "macos")]
fn steam_roots(home: &Path) -> Vec<PathBuf> {
    vec![
        home.join("Library")
            .join("Application Support")
            .join("Steam"),
    ]
}

#[cfg(not(any(windows, target_os = "macos")))]
fn steam_roots(home: &Path) -> Vec<PathBuf> {
    vec![
        home.join(".steam").join("steam"),
        home.join(".local").join("share").join("Steam"),
        home.join(".var/app/com.valvesoftware.Steam/.local/share/Steam"),
    ]
}

/// The game folders GOG Galaxy registered for Stellaris: one key per game, with gameName and path.
#[cfg(windows)]
fn gog_folders() -> Vec<PathBuf> {
    let Ok(games) = winreg::RegKey::predef(winreg::enums::HKEY_LOCAL_MACHINE)
        .open_subkey(r"SOFTWARE\WOW6432Node\GOG.com\Games")
    else {
        return Vec::new();
    };
    games
        .enum_keys()
        .flatten()
        .filter_map(|name| games.open_subkey(name).ok())
        .filter(|game| {
            game.get_value::<String, _>("gameName")
                .is_ok_and(|title| title == "Stellaris")
        })
        .filter_map(|game| game.get_value::<String, _>("path").ok().map(PathBuf::from))
        .collect()
}

#[cfg(not(windows))]
fn gog_folders() -> Vec<PathBuf> {
    Vec::new()
}

pub struct Game {
    pub path: PathBuf,
    pub source: &'static str,
}

/// Finds the Stellaris installation: STELLARIS_GAME_ROOT, then the Steam libraries, then GOG Galaxy.
pub fn find_game(home: &Path) -> Option<Game> {
    let variable = std::env::var_os("STELLARIS_GAME_ROOT")
        .map(|folder| ("STELLARIS_GAME_ROOT", PathBuf::from(folder)));
    let steam = steam_roots(home)
        .into_iter()
        .filter_map(|root| steam_game(&root))
        .map(|game| ("Steam", game));
    let gog = gog_folders().into_iter().map(|folder| ("GOG", folder));
    variable
        .into_iter()
        .chain(steam)
        .chain(gog)
        .find(|(_, folder)| is_game_root(folder))
        .map(|(source, folder)| Game {
            // The canonical path gives one spelling per folder, so the data fingerprint does not depend on the source.
            path: dunce::canonicalize(&folder).unwrap_or(folder),
            source,
        })
}

/// The folder where the game keeps dlc_load.json, mods and saved empire designs.
pub fn default_user_dir(documents: &Path, home: &Path) -> PathBuf {
    let base = if cfg!(target_os = "linux") {
        home.join(".local").join("share")
    } else {
        documents.to_path_buf()
    };
    base.join("Paradox Interactive").join("Stellaris")
}

#[cfg(test)]
mod tests {
    use super::*;

    fn write(file: &Path, text: &str) {
        fs::create_dir_all(file.parent().unwrap()).unwrap();
        fs::write(file, text).unwrap();
    }

    #[test]
    fn finds_stellaris_in_a_second_steam_library_in_the_folder_its_app_manifest_names() {
        let temp = tempfile::tempdir().unwrap();
        let steam = temp.path().join("Steam");
        let library = temp.path().join("Games").join("SteamLibrary");
        // Steam writes Windows paths in its VDF files with doubled backslashes.
        let vdf_path = |folder: &Path| folder.display().to_string().replace('\\', r"\\");
        write(
            &steam.join("steamapps").join("libraryfolders.vdf"),
            &format!(
                "\"libraryfolders\"\n{{\n\t\"0\"\n\t{{\n\t\t\"path\"\t\t\"{}\"\n\t\t\"apps\"\n\t\t{{\n\t\t\t\"730\"\t\t\"73932997971\"\n\t\t}}\n\t}}\n\
                 \t\"1\"\n\t{{\n\t\t\"path\"\t\t\"{}\"\n\t\t\"apps\"\n\t\t{{\n\t\t\t\"281990\"\t\t\"31516277052\"\n\t\t}}\n\t}}\n}}\n",
                vdf_path(&steam),
                vdf_path(&library)
            ),
        );
        write(
            &library.join("steamapps").join("appmanifest_281990.acf"),
            "\"AppState\"\n{\n\t\"appid\"\t\t\"281990\"\n\t\"name\"\t\t\"Stellaris\"\n\t\"installdir\"\t\t\"Stellaris Beta\"\n}\n",
        );
        let game = library
            .join("steamapps")
            .join("common")
            .join("Stellaris Beta");
        fs::create_dir_all(game.join("common").join("pop_jobs")).unwrap();

        assert_eq!(steam_game(&steam), Some(game));
    }
}
