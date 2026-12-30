"""Real shop names (open_names.py) and fronts read from street photos (fronts.py) for a section that is in the game already, without building its houses again: outlines and heights stay, invented shops make room.

    HYD_AREA=<id> python pipeline/section/names_add.py [--dry]      then: python pipeline/section/join.py finish <id>

For HITEC City, Kondapur and Miyapur, whose houses come from scripts of their own. What fronts.py read is taken first: fronts.json changes the kind of front and its paint where nobody has read the house by
eye (data/dossier/buildings.json, readings.json, Miyapur's seen.json and street.json), boards_read.json hangs a board on the wall where it was seen. Needs from data/raw the open map's nodes and the open place list (tools/fetch-osm.mjs nodes, tools/fetch-overture.py place division).
A name goes to the best of the houses within REACH of its point: near, on a larger road, with an invented shop of the same trade if there is one. There it takes that shop's place, or a free
piece of wall; a business upstairs hangs out a board on its storey or stands on the board beside the entrance. Names that a house has already stay where they are, and a business that is in the
game already does not come a second time, so the step can be run twice. guess: which door; the points are good to a block (see open_names.py)."""
from collections import Counter
import json, math, os, random, re, sys
from pathlib import Path
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import numpy as np
import shapely
from shapely import Point, Polygon
import bake_buildings as city
import buildings_lib as lib
import buildings_trades as trades
import geo, open_names
from miyapur import boards
from section.buildings import fits

REACH, TENANTS, FULL = 25., 8, .6      # metres; names on one board beside an entrance; share of a house's shops that open names may take: some fronts are always shut or nameless
FAR = {'main': 0, 'mid': 4, 'lane': 10}
CLOSED = {'it_glass_blue', 'it_glass_dark', 'it_acp_ribbon', 'it_beige', 'apt_tower', 'villa', 'institute', 'hotel', 'hospital', 'mall', 'tin_shed'} | city.NOFRONT      # no new shop is cut into these
OUT = Path(geo.WORLD, 'buildings'); FILES = sorted(OUT.glob('t_*.json')) or [OUT / 'all.json']


def text(f, L): return '[' + ',\n'.join(map(city.fmt, L)) + ']\n' if f.name.startswith('t_') else '[' + ','.join(map(city.fmt, L)) + ']'


def at(o, side, share):
    a, b = o['p'][side], o['p'][(side + 1) % len(o['p'])]; return a[0] + (b[0] - a[0]) * share, a[1] + (b[1] - a[1]) * share


def drawn(p):
    """The walls of an outline that the game draws, by their number: it takes out corners that lie in line, and the longer of two pieces gives its number to the whole wall (clean() in src/build/plan.ts)."""
    n = len(p); P = [(q, i) for i, q in enumerate(p)]
    if sum(p[i - 1][0] * p[i][1] - p[i][0] * p[i - 1][1] for i in range(n)) > 0: P = P[::-1]; P = [(P[k][0], P[(k + 1) % n][1]) for k in range(n)]
    while len(P) > 3:
        for i in range(len(P)):
            a, b, c = P[i - 1][0], P[i][0], P[(i + 1) % len(P)][0]; l = math.hypot(c[0] - a[0], c[1] - a[1]) or 1e-6; off = abs((c[0] - a[0]) * (b[1] - a[1]) - (c[1] - a[1]) * (b[0] - a[0])) / l
            if math.dist(a, b) < .12 or off < .12:
                if math.dist(a, b) < math.dist(b, c): P[i - 1] = (P[i - 1][0], P[i][1])
                del P[i]; break
        else: break
    return {i for _, i in P}


def there(rows):
    """What has its name already: shops, boards, and houses that are called something."""
    out = []
    for o in rows:
        for s in o.get('shop', []) + o.get('boards', []):
            if 'name' in s: x, z = at(o, s['side'], s['at'] if 'at' in s else (s['from'] + s['to']) / 2); out.append(dict(id=o['id'], x=x, z=z, trade=s['trade'], name=s['name'], w=trades.words(s['name'])))
    return out


