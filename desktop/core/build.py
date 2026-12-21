"""Prepares the files the Tauri bundle takes from desktop/build.

Usage: python desktop/core/build.py

The script freezes planner_core.py with PyInstaller into desktop/build/core/planner-core/ and
copies the planner's code and styles into desktop/build/planner/. It keeps its own virtual
environment in desktop/build/venv with the pinned requirements, so the system Python needs no
packages.
"""

from __future__ import annotations

from pathlib import Path
import shutil
import subprocess
import sys
import venv

CORE = Path(__file__).resolve().parent
DESKTOP = CORE.parent
REPO = DESKTOP.parent
BUILD = DESKTOP / "build"
VENV = BUILD / "venv"
PYTHON = VENV / ("Scripts/python.exe" if sys.platform == "win32" else "bin/python")
# The generator writes these files into each build folder, and the app serves them from there.
GENERATED = {"data.js", "glossary.js", "scripts.js"}


def run(*args: str | Path) -> None:
    subprocess.run([str(arg) for arg in args], check=True)


def stage_planner() -> None:
    """Copies index.html and the planner's scripts, styles, images and title font, without tests and generated data."""
    target = BUILD / "planner"
    shutil.rmtree(target, ignore_errors=True)
    target.mkdir(parents=True)
    for file in (REPO / "planner").iterdir():
        code = file.name in {"index.html", "OFL-Orbitron.txt"} or file.suffix in {".css", ".js", ".svg", ".ttf"}
        if file.is_file() and code and not file.name.endswith(".test.js") and file.name not in GENERATED:
            shutil.copy2(file, target / file.name)


def main() -> None:
    stage_planner()
    if not PYTHON.exists():
        venv.create(VENV, with_pip=True)
    run(PYTHON, "-m", "pip", "install", "--disable-pip-version-check", "-q", "-r", CORE / "requirements.txt")
    run(
        PYTHON, "-m", "PyInstaller", "--noconfirm", "--clean",
        "--name", "planner-core",
        "--paths", REPO / "planner",
        "--paths", REPO / "tools" / "wiki_generator",
        "--exclude-module", "tkinter",
        "--distpath", BUILD / "core",
        "--workpath", BUILD / "pyinstaller",
        "--specpath", BUILD,
        CORE / "planner_core.py",
    )


if __name__ == "__main__":
    main()
