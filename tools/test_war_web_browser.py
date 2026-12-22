"""Phase 3B real Chromium acceptance. Controlled faults never reach production UI."""
import argparse
import contextlib
import functools
import http.server
import json
import subprocess
import tempfile
import threading
from pathlib import Path

from playwright.sync_api import sync_playwright, expect
from reportlab.lib.utils import ImageReader
from reportlab.pdfgen import canvas

ROOT = Path(__file__).resolve().parents[1]
SCENARIO = json.loads((ROOT / "game/war/scenarios/scenario-01/scenario.json").read_text())
RUNTIME = (ROOT / "game/war/round.mjs").read_text()
DIGEST = "8c0a97fb947520b586a030a5b5bc9a4602b38125baea9768425734964c441231"
RELEASE = "07924bf61c7f1f642ba2996d27c5f80b7ff8c03a"


class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


@contextlib.contextmanager
def serve():
    server = http.server.ThreadingHTTPServer(
        ("127.0.0.1", 0), functools.partial(QuietHandler, directory=str(ROOT))
    )
    thread = threading.Thread(target=server.serve_forever, daemon=True)
    thread.start()
    try:
        yield f"http://127.0.0.1:{server.server_port}/"
    finally:
        server.shutdown()
        server.server_close()
        thread.join()


def open_war(page, url):
    response = page.goto(url)
    assert response and response.ok
    for href in ("the-fountain/", "wretched-demesne/", "dirps/", "wretched-demesne/beta/"):
        link = page.locator(f'a[href="{href}"]')
        expect(link).to_be_visible()
        assert page.request.get(url + href).ok, href
    page.get_by_role("link", name="War · Predict the ace rule / Teaching round").click()
    expect(page).to_have_url(url + "war/")
    expect(page.locator("#status")).to_have_text("Predict a winner before revealing.")
    assert page.evaluate("isSecureContext && !!crypto.subtle")
    expect(page.locator("#reveal")).to_be_disabled()
    expect(page.locator("#result")).to_be_hidden()


def layout(page):
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    for target in page.locator("fieldset label, .controls button").all():
        box = target.bounding_box()
        assert box and box["height"] >= 44 and box["width"] >= 44, box
    assert page.locator("#status").evaluate("(e) => parseFloat(getComputedStyle(e).fontSize)") >= 16


def predict(page, player):
    page.get_by_role("radio", name="Player " + player).check()


def reveal(page, player, ranks):
    predict(page, player)
    page.locator("#reveal").click()
    expect(page.locator("#winner")).to_have_text(f"Player {player} wins.")
    expect(page.locator("#prediction-result")).to_contain_text("Correct!")
    facts = json.loads(page.locator("#facts").text_content())
    assert facts["result"] == {"ok": True, "winner": player}
    assert [item["comparisonRank"] for item in facts["reveals"]] == ranks
    assert [(item["owner"], item["card"]["source_ref"]) for item in facts["reveals"]] == [
        ("A", "cards:ace-of-clubs"), ("B", "cards:king-of-clubs")]
    assert facts["reveals"][0]["card"]["rank_order"] == 1
    assert facts["payloadSha256"] == DIGEST and facts["release"] == RELEASE
    assert facts["provenance"]["lineage"]["selection"][0] == "cards:ace-of-clubs"
    assert facts["provenance"]["lineage"]["selection"][3] == "cards:king-of-clubs"
    for owner, glyph, rank in zip(("A", "B"), ("A♣", "K♣"), ranks):
        card = page.locator(f'.playing-card[data-owner="{owner}"]')
        expect(card).to_contain_text(glyph)
        expect(card).to_contain_text(f"Comparison rank: {rank}")
    expect(page.locator("#reason")).to_contain_text("comparison rank")
    layout(page)
    return facts


def invariant(facts):
    return {key: value for key, value in facts.items() if key not in ("policy", "result", "reveals")}, [
        (item["owner"], item["card"]) for item in facts["reveals"]]


