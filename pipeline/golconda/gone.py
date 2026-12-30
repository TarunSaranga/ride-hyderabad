"""Outlines that trace.py took for houses and that are walls, towers, tombs or palaces: they go into readings.json, `gone`. Run after trace.py.
    data/.venv/bin/python pipeline/golconda/gone.py"""
import os, sys, json; os.environ['HYD_AREA'] = 'golconda'; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
import geo
from shapely.geometry import LineString, Polygon
from shapely.ops import unary_union
W = [LineString([geo.ll2xz(q['lat'], q['lon']) for q in e['geometry']]) for e in json.load(open(f'{geo.RAW}/osm_lines.json'))['elements'] if e.get('tags', {}).get('barrier') == 'city_wall']
CITADEL = Polygon([[1640, 5740], [1990, 5786], [2126, 5920], [2126, 5972], [2084, 5996], [2154, 6012], [2094, 6344], [1890, 6306], [1898, 6248], [1640, 6160]])
clear = [Polygon(p) for f in ('tombs', 'fort') for p in json.load(open(f'data/dossier/clear/golconda-{f}.json'))['plants']] + [Polygon(p) for p in json.load(open('data/dossier/clear/qutb-tombs.json'))['plants']]
no = unary_union([l.buffer(7) for l in W] + [CITADEL] + clear); T = {k: Polygon(v) for k, v in json.load(open('pipeline/golconda/traced.json')).items() if k != '_'}
gone = sorted(k for k, p in T.items() if p.buffer(0).intersection(no).area > .15 * p.area)
f = 'pipeline/golconda/readings.json'; d = json.load(open(f)) if os.path.exists(f) else {'_': 'gone: outlines traced from the height map that are walls, bastions, tombs or palaces (pipeline/golconda/gone.py); the models in src/landmarks/golconda-* draw them.'}
d['gone'] = gone; json.dump(d, open(f, 'w'), indent=1); print(len(gone), 'of', len(T), 'are no houses')
