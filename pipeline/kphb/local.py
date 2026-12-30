"""The ground of KPHB, JNTU and Hydernagar where street photos show more than the map; read by ground_polys.py and ground_kerbs.py. Sources: docs/research/areas/kphb.md."""
from section.local import *
from section import local as common
from shapely import LineString, Polygon, box

def _station(a, b, s0, s1, v0, v1):
    a, b = np.array(a, float), np.array(b, float); u = (b - a) / np.hypot(*(b - a)); m = (a + b) / 2; n = np.array([-u[1], u[0]]); return Polygon([m + u * s + n * v for s, v in ((s0, v0), (s1, v0), (s1, v1), (s0, v1))])

def _viaduct():
    from section.metro import _tracks
    return LineString(max((p for _, p in _tracks()), key=len))

def kerb_zones():
    """Median of National Highway 65 under the metro: blocks in black and white from the crossing at JNTU Road to the eastern border and for a short piece before it (Mapillary 1777365756510158, 3 June 2025, and drives of October
    2024); yellow and black elsewhere."""
    k = common.kerb_zones(); v = _viaduct(); k['white'] = shapely.union_all([k['white'], *(v.intersection(box(x0, -9000, x1, -5000)).buffer(6, cap_style='flat') for x0, x1 in ((1016, 1090), (1280, 2100)))]); return k

def land(land):
    """The strips between the highway and the service roads at the two stations are paved: footpath, steps, parked motorcycles, stalls (street photos of 2019 to 2026). guess: how far along the road."""
    (a, b, _), (c, d, _) = own('facts').METRO['stations']; land['plaza'] += [(_station(a, b, -84, 84, -34, 34), {}), (_station(c, d, -92, 84, -34, 38), {})]
