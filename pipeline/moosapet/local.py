"""The ground of Moosapet and Kukatpally south where photos show more than the map; read by ground_polys.py and ground_kerbs.py. Sources: docs/research/areas/moosapet.md."""
from section.local import *
from section import local as common
from shapely import LineString, Polygon

def _station(a, b, s0, s1, v0, v1):
    a, b = np.array(a, float), np.array(b, float); u = (b - a) / np.hypot(*(b - a)); m = (a + b) / 2; n = np.array([-u[1], u[0]]); return Polygon([m + u * s + n * v for s, v in ((s0, v0), (s1, v0), (s1, v1), (s0, v1))])

def kerb_zones():
    """The divider of National Highway 65 under the metro is painted black and white, and so is the kerb of the flyover's footpath (Mapillary: drives of August 2018, December 2019, July 2025); yellow and black elsewhere, as on the road past the IDL lake (June 2025)."""
    from section.metro import _tracks
    k = common.kerb_zones(); v = LineString(max((p for _, p in _tracks()), key=len)); k['white'] = shapely.union_all([k['white'], v.buffer(7, cap_style='flat')]); return k

def land(land):
    """Green: water hyacinth on the lakes (facts.py, MATS). Paved: the strips between the highway and the shops at Kukatpally, Balanagar and Moosapet stations (street photos of 2018 to 2026). guess: how far along the road."""
    land['grass'] += [(p, {}) for m in own('facts').MATS.values() for p in shapely.get_parts(m)]
    land['plaza'] += [(_station(a, b, -88, 88, -32, 32), {}) for a, b, _ in own('facts').METRO['stations'][:3]]
