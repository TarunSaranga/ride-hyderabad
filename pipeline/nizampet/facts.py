"""What is known of the roads and lakes of Nizampet and Pragathi Nagar beyond the map; read by pipeline/section/. Ways are OpenStreetMap's numbers. `guess:` marks what nobody measured.

Widths and dividers were read on open street photographs (CC BY-SA 4.0, looked at only) with cars, lanes of 3.5 m and people as the scale, good to about half a metre: Mapillary drive RPMHY1VSlULhTIsJAj6K3G down the whole
of Pragathi Nagar Road of 12 April 2026, x59mk4jz7q32qfx8zebg1s and gy2zkx50poluce9y5t4xr3 along Yellammabanda Road of 7 February 2021, KartaView drive 2080446 up Nizampet Road by night of 11 February 2020.
Sources and how sure each is: docs/research/areas/nizampet.md."""
import json
from pathlib import Path
import shapely
from shapely import LineString
from section.dual import spread

PRAGATHI, NIZAMPET, YELLAMMA = 'Pragathi Nagar Road', 'Nizampet Road', 'Yellammabanda Road'
north, garden, corner = (lambda x, z: z < -9340), (lambda x, z: -9340 <= z < -8548), (lambda x, z: -8548 <= z < -8505 and x < 1513)
kerb, lake, barrier = (lambda x, z: -8548 <= z < -8046 and not corner(x, z)), (lambda x, z: -8046 <= z < -7886), (lambda x, z: z >= -7886)
boxes = lambda x, z: -8015 < z < -7735      # on Nizampet Road

DUAL = [
    # Two lanes of worn grey concrete a side and bare earth up to the shops; between them a strip of garden behind walls, 5 m wide in the middle of Pragathi Nagar, 3.5 to 4 m north of it, 1.5 m south of the cross street
    dict(names=(PRAGATHI,), w=7.6, lanes=2, median=3.7, where=north),
    dict(names=(PRAGATHI,), w=7.6, lanes=2, median=4.9, where=garden),
    dict(names=(PRAGATHI,), w=7.4, lanes=2, median=4.0, where=corner),
    dict(names=(PRAGATHI,), w=7.2, lanes=2, median=1.5, where=kerb),
    dict(names=(PRAGATHI,), w=7.0, lanes=2, median=0.1, meet=1.5, where=lake),      # over the causeway between the two halves of Amber Cheruvu: one roadway with a double line
    dict(names=(PRAGATHI,), w=7.0, lanes=2, median=.8, where=barrier),
    # guess: two lanes a side as next door in Bachupally and KPHB; the night photos show the divider only
    dict(names=(NIZAMPET,), w=7.4, lanes=2, median=1.9, where=boxes),
    dict(names=(NIZAMPET,), w=7.4, lanes=2, median=.8, where=lambda x, z: not boxes(x, z)),
    dict(names=(YELLAMMA,), w=5.2, lanes=2, median=2.2),
]

# Pragathi Nagar Road: walls .75 to .9 m high, painted with half circles and with a picket fence of yellow and black panels on top in the middle of town, plain in the north; courses of stone in the cross street.
# Shrubs of every kind behind them, a board on a post every 12 to 15 m. The big trees come from the height map of crowns.
GREEN = [('oleander', .5, .8), ('duranta', 1.2, 2.), ('ixora', 1., 1.7), ('lantana', .7, 1.1), ('areca', .3, .5), ('bougpink', .5, .8), ('tecoma', .35, .55)]
PLANTERS = {
    PRAGATHI: [
        dict(kind='planter_high', slim='planter_yb', least=2.4, wide=6., rows=[.7, 1.6], bushes=GREEN, step=2.2, lamp=36, board=14., where=north),
        dict(kind='planter_mural', slim='planter_yb', least=3., wide=6.4, rows=[.9, 1.9], bushes=GREEN, step=2.4, lamp=0, board=13., where=garden),
        dict(kind='planter_stone', slim='planter_high', least=3.7, wide=6., rows=[1.1], bushes=GREEN, step=2.6, lamp=34, where=corner),
        dict(kind='planter_grey', barrier='jersey', bushes=GREEN, where=barrier)],
    NIZAMPET: [dict(kind='planter_yb', bushes=GREEN[:4], step=1.8, lamp=30, board=15., where=boxes)],      # guess: the wall's colours, seen by night only
    YELLAMMA: [dict(kind='planter_yb', bushes=[('oleander', .5, .9), ('oleander', .6, 1.), ('tecoma', .5, .8), ('bougpink', .6, .9)], step=1.8, lamp=28)],
}

