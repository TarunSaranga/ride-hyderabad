"""The ground of Ameerpet where photos show more than the map; read by ground_polys.py and ground_kerbs.py. Sources: docs/research/areas/ameerpet.md."""
from section.local import *
from section import local as common
from shapely import LineString

def kerb_zones():
    """The divider under both metro lines has a black and white kerb at the foot of its concrete planter (Mapillary 468185981128273 of September 2020, 991621101376619 of July 2020); yellow and black elsewhere (some 40 photos, 2019 to 2026)."""
    from section.metro import _tracks
    k = common.kerb_zones(); k['white'] = shapely.union_all([k['white'], *(LineString(p).buffer(7, cap_style='flat') for _, p in _tracks() if len(p) > 1)]); return k
