"""Which kinds of trees stand where in these streets, for every part of the map: scatter_plants.py (HITEC City) and town.py (all sections) draw from the same table."""
import math

# Share by place, % of trees: docs/research/street/plants.md. Order: medians, avenues, campuses, lakefront, Jubilee and Kavuri Hills, Madhapur lanes, empty plots and slopes.
SHARE = {'copperpod': (6, 28, 10, 8, 18, 8, 1), 'raintree': (1, 10, 8, 8, 12, 3, 1), 'pongamia': (5, 14, 9, 10, 14, 15, 2), 'neem': (1, 6, 5, 10, 10, 22, 10), 'gulmohar': (3, 8, 5, 6, 8, 5, 1), 'peepal': (0, 1.6, 2, 3, 3, 6, 1.5), 'banyan': (0, .4, 1, 2, 1, 1, .5), 'fig': (10, 6, 5, 2, 4, 3, 0), 'mantaly': (22, 6, 12, 5, 3, 2, 0), 'alstonia': (5, 7, 7, 3, 4, 3, 0), 'royalpalm': (9, 1, 11, 4, 5, 1, 0), 'bismarck': (14, 0, 4, 1, 1, 0, 0), 'foxtail': (3, .3, 6, 2, 2.5, 3, 0), 'coconut': (1, .7, 4, 4, 4.5, 9, 2), 'conocarpus': (8, 5, 2, 1, 1, 2, 0), 'ashoka': (1, 2, 5, 1, 4, 6, 0), 'frangipani': (6, 1.5, 3, 4, 3, 2, 0), 'tecoma': (5, 1.5, 1, 2, 1, 1, 1), 'prosopis': (0, 1, 0, 24, 1, 8, 80)}
MEDIAN, STREET, CAMPUS, LAKE, HILLS, LANES, WILD = range(7)
FIT = {'neem': (4, 15), 'copperpod': (4.5, 15), 'raintree': (7, 20), 'pongamia': (3.5, 11), 'gulmohar': (4, 11), 'peepal': (6, 20), 'banyan': (7, 20), 'fig': (3.5, 12), 'mantaly': (3, 10), 'alstonia': (3.5, 14), 'royalpalm': (6, 16), 'bismarck': (3, 7.5), 'foxtail': (3, 9), 'coconut': (6, 17), 'conocarpus': (2, 8), 'ashoka': (3, 13), 'frangipani': (0, 5), 'tecoma': (0, 4), 'prosopis': (0, 8)} # metres: least and greatest height in these streets
SLIM = {'ashoka': 8, 'royalpalm': 3, 'coconut': 3, 'foxtail': 3, 'conocarpus': 2}
def table(place, h=None, slim=False):
    t = [(k, v[place] * (1 if h is None else max(0.0, 1 - max(0, FIT[k][0] - h, h - FIT[k][1]) / 1.5)) * (SLIM.get(k, .3) if slim else .25 if k == 'ashoka' and h else 1)) for k, v in SHARE.items()]; t = [q for q in t if q[1] > 0]; return t or [('raintree' if h and h > 8 else 'frangipani', 1)]
AVENUE = table(STREET)
def pick(tab, u):
    t = sum(w for _, w in tab); u *= t
    for k, w in tab:
        u -= w
        if u <= 0: return k
    return tab[-1][0]
hsh = lambda *a: (lambda v: v - math.floor(v))(math.sin(sum(q * (12.9898 + 65.17 * i) for i, q in enumerate(a)) + 3.1) * 43758.5453)
