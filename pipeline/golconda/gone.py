"""Outlines that trace.py took for houses and that are walls, towers, tombs or palaces: they go into readings.json, `gone`. Run after trace.py.
    data/.venv/bin/python pipeline/golconda/gone.py"""
import os, sys, json; os.environ['HYD_AREA'] = 'golconda'; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
import geo
from shapely.geometry import LineString, Polygon
from shapely.ops import unary_union
W = [LineString([geo.ll2xz(q['lat'], q['lon']) for q in e['geometry']]) for e in json.load(open(f'{geo.RAW}/osm_lines.json'))['elements'] if e.get('tags', {}).get('barrier') == 'city_wall']
CITADEL = Polygon([[1640, 5740], [1990, 5786], [2126, 5920], [2126, 5972], [2084, 5996], [2154, 6012], [2094, 6344], [1890, 6306], [1898, 6248], [1640, 6160]])
clear = [Polygon(p) for f in ('tombs', 'fort') for p in json.load(open(f'data/dossier/clear/golconda-{f}.json'))['plants']] + [Polygon(p) for p in json.load(open('data/dossier/clear/qutb-tombs.json'))['plants']]
# Deccan Park's hall and small buildings were cleared for the new park: 0 to 2 m high on the height map of mid 2023, bare or green ground on the satellite pictures of 2026
PARK = [f'w{i}' for i in (356421040, 356420892, 356420711, 356420788, 356420844)]
# outlines that a machine drew (Overture) on ruins, platforms and heaps of stone in the citadel and between the tombs
STONES = ['v0802957dcd', 'v8772ed8d28', 'v05c9f332b0', 'v601193e9f2', 'vdc323d3254', 'v9cb3102ec3', 'v0f2b2eabaf', 'v29488ac447', 've01f83ad81', 'v577363c2c9', 'v8a568d63e9', 'va3c81fcc2d', 'vbcfef698aa', 'v518420d06f', 'vee1b1360c6', 'v2e7a944d36']
# the bastion before Fateh Darwaza and two stretches of the wall that a machine took for houses: 70 to 99 % of the outline lies on the wall
WALLED = ['v9bed4c8859', 'v9edcf6ce2b', 'v8ae0040245']
# ruins and courts whose models have walls but no roof: the game would leave the plain house standing in them (src/build/claims.ts asks for 60 % of the plan)
PUMP = ['s2983x7155']      # src/landmarks/petrol-stations draws it
GHAT = ['s3230x7238', 'vf48af55368', 'vec15c80b01']      # src/landmarks/bapu-ghat draws it
RUINS = [f'w{i}' for i in (499710476, 357622437, 500257374, 357623164, 499710478, 357622653, 357623043, 357622526, 500257370, 766063236, 357623013, 933350843)]
no = unary_union([l.buffer(7) for l in W] + [CITADEL] + clear); T = {k: Polygon(v) for k, v in json.load(open('pipeline/golconda/traced.json')).items() if k != '_'}
gone = sorted(k for k, p in T.items() if p.buffer(0).intersection(no).area > .15 * p.area)
f = 'pipeline/golconda/readings.json'; d = json.load(open(f)) if os.path.exists(f) else {'_': 'gone: outlines traced from the height map that are walls, bastions, tombs or palaces (pipeline/golconda/gone.py); the models in src/landmarks/golconda-* draw them.'}
d['gone'] = gone + PARK + STONES + WALLED + RUINS + PUMP + GHAT; json.dump(d, open(f, 'w'), indent=1); print(len(gone), 'of', len(T), 'are no houses')