def twice(p, L):
    """The same words close by, however they are cut: "Titan Eyeplus" and "Titan Eye Plus"."""
    q = lambda t: re.sub(r'\W', '', t.lower()); return any(math.hypot(p['x'] - o['x'], p['z'] - o['z']) < 60 and q(p['name']) == q(o['name']) for o in L)


def free(o, side, L):
    """Pieces of a wall without a shop, in metres."""
    a, out = .4, []
    for s in sorted((s for s in o.get('shop', []) if s['side'] == side), key=lambda s: s['from']):
        if s['from'] * L - a > 2.6: out.append((a, s['from'] * L))
        a = max(a, s['to'] * L)
    if L - .4 - a > 2.6: out.append((a, L - .4))
    return out


def near(o, k, L, x, z):
    p, q = o['p'][k], o['p'][(k + 1) % len(o['p'])]; u = min(max(((x - p[0]) * (q[0] - p[0]) + (z - p[1]) * (q[1] - p[1])) / L, 0), L); v = at(o, k, u / L); return u, math.hypot(v[0] - x, v[1] - z)


def shop(b, o, p):
    """Puts a name on a front at street level: an invented shop's, best one of the same trade; else on free wall."""
    S = o.get('shop', []); L = {e[0]: e[1] for e in b['edges']}; named = sum('name' in s for s in S); best = None
    if named < max(1, FULL * len(S)):
        for s in S:
            if 'name' in s or s['side'] not in L or (s['to'] - s['from']) * L[s['side']] < 2: continue
            u, d = near(o, s['side'], L[s['side']], p['x'], p['z']); d += abs(u - (s['from'] + s['to']) / 2 * L[s['side']]) + (0 if s['trade'] == p['trade'] else 2 if open_names.alike(s['trade'], p['trade']) else 5)
            if best is None or d < best[0]: best = (d, s)
    if best:
        s = best[1]; k, l = s['side'], L[s['side']]; want = p.get('wide') or city.UNIT.get(p['trade'], 4.2)
        while (s['to'] - s['from']) * l < .7 * want and len(S) - 1 > named:      # a supermarket needs more than one shutter: the invented shop beside it goes
            q = next((q for q in S if q is not s and 'name' not in q and q['side'] == k and (abs(q['from'] - s['to']) * l < .4 or abs(q['to'] - s['from']) * l < .4) and (max(q['to'], s['to']) - min(q['from'], s['from'])) * l < 1.4 * want), None)
            if not q: break
            s['from'], s['to'] = min(q['from'], s['from']), max(q['to'], s['to']); S.remove(q)
        s['trade'] = p['trade']; s.update(city.label(p)); return 'instead of an invented shop'
    if o['style'] in CLOSED or o['h'] > 26: return None
    for k, l, cls, _ in sorted(b['edges'], key=lambda e: near(o, e[0], e[1], p['x'], p['z'])[1] + FAR[e[2]]):
        for a, e in free(o, k, l):
            w = min(p.get('wide') or city.UNIT.get(p['trade'], 4.2), e - a); u = min(max(near(o, k, l, p['x'], p['z'])[0] - w / 2, a), e - w)
            if u - a < 2.2: u = a
            o.setdefault('shop', []).append({'side': k, 'from': round(u / l, 3), 'to': round((u + w) / l, 3), 'trade': p['trade'], **city.label(p)}); o['shop'].sort(key=lambda s: (s['side'], s['from'])); return 'on a free wall'


def board(b, o, p, up):
    """A large board of its own on storey `up`, or a line on the board beside the entrance."""
    B = o.get('boards', []); k, l, *_ = min(b['edges'], key=lambda e: near(o, e[0], e[1], p['x'], p['z'])[1] + FAR[e[2]])
    if up:
        if sum(q.get('w', 0) for q in B if q['side'] == k and q.get('up') == up) + (p.get('wide') or 3.2) > l - .4: up = 0      # that storey's wall is full
        else: B.append({'side': k, 'at': round(near(o, k, l, p['x'], p['z'])[0] / l, 3), 'trade': p['trade'], **city.label(p), 'up': up, 'w': round(p.get('wide') or 3.2, 1)})
    if not up:
        T = [q for q in B if not q.get('up')]
        if len(T) >= TENANTS: return None
        if T: k, u = T[0]['side'], T[0]['at']
        else:
            k, l, *_ = sorted(b['edges'], key=lambda e: (FAR[e[2]], -e[1]))[0]; gap = max(free(o, k, l), key=lambda g: g[1] - g[0], default=(0, l)); u = round((gap[0] + gap[1]) / 2 / l, 3)
        B.append({'side': k, 'at': u, 'trade': p['trade'], **city.label(p)})
    o['boards'] = B; return 'board upstairs' if up else 'board beside the entrance'


