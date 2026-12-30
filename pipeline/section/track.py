"""The covered cycle track beside the Outer Ring Road ("Healthway"): its line in pieces for src/landmarks/healthway, and the hedges beside it.

    HYD_AREA=<id> python pipeline/section/track.py        after the bake step `level` -> src/landmarks/healthway/<id>.ts, data/dossier/clear/healthway-<id>.json, "rows" and "bare" of the section's streets.json; then bake from `streets`

A new section's file also needs its line in src/landmarks/healthway/index.ts. The roof goes on over a border without a post of its own there.
Its service roads are called ORR Service Road; a section with another name for them lists all of them as TRACK_ROADS in facts.py.
Line and roofed stretches: OpenStreetMap (`covered=yes`), as the baked roads have them. A roofed stretch is cut into bays of about 10 m, one pair of posts each (counted on KartaView drive 10069929,
photographs 142 to 168: about ten bays to 100 m of road). The high side of the roof is the one at the service road (same photographs).
A clipped hedge, green and for some stretches dark red, fills the strip between the kerb and the track; shrubs with yellow flowers stand behind it (same photographs; guess: where the colours change)."""
import json, os, sys
from pathlib import Path
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from geo import *
import shapely
from shapely import LineString, Point
from shapely.ops import linemerge, substring

LONG, BAY = 118., 10.
ROADS = getattr(own('facts'), 'TRACK_ROADS', ('ORR Service Road',))

def tidy(k):
    """JSON with one entry of a list or a table on each line."""
    d = lambda v: json.dumps(v, ensure_ascii=False)
    part = lambda v: '[\n' + ',\n'.join('  ' + d(q) for q in v) + '\n ]' if isinstance(v, list) else '{\n' + ',\n'.join(f'  {d(a)}: {d(b)}' for a, b in v.items()) + '\n }' if isinstance(v, dict) else d(v)
    return '{\n' + ',\n'.join(f' {d(a)}: {part(b)}' for a, b in k.items()) + '\n}\n'

