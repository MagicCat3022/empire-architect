"""Serves the planner folder over HTTP with zstd or gzip and browser caching.

Usage: python planner/serve.py [--port 8765] [--bind 127.0.0.1]
"""

import argparse
import email.utils
import gzip
import io
import os
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from compression import zstd
from urllib.parse import urlsplit

ROOT = os.path.dirname(os.path.abspath(__file__))
COMPRESSIBLE = {".html", ".js", ".css", ".svg", ".json"}
DAY = "public, max-age=86400"

ENCODERS = {
    "zstd": lambda data: zstd.compress(data, level=19),
    "gzip": lambda data: gzip.compress(data, compresslevel=9),
}

# (path, encoding) -> (mtime_ns, compressed bytes).
_cache: dict[tuple[str, str], tuple[int, bytes]] = {}


class Handler(SimpleHTTPRequestHandler):
    protocol_version = "HTTP/1.1"

    def end_headers(self):
        # Code and data revalidate on every load, since the server serves the working tree.
        icon = urlsplit(self.path).path.startswith("/icons/")
        self.send_header("Cache-Control", DAY if icon else "no-cache")
        super().end_headers()

    def send_head(self):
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


class Server(ThreadingHTTPServer):
    # Funnel opens many backend connections at once; the socketserver default backlog is 5.
    request_queue_size = 256


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--port", type=int, default=8765)
    parser.add_argument("--bind", default="127.0.0.1")
    args = parser.parse_args()
    with Server((args.bind, args.port), partial(Handler, directory=ROOT)) as server:
        print(f"Serving {ROOT} on http://{args.bind}:{args.port}/", flush=True)
        server.serve_forever()


if __name__ == "__main__":
    main()