def photos(bs, rows):
    """Kind of front, paint and boards as street photos show them, by the rules of section/buildings.py."""
    H = Path(geo.ROOT, 'pipeline', geo.AREA); read = lambda f: json.loads(f.read_text()) if f.exists() else {}; F = read(H / 'fronts.json').get('buildings', {}); did = Counter()
    hand = set(read(Path(geo.ROOT, 'data/dossier/buildings.json'))) | set(read(H / 'readings.json').get('buildings', {})) | {q['id'] for f in ('seen.json', 'street.json') for q in read(H / f).get('buildings', [])}; S = read(Path(geo.ROOT, 'src/build/styles.json'))
    for b, o in zip(bs, rows):
        p = F.get(o['id'].split('.part')[0])
        if not p or 'lm' in o or o['id'] in hand: continue
        if o['h'] < 7 and p.get('style') in ('apt_balcony', 'office_small'): did['the photo shows a higher house behind'] += 1; continue
        if p.get('style') and p['style'] != o['style'] and (fits(o['style'], p['style'], b, o['h']) or o['style'] == 'brick_bare' and o['lv'] < 7):      # a house that stood unplastered when it was baked and has its paint by now
            did[f"{o['style']} is {p['style']}"] += 1; o['use'], o['style'] = p['use'], p['style']; o.pop('look', None); o['col'] = o['seed'] % len(S[o['style']]['palettes'])
        if p.get('style') == o['style'] and 'col' in p: o['col'] = p['col']; o.pop('look', None); p.get('look') and o.update(look=p['look']); did['paint'] += 1
        if o['style'] == 'mixed_shop' and not o.get('shop') and b['edges']: fill(b, o); did['shops seen, not known which'] += 1
    old = there(rows); index = {o['id']: j for j, o in enumerate(rows)}
    for p in boards.add([], {}, H / 'boards_read.json', 'r'):
        j = index.get(p['bid']); up = int(p['level'])
        if j is None or 'lm' in rows[j]: did['board on a house that is not here'] += 1; continue
        if twice(p, old) or any(math.hypot(p['x'] - q['x'], p['z'] - q['z']) < 40 and (p['w'] <= q['w'] or q['w'] <= p['w']) for q in old): did['board that is there already'] += 1; continue
        city.seen_wall(bs[j], p)
        if bs[j]['edges']: did[(board(bs[j], rows[j], p, up) if up else shop(bs[j], rows[j], p) or board(bs[j], rows[j], p, 0)) or 'no room for a board'] += 1
    print('from photos:', dict(did.most_common()))


def fill(b, o):
    """Shops along the front of a house where a photo shows shops: which ones is made up, as in bake_buildings.shops()."""
    rnd = random.Random(o['seed'] * 104729 + 5); k, l, cls, _ = min(b['edges'], key=lambda e: (FAR[e[2]], -e[1])); W = trades.LANE if cls == 'lane' else trades.MAIN; m = max(1, round((l - .8) / rnd.uniform(3.4, 5.2)))
    if l > 3: o['shop'] = [{'side': k, 'from': round((.4 + (l - .8) * i / m) / l, 3), 'to': round((.4 + (l - .8) * (i + 1) / m) / l, 3), 'trade': rnd.choices(list(W), list(W.values()))[0]} for i in range(min(m, 12))]


