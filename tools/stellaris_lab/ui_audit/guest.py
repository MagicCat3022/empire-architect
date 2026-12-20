"""Host side of the run_sandbox.py --capture command loop.

The guest polls <lab-root>/ctl/cmd.txt. Each batch is "seq N", command lines, "end"; the guest
runs a new seq once and writes res.txt as "seq N", one result line per command, "end".
Screenshots land in <lab-root>/ctl/shots/<name>.png before the result is written.

Commands (client pixels of the game window): move X Y, click X Y, rclick X Y, mclick X Y,
down X Y, up X Y, wheel X Y DELTA, key VK_HEX, type TEXT, sleep MS, shot NAME [X Y W H],
screen NAME, focus, cursor, windows, logs, mem, quit.
"""

import os
from pathlib import Path
import time


class GuestError(RuntimeError):
    pass


class Guest:
    def __init__(self, lab_root):
        self.ctl = Path(lab_root) / "ctl"
        self.cmd = self.ctl / "cmd.txt"
        self.res = self.ctl / "res.txt"
        self.shots = self.ctl / "shots"
        result = self._read_result()
        self.seq = result[0] if result else 0

    def _read_result(self):
        try:
            text = self.res.read_text(encoding="utf-8")
        except OSError:
            return None
        lines = [line for line in text.splitlines() if line.strip()]
        if len(lines) < 2 or lines[-1] != "end" or not lines[0].startswith("seq "):
            return None
        return int(lines[0][4:]), lines[1:-1]

    def wait_ready(self, timeout=900, alive=None):
        """Wait for the guest's "seq 0 / ready" line; alive() returning False aborts the wait."""
        deadline = time.monotonic() + timeout
        while time.monotonic() < deadline:
            result = self._read_result()
            if result and result[1] and result[1][0].startswith("ready"):
                return result[1][0]
            if alive is not None and not alive():
                raise GuestError("the sandbox run ended before the capture loop was ready")
            time.sleep(0.5)
        raise GuestError(f"the capture loop was not ready after {timeout} s")

    def run(self, lines, timeout=60):
        """Send one batch and return its result lines. Raises GuestError on a command error."""
        self.seq += 1
        payload = f"seq {self.seq}\n" + "\n".join(lines) + "\nend\n"
        # The guest sees a rewritten file at once but a newly created one up to 17 s late.
        with open(self.cmd, "r+b") as handle:
            handle.seek(0)
            handle.write(payload.encode("utf-8"))
            handle.truncate()
            handle.flush()
            os.fsync(handle.fileno())
        deadline = time.monotonic() + timeout
        while time.monotonic() < deadline:
            result = self._read_result()
            if result and result[0] == self.seq:
                errors = [line for line in result[1] if line.startswith("error:")]
                if errors:
                    raise GuestError(f"seq {self.seq}: {errors[0]}")
                return result[1]
            time.sleep(0.015)
        raise GuestError(f"no result for seq {self.seq} after {timeout} s")

    def shot_path(self, name):
        return self.shots / f"{name}.png"