def capture(page, folder, images, title):
    path = folder / f"{len(images):02}.png"
    page.screenshot(path=str(path), full_page=True)
    images.append((title, path))


def failure(page, code, diagnostic):
    predict(page, "A")
    page.locator("#reveal").click()
    expect(page.locator("#status")).to_contain_text(diagnostic)
    expect(page.locator("#result")).to_be_hidden()
    expect(page.locator("#winner")).to_have_text("")
    expect(page.locator("#previous")).to_have_text("")
    expect(page.locator("#cards")).to_be_empty()
    assert page.evaluate("window.__warCalls.at(-1).trace.result.code") == code
    layout(page)


def browser_context(browser, width, height):
    return browser.new_context(viewport={"width": width, "height": height},
                               has_touch=width == 390, is_mobile=width == 390,
                               device_scale_factor=1)


def run(browser, url, width, height, folder, images):
    size = f"{width}x{height}"
    # Normal path: no mocks, network interception, test globals or altered modules.
    with browser_context(browser, width, height) as context:
        page = context.new_page()
        errors = []
        page.on("pageerror", lambda error: errors.append(str(error)))
        page.on("console", lambda msg: errors.append(msg.text) if msg.type == "error" else None)
        open_war(page, url)
        layout(page)
        capture(page, folder, images, size + " — predict before reveal")
        high = reveal(page, "A", [14, 13])
        assert high["policy"]["id"] == "ace-high"
        capture(page, folder, images, size + " — aces high: A wins")
        page.get_by_role("radio", name="Aces low").check()
        expect(page.locator("#reveal")).to_be_disabled()
        expect(page.locator("#rule")).to_have_text("Aces high")
        low = reveal(page, "B", [1, 13])
        assert low["policy"]["id"] == "ace-low"
        assert invariant(high) == invariant(low)
        expect(page.locator("#previous")).to_contain_text("Player A won.")
        capture(page, folder, images, size + " — aces low: B wins; prior result retained")
        # Second isolated context while first remains on low.
        with browser_context(browser, width, height) as second:
            other = second.new_page()
            open_war(other, url)
            expect(other.get_by_role("radio", name="Aces high")).to_be_checked()
            reveal(other, "A", [14, 13])
            expect(page.locator("#winner")).to_have_text("Player B wins.")
            expect(page.get_by_role("radio", name="Aces low")).to_be_checked()
        page.locator("#reset").click()
        expect(page.locator("#result")).to_be_hidden()
        expect(page.get_by_role("radio", name="Aces high")).to_be_checked()
        expect(page.get_by_role("radio", name="Player A")).not_to_be_checked()
        expect(page.locator("#reveal")).to_be_disabled()
        capture(page, folder, images, size + " — reset")
        reveal(page, "A", [14, 13])
        assert not errors, errors
        print(f"PASS Chromium {size}: normal entry, existing routes HTTP OK, high A 14/13, low B 1/13, immutable facts, reset, isolated session, touch targets, overflow, console, Web Crypto")

    # Separate controlled test: wrap real runtime export to count calls, capture
    # inputs, and substitute invalid inputs on a later trial in the same session.
    # No application test hook, no change to renderer, no committed runtime edit.
    wrapper = RUNTIME.replace("export async function playRound(", "async function realPlayRound(")
    assert wrapper != RUNTIME
    wrapper += """
window.__warCalls = [];
export async function playRound(bytes, scenario) {
  const input = structuredClone(scenario);
  const mode = window.__warFault;
  const actual = structuredClone(input);
  if (mode === 'missing') delete actual.ranking_policy;
  if (mode === 'invalid') actual.ranking_policy = 'unsupported';
  if (mode === 'tie') actual.reveals[1].source_ref = 'cards:ace-of-hearts';
  if (mode === 'short') actual.reveals.pop();
  if (mode === 'ignore') actual.ranking_policy = 'ace-high';
  if (mode === 'digest') bytes = new Uint8Array([...bytes, 32]);
  const trace = await realPlayRound(bytes, actual);
  window.__warCalls.push({input, trace});
  return trace;
}
"""
    with browser_context(browser, width, height) as context:
        page = context.new_page()
        page.route("**/game/war/round.mjs", lambda route: route.fulfill(
            status=200, content_type="text/javascript", body=wrapper))
        open_war(page, url)
        assert page.evaluate("window.__warCalls.length") == 0
        reveal(page, "A", [14, 13])
        page.get_by_role("radio", name="Aces low").check()
        reveal(page, "B", [1, 13])
        calls = page.evaluate("window.__warCalls")
        assert len(calls) == 2
        assert calls[0]["input"] == SCENARIO
        assert calls[1]["input"] == {**SCENARIO, "ranking_policy": "ace-low"}
        for mode, code, diagnostic in [
            ("missing", "ranking-policy", "Declare ace-high or ace-low"),
            ("invalid", "ranking-policy", "Declare ace-high or ace-low"),
            ("tie", "tie", "Equal ranks"),
            ("short", "insufficient-cards", "Exactly two owned reveals"),
            ("digest", "deck-digest", "Deck differs from pinned"),
        ]:
            page.evaluate("(mode) => window.__warFault = mode", mode)
            failure(page, code, diagnostic)
            capture(page, folder, images, f"{size} — {mode}: diagnostic, no stale winner")
            page.evaluate("window.__warFault = undefined")
            reveal(page, "B", [1, 13])
        assert page.evaluate("window.__warCalls.length") == 12
        # Mutation: force high in the runtime input. The actual low assertion
        # must fail, not merely a hand-written comparison of constants.
        page.evaluate("window.__warFault = 'ignore'")
        predict(page, "B")
        page.locator("#reveal").click()
        expect(page.locator("#winner")).to_have_text("Player A wins.")
        try:
            expect(page.locator("#winner")).to_have_text("Player B wins.", timeout=300)
        except AssertionError:
            print(f"PASS Chromium {size}: ignored-policy mutation fails low-winner regression")
        else:
            raise AssertionError("Ignored ranking policy escaped regression")
        print(f"PASS Chromium {size}: one call/trial, policy-only input change, missing/invalid policy, tie, insufficient cards, bad digest, cleared prior winner, recovery")


