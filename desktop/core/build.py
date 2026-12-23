"""Prepares the files the Tauri bundle takes from desktop/build.

Usage: python desktop/core/build.py

The script builds the planner's hashed scripts and styles with Node, freezes planner_core.py with
PyInstaller into desktop/build/core/planner-core/, and stages the built page into
desktop/build/planner/. generator-version.txt next to the frozen core identifies the code that makes
the planner data. The script keeps its own virtual environment in desktop/build/venv with the
pinned requirements, so the system Python needs no packages.
"""

from __future__ import annotations

from hashlib import sha256
from modulefinder import ModuleFinder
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


def run(*args: str | Path, cwd: Path | None = None) -> None:
    subprocess.run([str(arg) for arg in args], check=True, cwd=cwd)


def build_assets() -> None:
    node = shutil.which("node")
    if node is None:
        raise SystemExit("Node.js is required to build the planner assets.")
    run(node, "tools/build_assets.mjs", cwd=REPO)


def stage_planner() -> None:
    """Copies the built page, its hashed assets, the icon and the title font, without tests and generated data."""
    target = BUILD / "planner"
    shutil.rmtree(target, ignore_errors=True)
    target.mkdir(parents=True)
    dist = REPO / "planner" / "dist"
    shutil.copytree(dist, target / "dist")
    shutil.copy2(dist / "index.html", target / "index.html")
    for name in ("OFL-Orbitron.txt", "Orbitron.ttf", "favicon.svg"):
        shutil.copy2(REPO / "planner" / name, target / name)


def generator_version() -> str:
    """A hash of every repo file that decides what the planner data holds."""
    finder = ModuleFinder(path=[str(REPO / "planner"), str(REPO / "tools" / "wiki_generator")])
    finder.run_script(str(REPO / "planner" / "generate.py"))
    sources = {Path(module.__file__).resolve() for module in finder.modules.values() if module.__file__}
    sources |= {CORE / "planner_core.py", CORE / "requirements.txt"}
    digest = sha256()
    for name, source in sorted((source.relative_to(REPO).as_posix(), source) for source in sources):
        digest.update(f"{name}\n".encode())
        digest.update(source.read_bytes())
    return digest.hexdigest()


def main() -> None:
    build_assets()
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
    (BUILD / "core" / "planner-core" / "generator-version.txt").write_text(generator_version(), encoding="ascii")


if __name__ == "__main__":
    main()
