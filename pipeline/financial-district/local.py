"""Ground of single places in the Financial District, over the rules of every section. Photographs: Mapillary (June 2020 to October 2026) and KartaView drives 10835785 (April 2025) and 11401049 (June 2025), CC BY-SA 4.0, looked at only."""
from section.local import *
from section import local as common, edges
from importlib import import_module
facts = import_module('financial-district.facts')

RING = (facts.RING, facts.SERVICE, facts.HALF)
OFFICES = shapely.Polygon([(-5130, 1560), (-4560, 1500), (-3960, 1700), (-3420, 1830), (-3060, 2010), (-3040, 2290), (-3330, 2560), (-3700, 2720), (-4300, 2760), (-5150, 2560)])      # between Gowlidoddi and the Ring Road: the office parks laid out by the state
VILLAGE = shapely.Polygon([(-3835, 1885), (-3440, 1890), (-3440, 2080), (-3560, 2145), (-3700, 2140), (-3830, 2060)])      # old Nanakramguda

def _along(names, more):
    return shapely.union_all([shapely.LineString(e['p']).buffer(e['w'] / 2 + more) for e in load('graph')['edges'] if not e.get('given') and (e['name'] in names or facts.RING in names and e['cls'] == 'link')])

def kerb_zones():
    """Black and white along the Ring Road, its ramps, its service roads and the road below it at Nanakramguda; green and white in the office quarter (photographs of 2023 to 2026); the rest keeps the city's yellow and black."""
    k = common.kerb_zones(); w, g = k.get('white'), k.get('green'); a = _along(RING, 9.).union(shapely.box(-3040, 2030, -2600, 2190)); U = lambda p, q: q if p is None or p.is_empty else p.union(q)
    return {**k, 'white': U(w, a), 'green': U(g, OFFICES.difference(a).difference(VILLAGE))}

def footpaths():
    """None along the expressway, where a clipped hedge stands right behind the kerb, and none in the lanes of the old village: tar, then earth up to the shops."""
    return [(_along(RING, 3.), 0), (VILLAGE, 0), *edges.footpaths()]

def surfaces(E, ln, R):
    """Kerb on the outer side of the Ring Road's service roads and planted soil between it and the cycle track, as photographed south of the border at Narsingi. guess: that it goes on the same way here."""
    U = shapely.union_all; road = U([ln[i].buffer(e['w'] / 2) for i, e in enumerate(E) if e['cls'] != 'foot' and not e['bridge']]); track = U([ln[i].buffer(e['w'] / 2) for i, e in enumerate(E) if e['name'] == 'Healthway'])
    mine = [i for i, e in enumerate(E) if e['name'] in (facts.SERVICE, facts.HALF) and e['oneway'] and not e['bridge'] and not e['emb'] and not e.get('given')]; left = lambda i, d: ln[i].buffer(-(E[i]['w'] / 2 + d), single_sided=True)
    if not mine: return [], []
    kerb = U([left(i, .3) for i in mine]).difference(road.buffer(.02)).difference(track.buffer(.1)); kerb = U([g for g in getattr(kerb, 'geoms', [kerb]) if g.area > 1.5])
    strip = U([left(i, 6.) for i in mine]).intersection(track.buffer(5.)).difference(U([road, kerb, track])); strip = U([g for g in getattr(strip, 'geoms', [strip]) if g.area > 6])
    return [], [('kerb_bw', kerb), ('grass', strip)]

def planted():
    """Medians that are planted although they are little more than a metre wide: along the service roads and in the office quarter (hedges and small trees on every photograph)."""
    return shapely.union_all([*(shapely.LineString(e['p']).buffer(9) for e in load('graph')['edges'] if e['name'] in RING and not e.get('given')), OFFICES.difference(VILLAGE)])
