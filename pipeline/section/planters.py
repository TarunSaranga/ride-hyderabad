"""Dividers built as long planters: a wall along each side of the strip, earth and bushes between them, lamps with two arms in the middle. Called from streets.py; roads and looks come from facts.py:

    PLANTERS = {'Narsapur Road': dict(kind='planter_yb', bushes=[('oleander', 1.3, 1.5), ...], step=1.5, lamp=28), ...}

`kind`: planter_yb (bare concrete, coping in yellow and black), planter_black (black with yellow bars), planter_grey (low, not painted), planter_stone_yb (squared stone under a coping in yellow and black); for the wide strip in which a viaduct's piers stand planter_bars (slanting bars
of yellow and black) and planter_stone (courses of grey stone behind the road's own kerb), with `wide=8`: walls up to that width, and `rows=[.8, 1.9, 3.]`: bushes in rows so many metres behind each wall, none at a
pier. A list of such entries gives parts of a road (`where`) different walls. src/props/kinds/divider.ts has the shapes. `bushes`: (plant, smallest and largest
size), one of them every `step` metres; `hedge=size` puts a clipped hedge into the middle instead. `lamp`: metres from one lamp with two arms to the next, 0 for none; the road then gets no lamps at its outer kerb.
`where=lambda x, z: ...`: only a part of the road; `bare=lambda x, z: ...`: walls and lamps, but nothing grows there. The walls stand where the divider is `WIDE` metres across; a narrower one gets the plain yellow and black concrete barrier (`barrier`: another one), a wider one keeps its kerbs.
planter_mural (painted, with a fence of yellow and black panels) and planter_high (bare, as high as a table) hold earth 2.7 and 2.1 m deep behind each wall: `least` is the smallest divider they fit, `slim` the kind for a narrower one.
`board`: metres from one advertisement on a post to the next."""
import json
import math
from pathlib import Path
import numpy as np
import shapely
from geo import ROOT, heading, own
from town import MEDIAN, PLANTS, sample, sid

PANEL, WIDE, STEP, TOP = 4.8, (1.7, 4.4), .6, {'planter_yb': .6, 'planter_black': .66, 'planter_grey': .32, 'planter_bars': .62, 'planter_stone': .62, 'planter_mural': .68, 'planter_high': .72, 'planter_stone_yb': .88}      # length of a piece; metres across; metres between two looks at the divider; height of the earth over the road
STRIP = MEDIAN | sid('kerb', 'kerb_yb', 'kerb_bw')


def across(t, line, s, off):
    """How wide the divider is at metre s, from the edge of this carriageway; 0 where there is none."""
    x, z, h = sample(line, s, off); a, b = math.cos(math.radians(h)), math.sin(math.radians(h)); n = 0      # to the right of the way of travel
    while n < 40 and t.surface(x + a * (.15 + n * .15), z + b * (.15 + n * .15)) in STRIP: n += 1
    return .15 + n * .15 if n else 0.


def runs(ok):
    e = np.flatnonzero(np.diff(np.concatenate([[0], ok.astype(int), [0]]))); return list(zip(e[::2], e[1::2]))


def wall(t, kind, line, a, b, off, n):
    """Pieces of wall from metre a to metre b, each as steep as the road under it. The road's own height counts, not the kerb's."""
    k = max(1, round((b - a) / PANEL)); q = [sample(line, a + (b - a) * i / k, off - .04) for i in range(k + 1)]; y = [float(t.ground.at(*sample(line, a + (b - a) * i / k, off + .25)[:2])) for i in range(k + 1)]
    for (x, z, _), (u, v, _), p, r in zip(q, q[1:], y, y[1:]):
        t.put(kind, (x + u) / 2, (p + r) / 2, (z + v) / 2, heading(u - x, v - z) + 90, 1., (math.hypot(u - x, v - z) / PANEL, round((p - r) * 100)), 7); n[0] += 1


def cap(t, kind, line, s, off, wide, back, n):
    """The end of the planter: half of it from each side. `back`: the end that the rider passes first."""
    x, z, h = sample(line, s, off - wide / 4); y = float(t.ground.at(*sample(line, s, off + .25)[:2])); t.put(kind, x, y, z, h + (0 if back else 180), 1., (wide / 2 / PANEL + .02,), 7); n[0] += 1


