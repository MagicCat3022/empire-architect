"""Serves the planner folder over HTTP with zstd or gzip and browser caching, and the game's saved
empire designs under /api/.

Usage: python planner/serve.py [--port 8765] [--bind 127.0.0.1] [--designs FILE]

GET /api/designs lists the designs in the designs file. GET /api/design?name=NAME reads one design
as a planner build. POST /api/designs with {"build", "name", "government"} appends the build as a
new design. POST /api/builds with {"saved", "build"} keeps a copy of the page's builds for
tools/empire.js. The API answers only requests to localhost from localhost.
"""

import argparse
import email.utils
import gzip
import hashlib
import io
import ipaddress
import json
import os
import re
import shutil
import struct
import subprocess
import sys
import threading
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from compression import zstd
from pathlib import Path
from urllib.parse import parse_qs, quote, urlsplit

import art
import designs
from eac_wiki.playset import PlaysetError

ROOT = os.path.dirname(os.path.abspath(__file__))
REPO = Path(ROOT).parent
DIST = Path(ROOT) / "dist"
BUILD_SCRIPT = REPO / "tools" / "build_assets.mjs"
COMPRESSIBLE = {".html", ".js", ".css", ".svg", ".json", ".map"}
DAY = "public, max-age=86400"
YEAR = "public, max-age=31536000, immutable"
LOCAL_NAMES = {"localhost", "127.0.0.1", "::1"}
MAX_BODY = 1 << 20

ENCODERS = {
    "zstd": lambda data: zstd.compress(data, level=19),
    "gzip": lambda data: gzip.compress(data, compresslevel=9),
}

# (path, encoding) -> (mtime_ns, compressed bytes).
_cache: dict[tuple[str, str], tuple[int, bytes]] = {}
_assets_lock = threading.Lock()


def source_files() -> list[Path]:
    planner = Path(ROOT)
    files = [planner / "index.html", *(planner.glob("*.css")), *(planner.glob("*.js"))]
    files += [*(planner / "app").glob("*.js"), *(planner / "styles").glob("*.css")]
    keep = {"data.js", "glossary.js", "scripts.js"}
    return [path for path in files if path.is_file() and path.name not in keep and not path.name.endswith(".test.js")]


def assets_stale() -> bool:
    manifest = DIST / "manifest.json"
    if not manifest.is_file() or not (DIST / "index.html").is_file():
        return True
    built = manifest.stat().st_mtime_ns
    return any(path.stat().st_mtime_ns > built for path in source_files())


def ensure_assets() -> None:
    """Rebuilds planner/dist when a source file is newer than the last build."""
    if not assets_stale():
        return
    with _assets_lock:
        if not assets_stale():
            return
        node = shutil.which("node")
        if not node:
            raise RuntimeError("Node.js is required to build the planner assets.")
        result = subprocess.run(
            [node, str(BUILD_SCRIPT)], cwd=REPO, capture_output=True, text=True, encoding="utf-8", errors="replace",
        )
        if result.returncode != 0:
            detail = (result.stderr or result.stdout or "").strip()
            raise RuntimeError(f"planner asset build failed: {detail}")


