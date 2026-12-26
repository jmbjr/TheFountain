"""ST2B A. Manual, credential-free origin review. Never imported by a game client."""
import hashlib
import re
import sys
import time
from datetime import datetime, timezone
from http.client import HTTPException
from pathlib import Path
from urllib.error import HTTPError
from urllib.request import HTTPRedirectHandler, Request, build_opener

API = "https://api.spacetraders.io/v2/"
LOCAL = "http://127.0.0.1:8000"
PROBE = Path(__file__).resolve().parents[1] / "game/spacetraders/origin-check"
ST2A_DIGEST = "3f4eb1b65848675f48b6de861cb77bea0b0ee01e88e45a0bef5981eebc0ff59d"
# Same bounded first page as the sample. The ship symbol is wholly invented.
READS = (
    ("get-my-agent", "my/agent"),
    ("get-my-ships", "my/ships?page=1&limit=2"),
    ("get-contracts", "my/contracts?page=1&limit=2"),
    ("get-my-ship", "my/ships/PREFLIGHT-1"),
)


class StopRedirect(HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        return None


class CheckFailed(Exception):
    """Carries only a fixed, public-safe failure category."""


def require(ok, category):
    if not ok:
        raise CheckFailed(category)


def check_origin(origin):
    # Exact production hostname formats considered in this review. No ports,
    # paths, userinfo, custom domains, Pages project paths or preview aliases.
    label = r"[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?"
    valid = re.fullmatch(rf"https://{label}\.(pages\.dev|netlify\.app)", origin)
    require(valid and "--" not in origin, "expected a reviewed dedicated HTTPS hostname")


def response_for(request, opener):
    # HTTPError retains 404 bytes and 3xx without following Location. The
    # caller inspects only the fields it needs and always closes the response.
    try:
        return opener.open(request, timeout=12)
    except HTTPError as response:
        return response


def cors_verdict(status, headers, origin):
    require(200 <= status < 300, "OPTIONS status")
    require(headers.get_all("Access-Control-Allow-Origin", []) in ([origin], ["*"]),
            "allow-origin")
    methods = ",".join(headers.get_all("Access-Control-Allow-Methods", [])).split(",")
    require("GET" in [m.strip() for m in methods], "explicit GET")
    names = ",".join(headers.get_all("Access-Control-Allow-Headers", [])).lower().split(",")
    require("authorization" in [n.strip() for n in names], "explicit authorization")


def preflight(origin, opener):
    if origin != LOCAL:
        check_origin(origin)
    headers = {"Origin": origin, "Access-Control-Request-Method": "GET",
               "Access-Control-Request-Headers": "authorization"}
    for index, (operation, path) in enumerate(READS):
        if index:
            time.sleep(1.1)
        req = Request(API + path, method="OPTIONS", headers=headers)
        with response_for(req, opener) as response:
            print(operation, "OPTIONS", response.status, flush=True)
            cors_verdict(response.status, response.headers, origin)
    # Neither a browser nor a live fleet read. Never follow an OPTIONS with GET.


def check_site(origin, opener):
    check_origin(origin)
    # Only the two scriptless pages are served. Verify actual HTML including a
    # genuine missing route. Redirects, SPA fallbacks and injected bytes fail.
    expected = (PROBE / "_headers").read_text().splitlines()[1:]
    for route, file, status in (("/", "index.html", 200),
                                ("/st2b-missing-check", "404.html", 404)):
        with response_for(Request(origin + route, method="GET"), opener) as response:
            print(file, "HTTP", response.status, flush=True)
            require(response.status == status, "document status")
            require(response.headers.get_content_type() == "text/html", "content type")
            require(not response.headers.get_all("Set-Cookie"), "cookie on static response")
            for line in expected:
                name, value = line.strip().split(": ", 1)
                require(response.headers.get_all(name, []) == [value], "header " + name)
            wanted = (PROBE / file).read_bytes()
            require(response.read(len(wanted) + 1) == wanted, "deployed bytes")


def main(args):
    opener = build_opener(StopRedirect())  # no cookie jar or HTTP auth handler
    try:
        if len(args) == 2 and args[0] == "contract":
            data = Path(args[1]).read_bytes()
            require(hashlib.sha256(data).hexdigest() == ST2A_DIGEST, "contract drift")
        elif len(args) == 2 and args[0] in ("preflight", "site"):
            operation, origin = args
            if origin != LOCAL or operation == "site":
                check_origin(origin)
            print(datetime.now(timezone.utc).isoformat(), operation, origin, flush=True)
            if operation == "site":
                check_site(origin, opener)
            else:
                preflight(origin, opener)
        else:
            raise CheckFailed("usage: contract FILE | preflight ORIGIN | site ORIGIN")
    except CheckFailed as error:
        print("STOP", error, file=sys.stderr)
        return 1
    except (OSError, ValueError, HTTPException):
        print("STOP transport or file unavailable", file=sys.stderr)
        return 1
    print("PASS")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
