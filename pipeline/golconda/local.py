"""Ground of single places in the Golconda section, over the common rules (pipeline/section/local.py)."""
from section.local import *
from section.local import kerb_zones as common

# Deccan Park: the forecourt between the road and the half-round drive, pale and bare on the satellite pictures of 2026. guess: that it is paved
FORECOURT = [(1840, 4656), (1826, 4664), (1813, 4678), (1806, 4689), (1805, 4704), (1811, 4717), (1819, 4727), (1831, 4732)]
# bare pale ground: the strip along the road where the small buildings and tanks stood, and the site of the hall
CLEARED = [[(1808, 4744), (1826, 4742), (1812, 4880), (1788, 4900), (1782, 4860), (1790, 4760)], [(1728, 4618), (1772, 4610), (1778, 4660), (1732, 4668)]]
# grass that is watered in the dry months too: the mount and the lawns inside the drives
LAWN = [[(1500, 4744), (1536, 4734), (1572, 4740), (1590, 4752), (1580, 4826), (1540, 4838), (1508, 4828), (1498, 4790)], [(1610, 4736), (1628, 4722), (1690, 4808), (1586, 4824), (1584, 4806)], [(1738, 4683), (1802, 4690), (1800, 4702), (1738, 4695)]]
# Kept lawns of the citadel, bright green on photos of 2012 to 2023 (Wikimedia Commons, looked at only): round the walls before the Balahisar gate, on both sides of the way in, before the armoury, beside the great arch, in the court of the
# Taramati Mosque. guess: their edges, taken along the walks of the map
LAWN += [[(2131, 5921), (2146, 5929), (2150.5, 5950), (2145, 5983.5), (2096, 5967), (2104, 5953), (2112, 5943), (2126, 5933)], [(2094, 5972), (2143, 5987.5), (2140, 6003), (2136, 6006.5), (2080, 5995)],
         [(2020, 5958), (2022, 5941.5), (2070, 5945.5), (2059, 5959), (2053, 5964), (2047, 5966), (2018, 5964)], [(2000, 5972), (2018, 5968.5), (2047, 5970), (2057, 5967), (2076, 5975), (2076, 5978), (2033, 5973), (2031, 5982), (2019, 5981.5), (2018, 5990), (2006, 5988), (1992, 5984)],
         [(2063, 5960), (2075.5, 5941), (2090, 5958), (2094, 5962), (2081, 5984), (2077, 5976)], [(1989, 6033), (1991, 6004), (2004, 6003), (2022, 6006), (2078, 6010), (2068, 6062), (2063, 6070), (2053, 6075), (2000, 6073), (1986, 6036)], [(1964, 6036), (1981, 6036), (1994, 6073), (1968, 6074), (1960, 6054)]]

def land(land):
    P = lambda r: shapely.Polygon(r).buffer(0)
    land['plaza'].append((P(FORECOURT), {})); land['soil'] += [(P(r), {}) for r in CLEARED]; land['grass'] += [(P(r), {}) for r in LAWN]

def kerb_zones():
    """Before Deccan Park the kerb is black and white (Mapillary, January 2017)."""
    k = common(); front = shapely.LineString([(1862, 4493), (1850.5, 4623.7), (1848.1, 4652.1), (1838.2, 4734.7), (1826.7, 4828.7), (1805.8, 4965.3)]).buffer(9); return {**k, 'white': shapely.union(k['white'], front)}
