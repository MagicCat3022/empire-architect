"""Runs the planner generator or the game designs API for the desktop app.

planner_core generate --out DIR --game-root DIR --user-dir DIR
    Writes data.js, glossary.js, scripts.js and icons/ for the active playset into DIR.
planner_core serve --game-root DIR --user-dir DIR
    Answers the planner's api/ routes on a free localhost port and prints {"port": N}.

With --watch-stdin the process exits when its stdin closes, which happens when the app quits or
crashes.
"""

from __future__ import annotations

import argparse
from contextlib import suppress
from functools import partial
import json
import os
from pathlib import Path
import sys
import threading

REPO = Path(__file__).resolve().parents[2]
# Source runs import the planner modules from the repo. A frozen build bundles them.
sys.path[:0] = [str(REPO / "planner"), str(REPO / "tools" / "wiki_generator")]


def run_generate(args: argparse.Namespace) -> None:
    import generate

    out = args.out.resolve()
    out.mkdir(parents=True, exist_ok=True)
    # generate.py writes every output file under its module-level PLANNER folder.
    generate.PLANNER = out
    sys.argv = ["generate", "--game-root", str(args.game_root), "--user-dir", str(args.user_dir)]
    generate.main()


def run_serve(args: argparse.Namespace) -> None:
    os.environ["STELLARIS_GAME_ROOT"] = str(args.game_root)
    import designs
    import serve

    class ApiHandler(serve.Handler):
        # The app serves the planner files itself and forwards only api/ requests here.
        def send_head(self):
            self.send_error(404)
            return None

    server = serve.Server(
        ("127.0.0.1", 0),
        partial(ApiHandler, directory=str(args.user_dir)),
        args.user_dir / designs.DESIGNS_FILE.name,
        playset=partial(designs.Playset.active, args.user_dir),
    )
    print(json.dumps({"port": server.server_address[1]}), flush=True)
    server.serve_forever()


def exit_when_stdin_closes() -> None:
    # os.read bypasses the sys.stdin buffer, whose lock interpreter shutdown would wait for.
    with suppress(OSError):
        while os.read(0, 4096):
            pass
    os._exit(1)


def main() -> None:
    sys.stdout.reconfigure(line_buffering=True)
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--watch-stdin", action="store_true", help="Exit when stdin closes.")
    commands = parser.add_subparsers(dest="command", required=True)
    for name, run in (("generate", run_generate), ("serve", run_serve)):
        command = commands.add_parser(name)
        command.add_argument("--game-root", type=Path, required=True, help="Stellaris installation folder.")
        command.add_argument("--user-dir", type=Path, required=True, help="Stellaris user folder with dlc_load.json.")
        command.set_defaults(run=run)
    commands.choices["generate"].add_argument("--out", type=Path, required=True, help="Folder for the planner data.")
    args = parser.parse_args()
    if args.watch_stdin:
        threading.Thread(target=exit_when_stdin_closes, daemon=True).start()
    args.run(args)


if __name__ == "__main__":
    main()
