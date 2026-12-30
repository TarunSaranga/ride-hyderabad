"""Bus stops of an area from the timetable of TGSRTC, joined with those of OpenStreetMap.   data/.venv/bin/python tools/fetch-tgsrtc.py --area=<id>   (after fetch-osm)

Contains data provided by TGSRTC. The feed is published by Open Data Telangana (data.telangana.gov.in) and kept by the Mobility Database as mdb-3361. It names 5,028 stops, one for each
direction as a rule. Writes data/raw/<id>/bus_stops.json: [{lat, lon, name, from: 'osm' | 'tgsrtc'}]. A stop of the timetable within 30 m of a mapped one is the same stop, and the mapped
place counts: against the mapped stops of Yousufguda the timetable's lie 6 to 26 m off."""
import csv, io, json, math, os, sys, urllib.request, zipfile
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'pipeline'))
area = next((a[7:] for a in sys.argv if a.startswith('--area=')), 'hitec'); os.environ['HYD_AREA'] = area
from geo import LAT0, LON0, MX, MZ, RAW, ROOT, load_osm
FEED, KEPT, SAME = 'https://files.mobilitydatabase.org/mdb-3361/latest.zip', f'{ROOT}/data/raw/tgsrtc.zip', 30.
if not os.path.exists(KEPT):
    with urllib.request.urlopen(FEED, timeout=60) as r: data = r.read()
    open(f'{KEPT}.{os.getpid()}', 'wb').write(data); os.replace(f'{KEPT}.{os.getpid()}', KEPT)      # sections are fetched side by side
s, w, n, e = next(a for a in json.load(open(f'{ROOT}/src/core/areas.json'))['areas'] if a['id'] == area)['fetch']
out = [dict(lat=q['lat'], lon=q['lon'], name=q['tags'].get('name', ''), **{'from': 'osm'}) for q in load_osm('nodes') if q.get('tags', {}).get('highway') == 'bus_stop']; mapped = len(out)
far = lambda a, lat, lon: math.hypot((a['lon'] - lon) * MX, (a['lat'] - lat) * MZ); known = 0
for q in csv.DictReader(io.TextIOWrapper(zipfile.ZipFile(KEPT).open('stops.txt'), 'utf-8-sig')):
    try: lat, lon = float(q['stop_lat']), float(q['stop_lon'])
    except ValueError: continue
    if not (s < lat < n and w < lon < e): continue
    near = min(out, key=lambda a: far(a, lat, lon), default=None)
    if near and far(near, lat, lon) < (SAME if near['from'] == 'osm' else 8): near['name'] = near['name'] or q['stop_name'].strip(); known += 1; continue
    out.append(dict(lat=round(lat, 7), lon=round(lon, 7), name=' '.join(q['stop_name'].split()), **{'from': 'tgsrtc'}))
json.dump(out, open(f'{RAW}/bus_stops.json', 'w'), ensure_ascii=False); print(f'{len(out)} bus stops: {mapped} mapped, {len(out) - mapped} only in the timetable of TGSRTC, {known} in both')
