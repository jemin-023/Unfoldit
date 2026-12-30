"""Runs the test publisher on this PC only, at 127.0.0.1:8765, with what is installed already.

Every request goes through the real API. Only GET is answered, and only for the public update paths.
"""

from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app, follow_redirects=False)


class Handler(BaseHTTPRequestHandler):
    def do_GET(self) -> None:
        r = client.get(self.path, headers={"X-Installation": self.headers.get("X-Installation", "")}) if self.path.startswith("/v1/") else None
        status, body = (r.status_code, r.content) if r is not None else (404, b"")
        self.send_response(status)
        self.send_header("Content-Type", r.headers.get("content-type", "application/json") if r is not None else "application/json")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def log_message(self, *args) -> None:
        print(self.path, args[1] if len(args) > 1 else "", flush=True)


if __name__ == "__main__":
    print("Test publisher: http://127.0.0.1:8765 (Ctrl+C stops it)", flush=True)
    ThreadingHTTPServer(("127.0.0.1", 8765), Handler).serve_forever()
