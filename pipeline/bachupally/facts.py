"""What is known of the roads of Miyapur north and Bachupally road beyond the map; read by pipeline/section/. Ways are OpenStreetMap's numbers. `guess:` marks what nobody measured.

Widths and dividers were read on street photographs of Mapillary (CC BY-SA 4.0, looked at only) with cars, lanes of 3.5 m and the paving as the scale: a drive up Bachupally Road of 13 June 2025
(sequence JtKDlEGOhRL8P9x7YdjVUg), drives along High Tension Line Road, Mayuri Nagar and the concrete road north of it of 19 July 2026 (feMgCY7yR1z62wAtdiLOoc, jr825MoysD9ictzZThOKEg), JP Nagar in
September 2019 and 2020 (8pmnxszw8dykstd1j4r1l6, yc6s216360x5uww2dwqss3). No photo shows Nizampet Road. Sources and how sure each is: docs/research/areas/bachupally.md."""
import numpy as np
import shapely
from shapely import LineString
from section.dual import spread

BOLLARAM, BACHUPALLY, NIZAMPET, HT = 'Bollaram Road', 'Bachupally Road', 'Nizampet Road', 'High Tension Line Road'
JANAPRIYA = 'Miyapur - Janapriya West City Road'
LINK, JPN, CONCRETE, HMT = 'KPHB - Mayuri Nagar Link', 'JPN Nagar Road', 'Mayuri Nagar North Road', 'HMT Swarnapuri Colony Main Road'      # the first three only while the roads are laid out: the map has no name for them, and so they get none

DUAL = [
    # Two or three marked lanes and a strip without a line on each side, 9 to 10 m between the divider and the bare earth; yellow and black kerbs, bushes and twin lamps in the divider
    dict(names=(BOLLARAM, BACHUPALLY), w=9.8, lanes=3, median=1.8),
    # guess: two lanes each way with a narrow divider, as in the next section
    dict(names=(NIZAMPET,), w=7.4, lanes=2, median=.8),
    # Two lanes each way; a planted divider with flowering trees, yellow and black kerbs and the big lattice towers of the 132 kV line in it
    dict(names=(HT,), w=7.0, lanes=2, median=3.4),
    dict(names=(LINK,), w=8.2, lanes=2, median=3.0),           # new in 2026: hedge and trees in the divider, a red and grey footpath between two kerbs
    dict(names=(JPN,), w=6.4, lanes=2, median=2.0),            # trees in the divider, a footpath with a yellow and black kerb
    dict(names=(CONCRETE,), w=7.2, lanes=2, median=1.4),       # concrete slabs; young trees in a divider with a low kerb
]
AS = {LINK: {822434138, 1097252116, 1304978520}, JPN: {271680122, 824843019, 1527815445}, CONCRETE: {656635908, 656635910, 1211221085}}

half = lambda **k: dict(dict(lanes=2, w=5.8, fix=True), **k)
WAYS = {w: half(name=HMT) for w in (359796491, 821406328, 821406329)}      # as next door in Ameenpur
WAYS.update({w: dict(surf='concrete') for w in AS[CONCRETE]})
WAYS[233386531] = dict(lanes=2, w=8.6, fix=True)               # undivided west of the bend: a double white line, carts and rain trees on both sides
WAYS.update({w: dict(lanes=2, w=7.2, fix=True) for w in (348675850, 1518656443, 1518656445, 1550280459, 1550280460, 1550280461, 1550280463, 348675234, 656635911, 281248465)})      # Mayuri Nagar's main road and the road to Nizampet village: 7 m of tar with a double line, earth beside it
WAYS.update({w: dict(lanes=2, w=7.6, fix=True) for w in (271680118, 841005130, 364496176, 1379299489, 1424035767, 1527815443, 1561957369, 1561957370, 1561957371, 1543999287)})