def report_pdf(report, images, source, version):
    pdf = canvas.Canvas(str(report))
    for title, image in images:
        width, height = ImageReader(str(image)).getSize()
        # Fit the screenshot to a page with a mobile-readable aspect ratio.
        page_width = 432 if width <= 400 else 820
        scaled_height = height * (page_width - 24) / width
        page_height = scaled_height + 72
        pdf.setPageSize((page_width, page_height))
        pdf.setFont("Helvetica-Bold", 11)
        pdf.drawString(12, page_height - 18, title.replace("—", "-"))
        pdf.setFont("Helvetica", 8)
        pdf.drawString(12, page_height - 33, f"Chromium {version} | {source}")
        pdf.drawImage(str(image), 12, 12, width=page_width - 24, height=scaled_height)
        pdf.showPage()
    pdf.save()


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--report", type=Path, required=True)
    parser.add_argument("--chromium", help="Optional installed executable")
    args = parser.parse_args()
    source = subprocess.check_output(["git", "rev-parse", "HEAD"], cwd=ROOT, text=True).strip()
    with tempfile.TemporaryDirectory() as temp, serve() as url, sync_playwright() as playwright:
        images = []
        browser = playwright.chromium.launch(executable_path=args.chromium)
        try:
            print(f"Chromium {browser.version} | source {source}")
            for width, height in ((390, 844), (1280, 800)):
                run(browser, url, width, height, Path(temp), images)
        finally:
            if images:
                report_pdf(args.report, images, source, browser.version)
            browser.close()


if __name__ == "__main__":
    main()
