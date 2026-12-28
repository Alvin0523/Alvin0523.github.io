"""Extract sample CP1 to CP2 paths from mdp_ros, in centimetres."""
import gzip
import json
import sys
from pathlib import Path

with gzip.open(sys.argv[1]) as source:
    table = json.load(source)

paths = {}
for key, grid in table['routes'].items():
    arrows, offset = key.split('@')
    if offset != '0.40':
        continue
    for distance in (75, 100, 125):
        for width in (40, 60, 80):
            route = grid[table['d2'].index(distance/100)][table['bar_width'].index(width/100)]
            # Translate the lateral coordinate to put the bar on the centreline.
            shift = 30 if arrows.startswith('LEFT') else -30
            paths[f'{arrows}/{distance}/{width}'] = [[0, shift]] + [
                [round(100*x, 2), round(100*y+shift, 2)] for x, y, *_ in route
            ]
assert len(paths) == 36
Path('public/lab/task2.json').write_text(json.dumps(paths, separators=(',', ':'))+'\n')
