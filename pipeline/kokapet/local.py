"""Ground of single places in Kokapet, over the rules of every section. Photographs: Mapillary, 3 December 2026, along Shankarpalli Road (CC BY-SA 4.0, looked at only); the Ring Road as in Narsingi and the Financial District."""
from section.local import *
from section import local as common, edges
from kokapet import facts

RING = (facts.RINGNAME, facts.SERVICE)
NEOPOLIS = shapely.Polygon([(-7424, 3584), (-6560, 3584), (-6480, 4330), (-6900, 4420), (-7424, 4600)])      # plots, roads and drains laid out by the development authority from 2021 on

def _along(names, more):
    return shapely.union_all([shapely.LineString(e['p']).buffer(e['w'] / 2 + more) for e in load('graph')['edges'] if not e.get('given') and (e['name'] in names or facts.RINGNAME in names and e['cls'] == 'link')])

def kerb_zones():
    """Black and white along the Ring Road, its ramps and service roads, and along Shankarpalli Road (on every photograph). guess: also in the Neopolis layout; the rest keeps the city's yellow and black."""
    k = common.kerb_zones(); w = k.get('white'); a = shapely.union_all([_along(RING, 9.), _along((facts.WEST_MAIN,), 9.), NEOPOLIS]); return {**k, 'white': a if w is None or w.is_empty else a.union(w)}

def footpaths():
    """None along the expressway, where a clipped hedge stands right behind the kerb, and none along Shankarpalli Road: tar, then bare earth up to the walls (99 photographs)."""
    return [(_along(RING, 3.).union(_along((facts.WEST_MAIN,), 3.)), 0), *edges.footpaths()]

def surfaces(E, ln, R):
    """Kerb on the outer side of the Ring Road's service roads and planted soil between it and the cycle track, as photographed in Narsingi. guess: that it goes on the same way here."""
    U = shapely.union_all; road = U([ln[i].buffer(e['w'] / 2) for i, e in enumerate(E) if e['cls'] != 'foot' and not e['bridge']]); track = U([ln[i].buffer(e['w'] / 2) for i, e in enumerate(E) if e['name'] == 'Healthway'])
    mine = [i for i, e in enumerate(E) if e['name'] == facts.SERVICE and e['oneway'] and not e['bridge'] and not e['emb'] and not e.get('given')]; left = lambda i, d: ln[i].buffer(-(E[i]['w'] / 2 + d), single_sided=True)
    if not mine: return [], []
    kerb = U([left(i, .3) for i in mine]).difference(road.buffer(.02)).difference(track.buffer(.1)); kerb = U([g for g in getattr(kerb, 'geoms', [kerb]) if g.area > 1.5])
    strip = U([left(i, 6.) for i in mine]).intersection(track.buffer(5.)).difference(U([road, kerb, track])); strip = U([g for g in getattr(strip, 'geoms', [strip]) if g.area > 6])
    return [], [('kerb_bw', kerb), ('grass', strip)]

def planted():
    """Medians that are planted although some are little more than a metre wide."""
    return shapely.union_all([*(shapely.LineString(e['p']).buffer(9) for e in load('graph')['edges'] if e['name'] in (*RING, facts.WEST_MAIN) and not e.get('given')), NEOPOLIS])
