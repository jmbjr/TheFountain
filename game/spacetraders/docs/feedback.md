# Galaxy feedback · review guide

Engineering AI for the Integration Lead · [#250](https://github.com/jmbjr/TheFountain/issues/250) · [#231 security baseline](https://github.com/jmbjr/TheFountain/issues/231#spacetraders-security-baseline) · [shared framework](../../../framework/feedback/v2/README.md). Commissioned 30 December 2026. Merged via [#251](https://github.com/jmbjr/TheFountain/pull/251). [Release and physical checks](https://github.com/jmbjr/TheFountain/issues/231#remaining-checks) remain separate. For a first exercise use the [synthetic bench or anonymous route](../../../docs/onboarding/feedback.md). The isolated path below is for separately authorized verification only.

## Take a note

1. On desktop or Android Chrome use **SpaceTraders → Explore the galaxy**. On the separately approved isolated release use **My fleet → ship → Locate ship on map → Zoom out to galaxy**. A local reset index is optional. For a credential-free replay use the synthetic test below.
2. Select a star, then scroll the interesting part into view. Tap **Feedback** at the bottom right. The dark view is a reconstruction of registered, visible public elements. Normal controls are inert. Click or tap for a pin, or choose Arrow, Box or Draw and drag. The arrow selects at its tip, other tools at the starting point. Use multiple marks for relationships. Keyboard users can Tab to the board, move with arrows (Shift for fine steps) and press Enter to pin. Undo removes the last mark. Cancel or Escape drops only the pending edit.
3. Type or use the ordinary Android keyboard microphone in Observation. The application never opens a microphone. The keyboard provider’s own settings apply. Omit credentials, personal details and private fleet information. For a general request, skip the pin. For a missing button, mark the intended gap and explain what is missing. **Keep note** returns to the chart.
4. Zoom and pan, mark a star, create a layer and mark its visibility switch. Keep a general layout note and a second note on the same switch. Turn off **Refresh when I return**, rotate or resize, switch tabs and return. On the isolated origin use **Revalidate fleet** when required. Public geometry may remain available before private overlays return.
5. From a new empty feedback entry, **Review** lists notes in order. Edit a note against its own frozen view, remove an extra note, then **Preview export**. Inspect every panel, the engineering selector and **Exact file contents**. **Download SVG** requests one local file. Repeat it on the same preview for identical bytes and revision. The browser controls completion, naming and duplicate prompts. Check Downloads before closing. Open the SVG directly in a browser. If the Android viewer cannot display SVG, return to the same build with an empty investigation and choose **Feedback → Review → Reopen feedback** in the file picker. Use only files you trust in a standalone viewer.
6. Resume, add another note and export again. Compare filenames, previous revision and original wording in the first file. The earlier bytes remain independent. A saved Galaxy view JSON is a different document. It contains no feedback.

## Coverage and privacy

| Surface | Status and evidence |
| --- | --- |
| Anonymous Galaxy and Galaxy reached from a validated fleet | Supported with the same allowlist. Separate target builds. Public geometry, selected system, chart controls, inspector regions, neighboring and visited stars, zoom, recenter, back, highlight, layer editor, visibility, counts, age categories, refresh switches and saved-view controls. |
| Map objects and density | Individual public stars, exact coincident groups and map background. A pin within nine original CSS pixels resolves to the nearest visible center. For a specific member of a group choose it in the chart and annotate its heading. Group identity uses reset and coordinates. |
| Inspector and layers | Partial. Registered labels and positions, switch states, first three matching markers and coarse age categories. No free-form names, predicate values, provider prose, waypoint row contents, exact age text, gate lines, unknown slashes or private overlays. Unregistered parts may resolve to the enclosing region or a gap. |
| Age indicators | System geometry and summary, system waypoint pages, market and gate waypoints, universe status, systems pages and faction pages have object or page identity within the reset. The faction headquarters row may come from private context. Only its category and freshness are shown. A pin there records an unresolved reason and no object link. |
| Anonymous explorer outside Galaxy, system chart, practice, sample fleet | No authoring entry. Normal behavior remains. Chart switches within the same page retain notes. A page change loses them. |
| Token entry, live fleet inspection, ship selector, ship location overlays, HQ, destinations, contracts, transit, private controls and browser UI | Blocked. No screen capture or DOM serialization. A private field cannot be selected as a feedback target. A map pin there addresses only the underlying public geometry. |

The isolated app exposes the tool only inside the registered Galaxy component. The adapter receives no session or transport. The reporter can still disclose public places of interest through camera position, selection and marks. Keep private reports local. The text gate rejects common credential markers and long opaque strings, but cannot recognize every sensitive fact a person might type. Safety depends on human preview as well. No URLs are loaded by the SVG. No automatic report upload, recording, browser persistence or issue creation.

**Lifetime.** The page owns the investigation. The modal holds a frozen projection separate from the live chart. The discretionary foreground refresh waits during markup. Existing read cancellation, return refresh preferences, suspension and mandatory private revalidation continue. The report picker belongs to the modal, outside replaceable chart DOM. Losing the tab, pagehide, reload, closing, explicit clear or isolated disconnect/expiry/reset clears feedback. An unsuccessful private revalidation that disconnects also clears it. Public reset cannot retarget earlier notes because each has a reset and its own camera. Save before switching applications if Android could evict the tab. No hidden recovery store.

**Limits.** Up to 100 observations, 100 marks per note, 256 points per mark, 2,000 UTF-16 units of wording per note. The whole SVG including the graph must fit 1,000,000 UTF-8 bytes. At 80% the review warns. A refused edit preserves the input and the last valid document. Shorten, undo or cancel, export the kept notes, check the file and clear before starting a new investigation. Removing the final note requires explicit clear. Large numbers of layers and marks consume more space.

## Evidence and traceability

The [scene schema](../feedback-scene.schema.json) augments the [shared report schema](../../../framework/feedback/v2/scene-report.schema.json). Coordinates are viewport CSS pixels, x right and y down. Plot is left, top, width, height. Camera is center x/y, zoom and CSS pixels per galactic unit. North is up. For a public star, add its x offset from camera center times scale to plot center x and subtract its y offset times scale from plot center y. Each mark has normalized coordinates and the original frame. No later resize, filter or camera movement updates it. The recipient sees a reconstruction, never a photograph. Compact scenes retain up to 300 visible public centers, prioritizing the selected star and two nearest hits per mark, then sampling other centers. The panel reports how many were omitted. Editing a compact scene addresses the retained sample. Layer UUIDs follow object lifetime across redraws. Reimported views create new instances rather than transferring identity by name or slot.

From a visibility note traverse its mark → instance/visibility/reset/UUID → control/visibility → binding/galaxy-layers → blob of galaxy-layers.mjs. The same control expresses capability/layers under feature/galaxy-layers and links to requirement/thefountain-244. Reverse the edges from the blob to find every observation in that revision. A blank point has a reason instead. The manifest maps to the source commit and the evidence lists renderer paths. The registry defines UI bindings, with no canonical gameplay definition or DODGE semantic correspondence. First Delivery remains separate. Later engineering records use the existing typed ledger. No verdict is inferred.

### Occurrence and producer audit · 31 December 2026

Within this Galaxy build, age items use a machine reference and a separate captured state (`recent` or `stale`, threshold 120 seconds). No rendered words or times participate in identity. The target is `instance/age/<reset>/<lowercase reference>`.

| Reference | Meaning |
| --- | --- |
| `geometry/X1-ARC`, `summary/X1-ARC` | Separate sources for one public system |
| `waypoints/X1-ARC/2` | The second details page for that system |
| `market/X1-ARC-A`, `gate/X1-ARC-A` | Separate reports for a fully qualified waypoint |
| `universe`, `systems/2`, `factions/1` | Reset status or bounded public page |
| `faction-hq` | Withheld identity, no instance |

The next waypoint read also includes system and page. Systems refresh uses the page. Neighbor, revisit, overlap selector and selected inspector controls use the public system they reference. Singleton controls keep their role across redraws. Changes to switch values and object positions stay in the frozen scene. Validation rejects unsupported references, noncanonical pages and mismatched states. The [local schema](../feedback-scene.schema.json) allows age states and references up to 53 characters for qualified waypoints. Exact grammar and hit agreement are runtime checks. Shared scene report v3, manifest and ledger v2 remain unchanged. Earlier SVGs retain their original meaning, including old ambiguous references. Use the historical checkout for structured reopening. No inference or migration fills missing IDs.

[Producer declarations](../../../tools/stamp_galaxy_feedback.py) cover 48 controls. The layer module creates the Filter layers heading, layer chips, visibility, edit, add and all editor controls. The view creates the other visible controls including Layer from type. Stars and coincident groups have two bindings for painting in the view and resolution in the adapter. Check both directions of every edge. Feature membership alone cannot identify the implementation.

**Correction replay** · On both public and isolated Galaxy, pin **Filter layers**. Check `instance/filters` → `control/filters` → `binding/galaxy-layers` → the blob for `game/spacetraders/galaxy-layers.mjs` and traverse back. The capability is still `filter`. With auto-refresh off, pin the system summary age on two stars. Revisit the first after two minutes without refreshing it. Zoom or rotate and pin the stale indicator. The two marks on the first system share an instance with independent states. The second system has a distinct instance. Download twice, compare bytes, edit and export a successor. Verify its predecessor and reopen both files separately. The automated public fixture retains nine observations. Observation 6 addresses the Filter layers heading. Observations 7 and 9 address the same X1-NEAR summary before and after ageing, with a translated display label on the return visit. Observation 8 addresses X1-ARC while both summaries are recent. Both browser targets verify the heading path in both directions against the layer module bytes and download the same preview twice. The runtime test covers every source category. Use `node --test tests/feedback-galaxy-runtime.test.mjs` for that check.

## Verify and deliver

Run from a clean checkout with the conformance job dependencies. Use the pinned DODGE checkout at 978700d8c2887f65a60930f9e0f2ac8f8963d2f9.

```sh
python tools/stamp_galaxy_feedback.py
python -m framework.cat.v1.proof
python -m unittest discover -s framework/cat/v1
python tests/feedback_browser.py
python tools/validate_registered_dodge.py --dodge-root ../dodge
python -m unittest discover -s tests
GALAXY_EVIDENCE_DIR=../galaxy-review ST_BROWSER=1 npm test
python tools/build_personal_fleet.py build ../fleet-review
python tools/build_personal_fleet.py verify ../fleet-review
```

The public browser fixture supplies 7,048 synthetic stars on the normal entry path. The isolated phone test intercepts the approved HTTPS origin and every API call, uses synthetic credentials and checks for forbidden markers. Only the anonymous synthetic exhibit may be retained. No live authenticated screenshots, traces, recordings or logs. For manual synthetic play, run `GALAXY_REVIEW=1 ST_BROWSER=1 node --test tests/spacetraders-browser-runtime.test.mjs` locally. The headed review pauses at the first selection. Resume the Inspector to finish. This manual mode skips automated checks and is disabled in CI. Reproduce the steps above on the mocked page. Never supply a real token in that exercise.

After a producer change commit the inputs, run `python tools/stamp_galaxy_feedback.py --write` from that clean revision and commit the generated stamp. The stamp omits itself, includes the source SHA, hashes target-specific manifests and inventories producer blobs. Recheck inventory against the producing revision during review. The test and isolated builder reject stale inputs. Preserve historical checkouts for import.

**Public** · After acceptance, publish the normal Pages tree including the feedback JS modules and relations JSON with correct MIME types. Use HTTPS and verify the entry point, build and offline export. No isolated release assets go into Pages.

**Isolated** · Use the verified four files at the root of the separate Direct Upload candidate. Compare inventory and SHA-256 values with a fresh rebuild. The [fleet security record](fleet-security.md) governs ownership, TLS, no extra scripts, CSP/SRI, cache and logging checks. Only the Integration Lead may authorize upload, verify served bytes and headers, then conduct restricted real-device acceptance. Never use a preview hostname or shared Pages for credentials. No change to the isolated hostname, CSP permissions, transport or authentication.
