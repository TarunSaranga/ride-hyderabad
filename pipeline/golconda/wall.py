"""The walls of Golconda Fort for src/landmarks/golconda-wall: OpenStreetMap has their whole course, bastion by bastion (barrier=city_wall). This cuts it into pieces of about 200 m, turns each so that the outer side is on the right,
finds the places where a road or a path goes through, and how much room the wall has beside the roads. Where the map draws a wall and a road into each other (both are good to about 2 m), the wall moves aside.
    data/.venv/bin/python pipeline/golconda/wall.py [raw file with the walls]      -> src/landmarks/golconda-wall/line.ts"""
import os, sys, json; os.environ['HYD_AREA'] = 'golconda'; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
import numpy as np, shapely
from shapely.geometry import LineString, Point
from shapely import STRtree
import geo
# way: (kind, middle of what it encloses). kinds: outer wall, citadel, upper citadel
WAYS = {28196627: ('outer', (2500, 6100)), 28196628: ('outer', (2500, 6100)), 28196629: ('outer', (2500, 6100)), 28196631: ('outer', (2500, 6100)), 28196633: ('inner', (2300, 5900)), 470124747: ('outer', (2500, 6100)), 470124748: ('naya', (3080, 5450)), 470124749: ('outer', (2500, 6100)),
        238304708: ('citadel', (1880, 6060)), 766063231: ('upper', (1780, 6000)), 766064473: ('upper', (1780, 6030)), 766064474: ('upper', (1760, 6030))}
THICK = {'outer': 3.2, 'naya': 3.0, 'inner': 2.4, 'citadel': 2.6, 'upper': 2.0}
ROOM = .3      # metres between the foot of the wall and the edge of a carriageway
def outward(P):
    """The way out at each corner, as src/landmarks/golconda-wall/wall.ts lays it: longer where the wall turns."""
    u = np.diff(P, axis=0); u /= np.hypot(*u.T)[:, None]; m = np.r_[u[:1], u] + np.r_[u, u[-1:]]; n = np.c_[-m[:, 1], m[:, 0]]; l = np.hypot(*n.T); return n / l[:, None] * np.minimum(1.35, 2 / l)[:, None]
def spots(P):
    """Every half metre along the wall: metres along, corner before, share of the way to the next, place, way out."""
    st = np.r_[0, np.cumsum(np.hypot(*np.diff(P, axis=0).T))]; N = outward(P)
    for i in range(len(P) - 1):
        for t in np.linspace(0, 1, max(2, int((st[i + 1] - st[i]) / .5))): yield st[i] + t * (st[i + 1] - st[i]), i, t, P[i] + (P[i + 1] - P[i]) * t, N[i] + (N[i + 1] - N[i]) * t
def aside(P, own, thick, lines, E, T):
    """Moves the corners `P` off the carriageways; next to a way through (`own`: from, to) the opening grows instead. Returns the corners, the openings and how far each corner moved."""
    P0 = P.copy(); own = [list(o) for o in own]
    for turn in range(80):
        push = np.zeros_like(P); worst = np.zeros(len(P))
        for at, i, t, q, n in spots(P):
            near = [o for o in own if o[0] - 8 < at < o[1] + 8]
            if any(o[0] <= at <= o[1] for o in near): continue
            body = LineString([q + n * .55, q - n * thick])
            for j in T.query(body.buffer(6)):
                if E[j]['cls'] == 'foot': continue
                miss = E[j]['w'] / 2 + ROOM - body.distance(lines[j])
                if miss <= .02: continue
                if near: o = near[0]; o[0] = min(o[0], at - .25); o[1] = max(o[1], at + .25); continue
                m = q - n * thick / 2; d = m - np.array(lines[j].interpolate(lines[j].project(Point(m))).coords[0]); d /= np.hypot(*d)
                for k, w in ((i, 1 - t), (i + 1, t)):
                    if w * miss > worst[k]: worst[k] = w * miss; push[k] = d * w * miss
        if not worst.any(): break
        P = P + push * .6
    return P, own, np.hypot(*(P - P0).T)
def room(P, own, thick, lines, E, T):
    """How thick the wall can be at each corner: less where a road runs along its inner side."""
    th = np.full(len(P), float(thick))
    for at, i, t, q, n in spots(P):
        if any(o[0] < at < o[1] for o in own): continue
        for j in T.query(LineString([q, q - n * thick]).buffer(6)):
            r = E[j]['w'] / 2 + (ROOM if E[j]['cls'] != 'foot' else .1); k = [i] if t < .5 else [i + 1]
            for w in np.arange(.9, thick, .1):
                if lines[j].distance(Point(q - n * w)) < r: th[[i, i + 1] if 0 < t < 1 else k] = np.minimum(th[[i, i + 1] if 0 < t < 1 else k], max(.9, w - .1)); break
    return th
