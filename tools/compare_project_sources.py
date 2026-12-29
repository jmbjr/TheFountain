"""Identify missing, extra or stale portable files against a verified checkout."""
import argparse
from pathlib import Path

SOURCE = Path(__file__).resolve().parents[1] / "docs/project"


def differences(reference, copy):
    names = {p.name for folder in (reference, copy) for p in folder.iterdir() if p.is_file()}
    result = []
    for name in sorted(names):
        original, supplied = reference / name, copy / name
        if not original.is_file():
            result.append(f"extra: {name}")
        elif not supplied.is_file():
            result.append(f"missing: {name}")
        elif original.read_bytes() != supplied.read_bytes():
            result.append(f"stale: {name}")
    return result


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("copy", type=Path)
    copy = parser.parse_args().copy
    if not copy.is_dir():
        parser.exit(2, "Portable set unavailable; queue unverified.\n")
    changes = differences(SOURCE, copy)
    print("\n".join(changes) if changes else "All six files match this checkout.")
    raise SystemExit(bool(changes))
