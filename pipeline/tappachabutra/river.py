"""The Musi between Attapur and Jiyaguda: open water in the middle, hyacinth and grass on both sides, as the satellite saw them on 7 April 2026 (Sentinel-2, 10 m a pixel; 13 December 2026 shows the same channel).
    HYD_AREA=tappachabutra python pipeline/tappachabutra/river.py   -> mats.json, after `make.py tappachabutra fetch`
guess: that one day in spring stands for the year. After heavy rain the river fills its bed and runs over the 100 Feet Road."""
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from geo import *
import shapely, terrain_dem
from scipy.ndimage import gaussian_filter, map_coordinates
RIVER, S, LIMIT = 'water 642471507', 3., 1500.      # near infrared: open water below, plants above; the banks of the channel lie at 1,300 to 1,700

if __name__ == '__main__':
    bed = dict(terrain_dem.water_bodies())[RIVER].intersection(shapely.box(TX0 - 40, TZ0, TX1 + 40, TZ1)); v = np.load(f'{RAW}/sat/s2_2026-04-07.npz')['B08'].astype(float)
    x0, z0, x1, z1 = bed.bounds; x, z = np.meshgrid(np.arange(x0 - 20, x1 + 20, S), np.arange(z0 - 20, z1 + 20, S)); q = gaussian_filter(map_coordinates(v, [(z - TZ0) / STEP, (x - TX0) / STEP], order=1), 1.) < LIMIT
    wet = shapely.union_all([shapely.box(a - S / 2 - .01, b - S / 2 - .01, a + S / 2 + .01, b + S / 2 + .01) for a, b in zip(x[q], z[q])]).buffer(6).buffer(-9).buffer(5)
    line = shapely.union_all([shapely.LineString(way_xz(e)).buffer(9) for e in load_osm('land') if e.get('tags', {}).get('waterway') == 'river' and e['type'] == 'way']).intersection(bed.buffer(-3))      # never closed: a channel of 18 m at least
    wet = shapely.union(wet, line).buffer(4).buffer(-4).intersection(bed); beds = bed.difference(wet).buffer(-2.5).buffer(2.5).simplify(.8); P = [p for p in getattr(beds, 'geoms', [beds]) if p.area > 300]
    out = {'Musi River': [[np.round(np.array(r.coords)[:-1], 1).tolist() for r in (p.exterior, *(i for i in p.interiors if shapely.Polygon(i).area > 200))] for p in P]}
    print(f'bed {bed.area:.0f} m2, under plants {sum(p.area for p in P):.0f} m2 in {len(P)} beds')
    with open(f'{ROOT}/pipeline/{AREA}/mats.json', 'w') as f: json.dump(out, f, separators=(',', ':'))