# One road under several spellings in the map, names of a yard or of a house, and words nobody would put on a sign
NUMBER = {n: 'Road No. ' + n.split()[-1] for n in ('Number 10-C',)}
SPELL = {**NUMBER, 'Esswar Villas Road': 'Eswar Villas Road', 'Esswar villas road': 'Eswar Villas Road', 'Eswar Villas road': 'Eswar Villas Road', 'Eswarvillas Road': 'Eswar Villas Road', 'Vertex Lake Veiw Road': 'Vertex Lake View Road', 'Lakeview Colony Road': 'Lake View Colony Road',
         'K T R Colony Road No 5': 'KTR Colony Road No. 5', 'KTR Colony Number 2': 'KTR Colony Road No. 2', 'shivalayam road': 'Shivalayam Road', 'Rajhiv Gruha Kalpa Main Road': 'Rajiv Gruhakalpa Main Road', 'Kakathieya Hills Road': 'Kakatiya Hills Road',
         'Kakatiya Nagar Road No:02': 'Kakatiya Nagar Road No. 2', 'Friends Sreet': 'Friends Street', 'Incois Road': 'INCOIS Road', 'Rd No-7 (SHS)': 'Road No. 7', 'Aditya Hills Road NO1': 'Aditya Hills Road No. 1', 'Crayons School Rd': 'Crayons School Road',
         'Sai JyothiNivas Road': 'Sai Jyothi Nivas Road', 'Nizampet slum': '', 'Nizampet Slum': '', 'Srinivasam Apartments': '', 'Nizampet': ''}

# The lakes are shown as they were on 7 April 2026, full to their mapped shores; on 13 December 2026 Nizam Talab was half drained for works and Nizampet Cheruvu dry (Sentinel-2). The second outline of Nizampet Cheruvu is the same pond mapped twice.
KEEP = ('Nizam Talab', 'Amber Cheruvu', 'Madhuranagar Lake', 'Nizampet Cheruvu', *(f'water {i}' for i in (11988673, 11988674, 11988675, 11988676, 11988678, 11988681, 11988682)))
DRY = (878078597,)
# Water by day on NASA's laser (section/laser.py): Nizam Talab 32.56 m on 4 November 2021; Amber Cheruvu 18.0 to 20.6 m between 2019 and 2026, about 20 m in 2023 and 2024
# guess: a metre less in April at Nizam Talab, below the lanes along its northern shore
LAKES = {'Nizam Talab': 31.5, 'Amber Cheruvu': 20.0}

# Beds of water hyacinth on 7 April 2026 (Sentinel-2, pipeline/moosapet/mats.py); the photos of 12 April 2026 show them beside the causeway; by December those of Amber Cheruvu were cleared away. guess: that spring stands for the year
_m = Path(__file__).with_name('mats.json')
MATS = {k: shapely.union_all([shapely.Polygon(r[0], r[1:]).buffer(0) for r in v]) for k, v in json.loads(_m.read_text()).items()} if _m.exists() else {}
MATS_NEAR = 70.      # 62 ha of them: plants stand where a road is within 70 m, green ground beyond


# The causeway through Amber Cheruvu (z, height): NASA's laser of 7 February 2020 crossed it at (1484, -8080) and (1488, -8037), lowest light 21.8 and 22.0 m; the radar map has water there and jumps between 20.5 and 21.6
CAUSEWAY = [(-8300, 20.9), (-8250, 21.2), (-8200, 21.6), (-8120, 21.8), (-8080, 21.9), (-8037, 22.0), (-7900, 21.9), (-7830, 21.7), (-7790, 21.6)]


def known(E):
    """Heights of roads that somebody measured: (edge, metres along it, height, weight)."""
    import numpy as np
    z, y = np.array(CAUSEWAY).T; out = []
    for i, e in enumerate(E):
        if e.get('given') or e['name'] != PRAGATHI or e['cls'] != 'secondary': continue
        l = LineString(e['p'])
        for s in np.append(np.arange(0, l.length, 8.), l.length):
            q = l.interpolate(s)
            if z[0] <= q.y <= z[-1]: out.append((i, float(s), float(np.interp(q.y, z, y)), 8.))
    return out


def shape(E, pos, split, c):
    for e in E:
        if e.get('given'): continue
        e['name'] = SPELL.get(e['name'], e['name'])
        if e['cls'] == 'secondary' and e['oneway'] and not e['name'] and 1380 < LineString(e['p']).interpolate(.5, normalized=True).x < 1540: e['name'] = PRAGATHI      # its western half south of the cross street has no name on the map
        if e['name'] == YELLAMMA and e['cls'] == 'residential': e['cls'] = 'tertiary'      # two divided lanes a side with shops and buses: wider than the map's word for it
        if e['name'] == PRAGATHI and e.get('emb'): e['emb'], e['layer'] = False, 0      # the map calls the causeway an embankment, which would follow the ground of the lake: known() gives its height
        # Lanes of concrete with a joint down the middle from the northern end to the cross street, and in Yellammabanda; worn asphalt without lines along the lake (photos of April 2026 and February 2021)
        if e['name'] == YELLAMMA or e['name'] == PRAGATHI and LineString(e['p']).interpolate(.5, normalized=True).y < -8500: e['surf'] = 'concrete'
    return spread(E, pos, c, DUAL)
