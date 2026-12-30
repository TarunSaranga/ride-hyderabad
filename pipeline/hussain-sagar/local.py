"""The ground of Tank Bund, of the Secretariat and of the statue of Dr. B. R. Ambedkar, where photos and OpenStreetMap's plan show more than the common rules know; read by ground_polys.py and ground_kerbs.py.
Sources: docs/research/areas/hussain-sagar.md. Tank Bund's cross-section comes from street photos of August and October 2025 (Mapillary, looked at only), +-.5 m."""
import json, os
import geo
import shapely
from section.local import *
from section import local as common
from shapely import LineString, Polygon, box
from . import facts

HALF = 3.6                      # half of a carriageway
KERB, BED, WALK = .3, 5.4, 13.4  # metres from the middle of the eastern carriageway outwards: stone kerb, bed of the oleander hedge up to BED, granite pavement up to WALK, in which the statues stand; then the garden
BUND = (1440, 3090)             # from north to south


def lanes(E):
    """The middle of both carriageways from north to south: (to the north beside the lake, to the south beside the garden)."""
    out = []
    for back in (True, False):
        P = [np.asarray(e['p'])[:, :2] for e in E if e['name'] == facts.BUND and e['oneway'] and not e['bridge']]; p = np.vstack([q for q in P if (q[-1, 1] < q[0, 1]) == back]); p = p[np.argsort(p[:, 1], kind='stable')]; out.append(p[np.concatenate([[True], np.diff(p[:, 1]) > .3])])
    return out


def strips(E):
    """The dam's strips from the lake to the back of the garden: {name: polygon}."""
    west, east = lanes(E); road = shapely.union(LineString(west), LineString(east)); part = box(9000, BUND[0], 11264, BUND[1])
    sides = {-1: Polygon([*west, (west[-1][0] - 90, west[-1][1]), (west[0][0] - 90, west[0][1])]).buffer(0), 1: Polygon([*east, (east[-1][0] + 90, east[-1][1]), (east[0][0] + 90, east[0][1])]).buffer(0)}
    ring = lambda a, b, s: road.buffer(b, cap_style='flat').difference(road.buffer(a, cap_style='flat')).intersection(sides[s]).intersection(part)
    return dict(kerb_w=ring(0, HALF + KERB, -1), walk_w=ring(HALF, facts.SHORE, -1), wall=ring(facts.SHORE, facts.SHORE + 12, -1), kerb_e=ring(0, HALF + KERB, 1), bed=ring(HALF + KERB, BED, 1), walk_e=ring(BED, WALK, 1), garden=ring(WALK, facts.EAST + 1, 1), slope=ring(facts.EAST + 1, 46, 1))


_S = {}
def surfaces(E, ln, R):
    """The promenade over the water and the footpath behind the hedge. No ground lies outside the promenade's edge: the model of Tank Bund draws the wall there, and the lake lies in front of it."""
    _S.update(strips(E)); marg = [Polygon(r).buffer(0) for r in _paved('ntr-marg')]; N = shapely.union_all([LineString(e['p']).buffer(e['w'] / 2 + KERB, cap_style='flat') for e in E if e['name'] == 'NTR Marg' and e['oneway']])
    # no kerb between its two ways: the painted barrier stands on the tarmac
    way = {k: [LineString(e['p']) for e in E if e['name'] == 'NTR Marg' and e['oneway'] and k in e['ways']] for k in (313219653, 314807974)}; way = {k: shapely.union_all(v) for k, v in way.items()}; gap = shapely.intersection(way[313219653].buffer(5.6, cap_style='flat'), way[314807974].buffer(5.6, cap_style='flat')).intersection(box(8900, 2560, 9420, 2950)).buffer(.05)
    return [('asphalt', gap)], [('hole', Polygon(r).buffer(0)) for r in _paved('ntr-marg', 'hole')] + [('kerb', N.intersection(p.buffer(.8))) for p in marg] + [('footpath', p.difference(N)) for p in marg] + [('kerb', _S['kerb_w']), ('kerb', _S['kerb_e']), ('footpath', _S['walk_w']), ('footpath', _S['walk_e']), ('soil', _S['bed']), ('hole', _S['wall'])]


def walls(E):
    """Where the wall of Tank Bund and that of NTR Marg's walk stand in the lake: water right up to them."""
    return shapely.union_all([strips(E)['wall'], *(Polygon(r).buffer(0) for r in _paved('ntr-marg', 'hole'))])


# The Secretariat: paved court between the fence along NTR Marg and the lane behind it (OpenStreetMap has its lawns, drives and car parks). guess: paved wherever the map has no lawn
COURT = [(9083, 2984), (9376, 2982), (9380, 3110), (9381, 3262), (9084, 3264)]
TEMPLES = [(9086, 3272), (9380, 3272), (9381, 3318), (9086, 3322)]      # temple, mosque and shops beside it


def _paved(id, key='paved'):
    f = os.path.join(geo.ROOT, f'data/dossier/clear/{id}.json'); return json.load(open(f)).get(key, []) if os.path.exists(f) else []


def land(land):
    P = lambda r: Polygon(r).buffer(0)
    land['plaza'] += [(P(COURT), {}), (P(TEMPLES), {})]
    for id in ('ambedkar-statue', 'martyrs-memorial', 'prasads-imax', 'flag-mast'): land['plaza'] += [(P(r), {}) for r in _paved(id)]
    if _S: land['grass'].append((_S['garden'], {})); land['scrub'].append((_S['slope'], {}))


def kerb_zones():
    """The divider under the metro has a black and white kerb (photos of 10 January 2019 and 14 April 2026); yellow and black elsewhere."""
    from section.metro import _tracks
    k = common.kerb_zones(); k['white'] = shapely.union_all([k['white'], *(LineString(p).buffer(7, cap_style='flat') for _, p in _tracks() if len(p) > 1)]); return k
