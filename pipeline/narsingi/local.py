"""Ground of single places in Narsingi, over the rules of every section. Photographs: KartaView drives 10069929 (October 2024), 2080658 and 2079814 (February 2020), looked at only."""
from section.local import *
from section import local as common
from narsingi.facts import ORR_SERVICE

RING = ('Outer Ring Road', ORR_SERVICE, 'Narsingi - Nanakramguda Service Road')

def _along(more):
    return shapely.union_all([shapely.LineString(e['p']).buffer(e['w'] / 2 + more) for e in load('graph')['edges'] if not e.get('given') and (e['name'] in RING or e['cls'] == 'link')])

def kerb_zones():
    """Black and white along the Ring Road, its ramps and its service roads, on every photograph; the rest of the section keeps the yellow and black of the city's own roads."""
    k = common.kerb_zones(); w = k.get('white'); a = _along(9.); return {**k, 'white': a if w is None or w.is_empty else a.union(w)}

def footpaths():
    """No footpath beside any of them: a clipped hedge or grass stands right behind the kerb (110 photographs along 5 km of the service road)."""
    return [(_along(3.), 0)]

def surfaces(E, ln, R):
    """Kerb on the outer side of the service roads, without a gap but for the side roads, and planted soil between it and the cycle track (both on every photograph of drive 10069929, pictures 130 to 322).
    A lawn round the Kakatiya arch: it was set up as part of the Ring Road's green zones (Telangana Today, 7 January 2021). guess: how far the lawn goes."""
    U = shapely.union_all; road = U([ln[i].buffer(e['w'] / 2) for i, e in enumerate(E) if e['cls'] != 'foot' and not e['bridge']]); track = U([ln[i].buffer(e['w'] / 2) for i, e in enumerate(E) if e['name'] == 'Healthway'])
    mine = [i for i, e in enumerate(E) if e['name'] == ORR_SERVICE and e['oneway'] and not e['bridge'] and not e['emb'] and not e.get('given')]; left = lambda i, d: ln[i].buffer(-(E[i]['w'] / 2 + d), single_sided=True)
    kerb = U([left(i, .3) for i in mine]).difference(road.buffer(.02)).difference(track.buffer(.1)); kerb = U([g for g in getattr(kerb, 'geoms', [kerb]) if g.area > 1.5])
    strip = U([left(i, 6.) for i in mine]).intersection(track.buffer(5.)).difference(U([road, kerb, track])); strip = U([g for g in getattr(strip, 'geoms', [strip]) if g.area > 6])
    return [], [('kerb_bw', kerb), ('grass', strip), ('grass', shapely.Point(-3316, 5676).buffer(9))]

def planted():
    """Medians here are planted although they are little more than a metre wide (same photographs)."""
    return shapely.union_all([shapely.LineString(e['p']).buffer(9) for e in load('graph')['edges'] if e['name'] == ORR_SERVICE and not e.get('given')])
