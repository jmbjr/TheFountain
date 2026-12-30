"""Exercise build and reporter state transitions through the offline bench UI."""
import json
from xml.etree import ElementTree
from playwright.sync_api import expect


def metadata(svg):
    return json.loads(ElementTree.fromstring(svg).find("{http://www.w3.org/2000/svg}metadata").text)


def preview(page):
    page.locator("#preview").click()
    expect(page.locator("#review")).to_be_visible()
    return page.locator("#payload").text_content()


def save(page, directory):
    svg = preview(page)
    with page.expect_download() as event:
        page.locator("#save").click()
    path = directory / event.value.suggested_filename
    event.value.save_as(path)
    assert path.read_bytes() == svg.encode()
    return path, metadata(svg)


def annotate(page, target, words):
    page.locator(f'[data-target="instance/{target}"]').click()
    page.locator("#words").fill(words)


def history(page, child, parent):
    assert child["id"] == parent["id"]
    assert child["predecessor"] == parent["revision"]
    assert page.evaluate("""async ([child,parent])=>
      (await resolvePredecessor(child,[parent])).report.revision""", [child, parent]) == parent["revision"]


def historical_builds(browser, bench, directory):
    context = browser.new_context(offline=True)
    page = context.new_page()
    page.goto(bench.as_uri())
    labels = ["Advance north", "Step forward north"]
    for original in (0, 1):
        for capture in (False, True):
            page.locator("#build").select_option(index=original)
            page.locator("#begin").click()
            annotate(page, "south", "Original observation")
            path, parent = save(page, directory)
            page.locator("#cancel").click()
            page.locator("#file").set_input_files(path)
            expect(page.locator("#continue")).to_be_visible()
            page.locator("#build").select_option(index=1-original)
            north = page.locator('[data-target="instance/north"]')
            expect(north).to_have_text(labels[1-original])
            page.locator("#continue").click()
            expect(north).to_have_text(labels[original])
            assert page.locator("#build").evaluate("s=>s.selectedIndex") == original
            expect(page.locator("#build")).to_be_disabled()
            # Merely reopening and continuing creates no new revision.
            assert preview(page).encode() == path.read_bytes()
            page.locator("#context").set_checked(capture)
            annotate(page, "north", "Successor observation")
            child_path, child = save(page, directory)
            history(page, child, parent)
            assert child["manifest"] == parent["manifest"]
            assert child["observations"][0] == parent["observations"][0]
            mark = child["observations"][1]["marks"][0]
            assert mark["target"] == "instance/north"
            if capture:
                assert [row["target"] for row in mark["context"]] == [
                    row["target"] for row in parent["manifest"]["presentation"]]
            else:
                assert mark["context"] is None
            page.locator("#cancel").click()
            page.locator("#file").set_input_files(child_path)
            expect(page.locator("#review")).to_be_visible()
            assert page.locator("#payload").text_content().encode() == child_path.read_bytes()
            # Starting fresh on the alternate build must not inherit the old parent.
            page.locator("#build").select_option(index=1-original)
            page.locator("#begin").click()
            annotate(page, "north", "Separate investigation")
            fresh = metadata(preview(page))
            assert fresh["predecessor"] is None and fresh["id"] != parent["id"]
            assert fresh["manifest"]["build"] != parent["manifest"]["build"]
            page.locator("#cancel").click()
    context.close()


def reporter_history(browser, bench, directory):
    context = browser.new_context(offline=True)
    page = context.new_page()
    page.goto(bench.as_uri())
    page.locator("#begin").click()
    page.get_by_text("Optional reporter credit").click()
    annotate(page, "north", "Kept observation")
    page.locator("#add").click()
    versions = []
    for role in (None, "Synthetic author", "Renamed author", None):
        page.locator("#role").fill(role or "")
        if role == "Renamed author":
            page.locator("#edit").click()
            page.locator("#words").fill("Kept under the renamed credit")
            page.locator("#add").click()
        path, report = save(page, directory)
        assert report["role"] == role
        if versions:
            history(page, report, versions[-1][1])
        versions.append((path, report))
        # Undo only affects a pending mark. Discard restores this revision's credit.
        annotate(page, "south", "Pending observation")
        page.locator("#undo").click()
        page.locator("#role").fill("Temporary credit")
        page.locator("#discard").click()
        expect(page.locator("#role")).to_have_value(role or "")
        assert preview(page).encode() == path.read_bytes()
    # Edit the retained observation in the anonymous successor, then reopen history.
    page.locator("#edit").click()
    page.locator("#words").fill("Edited anonymously")
    _, edited = save(page, directory)
    history(page, edited, versions[-1][1])
    assert edited["role"] is None
    assert edited["observations"][0]["id"] == versions[0][1]["observations"][0]["id"]
    page.locator("#cancel").click()
    for path, report in versions:
        page.locator("#file").set_input_files(path)
        expect(page.locator("#continue")).to_be_visible()
        page.locator("#continue").click()
        expect(page.locator("#role")).to_have_value(report["role"] or "")
        assert preview(page).encode() == path.read_bytes()
        page.locator("#cancel").click()
    context.close()
