"""Makes a key for signing updates, outside the repository, and prints only its public half.

cd services/api && uv run python ../../scripts/new-feed-key.py k1
"""

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "services" / "api"))
from app.signing import KEYS, new_key  # noqa: E402

name = sys.argv[1]
folder = Path(sys.argv[2]) if len(sys.argv) > 2 else KEYS
try:
    key = new_key(folder / f"feed-{name}.pem")
except FileExistsError:
    sys.exit(f"{name} exists already and was not touched")
print(key.name, key.public())
