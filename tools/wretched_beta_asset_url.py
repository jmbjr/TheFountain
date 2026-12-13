"""Trusted, repository-specific URL root for new Wretched Beta TTS assets."""
from __future__ import annotations
from urllib.parse import urlsplit

PRODUCTION_ASSET_BASE = "https://jmbjr.github.io/TheFountain/wretched-demesne/beta/tts/assets"

def asset_prefix(base_url: str, short_sha: str) -> str:
    if short_sha != "local" and (len(short_sha) != 12 or any(c not in "0123456789abcdef" for c in short_sha)):
        raise ValueError("Invalid 12-character TTS build SHA")
    base = base_url.rstrip("/")
    parts = urlsplit(base)
    if (parts.scheme != "https" or not parts.hostname or parts.username or parts.password
            or parts.query or parts.fragment or not parts.netloc
            or any(x in {".", ".."} for x in parts.path.split("/"))):
        raise ValueError("TTS asset base must be an HTTPS site path without credentials, query or traversal")
    return f"{base}/{short_sha}/"

def check_asset_urls(urls: set[str], base_url: str, short_sha: str) -> set[str]:
    prefix = asset_prefix(base_url, short_sha)
    files = set()
    for url in urls:
        if not url.startswith(prefix):
            raise ValueError(f"Asset URL outside build namespace: {url}")
        file = url[len(prefix):]
        if not file or not file.endswith(".png") or "/" in file or "?" in file or "#" in file:
            raise ValueError(f"Unsafe or unexpected TTS asset filename: {file}")
        files.add(file)
    return files