class Handler(SimpleHTTPRequestHandler):
    protocol_version = "HTTP/1.1"

    def end_headers(self):
        # Hashed build output, copied icons and design pictures stay cached; source files and data revalidate.
        path = urlsplit(self.path).path
        if path.startswith("/dist/") and path != "/dist/index.html":
            cache = YEAR
        elif path.startswith(("/icons/", "/api/art/")):
            cache = DAY
        else:
            cache = "no-cache"
        self.send_header("Cache-Control", cache)
        super().end_headers()

    def translate_path(self, path):
        if urlsplit(path).path in ("/", "/index.html"):
            return str(DIST / "index.html")
        return super().translate_path(path)

    def do_GET(self):
        url = urlsplit(self.path)
        if url.path == "/api/designs":
            return self.api(self.list_designs)
        if url.path.startswith("/api/art/"):
            query = parse_qs(url.query).get("design", [""])[0]
            return self.send_art(url.path.removeprefix("/api/art/"), query)
        if url.path == "/api/design":
            return self.api(lambda: self.read_design(parse_qs(url.query).get("name", [""])[0]))
        super().do_GET()

    def do_POST(self):
        handle = {"/api/designs": self.append_design, "/api/builds": self.keep_builds}.get(urlsplit(self.path).path)
        if not handle:
            return self.send_error(404)
        length = int(self.headers.get("Content-Length") or 0)
        if length > MAX_BODY:
            # The unread body would arrive as the next request on this connection.
            self.close_connection = True
            return self.api(lambda: (413, {"error": "The build is too large."}))
        body = self.rfile.read(length)
        self.api(lambda: handle(body))

    def local(self):
        """True for a request from this machine to a localhost address.

        A tunnel such as Tailscale Funnel connects from this machine too, but sends its public
        host name; a page from another site sends its own origin."""
        if not ipaddress.ip_address(self.client_address[0]).is_loopback:
            return False
        if urlsplit("//" + self.headers.get("Host", "")).hostname not in LOCAL_NAMES:
            return False
        origin = self.headers.get("Origin")
        return origin is None or urlsplit(origin).hostname in LOCAL_NAMES

    def api(self, handle):
        if not self.local():
            status, body = 403, {"error": "The designs API answers only pages opened from localhost."}
        else:
            try:
                status, body = handle()
            except designs.DesignError as exc:
                status, body = 400, {"error": str(exc), "file": str(self.server.designs_file)}
            except PlaysetError as exc:
                status, body = 500, {"error": f"Cannot read the playset: {exc}"}
        data = json.dumps(body, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)

    def read_file(self):
        path = self.server.designs_file
        text = path.read_text(encoding="utf-8-sig", errors="replace") if path.exists() else ""
        return designs.read_designs(text)

    def list_designs(self):
        """Every design of the file, newest first: the game adds a new design at the end."""
        found = [{**designs.summary(design), "art": art_urls(design)} for design in reversed(self.read_file())]
        return 200, {"file": str(self.server.designs_file), "designs": found}

    def send_art(self, kind, name):
        """One picture of a design, drawn from the playset's files on first request."""
        if not self.local():
            return self.send_error(403)
        try:
            found = next((design for design in self.read_file() if design.name == name), None)
            inputs = designs.appearance(found).get(kind) if found else None
            picture = self.server.picture(kind, inputs) if inputs else None
        except (designs.DesignError, PlaysetError) as exc:
            self.log_error("%s", exc)
            picture = None
        if picture is None:
            return self.send_error(404)
        self.send_response(200)
        self.send_header("Content-Type", "image/webp")
        self.send_header("Content-Length", str(len(picture)))
        self.end_headers()
        self.wfile.write(picture)

    def read_design(self, name):
        found = next((design for design in self.read_file() if design.name == name), None)
        if found is None:
            return 404, {"error": f'The designs file has no design named "{name}".'}
        return 200, {"build": designs.to_build(found, self.server.playset().climates)}

    def append_design(self, body):
        if self.headers.get_content_type() != "application/json":
            return 415, {"error": "Send the build as application/json."}
        try:
            data = json.loads(body)
        except (UnicodeDecodeError, json.JSONDecodeError):
            return 400, {"error": "The request is not JSON."}
        if not isinstance(data, dict) or not isinstance(data.get("name"), str) or not isinstance(data.get("government", ""), str):
            return 400, {"error": "Send an object with a build, a name and a government."}
        result = designs.append(self.server.designs_file, data.get("build"), data["name"], self.server.playset(), data.get("government", ""))
        return 200, result

    def keep_builds(self, body):
        if self.headers.get_content_type() != "application/json":
            return 415, {"error": "Send the builds as application/json."}
        try:
            data = json.loads(body)
        except (UnicodeDecodeError, json.JSONDecodeError):
            return 400, {"error": "The request is not JSON."}
        if not isinstance(data, dict) or not isinstance(data.get("build"), dict) or not isinstance(data.get("saved"), list):
            return 400, {"error": "Send an object with a build and a list of saved builds."}
        # A browser stores builds apart for each address.
        file = self.server.builds_dir / f"{re.sub(r'[^0-9a-z.]+', '-', self.headers['Host'].lower())}.json"
        # The file time tells when the builds changed, so opening the page leaves it alone.
        if not file.exists() or file.read_bytes() != body:
            file.parent.mkdir(parents=True, exist_ok=True)
            temp = file.with_suffix(f".{threading.get_ident()}.tmp")
            temp.write_bytes(body)
            temp.replace(file)
        return 200, {}

    def send_head(self):
        try:
            ensure_assets()
        except RuntimeError as exc:
            self.log_error("%s", exc)
            self.send_error(500, "Asset build failed", str(exc))
            return None
        path = self.translate_path(self.path)
        accepted = {t.split(";")[0].strip() for t in self.headers.get("Accept-Encoding", "").split(",")}
        encoding = next((e for e in ENCODERS if e in accepted), None)
        if encoding is None or os.path.splitext(path)[1] not in COMPRESSIBLE or not os.path.isfile(path):
            return super().send_head()

        st = os.stat(path)
        since = self.headers.get("If-Modified-Since")
        if since and "If-None-Match" not in self.headers:
            try:
                if int(st.st_mtime) <= email.utils.parsedate_to_datetime(since).timestamp():
                    self.send_response(304)
                    self.send_header("Vary", "Accept-Encoding")
                    self.end_headers()
                    return None
            except (TypeError, ValueError):
                pass

        key = (path, encoding)
        cached = _cache.get(key)
        if cached is None or cached[0] != st.st_mtime_ns:
            with open(path, "rb") as f:
                cached = _cache[key] = (st.st_mtime_ns, ENCODERS[encoding](f.read()))
        body = cached[1]

        self.send_response(200)
        self.send_header("Content-Type", self.guess_type(path))
        self.send_header("Content-Encoding", encoding)
        self.send_header("Vary", "Accept-Encoding")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Last-Modified", self.date_time_string(int(st.st_mtime)))
        self.end_headers()
        return io.BytesIO(body)


