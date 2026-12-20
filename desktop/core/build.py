"""Freezes planner_core.py with PyInstaller into desktop/build/core/planner-core/.

Usage: python desktop/core/build.py

The script keeps its own virtual environment in desktop/build/venv with the pinned requirements,
so the system Python needs no packages.
"""

from __future__ import annotations

from pathlib import Path
import subprocess
import sys
import venv

CORE = Path(__file__).resolve().parent
DESKTOP = CORE.parent
REPO = DESKTOP.parent
BUILD = DESKTOP / "build"
VENV = BUILD / "venv"
PYTHON = VENV / ("Scripts/python.exe" if sys.platform == "win32" else "bin/python")


def run(*args: str | Path) -> None:
    subprocess.run([str(arg) for arg in args], check=True)


def main() -> None:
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
