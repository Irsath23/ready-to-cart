from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.error import URLError
from urllib.request import urlopen
import os
import sys


HOST = "127.0.0.1"
PORT = 8000
ROOT = Path(__file__).resolve().parents[1]


try:
    with urlopen(f"http://{HOST}:{PORT}/index.html", timeout=1) as response:
        if response.headers.get("X-Ready-To-Cart") == "ready":
            print(f"Ready to Cart is running at http://{HOST}:{PORT}/", flush=True)
            sys.exit(0)
        raise SystemExit(f"Port {PORT} is in use by a different local site.")
except URLError:
    pass


class ProjectHandler(SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("X-Ready-To-Cart", "ready")
        super().end_headers()


os.chdir(ROOT)
server = ThreadingHTTPServer((HOST, PORT), ProjectHandler)
print(f"Ready to Cart is running at http://{HOST}:{PORT}/", flush=True)
server.serve_forever()
