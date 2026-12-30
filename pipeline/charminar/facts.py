"""What is known of the roads, the ground and the river in the Old City round Charminar beyond OpenStreetMap; read by pipeline/section/. Ways are OpenStreetMap's numbers, points are metres on the map, heights the game's
(metres above sea less 560). Sources and how sure each is: docs/research/areas/charminar.md; `guess:` marks what nobody measured."""
from geo import *
from pathlib import Path
import shapely
import sys; sys.path.insert(0, f'{ROOT}/pipeline')
from section.dual import spread

# The Musi: NASA's laser met the pool above the weir at -73.6 to -74.5 (2019 to 2025), the channel from there to Naya Pul at -75.3 to -75.9 (2019 to 2026) and the bed at Salar Jung Bridge at -76.2 (February 2025)
# guess: that it falls over a sill of rock between the first two, where the open map ends one water and begins the next
LEVELS = {'water 238222325': -74.0, 'water 8977654': -75.6, 'water 8978996': -76.2}; GAP = 12.; POOLED = tuple(LEVELS)      # each has its level in water()
_m = Path(__file__).with_name('mats.json')
MATS = {k: shapely.union_all([shapely.Polygon(r[0], r[1:]).buffer(0) for r in v]) for k, v in json.loads(_m.read_text()).items()} if _m.exists() else {}      # river.py

def water():
    """The river in three level pools with a sill between each two; called by terrain_dem.py."""
    import terrain_dem
    W = dict(terrain_dem.water_bodies()); out, before = [], shapely.Polygon()
    for name, y in LEVELS.items():
        g = W[name].difference(before.buffer(GAP)); before = shapely.union(before, W[name]); g = max(getattr(g, 'geoms', [g]), key=lambda v: v.area); out.append(dict(name=name, y=y, raw=y, bank=y, poly=g, bed=g))
    return out
