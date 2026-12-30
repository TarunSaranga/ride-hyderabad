"""What is known of Gachibowli's roads. Ways are OpenStreetMap's numbers. Pictures: KartaView (CC BY-SA 4.0), looked at only. `guess:` marks what nobody measured."""
import numpy as np
import shapely
from shapely import LineString
from geo import Grid, load

# The lane under the Outer Ring Road at (-2385, 454): OpenStreetMap has 47 m of it as a tunnel at layer -1. Without the slopes that lead down to it the bake laid it level across the
# Ring Road, and the PJR Flyover passed 2 m above it. guess: free height 2.9 m, slope 1 in 8; no picture shows it.
LANE = dict(tunnel=True, layer=-1, head=2.9, dip=(.125, 60.), lanes=1, w=4.6, fix=True)
EAST = (1455714321, 1455714322)      # its two one-way halves on the east side, 4 to 6 m apart: one lane here, or two trenches would lie in each other
WAYS = {
    589252278: LANE, 589252277: LANE, EAST[0]: {**LANE, 'oneway': False},
    # The southern foot of the PJR Flyover is a ramp between walls; the first span begins at about (-2405, 478), where the road lies some 3.5 m above the Ring Road (KartaView 10086217/76 to 80, October 2024).
    1411782955: dict(emb=True, layer=1), 1466377019: dict(emb=True, layer=1),
    # The old flyover comes in at the border still 6 m up (HITEC City's table, not touched here), and OpenStreetMap's bridge ends 120 m on: 8 % down. guess: the north ramp goes on over the next 25 m of its own lane, 6 %; beside the south one there is no room for that.
    749707311: dict(emb=True, layer=1),
    1573260381: dict(bridge=False, layer=0),      # 7 m of path between two doors of IIIT: level ground
    1411059365: dict(bridge=True, layer=1), 1411059367: dict(bridge=True, layer=1),      # stairs of the foot bridge over ISB Road
}

def shape(E, pos, split, c):
    """The lane under the Ring Road becomes one piece from end to end: with a node under a carriageway, half of that carriageway would lie over a hole."""
    L = [next(e for e in E if w in e['ways'] and not e.get('given')) for w in (EAST[0], 589252278, 589252277)]; E = [e for e in E if e['ways'] != [EAST[1]] and not any(e is l for l in L[1:])]
    p = np.vstack([np.linspace(L[0]['p'][0], L[0]['p'][-1], 9), L[1]['p'][1:], L[2]['p'][1:]]); L[0].update(p=p, b=L[2]['b'], ways=[w for l in L for w in l['ways']])
    for way, to in ((614574302, -1), (750008341, 1)):      # two lanes of My Home Vihanga are drawn through its office block on the Ring Road. guess: they pass in front of it and behind it
        for e in E:
            if way not in e['ways'] or e.get('given'): continue
            q = shapely.get_coordinates(LineString(e['p']).segmentize(3.)); u, v = (q - BLOCK[0]) @ BLOCK[1], (q - BLOCK[0]) @ BLOCK[2]; w = np.clip((BLOCK[3] + 14 - np.abs(u)) / 14, 0, 1); w = w * w * (3 - 2 * w); w[[0, -1]] = 0
            e['p'] = q + (w * (to * BLOCK[4] - v))[:, None] * BLOCK[2]
    # The west stairs of the foot bridge over ISB Road are mapped 4.2 m from the middle of a carriageway that is 5.4 m wide on that side, and their foot was tied to its middle. They stand on the footpath, as the east ones do.
    st, br = (next(e for e in E if w in e['ways'] and not e.get('given')) for w in (1411059365, 1411059366)); top = next(st[k] for k in 'ab' if st[k] in (br['a'], br['b']))
    foot, head = np.array([-3814.5, 153.4]) + WEST, np.array([-3823.42, 169.18]) + WEST; pos[top] = head; pos['isb-stairs'] = foot
    st.update(a='isb-stairs', b=top, p=shapely.get_coordinates(LineString([foot, head]).segmentize(2.))); i = 0 if br['a'] == top else -1; far = br['p'][-1 if i == 0 else 0].copy(); br['p'] = shapely.get_coordinates(LineString([head, far] if i == 0 else [far, head]).segmentize(2.))
    return E

WEST = 3.4 * np.array([-.868, -.496])

BLOCK = (np.array([-5441.3, 633.9]), np.array([.949, .315]), np.array([-.315, .949]), 25., 14.6)      # middle of that building, along it, across it, half its length, distance of a lane from its middle

def pins(E, e, p):
    """Both stairs of the foot bridge over ISB Road end on the footpath; no path is tied to them, so nothing else says that they come down."""
    if not {1411059365, 1411059367} & set(e['ways']): return []
    g = Grid(load('dem')['bare']); k = 0 if p[0][1] < p[-1][1] else len(p) - 1; a = min(k, len(p) - 2); return [(a, float(k - a), float(g.at(*p[k])), 6000.)]
