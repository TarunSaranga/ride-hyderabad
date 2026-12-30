"""Numbers and lit boards of the metro's piers over National Highway 65, between the stations KPHB Colony and Kukatpally.   HYD_AREA=kukatpally python pipeline/kukatpally/piers.py   -> src/landmarks/kukatpally-piers/plan.json
Run after `tables`; the game's own script says where the piers stand. Read on Mapillary (looked at only): A 774 on 1338961727202696 at (2554, -5879) and A 762 on 1971404477002216 at (2231, -6076), both of June 2025; KPHB Colony ends with A 755, Kukatpally begins with A 799.
The game's piers stand 31 m apart, the real ones 30 m: the number is that of the nearest real one, so now and then one is left out. guess: to +-1."""
import json, os, subprocess, sys
from pathlib import Path
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import numpy as np
from shapely import LineString, Point
from section.metro import _tracks
ROOT = Path(__file__).resolve().parents[2]
KNOWN = ((650., 762), (1005., 774))      # metres along the line as this section has it, number

if __name__ == '__main__':
    v = LineString(max((p for _, p in _tracks()), key=len)); W = next(p for p in ('data/build/world/areas/kukatpally', 'public/world/areas/kukatpally') if (ROOT / p / 'decks.json').exists())
    P = json.loads(subprocess.check_output(['node', 'pipeline/section/posts.mjs', W], cwd=ROOT, stderr=subprocess.DEVNULL)); (a, m), (b, n) = KNOWN; out = []
    for s, (x, z, r) in sorted((v.project(Point(p[:2])), p) for p in P if v.distance(Point(p[:2])) < 2.5):
        p, q = v.interpolate(s - 2), v.interpolate(s + 2); u = np.array([q.x - p.x, q.y - p.y]); u /= np.hypot(*u); out.append([x, z, round(float(np.degrees(np.arctan2(-u[0], u[1]))), 1), round(m + (s - a) * (n - m) / (b - a))])
    f = ROOT / 'src/landmarks/kukatpally-piers/plan.json'; f.parent.mkdir(exist_ok=True); f.write_text(json.dumps({'_': 'Written by pipeline/kukatpally/piers.py: x, z, turn, number.', 'piers': out}) + '\n'); print(len(out), 'piers, A', out[0][3], 'to A', out[-1][3])
