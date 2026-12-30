"""Water hyacinth on the IDL lake and Kamuni Cheruvu: where the satellite saw plants on the water on 7 April 2026 (Sentinel-2, 10 m a pixel; open water is nearly black in the near infrared, plants and wet silt are not).     HYD_AREA=moosapet python pipeline/moosapet/mats.py   -> mats.json
For another section: HYD_AREA=<id> python pipeline/moosapet/mats.py '<name of the water>' ... after its step `dem`; it goes into pipeline/<id>/mats.json. DAY=2026-12-13 before it takes the other scene.
The beds drift with the wind and are cleared before each Ganesh festival (telanganatoday.com, September 2026), so this is one day in spring; guess: that it stands for the year."""
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from geo import *
import shapely
from scipy.ndimage import gaussian_filter, map_coordinates
DAY = os.environ.get('DAY', '2026-04-07'); LAKES, S, LIMIT = tuple(sys.argv[1:]) or ('IDPL Tank', 'Kamuni Cheruvu'), 4., 1350.

if __name__ == '__main__':
    s = np.load(f'{RAW}/sat/s2_{DAY}.npz'); v = s['B08'].astype(float); out = {}
    for w in load('dem')['water']:
        if w['name'] not in LAKES: continue
        x0, z0, x1, z1 = w['poly'].bounds; x, z = np.meshgrid(np.arange(x0, x1, S) + S / 2, np.arange(z0, z1, S) + S / 2); q = gaussian_filter(map_coordinates(v, [(z - TZ0) / STEP, (x - TX0) / STEP], order=1), 1.2) > LIMIT
        beds = shapely.union_all([shapely.box(p - S / 2 - .01, r - S / 2 - .01, p + S / 2 + .01, r + S / 2 + .01) for p, r in zip(x[q], z[q])]).buffer(7).buffer(-13).buffer(6).simplify(1.2).intersection(w['poly'])
        beds = [p for p in getattr(beds, 'geoms', [beds]) if p.area > 400]; out[w['name']] = [[np.round(np.array(r.coords)[:-1], 1).tolist() for r in (p.exterior, *(i for i in p.interiors if shapely.Polygon(i).area > 300))] for p in beds]
        print(w['name'], f"{w['poly'].area:.0f} m2, level {w['y']}, under plants {sum(p.area for p in beds):.0f} m2 in {len(beds)} beds, {sum(len(r) for p in out[w['name']] for r in p)} points")
    with open(f'{ROOT}/pipeline/{AREA}/mats.json', 'w') as f: json.dump(out, f, separators=(',', ':'))
