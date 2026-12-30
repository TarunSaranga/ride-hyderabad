"""The ground of Miyapur north and Bachupally road where street photos show more than the map; read by ground_polys.py and ground_kerbs.py. Sources: docs/research/areas/bachupally.md."""
from section.local import *
from section import local as common
from bachupally.facts import AS, LINK

def _link(more):
    return shapely.union_all([shapely.LineString(e['p']).buffer(e['w'] / 2 + more) for e in load('graph')['edges'] if not e.get('given') and AS[LINK] & set(e['ways'])])

def kerb_zones():
    """Black and white along the new link road to KPHB (Mapillary, sequence feMgCY7yR1z62wAtdiLOoc, 19 July 2026); the older roads have yellow and black."""
    k = common.kerb_zones(); w, a = k.get('white'), _link(6.); return {**k, 'white': a if w is None or w.is_empty else a.union(w)}

def footpaths():
    """A footpath of red and grey slabs between two kerbs on both sides of the link road (same photographs). guess: 2 m wide, as far as the bend."""
    return common.footpaths() + [(_link(9.), 2.)]
