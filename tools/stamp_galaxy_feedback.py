"""Stamp static Pages and isolated inputs AFTER committing their implementation.
The stamp is an output, never an input to its own source identity."""
import argparse
import hashlib
import json
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
GAME = ROOT / 'game/spacetraders'
OUT = GAME / 'feedback-build.mjs'
GROUPS = {
    'navigate': (242, 'map:Galaxy map|star:Star|group:Overlapping stars|out:− Zoom|in:+ Zoom|whole:Whole galaxy|center:Recenter|back:Back one view|chart:Back to system chart|enter:Enter system chart|near:Zoom to neighborhood|neighbor:Nearby star|position:Map coordinates|overlap:At these coordinates'),
    'inspect': (244, 'details:Selected star|heading:Star details|coverage:Coverage|visited:Revisit star|summary:Public summary|sites:Waypoint summaries'),
    'filter': (244, 'filters:Filter layers|highlight:Highlight|counts:Match totals|derive:Layer from type'),
    'layers': (244, 'layer:Layer|visibility:Visibility|edit:Edit|add:Add layer|name:Layer name|field:Filter field|operator:Comparison|value:Filter value|color:Marker color|shape:Marker shape|unknown:Mark unknowns|done:Done|delete:Delete layer'),
    'refresh': (244, 'age:Data age|source:Data source|viewing:Auto-refresh while viewing|returning:Refresh when I return|refresh:Refresh now|status:Refresh universe status|reload:Refresh star details|page:Refresh systems page|read:Read waypoint details'),
    'save': (244, 'save:Save galaxy view|open:Open saved view'),
}

# Producers are independent of product taxonomy. Canvas objects are painted
# in the view and resolved to individual stars or groups by the adapter.
PRODUCERS = {
    'galaxy-view': set(('map star group out in whole center back chart enter near neighbor position overlap '
                        'details heading coverage visited summary sites highlight counts derive '
                        'age source viewing returning refresh status reload page read save open').split()),
    'galaxy-layers': set('filters layer visibility edit add name field operator value color shape unknown done delete'.split()),
    'feedback': {'star', 'group'},
}


def blob(path):
    data = (ROOT / path).read_bytes()
    return hashlib.sha1(b"blob %d\0" % len(data) + data).hexdigest()


def stamp(source):
    files = [p for folder in (GAME, ROOT/'spacetraders', ROOT/'framework/feedback/v2')
             for p in folder.rglob('*') if p.is_file() and p != OUT and
             (p.suffix in ['.js', '.mjs', '.css', '.html'] or p.name in ['relations.json', '_headers'])]
    files = [p for p in files if p.parent != ROOT/'framework/feedback/v2' or
             p.name in ('report.js', 'graph.js', 'relations.json', 'scenes.mjs')]
    files += [Path(__file__).resolve(), ROOT/'tools/build_personal_fleet.py']
    inputs = {p.relative_to(ROOT).as_posix(): blob(p) for p in sorted(files)}
    definition = 'tools/stamp_galaxy_feedback.py'
    renderer = 'game/spacetraders/galaxy-view.mjs'
    producers = {name: f'game/spacetraders/{name}.mjs' for name in PRODUCERS}
    def ref(path):
        return {'path': path, 'blob': inputs[path]}
    labels, edges = {}, []
    def edge(a, kind, b):
        edges.append([a, kind, b])
    for name, path in producers.items():
        edge('binding/'+name, 'implemented-in', 'blob/'+inputs[path])
        edge('binding/'+name, 'built-from', 'source/'+source)
    edge('definition/galaxy-controls', 'defined-in', 'blob/'+inputs[definition])
    for group, (issue, controls) in GROUPS.items():
        feature = 'feature/galaxy-'+group
        capability = 'capability/'+group
        edge(feature, 'offers', capability)
        edge(capability, 'satisfies', 'requirement/thefountain-'+str(issue))
        for pair in controls.split('|'):
            key, labels[key] = pair.split(':')
            control = 'control/'+key
            edge(control, 'part-of', feature)
            edge(control, 'expresses', capability)
            for name, keys in PRODUCERS.items():
                if key in keys:
                    edge(control, 'implemented-by', 'binding/'+name)
    if set(labels) != set.union(*PRODUCERS.values()):
        raise ValueError('Galaxy controls and implementation producers disagree')
    nodes = [{'id': ident, 'type': ident.split('/')[0]}
             for ident in sorted({e[i] for e in edges for i in (0, 2)})]
    result = {'labels': labels, 'inputs': inputs, 'producers': [ref(path) for path in producers.values()]}
    for target in ['public', 'isolated']:
        body = dict(product='spacetraders/galaxy/'+target, repository='jmbjr/TheFountain',
                    nodes=nodes, edges=edges, presentation=[], source=source, version=2,
                    definition=ref(definition), renderer=ref(renderer))
        digest = hashlib.sha256(json.dumps(body, sort_keys=True).encode()).hexdigest()
        result[target] = dict(product=body['product'], build='build/'+digest)
    del body['product']
    result['manifest'] = body
    return 'export const stamp = '+json.dumps(result, ensure_ascii=False, separators=(',', ':'))+';\n'


def verify_stamp():
    current = OUT.read_text()
    revision = json.loads(current.split(' = ', 1)[1].rstrip(';\n'))['manifest']['source']
    if len(revision) != 40 or any(c not in '0123456789abcdef' for c in revision) or current != stamp(revision):
        raise ValueError('Stale Galaxy feedback stamp')
    return revision


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--write', action='store_true')
    args = parser.parse_args()
    if args.write:
        if subprocess.check_output(['git','status','--porcelain','--untracked-files=no'], cwd=ROOT):
            parser.error('Commit inputs before stamping')
        revision = subprocess.check_output(['git','rev-parse','HEAD'], cwd=ROOT, text=True).strip()
        OUT.write_text(stamp(revision))
    else:
        print('Verified feedback inputs', verify_stamp())
