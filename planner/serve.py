"""Serves the planner folder over HTTP with gzip and browser caching.

Usage: python planner/serve.py [--port 8765] [--bind 127.0.0.1]
"""

import argparse
import email.utils
import gzip
import io
import os
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlsplit

ROOT = os.path.dirname(os.path.abspath(__file__))
COMPRESSIBLE = {".html", ".js", ".css", ".svg", ".json"}
YEAR = "public, max-age=31536000, immutable"
DAY = "public, max-age=86400"

# (path, mtime_ns) -> gzip bytes.
_gzip_cache: dict[tuple[str, int], bytes] = {}


class Handler(SimpleHTTPRequestHandler):
    protocol_version = "HTTP/1.1"

    def end_headers(self):
        url = urlsplit(self.path)
        if "v=" in url.query:
            cache = YEAR  # index.html bumps ?v= whenever the file changes.
        elif url.path.startswith("/icons/"):
            cache = DAY
        else:
            cache = "no-cache"
        self.send_header("Cache-Control", cache)
        super().end_headers()

    def send_head(self):
        path = self.translate_path(self.path)
        if (
            os.path.splitext(path)[1] not in COMPRESSIBLE
            or "gzip" not in self.headers.get("Accept-Encoding", "")
            or not os.path.isfile(path)
        ):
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

        key = (path, st.st_mtime_ns)
        body = _gzip_cache.get(key)
        if body is None:
            with open(path, "rb") as f:
                body = gzip.compress(f.read(), compresslevel=6)
            _gzip_cache[key] = body

        self.send_response(200)
        self.send_header("Content-Type", self.guess_type(path))
        self.send_header("Content-Encoding", "gzip")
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
