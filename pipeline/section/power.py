"""Power lines on lattice towers and switchyards of a section, for the models in src/landmarks/power.ts.   HYD_AREA=<id> python pipeline/section/power.py   -> src/landmarks/<id>-power/lines.json

Run it before `bake` (it also keeps plants, street furniture and traced houses off the feet of the towers: data/dossier/clear/<id>-power.json). Everything is OpenStreetMap's: power=line, power=tower,
power=substation. A bend of a line without a tower of its own counts as one when the next tower is more than 60 m away. A tower belongs to the section it stands in, a stretch of wire to the section
that has its first tower, or its second if nobody has drawn it yet. guess: which outline is a yard with gantries (one of more than 400 m2)."""
import json, os, sys
from pathlib import Path
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import numpy as np
from shapely import Point, Polygon, box
import geo

ROOT = Path(geo.ROOT); AREA = os.environ['HYD_AREA']; HOME = ROOT / f'src/landmarks/{AREA}-power'


def main():
    zone = box(geo.PX0, geo.PZ0, geo.PX1, geo.PZ1); at = lambda n: ((n['lon'] - geo.LON0) * geo.MX, -(n['lat'] - geo.LAT0) * geo.MZ)
    towers = np.array([at(n) for n in geo.load_osm('nodes') if n.get('tags', {}).get('power') in ('tower', 'portal')]).reshape(-1, 2); drawn = set()
    for f in (ROOT / 'src/landmarks').glob('*-power/lines.json'):
        if f.parent != HOME: drawn |= {(l['way'], s) for l in json.loads(f.read_text())['lines'] for s in l['spans']}
    lines, yards = [], []
    for w in geo.load_osm('lines'):
        t = w.get('tags', {})
        if w['type'] != 'way' or not w.get('geometry'): continue
        p = geo.way_xz(w)
        if t.get('power') == 'line' and t.get('location') != 'underground':
            tower = np.array([len(towers) > 0 and np.hypot(*(towers - q).T).min() < 1 for q in p]); keep = tower.copy()
            for i in np.flatnonzero(~tower):
                if not keep.any() or np.hypot(*(p[keep] - p[i]).T).min() > 60: keep[i] = True
            p = p[keep]; mine = [bool(zone.contains(Point(q))) for q in p]
            spans = [i for i in range(len(p) - 1) if (mine[i] or mine[i + 1]) and (w['id'], i) not in drawn]
            if not spans and not any(mine): continue
            lo, hi = max(0, min([i for i, m in enumerate(mine) if m] + spans) - 1), min(len(p), max([i for i, m in enumerate(mine) if m] + [s + 1 for s in spans]) + 2)      # one more on both sides for the turn of the arms
            lines.append(dict(way=w['id'], kv=int(t.get('voltage', '132000').split(';')[0]) // 1000, from_=lo, p=[[round(float(v), 1) for v in q] for q in p[lo:hi]], towers=[i for i, m in enumerate(mine) if m], spans=spans))
        elif t.get('power') == 'substation' and len(p) > 3 and zone.contains(Polygon(p).centroid) and Polygon(p).area > 400:
            yards.append(dict(way=w['id'], name=t.get('name', ''), kv=int(t.get('voltage', '33000').split(';')[0]) // 1000, ring=[[round(float(v), 1) for v in q] for q in p[:-1]]))
    # two lines that meet at one tower have it once
    seen = []
    for l in lines:
        l['from'] = l.pop('from_'); own = []
        for i in l['towers']:
            q = l['p'][i - l['from']]
            if any(np.hypot(q[0] - s[0], q[1] - s[1]) < 1 for s in seen): continue
            seen.append(q); own.append(i)
        l['towers'] = own
    HOME.mkdir(exist_ok=True); (HOME / 'lines.json').write_text(json.dumps(dict(lines=lines, yards=yards), separators=(',', ':')) + '\n')
    ring = lambda q, r: [[round(q[0] + a * r, 1), round(q[1] + b * r, 1)] for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
    (ROOT / f'data/dossier/clear/{AREA}-power.json').write_text(json.dumps(dict(id=f'{AREA}-power', why='feet of the towers of the power lines, and the switchyards', source='pipeline/section/power.py', plants=[ring(q, 4.5) for q in seen] + [y['ring'] for y in yards], props=[ring(q, 3.5) for q in seen] + [y['ring'] for y in yards]), indent=1) + '\n')
    print(f"{AREA}: {len(lines)} lines, {len(seen)} towers, {sum(len(l['spans']) for l in lines)} stretches of wire, {len(yards)} yards")


if __name__ == '__main__': main()
