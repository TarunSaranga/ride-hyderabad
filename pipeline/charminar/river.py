"""The Musi between Purana Pul and Salar Jung Bridge: open water in the channel, grass and hyacinth on the rest of the bed, as the satellite saw them on 13 December 2026 (Sentinel-2, 10 m a pixel; 7 April 2026 shows the same channel).
    HYD_AREA=charminar python pipeline/charminar/river.py   -> mats.json, after `make.py charminar fetch`
guess: that one day in winter stands for the year. When the gates of Osman Sagar and Himayat Sagar open, the river fills its bed from wall to wall."""
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from geo import *
import shapely, terrain_dem
from scipy.ndimage import gaussian_filter, map_coordinates
from charminar.facts import LEVELS
S, LIMIT = 3., 1500.      # near infrared: open water below, plants above

if __name__ == '__main__':
    v = np.load(f'{RAW}/sat/s2_2026-12-13.npz')['B08'].astype(float); W = dict(terrain_dem.water_bodies()); out = {}
    river = shapely.union_all([shapely.LineString(way_xz(e)).buffer(8) for e in load_osm('land') if e.get('tags', {}).get('waterway') == 'river' and e['type'] == 'way'])
    for name in LEVELS:
        bed = W[name].intersection(shapely.box(TX0 - 40, TZ0 - 40, TX1 + 40, TZ1)); x0, z0, x1, z1 = bed.bounds; x, z = np.meshgrid(np.arange(x0 - 20, x1 + 20, S), np.arange(z0 - 20, z1 + 20, S))
        q = gaussian_filter(map_coordinates(v, [(z - TZ0) / STEP, (x - TX0) / STEP], order=1, mode='nearest'), 1.) < LIMIT
        wet = shapely.union_all([shapely.box(a - S / 2 - .01, b - S / 2 - .01, a + S / 2 + .01, b + S / 2 + .01) for a, b in zip(x[q], z[q])]).buffer(6).buffer(-9).buffer(5)
        wet = shapely.union(wet, river.intersection(bed.buffer(-3))).buffer(4).buffer(-4).intersection(bed); beds = bed.difference(wet).buffer(-2.5).buffer(2.5).simplify(.8); P = [p for p in getattr(beds, 'geoms', [beds]) if p.area > 300]
        out[name] = [[np.round(np.array(r.coords)[:-1], 1).tolist() for r in (p.exterior, *(i for i in p.interiors if shapely.Polygon(i).area > 200))] for p in P]
        print(f'{name}: bed {bed.area:.0f} m2, under plants {sum(p.area for p in P):.0f} m2 in {len(P)} beds')
    with open(f'{ROOT}/pipeline/{AREA}/mats.json', 'w') as f: json.dump(out, f, separators=(',', ':'))
