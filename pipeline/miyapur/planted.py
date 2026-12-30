"""Where the trees of this section were read from pictures or laid out by hand (plants.py), for section/crowns_add.py."""
import shapely
from shapely import Polygon

import geo
from miyapur import calvary, cinemas, civic, junction, lakes
from miyapur.frame import area
from miyapur.level import DEPO, PARK

_land = {w['id']: w for w in geo.load_osm('land')}
# The MDAV school with its courtyard, the forecourts of Miyapur station, the park of plants.py, the metro depot;
# the basins of the lakes with their paths (lakes.py, which takes them from the bake: here they come from the map)
LAID = shapely.union_all([area(487, 69, 636, 221), area(1068, -229, 1262, -102), *(Polygon(geo.way_xz(_land[i])).buffer(1) for i in (PARK, DEPO) if i in _land),
    lakes.PAVED.buffer(.8), *(Polygon(geo.way_xz(_land[i])).buffer(lakes.CREST[1] if i == lakes.MIYAPUR['way'] else 1) for i in lakes.BY_WAY if i in _land)])
shapely.prepare(LAID)


def closed(x, z):
    return shapely.contains_xy(LAID, x, z) or any(m.reserved(x, z) for m in (calvary, cinemas, civic, junction))


keep = closed
