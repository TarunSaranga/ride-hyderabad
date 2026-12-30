"""Where the trees of this section were read from pictures (streets.py), for section/crowns_add.py."""
from shapely import LineString, Point
import shapely
from kondapur.rail import front, yard
from kondapur.streets import ROWS, TREES

SEEN = shapely.union_all([*(Point(x, z).buffer(1.5) for _, x, z, _ in TREES), *(LineString([a, b]).buffer(2.) for _, a, b, _, _ in ROWS),
    LineString([(-2340, -4692), (-2322, -4612)]).buffer(4)])      # the median before the Hafeezpet flyover
STATION = shapely.union_all([yard()[2], front()['all']])
shapely.prepare(SEEN); shapely.prepare(STATION)


def keep(x, z): return shapely.contains_xy(SEEN, x, z) or closed(x, z)
def closed(x, z): return shapely.contains_xy(STATION, x, z)
