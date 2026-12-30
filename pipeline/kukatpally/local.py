"""The ground of Kukatpally and Vivekananda Nagar where pictures show more than the map; read by ground_polys.py and ground_kerbs.py. Sources: docs/research/areas/kukatpally.md."""
from section.local import *
from section import local as common
from shapely import LineString, Polygon
from kukatpally import nalla

PIT = Polygon([(2942, -7252), (3060, -7250), (3125, -7150), (3120, -7062), (2942, -7062)])      # building site of Bhavya's Avani, bare on 13 December 2026 (Sentinel-2); guess: its edge, +-10 m

def kerb_zones():
    """The divider of National Highway 65 under the metro is painted black and white (Mapillary: June and July 2025), as next door in Moosapet; its outer kerbs and those of NTR Nagar Road, Gajularamaram Road and Vivekananda Nagar Road are yellow and black."""
    from section.metro import _tracks
    k = common.kerb_zones(); v = LineString(max((p for _, p in _tracks()), key=len)); k['white'] = shapely.union_all([k['white'], v.buffer(7, cap_style='flat')]); return k

def surfaces(E, ln, R):
    """The park round Nalla Cheruvu (nalla.py): paved track and court, lawns; before the greenery of the satellite picture, which would cut the track to pieces."""
    grass, plaza, _ = nalla.ground(); parts = lambda l: [p for g in l for p in shapely.get_parts(g) if p.area > 1]
    from kukatpally.facts import ARCH, BAZAAR
    halves = [i for i in R if E[i]['oneway'] and E[i]['name'] == BAZAAR and ln[i].distance(shapely.Point(ARCH)) < 9]; street = shapely.union_all([ln[i].buffer(E[i]['w'] / 2 + .05, cap_style='flat') for i in halves]).buffer(1.2).buffer(-1.2).difference(shapely.Point(ARCH).buffer(1.1))      # asphalt up to the middle pillar of the arch
    return [('asphalt_old', street)] if halves else [], [('plaza', shapely.union_all(parts(plaza))), ('grass', shapely.union_all(parts(grass)))]

def land(land):
    """The bare road beside Nalla Cheruvu (nalla.py), the building site of Avani."""
    land['soil'] += [(p, {}) for g in nalla.ground()[2] for p in shapely.get_parts(g) if p.area > 1]
    land['soil'].append((PIT, {})); land['grass'] = [(g.difference(PIT), t) for g, t in land['grass']]; land['plot'] = [(g.difference(PIT), t) for g, t in land['plot']]