def planters(t):
    held = shapely.union_all([shapely.Polygon(r).buffer(0) for f in sorted(Path(ROOT, 'data/dossier/clear').glob('*.json')) for r in json.loads(f.read_text()).get('props', [])]); shapely.prepare(held)      # where a landmark stands in the divider the wall stops before it
    for name, r in ((n, r) for n, v in getattr(own('facts'), 'PLANTERS', {}).items() for r in (v if isinstance(v, list) else [v])):
        n, bushes, lamps, narrow, done, lit, ads = [0], 0, 0, 0, [], [], []; where, main, most = r.get('where', lambda x, z: True), r['kind'], r.get('wide', WIDE[1]); low, slim = r.get('least', WIDE[0]), r.get('slim', main); rail = r.get('barrier', 'jersey_yb')
        for i in t.low:
            e, line = t.edges[i], t.lines[i]
            if e['name'] != name or not e['oneway'] or line.length < 3: continue
            off = -e['w'] / 2; S = np.append(np.arange(0, line.length, STEP), line.length); W = np.array([across(t, line, s, off) if t.ours(*(q := sample(line, s, off - .5))[:2]) and where(*q[:2]) and not shapely.intersects_xy(held, *q[:2]) else 0. for s in S])
            for lo, hi, kind in ((low, most, main), (WIDE[0], low, slim), (.5, WIDE[0], rail)):
                for i0, i1 in runs((W >= lo) & (W < hi)):
                    a, b = S[i0], S[i1 - 1]
                    if b - a < 4: continue
                    first, last = i0 > 0 or W[0] == 0, i1 < len(S)      # at the end of a piece of road the planter may go on
                    if hi == WIDE[0]:      # one barrier in the middle, put by one side
                        for s in np.arange(a + 1.2, b - .9, 2.):
                            x, z, h = sample(line, s, off - W[i0:i1].mean() / 2)
                            if all((x - u) ** 2 + (z - v) ** 2 > 3.2 for u, v in done[-900:]): t.put(kind, x, float(t.ground.at(x, z)), z, h + 90, tint=7); done.append((x, z)); narrow += 1
                        continue
                    a, b = a + .35 * first, b - .35 * last; wall(t, kind, line, a, b, off, n); wide = float(np.interp(a, S, W)), float(np.interp(b, S, W))
                    if first: cap(t, kind, line, a, off, wide[0], True, n)
                    if last: cap(t, kind, line, b, off, wide[1], False, n)
                    mid = lambda s: -float(np.interp(s, S, W)) / 2; road = lambda s: float(t.ground.at(*sample(line, s, off + .25)[:2]))
                    if r.get('lamp'):
                        for s in np.arange(a + 9, b - 4, r['lamp']):
                            x, z, h = sample(line, s, off + mid(s))
                            if all((x - u) ** 2 + (z - v) ** 2 > 400 for u, v in lit): t.put('lamp_twin', x, road(s) + .3, z, h, tint=0); lit.append((x, z)); t.reserve(x, z, .3); lamps += 1
                    if r.get('board'):
                        for s in np.arange(a + 5, b - 3, r['board']):
                            x, z, h = sample(line, s, off + mid(s) * .7)
                            if all((x - u) ** 2 + (z - v) ** 2 > (.7 * r['board']) ** 2 for u, v in ads) and t.free(x, z, .5): t.put('median_box', x, road(s) + .35, z, h); ads.append((x, z)); t.reserve(x, z, .5)
                    for row in r.get('rows', ()):
                        for s in np.arange(a + t.rng.uniform(.6, 1.4), b - .5, r.get('step', 1.5)):
                            if row > float(np.interp(s, S, W)) / 2 + .2: continue
                            k, p, q = t.rng.choice(r['bushes']); s += t.rng.uniform(-.3, .3); x, z, h = sample(line, s, off - row + t.rng.uniform(-.2, .2)); size = float(t.rng.uniform(p, q))
                            if t.surface(x, z) not in STRIP or not t.free(x, z, .35): continue
                            t.lift[len(t.plants)] = road(s) + TOP[kind] - .04; t.plants.append((x, z, PLANTS[k][0], t.rng.uniform(0, 360), size, PLANTS[k][1] * size > 1.1)); bushes += 1
                    for s in np.arange(a + .7, b - .5, r.get('step', 1.5)) if not r.get('rows') else ():
                        k, p, q = (('hedge', r['hedge'], r['hedge']) if r.get('hedge') else t.rng.choice(r['bushes'])); d = 0 if r.get('hedge') else t.rng.uniform(-.3, .1); x, z, h = sample(line, s, off + mid(s) * (.62 if not r.get('hedge') else .55) + d * .5)
                        if r.get('bare') and r['bare'](x, z): continue
                        t.lift[len(t.plants)] = road(s) + TOP[kind] - .04; t.plants.append((x, z, PLANTS[k][0], h if k in ('hedge', 'ixora', 'duranta') else 0, float(t.rng.uniform(p, q)), k not in ('hedge', 'ixora', 'duranta'))); bushes += 1
        if r.get('lamp'): t.lit.add(name)
        t.planted[name] = max(t.planted.get(name, 0), 4.6 if most <= WIDE[1] else most + .2)
        print(name, main, f'- {n[0]} pieces of planter wall, {narrow} of barrier, {bushes} bushes, {lamps} lamps with two arms, {len(ads)} boards', flush=True)
