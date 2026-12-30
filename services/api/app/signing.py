"""The signature on the list of updates. The private key stays outside the repository, and no message ever shows it."""

import base64
import os
import re
from dataclasses import dataclass
from pathlib import Path

from cryptography.hazmat.primitives import hashes, serialization
from cryptography.hazmat.primitives.asymmetric import ec

KEYS = Path.home() / "Android" / "unfoldit-keys"


@dataclass(frozen=True)
class Key:
    name: str
    _private: ec.EllipticCurvePrivateKey

    def sign(self, text: str) -> str:
        return base64.b64encode(self._private.sign(text.encode(), ec.ECDSA(hashes.SHA256()))).decode()

    def public(self) -> str:
        """What the app carries: the public half, as base64 of its DER form."""
        return base64.b64encode(self._private.public_key().public_bytes(serialization.Encoding.DER, serialization.PublicFormat.SubjectPublicKeyInfo)).decode()

    def __repr__(self) -> str:
        return f"Key({self.name})"


def load_key(path: Path | None = None) -> Key:
    """The name of the key is in the file name: feed-k1.pem is k1."""
    path = path or Path(os.environ.get("UNFOLDIT_FEED_KEY") or KEYS / "feed-k1.pem")
    name = re.fullmatch(r"feed-(k\d+)\.pem", path.name)
    if not name:
        raise ValueError("the key file is not named feed-k<number>.pem")
    if os.name == "posix" and path.stat().st_mode & 0o077:
        raise PermissionError("other people on this PC can read the key file")
    private = serialization.load_pem_private_key(path.read_bytes(), password=None)
    if not isinstance(private, ec.EllipticCurvePrivateKey) or not isinstance(private.curve, ec.SECP256R1):
        raise ValueError("not a P-256 key")
    return Key(name[1], private)


def new_key(path: Path) -> Key:
    path.parent.mkdir(parents=True, exist_ok=True)
    pem = ec.generate_private_key(ec.SECP256R1()).private_bytes(serialization.Encoding.PEM, serialization.PrivateFormat.PKCS8, serialization.NoEncryption())
    with os.fdopen(os.open(path, os.O_WRONLY | os.O_CREAT | os.O_EXCL, 0o600), "wb") as f:  # never over an existing one
        f.write(pem)
    return load_key(path)
