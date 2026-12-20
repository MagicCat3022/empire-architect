"""Windows OCR (Windows.Media.Ocr through ocr.ps1) for game tooltip screenshots.

Tooltip text is light and coloured on a dark panel. prepare() takes the brightest channel of
each pixel (red and green text keep full contrast), inverts it to dark text on white, lightens
it with a gamma of 0.7 (thinner strokes keep "g" from reading as "q" and "rn" as "m") and
scales it up, which Windows OCR reads far better than the raw 1x screenshot. On 12 validation
tooltips and their 63 popups this reached 95.0 % of the words localisation predicts and 94.3 %
of OCR words found in the localisation vocabulary, against 93.9 % and 93.8 % at scale 3
without the gamma (2026-12-20).
"""

import json
from pathlib import Path
import subprocess
import tempfile

import numpy as np
from PIL import Image, ImageOps

HERE = Path(__file__).resolve().parent
DEFAULT_SCALE = 2
GAMMA = 0.7


def prepare(image, box=None, scale=DEFAULT_SCALE):
    """Return a grayscale, inverted, lightened, upscaled copy of image (a PIL image or a path)."""
    if not isinstance(image, Image.Image):
        image = Image.open(image)
    image = image.convert("RGB")
    if box:
        x, y, w, h = box
        image = image.crop((x, y, x + w, y + h))
    value = Image.fromarray(np.asarray(image).max(axis=2))
    value = ImageOps.invert(value)
    value = ImageOps.autocontrast(value, cutoff=0.5)
    value = value.point(lambda p: round(255 * (p / 255) ** GAMMA))
    if scale != 1:
        value = value.resize((value.width * scale, value.height * scale), Image.LANCZOS)
    return value


class Ocr:
    """One long-running ocr.ps1 process; recognize() sends a path and reads one JSON line."""

    def __init__(self, language="en-US"):
        self.proc = subprocess.Popen(
            ["powershell", "-NoProfile", "-ExecutionPolicy", "Bypass", "-File", str(HERE / "ocr.ps1"), "-Language", language],
            stdin=subprocess.PIPE, stdout=subprocess.PIPE, text=True, encoding="utf-8", bufsize=1,
        )
        self.tmp = Path(tempfile.mkdtemp(prefix="eac-ocr-"))
        self.count = 0

    def recognize_file(self, path):
        self.proc.stdin.write(str(path) + "\n")
        self.proc.stdin.flush()
        line = self.proc.stdout.readline()
        if not line:
            raise RuntimeError("ocr.ps1 exited")
        return json.loads(line)

    def recognize(self, image, box=None, scale=DEFAULT_SCALE):
        """OCR image (path or PIL image), optionally cropped to box (x, y, w, h).

        Returns {"text", "lines": [{"text", "words": [{"text", "x", "y", "w", "h"}]}]} with word
        boxes in the coordinates of the uncropped, unscaled image.
        """
        prepared = prepare(image, box, scale)
        self.count += 1
        path = self.tmp / f"ocr_{self.count % 64}.png"
        prepared.save(path)
        raw = self.recognize_file(path)
        ox, oy = (box[0], box[1]) if box else (0, 0)
        lines = []
        for line in raw.get("lines") or []:
            words = [
                {
                    "text": word["text"],
                    "x": ox + word["x"] / scale,
                    "y": oy + word["y"] / scale,
                    "w": word["w"] / scale,
                    "h": word["h"] / scale,
                }
                for word in line.get("words") or []
            ]
            lines.append({"text": line["text"], "words": words})
        result = {"text": "\n".join(line["text"] for line in lines), "lines": lines}
        if raw.get("error"):
            result["error"] = raw["error"]
        return result

    def close(self):
        if self.proc.poll() is None:
            self.proc.stdin.close()
            try:
                self.proc.wait(timeout=10)
            except subprocess.TimeoutExpired:
                self.proc.kill()