def main():
    raw = {f: f.read_text() for f in FILES}; tiles = {f: json.loads(t) for f, t in raw.items()}; rows = [o for L in tiles.values() for o in L]
    odd = [f.name for f in FILES if text(f, tiles[f]) != raw[f]]; print(geo.AREA, len(rows), 'houses;', f'{len(odd)} files are written in another way than they came:' if odd else 'every file comes out as it went in', *odd)
    bs = [dict(id=o['id'], poly=Polygon(o['p']).buffer(0) if not Polygon(o['p']).is_valid else Polygon(o['p'])) for o in rows]
    for b in bs:
        if b['poly'].geom_type != 'Polygon': b['poly'] = max(b['poly'].geoms, key=lambda g: g.area)
    tree = shapely.STRtree([b['poly'] for b in bs]); city.fronts(bs, tree, lib.roads()[0]); lost = 0
    for b, o in zip(bs, rows):      # the walls by their number in the game's own outline
        if len(b['ring']) != len(o['p']) or np.abs(b['ring'] - np.array(o['p'])).max() > .06: b['edges'], b['front'] = [], None; lost += 1
        else: k = drawn(o['p']); b['edges'] = [e for e in b['edges'] if e[0] in k]
    for b, o in zip(bs, rows):      # a board on a wall that went when the house was cut back
        for q in o.get('boards', []):
            if q['side'] >= len(o['p']): q['side'] = max(b['edges'], key=lambda e: (-FAR[e[2]], e[1]))[0] if b['edges'] else 0; print('  put on another wall:', o['id'], q['name'])
    before = Counter(('named' if 'name' in s else 'invented') for o in rows for s in o.get('shop', [])); photos(bs, rows)
    old = there(rows); mapped, why = city.named_places(); new = open_names.places([*mapped, *old], why); did = Counter()
    print(lost, 'outlines are turned round;', len(old), 'names are there;', len(new), 'in the open list besides')
    for p in new:
        if twice(p, old): did['there already'] += 1; continue
        P = Point(p['x'], p['z']); J = tree.query(P, predicate='dwithin', distance=REACH); inside = [j for j in J if bs[j]['poly'].distance(P) < 1]
        if any('lm' in rows[j] for j in inside): did['in a landmark, which draws its own fronts'] += 1; continue
        up = [int(v) for v in re.findall(r'-?\d+', p['level'] or '')]; up = up[0] if up and up[0] > 0 else 0; flat = not up and p['trade'] not in trades.UPSTAIRS
        def cost(j):
            b, o = bs[j], rows[j]; S = o.get('shop', []); room = [s for s in S if 'name' not in s]
            return b['poly'].distance(P) + FAR[b['front']] + (0 if any(s['trade'] == p['trade'] for s in room) else 2 if room else 9 if o['style'] not in CLOSED else 30) * flat + (12 if up >= o['lv'] else 0) + (6 if not flat and o['style'] in ('house', 'tin_shed') else 0)
        ok = None
        for j in sorted((j for j in J if bs[j]['edges'] and 'lm' not in rows[j] and rows[j]['style'] not in city.NOFRONT), key=lambda j: (cost(j), j))[:3]:
            if cost(j) > 40: break
            b, o = bs[j], rows[j]; ok = shop(b, o, p) if flat else board(b, o, p, up if up < o['lv'] else 0)
            if ok: break
        did[ok or 'no fitting house within reach'] += 1
        if ok: old.append(p)
        if '--say' in sys.argv: print(f"  {p['x']:.0f},{p['z']:.0f} {p['name']} ({p['trade']}, {p['level']}) {ok or 'nowhere'}" + (f": {o['id']} {o.get('name', '')} {o['style']}, {o['lv']} storeys, {b['poly'].distance(P):.0f} m" if ok else ''))
    after = Counter(('named' if 'name' in s else 'invented') for o in rows for s in o.get('shop', []))
    print('shops before', dict(before), 'now', dict(after), '; boards with a name', sum(len(o.get('boards', [])) for o in rows), '; houses with a real name', sum(any('name' in s for s in o.get('shop', []) + o.get('boards', [])) for o in rows)); print(dict(did.most_common()))
    if '--dry' in sys.argv: return
    for f, L in tiles.items():
        t = text(f, L)
        if t != raw[f]: f.write_text(t)


if __name__ == '__main__': main()
