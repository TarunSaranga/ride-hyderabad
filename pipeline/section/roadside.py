"""What stands between a section's main roads and the ground beside them: walls of blue sheet iron or cement blocks before empty plots, heaps of sand and refuse, huts under tarpaulins and push carts.

streets.py calls seen(), walls() and huts() for every section. What was seen on street photos goes into pipeline/<id>/edges.json, all optional:
  "walls"  [[kind, [x, z], [x, z]]]      along the road from one point to the other, as far from it as they lie: "sheet", "board" (sheets with the builder's boards on top), "plot" (cement blocks), "open" (nothing)
  "huts"   [[kind, x, z]]                a hut, cart or stall by its name in src/core/kinds.ts
  "clean"  [[[x, z], ...]]               lines along a road where photos show no huts and carts: none stands by lot within 30 m
  "empty"  {"sheet": s, "plot": s}       shares of the other stretches without a house (default: SHARE)
                                         "heaps" in it: how much of the sand, rubble and refuse of Manikonda lies there (default: all of it)
  "trade"  {class of road: number}       huts and carts to the 100 m elsewhere (default: HUTS), or {name of a road: number} for one road; give a small number in office and villa quarters

Counted on 18 forward views of Manikonda's main road, 900 m, one every 50 m (Mapillary, June 2020; looked at only): of 17 stretches without a house 7 have sheets, 7 a wall of blocks, 3 are open. 2 to 3 huts, carts and
stalls stand on 100 m of road, most of them in twos and threes before the empty ground and at crossings.
guess: other main roads are like it. Parks, lakes, graveyards and the yards that streets.py keeps clear get no such wall."""
import json, math, os, random, sys, zlib
from pathlib import Path
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import numpy as np
import shapely
from shapely import LineString, Point, Polygon
from shapely.ops import substring
import geo
from section.edges import KNOWN, _runs

SHARE = {'sheet': 7 / 17, 'plot': 7 / 17}      # of the stretches without a house; the rest is open
HUTS = {'tertiary': 2.2, 'secondary': 1.6, 'primary': 1.}      # to the 100 m, besides those of Town.streets(); first number counted, the others guessed after docs/research/street/street-kit.md, section 2
PANEL, OFF, DEEP = 4.8, 4.7, 18.      # length of a wall's piece (src/props/kinds/bazaar.ts); metres from the edge of the road to the wall; so far behind it no house stands
SHARE, HUTS = {**SHARE, **KNOWN.get('empty', {})}, {**HUTS, **KNOWN.get('trade', {})}


def _green():
    """Ground that is mapped as something, and so is no building plot."""
    out = []
    for w in geo.load_osm('land') + geo.load_osm('lines'):
        q, g = w.get('tags', {}), w.get('geometry') or []
        if w['type'] != 'way' or len(g) < 4: continue
        if q.get('leisure') in ('park', 'garden', 'pitch', 'playground', 'nature_reserve', 'stadium') or q.get('natural') in ('water', 'wood', 'wetland') or q.get('landuse') in ('forest', 'cemetery', 'religious', 'recreation_ground', 'reservoir', 'military', 'railway') or q.get('waterway'):
            p = Polygon(geo.way_xz(w)).buffer(6); p.is_empty or out.append(p)
    return shapely.STRtree(out)


def _panel(t, kind, line, a, off, seed, length=PANEL):
    """One piece of wall along a road from metre `a` on, `off` metres left of the line; False where something is in the way."""
    from town import LANES, NOTHING, sample
    p = [sample(line, a + length * k / 4, off) for k in range(5)]; l = LineString([q[:2] for q in p])
    if any(not t.ours(x, z) or t.surface(x, z) in LANES | NOTHING or not t.free(x, z, .2) for x, z, _ in p): return False
    if len(t.houses.query(l, predicate='dwithin', distance=.4)) or len(t.lanes.query(l, predicate='dwithin', distance=.6)) or t.decks.dwithin(l, .5) or any(shapely.intersects(c, l) for c in t.clear): return False
    (x, z, _), (u, v, _) = p[0], p[-1]; m = ((x + u) / 2, (z + v) / 2); h = geo.heading(u - x, v - z) - (90 if off > 0 else -90); wide = math.hypot(u - x, v - z) / PANEL
    y = min(t.height(*q[:2]) for q in (p[0], p[2], p[4])); t.put('wall_plot' if kind == 'plot' else 'wall_sheet', m[0], y, m[1], h, 1., (wide,), seed)
    if kind == 'board' and wide > .9: t.put('sheet_board', m[0], y, m[1], h, 1., (), t.rng.randrange(65536))
    for q in p: t.reserve(q[0], q[1], .3)
    return True


