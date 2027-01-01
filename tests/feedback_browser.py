"""Offline acceptance. Run with python tests/feedback_browser.py."""
import xml.etree.ElementTree as ET
from feedback_transitions import historical_builds, reporter_history
from feedback_corrections import limits_and_revisions, visual_evidence
import json
import os
from pathlib import Path
import subprocess
import sys
import tempfile
from playwright.sync_api import expect, sync_playwright
from jsonschema import Draft202012Validator
from referencing import Registry, Resource

ROOT = Path(__file__).resolve().parents[1]
CONTRACT = ROOT / "framework/feedback/v2"


def exercise(browser, directory, touch):
    context = browser.new_context(accept_downloads=True, offline=True, has_touch=touch,
                                  viewport={"width": 390 if touch else 1100, "height": 810})
    page = context.new_page()
    external = []
    page.on("request", lambda req: external.append(req.url) if req.url.startswith("http") else None)
    page.goto((directory / "bench.html").as_uri())
    click = lambda locator: locator.tap() if touch else locator.click()
    click(page.locator("#begin"))
    click(page.get_by_role("button", name="Advance north"))
    page.locator("#context").uncheck()
    # The context option is sampled at selection, so replace the pending mark.
    click(page.locator("#undo"))
    click(page.get_by_role("button", name="Advance north"))
    page.locator("#words").fill("Geometry only")
    click(page.locator("#preview"))
    assert page.evaluate("saved.attachments.length") == 0
    assert page.evaluate("saved.observations[0].marks[0].context===null")
    assert "Geometry only · original controls and labels unavailable" in page.locator("#payload").text_content()
    assert "P3\\n2 1" not in page.locator("#payload").text_content()
    click(page.locator("#cancel"))
    click(page.locator("#begin"))
    page.locator("#context").check()
    page.locator("#swatch").check()
    for slot in ("north", "south"):
        click(page.get_by_role("button", name="Advance " + slot))
    page.locator("#board").focus()
    page.keyboard.press("Enter")
    page.locator("#words").fill("Keep both counters visible.")
    click(page.locator("#add"))
    click(page.get_by_role("button", name="Advance north"))
    click(page.locator("#undo"))
    page.locator("#shape").select_option("box")
    click(page.get_by_role("button", name="Advance north"))
    page.locator("#words").fill("Leave room here <please> & keep the label.")
    click(page.locator("#preview"))
    assert page.locator("#count").text_content() == "0"
    assert page.locator("#review").is_visible(), page.locator("#status").text_content()
    with page.expect_download() as download:
        click(page.locator("#save"))
    saved = directory / "report.svg"
    download.value.save_as(saved)
    sheet = context.new_page()
    sheet.goto(saved.as_uri())
    assert sheet.locator("svg title").text_content() == "Feedback document"
    assert sheet.get_by_text("Keep both counters visible.", exact=True).count() == 1
    assert sheet.locator("svg circle").count() == 4
    assert sheet.locator("script, foreignObject, image, a").count() == 0
    sheet.close()
    raw = saved.read_text()
    report = json.loads(ET.fromstring(raw).find("{http://www.w3.org/2000/svg}metadata").text)
    registry = Registry().with_resource("manifest.schema.json", Resource.from_contents(
        json.loads((CONTRACT / "manifest.schema.json").read_text())))
    Draft202012Validator(json.loads((CONTRACT / "report.schema.json").read_text()),
                         registry=registry).validate(report)
    from copy import deepcopy
    invalid_identity = deepcopy(report)
    invalid_identity["observations"][0]["id"] = "control/advance"
    assert not Draft202012Validator(json.loads((CONTRACT / "report.schema.json").read_text()),
                                    registry=registry).is_valid(invalid_identity)
    note = report["observations"][0]
    assert [m["target"] for m in note["marks"]] == ["instance/north", "instance/south", None]
    assert len(report["observations"]) == 2
    assert report["observations"][1]["marks"][0]["shape"] == "box"
    assert report["observations"][1]["words"] == "Leave room here <please> & keep the label."
    assert all(m["attachment"] == report["attachments"][0]["id"] for m in note["marks"])
    click(page.locator("#cancel"))
    page.locator("#build").select_option(index=1)
    click(page.get_by_role("button", name="Step forward north"))
    assert page.locator("#count").text_content() == "1"
    page.reload()
    page.locator("#build").select_option(index=1)
    page.locator("#file").set_input_files(saved)
    page.wait_for_selector("#review:visible")
    assert page.locator("#payload").text_content() == raw
    page.locator("#inspect").select_option("control/advance")
    assert "instance/south" in page.locator("#edges").text_content()
    assert "capability/advance" in page.locator("#edges").text_content()
    assert page.get_by_role("button", name="Advance north").is_visible()
    ledger = page.evaluate("exampleLedger(saved,manifests)")
    Draft202012Validator(json.loads((CONTRACT / "ledger.schema.json").read_text())).validate(ledger)
    assert page.evaluate("""() => {
      try {startReport('authenticated',manifest,[390,810]);return false}
      catch (e) {return e.message.includes('blocked')}
    }""")
    for mutation in [
        "r.version=99", "r.manifest.build='missing'", "r.observations[0].words='Bearer synthetic'",
        "m.target='instance/missing'", "m.attachment='https://invalid.example/pixel'",
        "r.attachments[0].text='unapproved'", "m.capture='raw DOM'", "m.path=[[4,4]]", "r.observations.push(r.observations[0])",
        "r.manifest.edges.push(r.manifest.edges[0])",
    ]:
        # Mutations are fixed test code and never come from a document.
        invalid = page.evaluate("() => {const r=structuredClone(saved),m=r.observations[0].marks[0];" +
                                mutation + ";return documentText(r)}")
        page.evaluate("describe('Waiting for validation')")
        page.locator("#file").set_input_files(dict(name="broken.svg", mimeType="image/svg+xml",
                                                   buffer=invalid.encode()))
        expect(page.locator("#status")).not_to_have_text("Waiting for validation")
        assert page.locator("#payload").text_content() == raw
    assert not external, external
    context.close()



