"""Roof heights in Manikonda from NASA's ICESat-2 laser (ATL03 v7 photons, public domain): the method of survey_icesat2.py and miyapur/laser.py on this section's box.

    python pipeline/manikonda/laser.py fetch   every pass from OpenAltimetry's public API (no account) into data/raw/manikonda/survey/icesat2/
    python pipeline/manikonda/laser.py make    roofs of the buildings a track crosses -> pipeline/manikonda/laser.json

Heights count from the ground beside the building, as seen by the same beam, so the geoid cancels out."""
import json, os, sys
os.environ['HYD_AREA'] = 'manikonda'
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import numpy as np
import geo
import survey_icesat2 as ice

S, W, N, E = 17.3905, 78.3610, 17.4170, 78.3910
ice.BOX = f'minx={W}&miny={S}&maxx={E}&maxy={N}'
ice.CMR = f'https://cmr.earthdata.nasa.gov/search/granules.json?short_name=ATL08&version=007&page_size=200&bounding_box={W},{S},{E},{N}'
# guess: the geoid of HITEC City (corners computed with PROJ) carried on to the south by its own slope; it only moves levels above the sea, which are not used here
ice.GEOID = dict(lat=(17.372, 17.416), lon=(78.362, 78.404), n=((-76.879, -76.909), (-76.682, -76.701)))

def fetch():
    """Only the photons (atl03) are needed here. The server takes about half a minute a pass, so several are asked for at a time; a file is written when it is whole."""
    from concurrent.futures import ThreadPoolExecutor
    from urllib.request import urlopen
    import ssl, certifi, time
    ctx = ssl.create_default_context(cafile=certifi.where()); os.makedirs(ice.D, exist_ok=True)
    def get(u):
        for t in range(4):
            try: return urlopen(u, context=ctx, timeout=100).read()
            except Exception as e: err = e; time.sleep(2 ** t)
        raise err
    def one(j):
        d, r = j; f = f'{ice.D}/atl03_{d}_{r}.csv'
        if not os.path.exists(f):
            b = get(f'{ice.API}atl03?date={d}&{ice.BOX}&trackId={r}&client=portal&outputFormat=csv'); open(f + '.part', 'wb').write(b); os.replace(f + '.part', f)
        return os.path.basename(f), os.path.getsize(f)
    def safe(j):
        try: return one(j)
        except Exception as e: return j, 'not answered, run fetch again:', e
    J = [(e['time_start'][:10], int(e['producer_granule_id'][21:25])) for e in json.loads(get(ice.CMR))['feed']['entry']]; print(len(J), 'passes', flush=True)
    with ThreadPoolExecutor(4) as ex:
        for x in ex.map(safe, J): print(*x, flush=True)

if __name__ == '__main__':
    if 'fetch' in sys.argv: fetch()
    if 'make' in sys.argv:
        from pathlib import Path
        from miyapur import laser as M      # sets its own box and area when it is loaded, so ours goes back in
        ice.BOX = f'minx={W}&miny={S}&maxx={E}&maxy={N}'; ice.GEOID = dict(lat=(17.372, 17.416), lon=(78.362, 78.404), n=((-76.879, -76.909), (-76.682, -76.701)))
        load = geo.load; geo.load = lambda name: dict(bare=load('level')['h'] / 100) if name == 'dem' else load(name)
        ice.make(); out, cal, coef = M.roofs(); say = lambda n, e: print(f'  {n:42s} median {np.median(e):+.1f} m, rms {np.sqrt(np.mean(e ** 2)):.1f} m')
        print(len(out), 'buildings with a laser height;', len(cal), 'of them good enough to judge the height map:')
        for lo, hi in ((0, 8), (8, 15), (15, 30), (30, 200)):
            q = cal[(cal[:, 0] >= lo) & (cal[:, 0] < hi)]; q = q[~np.isnan(q[:, 2])]
            if len(q) < 4: continue
            print(f' roofs of {lo} to {hi} m, {len(q)}:'); say('height map as it is, 75th percentile', q[:, 1] - q[:, 0]); say('corrected as in the main area', q[:, 2] - q[:, 0])
        now = json.loads(Path(geo.WORLD, 'buildings/all.json').read_text()); now = {b['id'].split('.')[0]: b for b in now}      # a few photons far below what the height map shows hit a yard or a lower wing
        odd = [k for k, v in out.items() if v['photons'] < 15 and k in now and now[k]['src'] == 'raster' and v['h'] < .62 * now[k]['h']]; print('left out, few photons and far too low:', odd); out = {k: v for k, v in out.items() if k not in odd}
        head = dict(about='Roof heights above the ground beside them, from NASA ICESat-2 ATL03 v7 (public domain). Made by laser.py. raster_fix: the correction of the Open Buildings height map found in the main area, checked here.', raster_fix=coef)
        Path(__file__).with_name('laser.json').write_text(json.dumps({'_': head}, ensure_ascii=False)[:-1] + ''.join(f',\n"{k}": {json.dumps(v)}' for k, v in out.items()) + '\n}\n')