def main():
    raw = json.load(open(sys.argv[1] if len(sys.argv) > 1 else f'{geo.RAW}/osm_lines.json'))['elements']; E = geo.load('level')['edges']
    lines = [LineString(e['p']) for e in E]; T = STRtree(lines); out = []; cuts = []; bx = lambda p: 768 < p[0] < 3328 and 4608 < p[1] < 7680
    for e in raw:
        if e['id'] not in WAYS or 'geometry' not in e: continue
        kind, mid = WAYS[e['id']]; p = np.array([geo.ll2xz(q['lat'], q['lon']) for q in e['geometry']])
        d = np.diff(p, axis=0); m = (p[1:] + p[:-1]) / 2 - np.array(mid); side = np.sum(d[:, 0] * m[:, 1] - d[:, 1] * m[:, 0])      # x right, z down: to the right of the way lies (-dz, dx)
        if side < 0: p = p[::-1]
        L = LineString(p).simplify(.25); s = np.array(L.coords); st = np.r_[0, np.cumsum(np.hypot(*np.diff(s, axis=0).T))]
        # finer where it is straight, so that it follows the ground
        k = [0.]; 
        for a, b in zip(st, st[1:]): n = max(1, int(np.ceil((b - a) / 12))); k += [a + (b - a) * (i + 1) / n for i in range(n)]
        P = np.array([L.interpolate(v).coords[0] for v in k]); k = np.array(k); own = []
        for j in T.query(L.buffer(.5)):
            g = L.intersection(lines[j])
            for q in getattr(g, 'geoms', [g]):
                if q.is_empty or q.geom_type != 'Point': continue
                a = L.project(q); u = np.array(L.interpolate(min(a + 1, L.length)).coords[0]) - np.array(L.interpolate(max(a - 1, 0)).coords[0]); b = lines[j].project(q); v = np.array(lines[j].interpolate(b + 1).coords[0]) - np.array(lines[j].interpolate(max(b - 1, 0)).coords[0]); si = abs(u[0] * v[1] - u[1] * v[0]) / np.hypot(*u) / np.hypot(*v)
                w = (E[j]['w'] + (1.4 if E[j]['cls'] == 'foot' else 2.4)) / max(si, .45); own.append((a - w / 2, a + w / 2)); cuts.append((round(q.x, 1), round(q.y, 1), E[j]['cls'], E[j]['w'], kind))
        P, own, far = aside(P, own, 1., lines, E, T); L = LineString(P); k = np.r_[0, np.cumsum(np.hypot(*np.diff(P, axis=0).T))]
        for q, d in zip(P, far):
            if d > .05: print(f"   {e['id']} moved {d:.1f} m at {q[0]:.0f}, {q[1]:.0f}")
        th = room(P, own, THICK[kind], lines, E, T)
        # pieces of about 200 m, only what lies in this section
        i = 0
        while i < len(k) - 1:
            j = int(np.searchsorted(k, k[i] + 200)); j = min(max(j, i + 1), len(k) - 1); j = len(k) - 1 if k[-1] - k[j] < 70 else j
            q = P[i:j + 1]; keep = [bx(v) for v in q]
            if all(keep): out.append(dict(way=e['id'], kind=kind, p=[[round(float(a), 1), round(float(b), 1), round(float(c), 1)] for (a, b), c in zip(q, th[i:j + 1])], open=[[round(max(a, k[i]) - k[i], 1), round(min(b, k[j]) - k[i], 1)] for a, b in own if b > k[i] and a < k[j]]))
            elif any(keep):
                a = [n for n, v in enumerate(keep) if v]; q = q[a[0]:a[-1] + 1]
                if len(q) > 1: out.append(dict(way=e['id'], kind=kind, p=[[round(float(v), 1), round(float(b), 1), round(float(c), 1)] for (v, b), c in zip(q, th[i + a[0]:i + a[-1] + 1])], open=[]))
            i = j
    f = 'src/landmarks/golconda-wall/line.ts'; os.makedirs(os.path.dirname(f), exist_ok=True)
    open(f, 'w').write("// Written by pipeline/golconda/wall.py from OpenStreetMap (ODbL), barrier=city_wall. p: x, z and thickness, the outer side on the right; open: from and to along the piece where a road or a path goes through.\n"
        "export interface Piece { way: number; kind: 'outer' | 'naya' | 'inner' | 'citadel' | 'upper'; p: [number, number, number][]; open: [number, number][] }\nexport const LINE: Piece[] = [\n" + ',\n'.join('  ' + json.dumps(o, separators=(',', ':')).replace('"', "'").replace("'way'", 'way').replace("'kind'", 'kind').replace("'p'", 'p').replace("'open'", 'open') for o in out) + '\n]\n')
    print(len(out), 'pieces,', round(sum(sum(np.hypot(b[0] - a[0], b[1] - a[1]) for a, b in zip(o['p'], o['p'][1:])) for o in out)), 'm; ways through:'); [print('  ', c) for c in cuts]
if __name__ == '__main__': main()