def _wall(t, kind, line, a, b, off, gate=True):
    """A wall from metre a to metre b with one opening for lorries, and what lies before it."""
    from town import sample
    rng = t.rng; side = 1 if off > 0 else -1; seed = rng.randrange(65536); hole = rng.uniform(a + 5, b - 10) if gate and b - a > 26 else None; s = a; done = 0.
    while s < b - 1.6:
        if hole is not None and s > hole:
            if kind != 'plot': x, z, h = sample(line, s + 7, off - side * 2.3); t.add(rng.choice(('sand_pile', 'sand_pile', 'gravel_pile', 'brick_pile')), x, z, h - 90 * side, 1.7)
            s += PANEL; hole = None; continue
        l = next((l for l in (PANEL, PANEL / 2) if s + l < b + .5 and _panel(t, kind, line, s, off, seed, l)), 0); done += l; s += l or .8      # half a piece where a whole one does not fit
    for s in filter(lambda _: _heap(t), np.arange(a + rng.uniform(3, 20), b - 3, rng.uniform(18, 40))): x, z, h = sample(line, s, off - side * 1.); t.add('garbage_heap', x, z, h - 90 * side, .8, scale=rng.uniform(.8, 1.3))
    return done


def _heap(t):
    """Does a heap lie here?"""
    return 'heaps' not in SHARE or t.rng.random() < SHARE['heaps']


def _open(t, line, a, b, off):
    from town import sample
    side = 1 if off > 0 else -1
    for s in filter(lambda _: _heap(t), np.arange(a + 4, b - 3, t.rng.uniform(11, 18))): x, z, h = sample(line, s, off - side * t.rng.uniform(0, 1.4)); t.add(t.rng.choice(('garbage_heap', 'garbage_heap', 'garbage_heap', 'soil_pile', 'sand_pile', 'gravel_pile')), x, z, h + t.rng.uniform(0, 360), 1.2, scale=t.rng.uniform(.8, 1.3))


def _empty(t, green, line, hw, side, s):
    """No house and no other road within DEEP metres of the road here, and bare ground."""
    from town import LANES, NOTHING, SOFT, sample
    p = [sample(line, s, side * (hw + q))[:2] for q in (2., OFF, 9., 13., DEEP)]
    if any(not t.ours(*q) for q in p) or any(t.surface(*q) in LANES | NOTHING for q in p) or any(t.surface(*q) not in SOFT for q in p[2:4]): return False
    l = LineString([p[0], p[-1]]); return not (len(t.houses.query(l, predicate='dwithin', distance=2.5)) or len(t.lanes.query(l, predicate='dwithin', distance=1.5)) or t.decks.dwithin(l, 2.) or len(green.query(l, predicate='intersects')) or any(shapely.intersects(c, l) for c in t.clear))


def _own(t, salt):
    """Draws of its own, so that what was put down before and what comes after keep theirs."""
    keep = t.rng; t.rng = random.Random(zlib.crc32((geo.AREA + salt).encode())); return keep


def _roads(t, *more): return [r for r in _runs(t, ('primary', 'secondary', 'tertiary', *more)) if r[1].length > 20 and r[0] not in KNOWN.get('green', ())]