def hash_(c): return (int(c[0] // 90) * 7919 + int(c[1] // 90) * 104729) % 97 / 97

def main():
    E = [e for e in load('level')['edges'] if not e.get('given')]; box = shapely.box(PX0, PZ0, PX1, PZ1)
    L = linemerge([LineString(e['p']) for e in E if e['name'] == 'Healthway' and not e['bridge']]); L = list(getattr(L, 'geoms', [L]))
    roof = shapely.union_all([LineString(way_xz(e)).buffer(1.2, cap_style='flat') for e in load_osm('roads') if e['tags'].get('name') == 'Healthway' and e['tags'].get('covered') == 'yes'])
    roads = shapely.union_all([LineString(e['p']) for e in E if e['name'] in ROADS]); cross = shapely.union_all([LineString(e['p']).buffer(e['w'] / 2 + 1.2) for e in E if e['cls'] != 'foot'])
    out, keep, rows = [], [], []
    wide = shapely.union_all([LineString(e['p']).buffer(e['w'] / 2) for e in E if e['name'] in ROADS])
    for l in L:
        l = shapely.intersection(l, box)
        for g in getattr(l, 'geoms', [l]):
            for covered, part in ((1, g.intersection(roof)), (0, g.difference(roof))):
                part = part.difference(cross) if covered else part
                for q in getattr(part, 'geoms', [part]):
                    if q.geom_type != 'LineString' or q.length < 4: continue
                    n = max(1, round(q.length / LONG))
                    for k in range(n):
                        a, b = q.length * k / n, q.length * (k + 1) / n; m = max(1, round((b - a) / (BAY if covered else 6.))); p = [q.interpolate(a + (b - a) * i / m) for i in range(m + 1)]
                        mid = q.interpolate((a + b) / 2); t = q.interpolate((a + b) / 2 + .5); u = np.array([t.x - mid.x, t.y - mid.y]); r = shapely.shortest_line(mid, roads).coords[1]; v = np.array(r) - [mid.x, mid.y]
                        out.append(dict(roof=covered, side=1 if u[0] * v[1] - u[1] * v[0] > 0 else -1, end=int(k == n - 1), p=[[round(c.x, 1), round(c.y, 1)] for c in p]))
                        for i in range(0, m, 2 if covered else 4):      # the hedge follows the road's kerb, its middle 85 cm behind the edge of the lane
                            c = [np.array([w.x, w.y]) for w in (p[i], p[min(i + (2 if covered else 4), m)])]; d = [Point(w).distance(wide) for w in c]
                            if max(d) > 8 or min(d) < 2.6: continue
                            e = (c[1] - c[0]) / np.hypot(*(c[1] - c[0])); s = np.array([-e[1], e[0]]) * out[-1]['side']; f = lambda j, o: [round(float(q), 1) for q in c[j] + s * o]
                            rows.append(['ixora' if hash_(c[0]) < .3 else 'hedge', f(0, d[0] - .85), f(1, d[1] - .85), .95, .9])
                            if covered: rows.append(['tecoma', f(0, -4.4), f(1, -4.4), 3.2, .5])
                    if covered: keep.append(q.buffer(6.6, cap_style='flat').difference(wide))
    # The median of the service roads: one clipped low hedge, on a wider one two, and a young tree now and then (same drive, pictures 130 to 322). guess: which trees and where.
    med = [p for k, p in load('polys')['polys'] if k == 'median' and p.intersects(roads.buffer(12))]; T = shapely.STRtree(med); bare, m = set(), 0
    for e in E:
        l = LineString(e['p'])
        if e['name'] not in ROADS or not e['oneway'] or e['bridge'] or e['p'][-1][1] > e['p'][0][1]: continue
        last = None
        for d in np.arange(0, l.length, 14.):
            a, b = (np.array(l.interpolate(min(max(q, 0), l.length)).coords[0]) for q in (d - .5, d + .5)); u = (b - a) / np.hypot(*(b - a)); v = np.array([-u[1], u[0]]); c = np.array(l.interpolate(d).coords[0]); ray = LineString([c + v * e['w'] / 2, c + v * (e['w'] / 2 + 6)])
            hit = [(ray.project(Point(g.coords[0])), ray.project(Point(g.coords[-1])), i) for i in T.query(ray, predicate='intersects') for g in getattr(ray.intersection(med[i]), 'geoms', [ray.intersection(med[i])]) if g.geom_type == 'LineString']; now = None
            if hit:
                lo, hi, i = min(hit); lo, hi = min(lo, hi), max(lo, hi)
                if hi - lo < 4: bare.add(int(i)); at = e['w'] / 2 + (lo + hi) / 2; o = 0 if hi - lo < 2.2 else (hi - lo) / 2 - .6; now = (i, [c + v * (at + q) for q in ((0,) if not o else (-o, o))])
            if last and now and last[0] == now[0] and len(last[1]) == len(now[1]):
                for p, q in zip(last[1], now[1]): rows.append(['hedge', *[[round(float(w), 1) for w in r] for r in (p, q)], .95, .62])
                m += 1
                if m % 3 == 0: p, q = last[1][0], now[1][0]; rows.append(['alstonia', *[[round(float(w), 1) for w in r] for r in (p + (q - p) * .4, p + (q - p) * .6)], 2.5, .42])
            last = now
    bare = [[[round(x, 1), round(z, 1)] for x, z in med[i].exterior.simplify(.2).coords] for i in sorted(bare)]
    out.sort(key=lambda o: (-o['roof'], o['p'][0][1])); f = Path(ROOT, 'src/landmarks/healthway'); f.mkdir(exist_ok=True)
    (f / f'{AREA}.ts').write_text('// Made by pipeline/section/track.py from OpenStreetMap (ODbL). `roof`: under the solar roof; `end`: the last piece of its stretch; `side`: 1 when the service road lies to the right of the direction of the points; `p`: x, z of every pair of posts.\n'
        'import type { Piece } from \'./index.ts\'\nexport const PIECES: Piece[] = [\n' + ',\n'.join(f"  {{ roof: {o['roof']}, end: {o['end']}, side: {o['side']}, p: {json.dumps(o['p'], separators=(',', ':'))} }}" for o in out) + '\n]\n')
    g = shapely.union_all(keep); rings = [[[round(x, 1), round(z, 1)] for x, z in q.simplify(.4).exterior.coords] for q in getattr(g, 'geoms', [g])]
    Path(ROOT, f'data/dossier/clear/healthway-{AREA}.json').write_text(json.dumps(dict(id=f'healthway-{AREA}', why='the cycle track, its roof and the strip up to the kerb: only the hedges of streets.json', source='pipeline/section/track.py', plants=rings, props=rings)) + '\n'); 
    f = Path(ROOT, 'pipeline', AREA, 'streets.json'); k = json.loads(f.read_text()) if f.exists() else {}; k['rows'], k['bare'] = rows, bare; f.write_text(tidy(k)); print(len(rows), 'rows of hedge and shrubs;', len(out), 'pieces,', sum(o['roof'] for o in out), 'with a roof,', round(sum(LineString(o['p']).length for o in out if o['roof'])), 'm of roof; sides', [o['side'] for o in out if o['roof']])

if __name__ == '__main__': main()