def onboarding_samples(browser, touch):
    """Open the actual archived guide, including both sides of the revision comparison."""
    samples = ROOT / "docs/onboarding/examples"
    context = browser.new_context(offline=True, has_touch=touch,
                                  viewport={"width": 390 if touch else 1100, "height": 810})
    page = context.new_page()
    for name, hits in (("north.svg", 2), ("north-revised.svg", 1)):
        page.goto((samples / "counter-bench.html").as_uri())
        page.locator("#build").select_option(index=1)
        page.locator("#file").set_input_files(samples / name)
        expect(page.locator("#review")).to_be_visible()
        assert page.locator("#payload").text_content() == (samples / name).read_text(encoding="utf8")
        expect(page.locator("#build")).to_have_value("Original")
        page.locator("#inspect").select_option("instance/north")
        edges = page.locator("#edges").text_content()
        assert edges.count("→ selects → instance/north") == hits
        assert "instance/north → instance-of → control/advance" in edges
        page.locator("#inspect").select_option("binding/browser")
        assert "source/6c49ef49" in page.locator("#edges").text_content()
        page.reload()
    context.close()


if __name__ == "__main__":
    with tempfile.TemporaryDirectory() as tmp, sync_playwright() as automation:
        directory = Path(tmp)
        subprocess.run([sys.executable, str(CONTRACT / "build.py"), str(directory / "bench.html")], check=True)
        browser = automation.chromium.launch(executable_path=os.getenv("CHROMIUM_PATH"))
        for touch in (False, True):
            exercise(browser, directory, touch)
            onboarding_samples(browser, touch)
            print("PASS", "390px touch" if touch else "1100px desktop")
        output = Path(os.getenv("FEEDBACK_EVIDENCE_DIR", str(directory)))
        visual_evidence(browser, directory / "bench.html", output)
        limits_and_revisions(browser, directory / "bench.html")
        print("PASS rendered geometry, revision traversal, typed relationships and size recovery")
        historical_builds(browser, directory / "bench.html", directory)
        reporter_history(browser, directory / "bench.html", directory)
        print("PASS historical build continuation and reporter attribution recovery")
        browser.close()
