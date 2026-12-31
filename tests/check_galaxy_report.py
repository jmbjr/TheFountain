"""Structural check for the synthetic browser download, after full runtime verification."""
import json
import sys
from pathlib import Path
from jsonschema import Draft202012Validator
from referencing import Registry, Resource

contracts = Path('framework/feedback/v2')
manifest = json.loads((contracts / 'manifest.schema.json').read_text())
registry = Registry().with_resource('manifest.schema.json', Resource.from_contents(manifest))
report = json.load(sys.stdin)
schema = json.loads((contracts / 'scene-report.schema.json').read_text())
Draft202012Validator(schema, registry=registry).validate(report)
scene = Draft202012Validator(json.loads(Path('game/spacetraders/feedback-scene.schema.json').read_text()))
for note in report['observations']:
    scene.validate(note['scene'])
