"""Metro stations are no houses: OpenStreetMap and Overture have their boxes as outlines, and a bake would put a plain house as high as the hall on the divider below them.
The places come from SITES in src/landmarks/metro-stations/line.ts, so a station counts as soon as it is entered there."""
import re
from pathlib import Path
import shapely
from shapely import LineString
import geo

HALF = 10.5      # metres from the middle of the line: hall and platforms
_N = r'\[(-?[\d.]+), (-?[\d.]+)\]'
STATIONS = [LineString([(float(m[1]), float(m[2])), (float(m[3]), float(m[4]))]).buffer(HALF, cap_style='square') for m in re.finditer(rf'\ba: {_N}, b: {_N}', Path(geo.ROOT, 'src/landmarks/metro-stations/line.ts').read_text())]
_T = shapely.STRtree(STATIONS)


def station(p):
    """Does this outline belong to a station? More than half of it lies under or in the hall."""
    return any(p.intersection(STATIONS[i]).area > .5 * p.area for i in _T.query(p, predicate='intersects'))
