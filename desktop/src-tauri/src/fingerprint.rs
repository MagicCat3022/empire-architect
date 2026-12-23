//! Hashes the game version, the playset and every file of its mods, so the app can tell when the
//! planner data no longer matches what the generator would read.

use sha2::{Digest, Sha256};
use std::fs;
use std::io;
use std::path::{Path, PathBuf};
use std::time::UNIX_EPOCH;

pub struct Fingerprint {
    pub hash: String,
    /// The playset's mod names in load order.
    pub mods: Vec<String>,
    /// The number of mod files read.
    pub files: usize,
}

/// Reads a text file, with invalid UTF-8 replaced, or an empty string when it is missing.
fn read_text(file: &Path) -> String {
    String::from_utf8_lossy(&fs::read(file).unwrap_or_default()).into_owned()
}

/// The quoted value of a `key="value"` line in a mod descriptor.
fn descriptor_value<'a>(descriptor: &'a str, key: &str) -> Option<&'a str> {
    descriptor.lines().find_map(|line| {
        let quoted = line
            .trim_start()
            .strip_prefix(key)?
            .trim_start()
            .strip_prefix('=')?
            .trim_start()
            .strip_prefix('"')?;
        quoted.split_once('"').map(|(value, _)| value)
    })
}

fn list_files(
    folder: &Path,
    relative: &Path,
    files: &mut Vec<(PathBuf, Option<fs::Metadata>)>,
) -> io::Result<()> {
    for entry in fs::read_dir(folder.join(relative))? {
        let entry = entry?;
        let name = relative.join(entry.file_name());
        let kind = entry.file_type()?;
        if kind.is_dir() {
            list_files(folder, &name, files)?;
        } else if kind.is_file() {
            // Steam can remove a file between the listing and this read while it updates a mod.
            files.push((name, entry.metadata().ok()));
        }
    }
    Ok(())
}

fn hash_folder(hash: &mut Sha256, folder: &Path) -> usize {
    let mut files = Vec::new();
    if list_files(folder, Path::new(""), &mut files).is_err() {
        hash.update(b"missing folder\n");
        return 0;
    }
    files.sort_by(|a, b| a.0.cmp(&b.0));
    for (name, metadata) in &files {
        let stamp = metadata.as_ref().map_or_else(
            || "missing".to_owned(),
            |metadata| {
                let modified = metadata
                    .modified()
                    .ok()
                    .and_then(|time| time.duration_since(UNIX_EPOCH).ok());
                format!(
                    "{}\t{}",
                    metadata.len(),
                    modified.map_or(0, |time| time.as_nanos())
                )
            },
        );
        hash.update(format!("{}\t{stamp}\n", name.display()));
    }
    files.len()
}

/// Fingerprints the planner inputs. `version` identifies the generator, so a changed generator
/// also changes the hash.
pub fn fingerprint(version: &str, game_root: &Path, user_dir: &Path) -> Fingerprint {
    let mut hash = Sha256::new();
    let launcher = read_text(&game_root.join("launcher-settings.json"));
    hash.update(format!("{version}\n{}\n{launcher}\n", game_root.display()));
    let playset = read_text(&user_dir.join("dlc_load.json"));
    hash.update(format!("{}\n{playset}\n", user_dir.display()));
    // The generator reports a broken playset file.
    let enabled: Vec<String> =
        serde_json::from_str::<serde_json::Value>(playset.trim_start_matches('\u{feff}'))
            .ok()
            .and_then(|playset| playset.get("enabled_mods")?.as_array().cloned())
            .unwrap_or_default()
            .into_iter()
            .filter_map(|entry| entry.as_str().map(str::to_owned))
            .collect();
    let mut mods = Vec::new();
    let mut files = 0;
    for entry in enabled {
        let descriptor = read_text(&user_dir.join(&entry));
        hash.update(format!("{entry}\n{descriptor}\n"));
        mods.push(
            descriptor_value(&descriptor, "name")
                .unwrap_or(&entry)
                .to_owned(),
        );
        if let Some(folder) = descriptor_value(&descriptor, "path") {
            files += hash_folder(&mut hash, &user_dir.join(folder));
        }
    }
    Fingerprint {
        hash: format!("{:x}", hash.finalize()),
        mods,
        files,
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    struct Playset {
        _temp: tempfile::TempDir,
        game_root: PathBuf,
        user_dir: PathBuf,
        civics: PathBuf,
        dlc_load: PathBuf,
    }

    impl Playset {
        fn hash(&self) -> String {
            fingerprint("1", &self.game_root, &self.user_dir).hash
        }
    }

    /// A game folder and a user folder whose playset holds two mods, one with a file in a subfolder.
    fn playset() -> Playset {
        let temp = tempfile::tempdir().unwrap();
        let game_root = temp.path().join("Stellaris");
        let user_dir = temp.path().join("user");
        let mods = temp.path().join("workshop");
        fs::create_dir_all(&game_root).unwrap();
        fs::write(
            game_root.join("launcher-settings.json"),
            r#"{"rawVersion": "v4.6.2"}"#,
        )
        .unwrap();
        fs::create_dir_all(user_dir.join("mod")).unwrap();
        for (id, file) in [
            ("100", "common/civics/civics.txt"),
            ("200", "descriptor.mod"),
        ] {
            let mod_file = mods.join(id).join(file);
            fs::create_dir_all(mod_file.parent().unwrap()).unwrap();
            fs::write(&mod_file, "civic_a = { }\n").unwrap();
            let folder = mods.join(id).display().to_string().replace('\\', "/");
            fs::write(
                user_dir.join("mod").join(format!("ugc_{id}.mod")),
                format!("name=\"Mod {id}\"\npath=\"{folder}\"\n"),
            )
            .unwrap();
        }
        let dlc_load = user_dir.join("dlc_load.json");
        fs::write(
            &dlc_load,
            r#"{"enabled_mods": ["mod/ugc_100.mod", "mod/ugc_200.mod"], "disabled_dlcs": []}"#,
        )
        .unwrap();
        let civics = mods.join("100").join("common/civics/civics.txt");
        Playset {
            _temp: temp,
            game_root,
            user_dir,
            civics,
            dlc_load,
        }
    }

    #[test]
    fn the_fingerprint_stays_the_same_while_the_game_and_the_playset_stay_the_same() {
        let playset = playset();
        assert_eq!(playset.hash(), playset.hash());
    }

    #[test]
    fn the_fingerprint_changes_when_a_playset_mod_changes_a_file() {
        let playset = playset();
        let before = playset.hash();
        fs::write(
            &playset.civics,
            "civic_a = { potential = { always = no } }\n",
        )
        .unwrap();
        assert_ne!(playset.hash(), before);
    }

    #[test]
    fn the_fingerprint_changes_when_the_playset_drops_a_mod() {
        let playset = playset();
        let before = playset.hash();
        fs::write(
            &playset.dlc_load,
            r#"{"enabled_mods": ["mod/ugc_100.mod"], "disabled_dlcs": []}"#,
        )
        .unwrap();
        assert_ne!(playset.hash(), before);
    }

    #[test]
    fn the_fingerprint_changes_when_the_game_updates() {
        let playset = playset();
        let before = playset.hash();
        fs::write(
            playset.game_root.join("launcher-settings.json"),
            r#"{"rawVersion": "v4.7.0"}"#,
        )
        .unwrap();
        assert_ne!(playset.hash(), before);
    }
}
