"""What is known of the roads round Masjid Banda beyond the map; read by pipeline/section/roads.py. `guess:` marks what nobody measured.

Widths were read on photographs of Mapillary (CC BY-SA 4.0, looked at only) with the car ahead as the scale: Old Bombay Road 578187341231651 (April 2025), Masjid Banda Road
145476737551808 (August 2018) and 1061357949003364 (October 2024), Gouthami Enclave Road 747014854434468 and 2096201200864206 (June 2025)."""
import numpy as np
import shapely
from shapely import LineString
from section.dual import spread

OBR = 'Old Bombay Road'
DUAL = [
    dict(names=(OBR,), w=10.2, lanes=3, median=3.2),                                                   # hedge and a row of trees with painted trunks in the divider
    dict(names=('Masjid Banda Road',), w=8.4, lanes=2, median=.7, where=lambda x, z: x > -3290),       # yellow and black concrete barrier between the shops
    dict(names=('Masjid Banda Road',), w=7.8, lanes=2, median=2.6, where=lambda x, z: x <= -3290),     # planted, with twin lamps
    dict(names=('Gouthami Enclave Road',), w=7.6, lanes=2, median=3.0),                                # clipped hedge between striped kerbs
    dict(names=('Masjid Banda Main Road',), w=7.0, lanes=2, median=2.2),                                # hedge between yellow and black kerbs (KartaView 561607818, December 2019)
    dict(names=('Spring Valley Road',), w=7.0, lanes=2, median=2.0),                                   # guess: no picture
]
# One road under several spellings in the map
SPELL = {'Gouthami Enclave': 'Gouthami Enclave Road', 'Masjid Banda Link': 'Masjid Banda Link Road', 'HCU main road (University of Hyderabad)': 'HCU Main Road', 'HCU Main Road (University of Hyderabad)': 'HCU Main Road', 'HCU main road': 'HCU Main Road',
         'HCU ROAD': 'HCU Road', 'Nanne Estate Road': 'Narne Estate Road', 'zippr road': 'Zippr Road', 'Main road': 'Main Road', 'Masjid banda - Kala Jyothi road': 'Kala Jyothi Road', 'Masjid Banda - Kala Jyothi Road': 'Kala Jyothi Road'}
# A foot path along a culvert that goes through the railway's bank only a metre below the rails; the map has it as a tunnel. Nobody has seen it.
CULVERT = {846895214, 846895215, 846895216}

# The lane under the railway at (-3534, -4948). The papers call it the Vaishali Nagar underpass: narrow, and under water after heavy rain (Siasat, 15 July 2026). The map has a tunnel of 24 m
# without the slopes that lead down to it, and splits the road into two halves before and behind it. guess: free height 3.6 m, slope 1 in 11, 6.4 m wide; it was being widened in autumn 2026.
UNDER = dict(tunnel=True, layer=-1, head=3.6, dip=(.09, 90.), lanes=2, w=6.4, fix=True, oneway=False)
HOLE = (1292551588, 824830122, 374841817, 1457074692)      # from north to south
NORTH, SOUTH = (1292551587, 1292551589), (1457074691, 1457074693)
# Undivided through the village: 7 to 8 m of tar with earth on both sides (Mapillary 122994039815923, August 2018, for the first; guess: the second is as wide). Without a number of lanes the
# common rule takes four.
WAYS = {1359244978: dict(lanes=2, w=8.), 1422029376: dict(lanes=2, w=8.), 105576153: dict(lanes=2, w=8.), 105576152: dict(lanes=2, w=8.6)}


# Gachibowli's ground was made without the laser and lies 5 m too high where Old Bombay Road comes in (37.5 at the border, the laser has 32 to 33 on both sides of it). The step has to go somewhere: without the
# laser points of the last metres the road climbs it over 200 m instead of 60.
NO_LASER = [(-4850, -2420, 130)]


def lane(E, pos, split, c):
    """The underpass becomes one piece with 40 m of its slopes on the north side; the two halves of the road come together where the slope begins."""
    mine = lambda ways: [e for e in E if set(ways) & set(e['ways']) and not e.get('given')]
    mid = [q for w in HOLE for e in mine((w,)) for q in (e['p'] if e['p'][0][1] < e['p'][-1][1] else e['p'][::-1])]; mid = np.array(sorted({tuple(np.round(q, 2)) for q in mid}, key=lambda q: q[1]))
    top, foot = mid[0], mid[-1]; begin = np.array([-3539., -5016.]); ends = mine(NORTH); far = [e for e in mine(SOUTH)]; low = max((q for e in far for q in e['p']), key=lambda q: q[1])
    at = next(k for e in far for k, i in (('a', 0), ('b', -1)) if k in e and np.hypot(*(e['p'][i]-low)) < .1 for k in (e[k],))
    pos['under-n'] = begin; like = max(mine(HOLE), key=lambda e: LineString(e['p']).length); drop = {id(e) for e in mine(HOLE)+far}
    for e in ends:      # each half ends at the head of the slope
        k, i = ('a', 0) if e['p'][0][1] > e['p'][-1][1] else ('b', -1); p = shapely.get_coordinates(LineString(e['p']).segmentize(4.)); keep = p[p[:, 1] < begin[1]-14]
        e['p'] = np.vstack([begin, keep]) if i == 0 else np.vstack([keep, begin]); e[k] = 'under-n'
    p = shapely.get_coordinates(LineString(np.vstack([begin, mid, low])).segmentize(4.))
    for _ in range(12): p[1:-1] = (p[:-2]+2*p[1:-1]+p[2:])/4
    E = [e for e in E if id(e) not in drop]
    E.append({**like, **UNDER, 'a': 'under-n', 'b': at, 'p': p, 'w0': UNDER['w'], 'bridge': False, 'emb': False, 'ways': [*HOLE, *SOUTH], 'name': 'Narne Estate Road', 'cls': 'tertiary', 'seam': {}})
    c(f'underpass of the railway: one lane of {LineString(p).length:.0f} m from', begin.tolist(), 'to', np.round(low, 1).tolist()); return E


def shape(E, pos, split, c):
    E = [e for e in E if e.get('given') or not CULVERT & set(e['ways'])]
    for e in E:
        if not e.get('given'): e['name'] = SPELL.get(e['name'], e['name'])
    return spread(lane(E, pos, split, c), pos, c, DUAL)
