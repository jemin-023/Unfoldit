"""Runs everything on this PC: the public updates on 127.0.0.1:8765, the review page on 127.0.0.1:8766, and the worker.

uv run python serve.py            all three
uv run python serve.py --quiet    without the worker, so that no site is asked

Only 8765 may ever be given to a tunnel.
"""

import sys
import threading

import uvicorn

from app import staff_main
from app.backup import purge
from app.db import open_db, writing
from app.main import app as public
from app.publisher import sign_all
from app.signing import load_key
from app.worker import prepare, run


def main() -> None:
    db = open_db()
    prepare(db)
    with writing(db):
        sign_all(db, load_key(), staff_main.revoked())
    db.close()
    end = threading.Event()
    if "--quiet" not in sys.argv:
        threading.Thread(target=run, args=(end.is_set,), daemon=True).start()
    def sweep() -> None:
        while not end.wait(3600):
            purge()

    purge()
    threading.Thread(target=sweep, daemon=True).start()
    # No access log: it would hold addresses of people.
    staff = uvicorn.Server(uvicorn.Config(staff_main.app, host="127.0.0.1", port=8766, log_level="warning", access_log=False))
    staff.install_signal_handlers = lambda: None
    threading.Thread(target=staff.run, daemon=True).start()
    print("Updates: http://127.0.0.1:8765   Review: http://127.0.0.1:8766   (Ctrl+C stops both)", flush=True)
    try:
        uvicorn.run(public, host="127.0.0.1", port=8765, log_level="warning", access_log=False)
    finally:
        end.set()
        staff.should_exit = True


if __name__ == "__main__":
    main()
