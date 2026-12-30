"""Roof heights, open ground and bridge decks in Khanamet from NASA's ICESat-2 laser (ATL03 v7 photons, public domain): the method of miyapur/laser.py on this section's box.

    python pipeline/khanamet/laser.py fetch   every pass from OpenAltimetry's public API (no account) into data/raw/khanamet/survey/icesat2/
    python pipeline/khanamet/laser.py make    roofs of the buildings a track crosses -> pipeline/khanamet/laser.json (needs a baked section: the levels stand in where a beam saw no ground)

Heights count from the ground beside the building, as seen by the same beam, so the geoid cancels out."""
import json, os, sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import numpy as np
import miyapur.laser as town            # sets its own area and box, which are replaced here before anything is read
os.environ['HYD_AREA'] = 'khanamet'
import importlib
import geo
importlib.reload(geo)
ice = town.ice
ice.geo = town.geo = geo
ice.D = f'{geo.RAW}/survey/icesat2'

S, W, N, E = 17.4590, 78.3695, 17.4870, 78.4035
ice.BOX = f'minx={W}&miny={S}&maxx={E}&maxy={N}'
ice.CMR = f'https://cmr.earthdata.nasa.gov/search/granules.json?short_name=ATL08&version=007&page_size=200&bounding_box={W},{S},{E},{N}'
OUT = Path(__file__).with_name('laser.json')          # the undulation is Miyapur's: HITEC City's corners carried on to the north by their own slope

if __name__ == '__main__':
    if 'fetch' in sys.argv: ice.fetch()
    if 'make' in sys.argv:
        load = geo.load
        geo.load = lambda name: dict(bare=load('level')['h']/100) if name == 'dem' else load(name)
        ice.make()
        out, cal, coef = town.roofs()
        print(len(out), 'buildings with a laser height;', len(cal), 'of them good enough to judge the height map')
        for lo, hi in ((0, 8), (8, 15), (15, 30), (30, 200)):
            q = cal[(cal[:, 0] >= lo) & (cal[:, 0] < hi)] if len(cal) else cal
            if len(q) < 4: continue
            for n, k in (('height map as it is, 75th percentile', 1), ('corrected as in the main area', 2)): e = q[:, k]-q[:, 0]; e = e[~np.isnan(e)]; print(f'  roofs of {lo} to {hi} m, {len(e)}: {n:40s} median {np.median(e):+.1f} m, rms {np.sqrt(np.mean(e**2)):.1f} m')
        head = dict(about='Roof heights above the ground beside them, from NASA ICESat-2 ATL03 v7 (public domain). Made by laser.py. raster_fix: the correction of the Open Buildings height map found in the main area, checked here.', raster_fix=coef)
        OUT.write_text(json.dumps({'_': head}, ensure_ascii=False)[:-1]+''.join(f',\n"{k}": {json.dumps(v)}' for k, v in out.items())+'\n}\n')
