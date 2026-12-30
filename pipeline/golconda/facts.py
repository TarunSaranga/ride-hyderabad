"""What is known of Golconda's ground and roads; read by pipeline/section/roads.py and level.py. Ways are OpenStreetMap's numbers, points are metres on the map, heights the game's (metres above sea less 560)."""
from geo import *
from golconda.hill import ground

# Water by day in the laser points of NASA's ICESat-2 (pipeline/section/laser.py): the Musi lies at -64.8 to -65.4 on three days along 1.5 km, Shah Hatim Talab at -40.1 to -40.3.
MUSI = -65.2
LAKES = {'Musa River': MUSI, 'water 238222327': MUSI, 'water 642471507': MUSI, 'Shah Hatim Talab': -40.2, 'Langar Hauz': -51.8, 'water 147232592': -51.9, 'water 7772881': -46.2}

# Badi Baoli, the stepwell of the royal tombs (way 933350846, 18.2 by 17.4 m): src/landmarks/golconda-tombs/small.ts draws its walls and its water
PITS = [[(1391.9, 4764.3), (1410.1, 4764.3), (1410.1, 4781.7), (1391.9, 4781.7)]]

# Ways among the royal tombs and in Deccan Park: hand-dressed stone (AKTC's brief of 2018), for walkers. OpenStreetMap has them as service roads, some with their paving. guess: 3.2 m wide, and that all are of stone
PATHS = (253509641, 253509642, 253509643, 352232632, 352232699, 352232714, 352232741, 352232822, 352232842, 352233042, 352234305, 352234925, 352235130, 352235156, 352235663, 352235741, 352235907, 352236185, 352236266, 352236287,
         352236367, 352236399, 352236422, 362660004, 362702742, 825626769, 825626770, 825626771, 831673901, 1161999095, 1161999096, 1161999097, 1161999098, 1161999099)
WAYS = {i: dict(surf='paving_stones', w=3.2) for i in PATHS}
# Walks of the citadel: blocks of concrete, about 3 m wide between hedges (Wikimedia Commons, 2012 to 2023)
WAYS.update({i: dict(w=3) for i in (144771678, 352232711, 352234938, 499710483, 1446914343, 1446914344)})

# The bridge over the Musi at Langar Houz (way 363714978, 181 m from north to south). One laser point lies on its deck: -55.9 at (3111, 7436), the height of the south bank. The radar map lets it sag to 2 m over the water.
# guess: level from its middle on, down to Chevella Road with 2 to 3 in a hundred
MUSI_BRIDGE, DECK = 363714978, [(0., -57.6), (45., -56.2), (90., -55.9), (181., -55.9)]
BESIDE = [((3060.4, 7288.3), -57.6), ((3056.5, 7245.), -58.4), ((3118.6, 7460.), -55.9), ((3120.5, 7468.), -55.9)]

def known(E):
    """Heights of the roads on both its banks: (edge, metres along it, height, weight)."""
    import numpy as np
    out = []
    for i, e in enumerate(E):
        if e.get('given') or e['bridge'] or e['tunnel'] or e['emb'] or e['cls'] == 'foot': continue
        s = cum(e['p'])
        for at, y in BESIDE: out += [(i, float(s[k]), y, 60.) for k in np.flatnonzero(np.hypot(*(np.asarray(e['p']) - at).T) < 4.5)]
    return out

def pins(E, e, p):
    """The same on the deck: (sample, share of the way to the next one, height, weight)."""
    if MUSI_BRIDGE not in e['ways']: return []
    import numpy as np
    s = cum(p); flip = p[0][1] > p[-1][1]; out = []
    for d in np.arange(0, 182, 6.): y = float(np.interp(d, *zip(*DECK))); d = min(s[-1] - d if flip else d, s[-1]); k = min(max(int(np.searchsorted(s, d, 'right')) - 1, 0), len(s) - 2); out.append((k, float((d - s[k]) / (s[k + 1] - s[k])), y, 2500.))
    return out
