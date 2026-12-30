"""Works, godowns and workshops by rule, for sections with industrial estates: the maps give most large roofs no use, and the common step makes flats of them. First written for Balanagar (pipeline/balanagar/seen.py).

    from section.works import works
    B = works('sanathnagar', GROUNDS, had)       -> {id: {use, style, col, ...}} for readings.json; a section's own script calls it after a bake

guess: which is which. Halls are one floor under sheet iron; what is higher is an office block; small ones inside the grounds are workshops with shutters. The paint of a hall follows the colour of its roof on the satellite
picture of 13 December 2026: 0 blue, 2 red brown, 1 grey."""
import json, os, zlib
from pathlib import Path
import numpy as np
from shapely import Polygon
ROOT = Path(__file__).resolve().parents[2]
HOUSES = ('apt_balcony', 'apt_tower', 'house', 'mixed_shop', 'villa')


def tints(area):
    os.environ['HYD_AREA'] = area
    from geo import STEP, TX0, TZ0
    s = np.load(ROOT/f'data/raw/{area}/sat/s2_2026-12-13.npz'); r, b = (s[k].astype(float) for k in ('B04', 'B02')); mr, mb = float(np.median(r)), float(np.median(b))
    def f(p):
        x0, y0, x1, y1 = p.buffer(-4 if p.area > 600 else 0).bounds or p.bounds; i, j = np.mgrid[int((y0-TZ0)/STEP):int((y1-TZ0)/STEP)+1, int((x0-TX0)/STEP):int((x1-TX0)/STEP)+1]
        i, j = i.clip(0, r.shape[0]-1), j.clip(0, r.shape[1]-1); R, V = float(r[i, j].mean()/mr), float(b[i, j].mean()/mb); return 0 if V > 1.13*R else 2 if R > 1.35*V else 1
    return f


def works(area, grounds, had=(), high=15., keep=()):
    """`grounds`: polygons of the estates. `had`: what an earlier run decided; it stays, or the second bake would undo what the first one read. `high`: a roof over 1,400 m2 and lower than this is a hall. `keep`: ids left alone."""
    paint, out, had = tints(area), {}, dict(had)
    for b in json.loads((ROOT/f'data/build/world/areas/{area}/buildings/all.json').read_text()):
        i, p = b['id'].split('.part')[0], Polygon(b['p']); c = p.representative_point(); a = p.area
        if i in had: out[i] = had[i]; continue
        if i in keep or b['style'] not in HOUSES or b.get('name') or b['use'] in ('school', 'hospital', 'mall', 'temple'): continue
        h, guess, k = b['h'], b.get('src') == 'guess', zlib.crc32(i.encode())
        if any(g.contains(c) for g in grounds):
            if guess and h > 8: h = 6.      # the lot gave it storeys; the height map saw nothing so high
            if a > 330 and h < 9.6 or a > 1400 and h < high or a <= 330 and h < 5.6: v = dict(use='industrial', style='tin_shed', col=paint(p), **(dict(h=round(h, 1)) if h > 9 or guess else {}))
            elif a > 330 or h > 11: v = dict(use='office', style='office_small', col=k % 5)
            else: v = dict(use='shop', style='mixed_shop', col=k % 6)
        elif a > 1100 and h < 10.5: v = dict(use='industrial', style='tin_shed', col=paint(p), **(dict(h=round(h, 1)) if h > 9 else {}))
        elif a > 1700 and h < 17: v = dict(use='office', style='office_small', col=k % 5)
        else: continue
        out[i] = v
    return out
