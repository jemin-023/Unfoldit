"""Runs everything on this PC: the public updates on 127.0.0.1:8765, the review page on 127.0.0.1:8766, and the worker.

uv run python serve.py            all three
uv run python serve.py --quiet    without the worker, so that no site is asked
uv run python serve.py --assistant    also read-only public records for an assistant on this PC, on 127.0.0.1:8767
uv run python serve.py --agent    only the agent gateway on 127.0.0.1:8768

Only 8765 and the standalone 8768 agent gateway may be given to a tunnel.
"""

import sys
import threading

import uvicorn

def main() -> None:
    if "--agent" in sys.argv:
        from app.agent_main import app as agent

        if agent.state.missing:
            print("AI is not set up. The gateway runs and refuses every request, because:\n  " + "\n  ".join(agent.state.missing), flush=True)
        else:
            print("AI gateway: http://127.0.0.1:8768   (Ctrl+C stops it)", flush=True)
            print("Private papers: " + ("allowed, each after a yes on the phone" if agent.state.private else "refused, AGENT_PRIVATE is not on"), flush=True)
            print("Web search: " + ("on" if agent.state.search else "off, TAVILY_API_KEY is empty"), flush=True)
        uvicorn.run(agent, host="127.0.0.1", port=8768, log_level="warning", access_log=False, proxy_headers=False)
        return
    from app import staff_main
    from app.agent.notices import from_settings
    from app.backup import purge
    from app.db import open_db, writing
    from app.main import app as public
    from app.publisher import sign_all
    from app.signing import load_key
    from app.worker import prepare, run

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
    if "--assistant" in sys.argv:
        from app.assistant_main import app as assistant

        helper = uvicorn.Server(uvicorn.Config(assistant, host="127.0.0.1", port=8767, log_level="warning", access_log=False))
        helper.install_signal_handlers = lambda: None
        threading.Thread(target=helper.run, daemon=True).start()
        print("Assistants: http://127.0.0.1:8767/mcp   (public records, read only)", flush=True)
    print("AI reading of changed public notices: " + ("on" if from_settings() else "off"), flush=True)
    print("Updates: http://127.0.0.1:8765   Review: http://127.0.0.1:8766   (Ctrl+C stops both)", flush=True)
    try:
        uvicorn.run(public, host="127.0.0.1", port=8765, log_level="warning", access_log=False)
    finally:
        end.set()
        staff.should_exit = True


if __name__ == "__main__":
    main()