def seen(t):
    """What was read from photos, before anything else takes its place."""
    from town import sample
    keep = _own(t, 'seen'); runs = _roads(t, 'residential'); t.known = []; put = {}; n = 0
    for kind, a, b in KNOWN.get('walls', []):
        A, B = Point(a), Point(b); line = min((r[1] for r in runs), key=lambda l: l.distance(A) + l.distance(B)); (s, A), (e, B) = sorted([(line.project(A), A), (line.project(B), B)], key=lambda q: q[0]); d = line.distance(A); u, v, _ = sample(line, s, d); off = d if math.hypot(u - A.x, v - A.y) < d else -d
        t.known.append(LineString([a, b])); _open(t, line, s, e, off) if kind == 'open' else put.__setitem__(kind, put.get(kind, 0) + _wall(t, kind, line, s, e, off, False))
    for kind, x, z in KNOWN.get('huts', []):
        q = t.beside(x, z, 20.); r = None
        if q: h = q[4] + (0 if q[3] > 0 else 180) - 90; r = next((d for d in (0, .7, 1.4, 2.1, 2.8) for a in np.arange(0, 6.2, .785) if t.stall(x + d * math.cos(a), z + d * math.sin(a), h, kind)), None)
        n += r is not None; t.known.append(Point(x, z)); r is None and print('   no room for the', kind, x, z)
    t.rng = keep; print('seen on photos:', {k: f'{v:.0f} m' for k, v in put.items()}, n, 'huts and carts', flush=True)


def walls(t):
    """Before empty plots along the main roads."""
    keep = _own(t, 'walls'); green = shapely.STRtree([*_green().geometries, *getattr(t, 'fences', [])]); put = {}; n = 0; t.empty = {}; near = shapely.STRtree(t.known)
    for k, (name, line, hw, sides) in enumerate(_roads(t)):
        for side in sides:
            at = np.arange(3, line.length - 3, 4.); ok = [_empty(t, green, line, hw, side, s) for s in at]; t.empty[k, side] = dict(zip(at.tolist(), ok)); i = 0
            while i < len(at):
                if not ok[i]: i += 1; continue
                j = i
                while j < len(at) and ok[j] and j - i < 20: j += 1      # a plot is 80 m wide at most
                a, b = at[i] - 1, at[j - 1] + 1; i = j
                if b - a < 14 or len(near.query(substring(line, a, b).parallel_offset(hw + OFF, 'right' if side > 0 else 'left'), predicate='dwithin', distance=5)): continue
                u = t.rng.random(); n += 1; kind = 'sheet' if u < SHARE['sheet'] else 'plot' if u < SHARE['sheet'] + SHARE['plot'] else 'open'
                if kind == 'sheet' and t.rng.random() < .2: kind = 'board'
                if kind == 'open': _open(t, line, a, b, side * (hw + OFF))
                else: put[kind] = put.get(kind, 0) + _wall(t, kind, line, a, b, side * (hw + OFF))
    t.rng = keep; print('walls before empty plots:', {k: f'{v:.0f} m' for k, v in put.items()}, f'at {n} places', flush=True)


def huts(t):
    """Huts under tarpaulins and carts, in twos and threes, first before empty ground."""
    from town import sample
    keep = _own(t, 'huts'); rng = t.rng; n = 0; near = shapely.STRtree([*t.known, *map(LineString, KNOWN.get('clean', []))])
    for k, (name, line, hw, sides) in enumerate(_roads(t)):
        cls = t.edges[min(t.tree.query_nearest(line.interpolate(.5, normalized=True)))]['cls']; want = HUTS.get(name, HUTS.get(cls, 0)) * line.length / 100; want = int(want + rng.random())
        for _ in range(40):
            if want <= 0: break
            side = rng.choice(sides); s = rng.uniform(6, line.length - 6); e = t.empty.get((k, side), {}); free = any(v and abs(q - s) < 5 for q, v in e.items())
            if not free and rng.random() > .3 or len(near.query(line.interpolate(s), predicate='dwithin', distance=30)): continue
            for i in range(min(want, rng.choice((1, 2, 2, 3, 3, 4)))):
                x, z, h = sample(line, min(s + i * 3.9, line.length - 1), side * (hw + 2.75))
                if t.stall(x, z, h - 90 * side, rng.choice(('tarp_hut', 'tarp_hut', 'tarp_hut', 'tarp_hut', 'veg_cart', 'veg_cart', 'tarp_cart', 'tarp_cart', 'pan_shop', 'tea_stall', 'tiffin_cart'))): n += 1; want -= 1
    t.rng = keep; print(n, 'huts and carts by the main roads', flush=True)
