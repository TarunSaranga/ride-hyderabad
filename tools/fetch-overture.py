"""Extracts Overture Maps layers for the play area. Usage: data/.venv/bin/python tools/fetch-overture.py <building|building_part|place|segment|land_cover|division>"""
import duckdb, sys, time, json, os
T = {'building': 'buildings', 'building_part': 'buildings', 'place': 'places', 'infrastructure': 'base', 'land_cover': 'base', 'water': 'base', 'division': 'divisions'}
k = sys.argv[1]; t0 = time.time()
for v in ('AWS_ACCESS_KEY_ID', 'AWS_SECRET_ACCESS_KEY', 'AWS_SESSION_TOKEN'): os.environ.pop(v, None)      # the bucket is public and refuses keys it does not know
c = duckdb.connect(); c.execute("SET memory_limit='1200MB'; SET threads=6; INSTALL httpfs; LOAD httpfs; INSTALL spatial; LOAD spatial; SET s3_region='us-west-2';")
area = next((a[7:] for a in sys.argv if a.startswith('--area=')), 'hitec')      # the areas stand in src/core/areas.json
s, w, n, e = next(a for a in json.load(open('src/core/areas.json'))['areas'] if a['id'] == area)['fetch']
if k == 'division': s, w, n, e = 16.9, 77.7, 18.1, 79.2      # quarters, villages and towns far round the city: an address that names one of them is not here (pipeline/open_names.py)
raw = 'data/raw' if area == 'hitec' else f'data/raw/{area}'
os.makedirs(raw, exist_ok=True)
src = f"read_parquet('s3://overturemaps-us-west-2/release/2026-12-16.0/theme={T[k]}/type={k}/*', hive_partitioning=1)"
c.execute(f"""COPY (SELECT * EXCLUDE (geometry, bbox), ST_AsGeoJSON(geometry) AS geom FROM {src}
 WHERE bbox.xmin < {e} AND bbox.xmax > {w} AND bbox.ymin < {n} AND bbox.ymax > {s}) TO '{raw}/ov_{k}.json' (FORMAT JSON)""")
print(k, c.execute(f"SELECT count(*) FROM read_json_auto('{raw}/ov_{k}.json', maximum_object_size=50000000)").fetchone()[0], 'rows', round(time.time() - t0, 1), 's')