def art_urls(design: designs.Design) -> dict[str, str]:
    """The address of each picture, which changes when what it is drawn from changes."""
    return {
        kind: f"api/art/{kind}?design={quote(design.name, safe='')}&v={hashlib.sha1(repr(inputs).encode()).hexdigest()[:10]}"
        for kind, inputs in designs.appearance(design).items()
    }


class Server(ThreadingHTTPServer):
    # Funnel opens many backend connections at once; the socketserver default backlog is 5.
    request_queue_size = 256

    def __init__(self, address, handler, designs_file: Path, playset=designs.Playset.active, builds_dir: Path = designs.PLANNER_BUILDS):
        super().__init__(address, handler)
        self.designs_file = designs_file
        self.builds_dir = builds_dir
        self._read_playset = playset
        self._playset = None
        self._playset_lock = threading.Lock()
        self._art = None
        # (kind, inputs) -> WebP bytes, or None for a picture the files cannot make.
        self._pictures: dict[tuple, bytes | None] = {}
        self._art_lock = threading.Lock()

    def picture(self, kind: str, inputs: tuple) -> bytes | None:
        """The WebP of an `art.Art` picture, drawn once."""
        # A drawn picture is served while another one is being drawn.
        if (kind, inputs) in self._pictures:
            return self._pictures[kind, inputs]
        with self._art_lock:
            if (kind, inputs) not in self._pictures:
                if self._art is None:
                    self._art = art.Art(self.playset().files)
                try:
                    image = getattr(self._art, kind)(*inputs)
                except (OSError, ValueError, KeyError, IndexError, struct.error) as exc:
                    print(f"Cannot draw the {kind} {inputs}: {exc}", file=sys.stderr, flush=True)
                    image = None
                buffer = io.BytesIO()
                if image:
                    image.save(buffer, "WEBP", quality=90, method=4)
                self._pictures[kind, inputs] = buffer.getvalue() or None
            return self._pictures[kind, inputs]

    def playset(self) -> designs.Playset:
        """The playset, by default the active one in the Stellaris user folder, read on first use."""
        with self._playset_lock:
            if self._playset is None:
                self._playset = self._read_playset()
            return self._playset


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--port", type=int, default=8765)
    parser.add_argument("--bind", default="127.0.0.1")
    parser.add_argument("--designs", type=Path, default=designs.DESIGNS_FILE,
                        help="The game's saved empire designs file (default: %(default)s).")
    args = parser.parse_args()
    try:
        ensure_assets()
    except RuntimeError as exc:
        print(exc, file=sys.stderr)
        raise SystemExit(1) from exc
    with Server((args.bind, args.port), partial(Handler, directory=ROOT), args.designs) as server:
        print(f"Serving {ROOT} on http://{args.bind}:{args.port}/ with designs from {args.designs}", flush=True)
        server.serve_forever()


if __name__ == "__main__":
    main()
