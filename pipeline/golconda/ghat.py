"""Ground on which nothing stands or grows round the model of Bapu Ghat: the memorial with its slopes, the garden between it and the railing (the photos show it open), and the railing itself.
    data/.venv/bin/python pipeline/golconda/ghat.py      -> data/dossier/clear/bapu-ghat.json; then, without a new bake, HYD_AREA=golconda python pipeline/section/cleared.py bapu-ghat"""
import json, math
from pathlib import Path
from shapely.geometry import LineString, Polygon
from shapely.ops import unary_union
AT, TURN = (3234, 7235), math.radians(5)      # as in src/landmarks/bapu-ghat/index.ts
W = lambda x, z: (AT[0] + x * math.cos(TURN) - z * math.sin(TURN), AT[1] + x * math.sin(TURN) + z * math.cos(TURN))
rail = LineString([(3211, 7203.2), (3230, 7201.2), (3250, 7199.3), (3270, 7197.4), (3304.8, 7194.1)])
body = Polygon([W(-29, -24), (3219, 7203), (3256, 7199.5), W(28, -24), W(28, 6), W(17, 19), W(-20, 19), W(-29, 11)])
ring = lambda g: [[round(x, 1), round(z, 1)] for x, z in g.exterior.coords[:-1]]
r = [ring(body), ring(rail.buffer(.7, cap_style=2, join_style=2))]
Path(__file__).resolve().parents[2].joinpath('data/dossier/clear/bapu-ghat.json').write_text(json.dumps(dict(id='bapu-ghat', why='the memorial with its slopes, the open garden before it, and the railing along the road', source='src/landmarks/bapu-ghat/index.ts', plants=r, props=r), indent=1) + '\n')
