"""The cross-section of a flyover: how wide it is, footpath, half of a median, paint, railing. Three things know of it: the road's own width (roads_profile.py), `deck_more` in the area's facts.py, and the area next door
where the same flyover goes on (its published table). The ground must know the final width as well as the table does: where a ramp lands, the asphalt starts as wide as the deck, and no kerb may stand inside it."""
import json, os
import numpy as np
from geo import AREA, AREAS, HITEC, ROOT, own

SECTION = ('w', 'walk', 'median', 'paint', 'rail')
ends = lambda d: [(d['pts'][k][0], d['pts'][k][2]) for k in (0, -1)]
says = lambda o: bool(any(o.get(k) for k in ('median', 'paint')) or any(o.get('walk') or ()))
MORE = None if HITEC else getattr(own('facts'), 'deck_more', None)
_next = None

def meets(o, d): return bool(o['name']) and o['name'] == d['name'] and o['kind'] == d['kind'] and any(np.hypot(p[0] - q[0], p[1] - q[1]) < 1 for p in ends(o) for q in ends(d))

def next_door():
    """The published flyovers of the other areas that say more of themselves than their width: [(deck, width of its road, lanes)]."""
    global _next
    if _next is None:
        _next = []
        for a in AREAS['areas']:
            f = f"{ROOT}/public/world/areas/{a['id']}"
            if a['id'] in (AREA, 'hitec') or not os.path.exists(f'{f}/decks.json'): continue
            D = [d for d in json.load(open(f'{f}/decks.json')) if says(d)]
            if D: R = json.load(open(f'{f}/roads.json'))['edges']; _next += [(d, R[d['edge']]['w'], R[d['edge']]['lanes']) for d in D if 'edge' in d]
    return _next

def cross(o):
    """Completes one deck of the table (id, kind, name, pts, w, ...). What the area itself knows comes first; else a flyover that comes over the border keeps the cross-section it has there, and
    then the width of its road and the number of lanes are returned."""
    if HITEC: return None
    if MORE: MORE(o)
    if says(o): return None
    for d, w, lanes in next_door():
        if meets(o, d): o.update({k: d[k] for k in SECTION if k in d}); return w, lanes
    return None

def widen(decks):
    """Gives the decks of the level stage the width that the table will have."""
    n = 0
    for d in decks:
        if d['kind'] in ('metro', 'foot') or d.get('given') or d['e'] is None: continue
        o = dict(kind=d['kind'], name=d['name'], pts=[[float(x), float(y), float(z)] for (x, z), y in zip(d['p'], d['y'])], w=round(d['w'], 2), walk=[0, 0]); cross(o); n += o['w'] != round(d['w'], 2); d['w'] = o['w']
    return n