# One road under several spellings in the map, names of a yard or of a house, and a word nobody would put on a sign
SPELL = {'K T R Colony Road No 5': 'KTR Colony Road No. 5', 'KTR Colony Number 2': 'KTR Colony Road No. 2', 'Rd No-7 (SHS)': 'Road No. 7', 'Miyapur-Janapriya West City Road': JANAPRIYA, 'Mayuri Nagar': 'Mayuri Nagar Main Road', 'GRIET College Rd': 'GRIET College Road', 'Dr.reddy Colony': 'Dr. Reddy Colony Road', 'SLG road': 'SLG Road', 'NRI road': 'NRI Road', 'Rd Number 2': 'Road No. 2',
         'Road Number 13': 'Road No. 13', 'Road Number 28B': 'Road No. 28B', 'Sri Vinayak Nagar Rd': 'Sri Vinayak Nagar Road', 'Nadigada slum 2': '', 'Nadigada Tanda Slum': 'Nadigada Tanda Road', 'Nadigada Slum 2': '', 'Nizampet Slum': '', 'Way To Parking': '', 'Nadigada Tanda Trail': 'Nadigada Tanda Road', 'Nizampet slum': '',
         'Way to Parking': '', 'Walking Path': '', 'Jogging Track': '', 'Split 1': '', 'Block A Corridor': '', 'Block B Corridor': '', 'B K Enclave Road Number 1': 'BK Enclave Road No. 1', 'Jaya Deepika Estates': 'Jaya Deepika Estates Road',
         'TGSRTC Miyapur - 1 Bus Depot Inner Road': '', 'TGSRTC Miyapur - 2 Bus Depot Inner Road': '', 'HMT Swarnapuri Water Tower': ''}

# Private drives that swing a few metres over the border and were mapped after Miyapur was built: they would end at its edge.
CUT = {354533686, 354534676, 1200990149, 1200990150, 1459544909, 822434153}
RING = {1459361796, 1459361798, 1459361799, 1459361801}        # the drive round the three towers of Candeur 40, 21 m over the border on the south side
EDGE = -7334.                                                  # it ends here instead: further on, the towers next door stand on its line
WAYS.update({w: dict(w=3.8, fix=True) for w in RING})           # guess: a private drive one car and a half wide; Miyapur's outlines of the towers come up to it

# Water by day on NASA's laser (section/laser.py make): 10.41 and 9.93 m in November 2022 and October 2024, 34.51 m in April 2026, 22.23 m in February 2021. The radar map of 2011 to 2015 saw other levels.
LAKES = {'Kandi Kunta': 9.9, 'Achari Kunta Lake': 34.5, 'Rajivgandhi Nagar Pond': 22.2}

# Lamps: at the crossing of Bachupally Road and High Tension Line Road on photographs by night and day (Mapillary 577956051351931, 24 October 2024; 1080914497239602, 13 June 2025)
SIGNALS = [((-2203, -7520), 24, 'Bachupally Road and High Tension Line Road, Mapillary 577956051351931, 24 October 2024')]


def shape(E, pos, split, c):
    n = len(E); E = [e for e in E if e.get('given') or not CUT & set(e['ways']) or 822434153 in e['ways'] and LineString(e['p']).length > 120]; c('private drives over the border left out:', n - len(E))
    out = []
    for e in E:      # each piece north of the edge ends there, with ends of its own, or it would count as a road that goes on next door
        if e.get('given') or not RING & set(e['ways']): out.append(e); continue
        g = LineString(e['p']).segmentize(4.).intersection(shapely.box(-1e5, -1e5, 1e5, EDGE)); first, last = np.array(e['p'][0]), np.array(e['p'][-1])
        for q in getattr(g, 'geoms', [g]):
            if q.geom_type != 'LineString' or q.length < 8: continue
            p, m = shapely.get_coordinates(q), dict(e); m['p'] = p
            for k, at, was in (('a', p[0], first), ('b', p[-1], last)):
                if np.hypot(*(at - was[:2])) > .01: m[k] = ('ring', len(pos)); pos[m[k]] = np.array(at)
            out.append(m)
    c('pieces of the drive round Candeur 40:', sum(bool(RING & set(e['ways'])) for e in out if not e.get('given'))); E = out
    for e in E:
        if e.get('given'): continue
        e['name'] = SPELL.get(e['name'], e['name'])
        for n, w in AS.items():
            if w & set(e['ways']): e['name'] = n
    E = spread(E, pos, c, DUAL)
    for e in E:
        if e['name'] in AS: e['name'] = ''
    return E
