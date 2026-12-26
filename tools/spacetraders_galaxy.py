"""Manually collect reset geometry for local use. No keys, jobs or publishing."""
import argparse
from datetime import datetime
from email.utils import parsedate_to_datetime
import json
import math
from pathlib import Path
import re
import time
from urllib.error import HTTPError
from urllib.request import HTTPRedirectHandler, build_opener, Request

API = "https://api.spacetraders.io/v2/"
PAGE = 20


class NoRedirect(HTTPRedirectHandler):
    def redirect_request(self, *args):
        return None


def collect(read, now):
    """Verify stable reset, pagination, membership and coordinates before emitting."""
    status = read("")
    reset = status["resetDate"]
    deadline = datetime.fromisoformat(status["serverResets"]["next"].replace("Z", "+00:00")).timestamp()
    total = status["stats"]["systems"]
    if not re.fullmatch(r"\d{4}-\d\d-\d\d", reset) or type(total) is not int or not 0 < total <= 50000:
        raise ValueError("Invalid universe")
    rows = {}
    for page in range(1, math.ceil(total / PAGE) + 1):
        if now() >= deadline:
            raise ValueError("Reset boundary reached")
        data = read(f"systems?page={page}&limit={PAGE}")
        if (data["meta"] != {"total": total, "page": page, "limit": PAGE} or
                len(data["data"]) != min(PAGE, total - len(rows))):
            raise ValueError("Universe page changed")
        for star in data["data"]:
            symbol, x, y, kind = (star[k] for k in ("symbol", "x", "y", "type"))
            if (not re.fullmatch(r"[A-Z0-9]{1,12}-[A-Z0-9]{1,16}", symbol) or symbol in rows or
                    not re.fullmatch(r"[A-Z0-9_]{1,64}", kind) or
                    any(type(v) is not int or abs(v) > 10**9 for v in (x, y))):
                raise ValueError("Invalid or duplicate system")
            rows[symbol] = [symbol, x, y, kind]
    end = read("")
    if end["resetDate"] != reset or end["stats"]["systems"] != total or now() >= deadline:
        raise ValueError("Universe changed during collection")
    return {"format": 1, "reset": reset, "at": int(now() * 1000), "total": total,
            "stars": sorted(rows.values())}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("output", type=Path, help="New local JSON file outside the checkout")
    parser.add_argument("--module", action="store_true", help="Write a static geometry module for a separately approved release")
    args = parser.parse_args()
    if args.output.resolve().is_relative_to(Path(__file__).resolve().parents[1]) or args.output.exists():
        parser.error("Choose a new file outside the repository")
    opener = build_opener(NoRedirect())
    def read(path):
        for attempt in range(4):
            time.sleep(1.1)
            try:
                with opener.open(Request(API + path, headers={"Accept": "application/json"}), timeout=30) as response:
                    return json.load(response)
            except HTTPError as error:
                if error.code not in (429, 502) or attempt == 3:
                    raise
                after = error.headers.get("Retry-After", "60")
                delay = float(after) if after.replace(".", "", 1).isdigit() else parsedate_to_datetime(after).timestamp() - time.time()
                try:
                    reset = datetime.fromisoformat(error.headers["X-RateLimit-Reset"].replace("Z", "+00:00")).timestamp()
                except (ValueError, AttributeError, KeyError):
                    reset = 0
                time.sleep(max(300 if error.code == 502 else 1, delay, reset - time.time()))
    result = collect(read, time.time)
    with args.output.open("x", encoding="utf-8") as file:
        if args.module:
            file.write("export const resetIndex = ")
        json.dump(result, file, separators=(",", ":"))
        if args.module:
            file.write(";\n")
    print(f"{len(result['stars'])} systems · reset {result['reset']} · {args.output.stat().st_size} bytes")


if __name__ == "__main__":
    main()
