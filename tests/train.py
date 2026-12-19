"""Regenerate the bundled model after checking its serialized parameters."""
import sys
import json
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'scripts'))
from train import dataset, evaluate, train

result = train()
assert evaluate(json.loads(result)['layers'], dataset()[1])[1] > .90
Path('src/starter.json').write_text(result)
