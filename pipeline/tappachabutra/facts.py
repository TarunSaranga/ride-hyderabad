"""What is known of the roads and the ground of Tappachabutra, Karwan and Jiyaguda beyond OpenStreetMap; read by pipeline/section/. Ways are OpenStreetMap's numbers, points are metres on the map, heights the game's
(metres above sea less 560). Sources and how sure each is: docs/research/areas/tappachabutra.md; `guess:` marks what nobody measured."""
from geo import *
from pathlib import Path
import shapely
import sys; sys.path.insert(0, f'{ROOT}/pipeline')
from section.dual import spread

GR, KR, HUNDRED = 'Golconda Road', 'Karwan Road', '100 Feet Road'

# The Musi falls by 4.7 m on its way through this section. NASA's laser met its water at -69.9 by x 6220 and 6300 (3 March 2024), at -69.5 by x 6510 (September 2020), at -69.6 to -70.0 by x 6640 and at -70.2 by x 6720
# (2019, 2022). Next door it is drawn at -65.2, measured 2 km upstream. The radar map's lowest samples on the channel lead from one to the other: -67.5 by x 5500, -68.9 by 5710, -69.4 by 5790, -69.8 from 5920 on.
# guess: that it comes down over sills of rock, each about a metre high; the first ones must bridge what the water next door lies too high
RIVER, GAP = 'water 642471507', 12.
POOLS = [(5376., 5408., -65.2), (5408., 5462., -66.3), (5462., 5530., -67.3), (5530., 5640., -68.2), (5640., 5770., -68.8), (5770., 5930., -69.4), (5930., 6700., -69.8)]
POOLED = (RIVER,)      # its one level gives way to those of water(), here and where the neighbours' tables draw it on through our box
_m = Path(__file__).with_name('mats.json')
MATS = {k: shapely.union_all([shapely.Polygon(r[0], r[1:]).buffer(0) for r in v]) for k, v in json.loads(_m.read_text()).items()} if _m.exists() else {}

def water():
    """The river in level pools with a sill between each two; called by terrain_dem.py."""
    import terrain_dem
    bed = dict(terrain_dem.water_bodies())[RIVER]; out = []
    for k, (a, b, y) in enumerate(POOLS):
        g = bed.intersection(shapely.box(a + (GAP / 2 if k else 0), TZ0, b - (GAP / 2 if k < len(POOLS) - 1 else 0), TZ1)); g = max(getattr(g, 'geoms', [g]), key=lambda v: v.area); out.append(dict(name='Musi River', y=y, raw=y, bank=y, poly=g, bed=g))
    return out


SPELL = {'Golconda Rd': GR, 'Golkonda Road': GR, 'Karvan Road': KR, 'Marati Basti Rd': 'Marathi Basti Road', 'AI Noor Masjid Road': 'Al Noor Masjid Road', '\\': ''}
RING = (400707867, 750325477)      # the road along the Musi from Jiyaguda to Purana Pul: 100 Feet Road to the traffic police and the papers, without a name on the map

WAYS = {
    # From Toli Masjid to Jiyaguda: four lanes wide, worn tarmac without a line, bare earth on both sides, houses 18 to 25 m apart (KartaView drive 2086774, 6 March 2020, 39 photos)
    750325478: dict(lanes=4, w=12.6), 750616477: dict(lanes=4, w=12.6),
}

DUAL = [dict(names=(GR,), w=7.4, lanes=2, median=1.5),                  # a kerb with trees in a row (Mapillary, 6 March 2020)
        dict(names=(HUNDRED,), w=8.4, lanes=2, median=1.8),             # lamps with two arms between low walls (Mapillary, 6 March 2020: 1583490088776); 3 m of bare earth outside
        dict(names=(KR,), w=7.2, lanes=2, median=1.2, where=lambda x, z: z > 7400)]

# 100 Feet Road's divider: low walls without paint, a few weeds, lamps with two arms every 30 m or so (Mapillary, 6 March 2020: 1583490085331, 1583490091911)
PLANTERS = {HUNDRED: dict(kind='planter_grey', bushes=[('lantana', .3, .5)], step=9., lamp=29)}

def shape(E, pos, split, c):
    for e in E:
        if e.get('given'): continue
        e['name'] = SPELL.get(e['name'], e['name'])
        if set(RING) & set(e['ways']): e['name'] = HUNDRED
    return spread(E, pos, c, DUAL)
