"""Ground on which nothing is planted, for src/landmarks/golconda-*: rings round what the models draw, from the outlines of OpenStreetMap.
    data/.venv/bin/python pipeline/golconda/clear.py      -> data/dossier/clear/golconda-{tombs,wall,fort}.json"""
import os, sys, json, re; os.environ['HYD_AREA'] = 'golconda'; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
import geo
from shapely.geometry import LineString, Polygon
from shapely.ops import unary_union
B = {f"way/{e['id']}": Polygon([geo.ll2xz(q['lat'], q['lon']) for q in e['geometry']]) for e in json.load(open(f'{geo.RAW}/osm_buildings.json'))['elements'] if e['type'] == 'way' and len(e.get('geometry', [])) > 3}
MORE = {   # lawns and paved courts that photos show open
    'golconda-tombs': [[[1380, 4753], [1422, 4753], [1422, 4793], [1380, 4793]]],
    'golconda-fort': [[[2124, 5934], [2152, 5950], [2146, 5985], [2112, 5975], [2124, 5962]], [[1988, 6030], [2076, 6014], [2072, 6100], [1992, 6086]], [[1966, 6030], [1984, 6028], [1986, 6066], [1964, 6062]], [[1950, 6186], [2002, 6194], [1996, 6216], [1948, 6212]], [[2034, 5958], [2078, 5964], [2076, 5976], [2032, 5971]], [[1690, 6060], [1745, 6052], [1742, 6078], [1694, 6076]]]}
def write(id, rings, why):
    g = unary_union(rings); out = [[[round(x, 1), round(z, 1)] for x, z in p.simplify(.4).exterior.coords[:-1]] for p in getattr(g, 'geoms', [g])]
    json.dump(dict(id=id, why=why, source=f'src/landmarks/{id}', plants=out), open(f'data/dossier/clear/{id}.json', 'w'), indent=1); print(id, len(out), 'rings', round(g.area), 'm2')
osm = lambda f: json.load(open(f'docs/research/landmarks/{f}.json'))['osm']
miss = [i for f in ('golconda-tombs', 'golconda-fort') for i in osm(f) if i not in B]; print('not in the map:', miss)
write('golconda-tombs', [B[i].buffer(6 if B[i].area > 250 else 2.5, join_style=2) for i in osm('golconda-tombs') if i in B] + [Polygon(p) for p in MORE['golconda-tombs']], 'the tombs with their platforms and steps, and the lawn round them that lets one see them')
write('golconda-fort', [B[i].buffer(3, join_style=2) for i in osm('golconda-fort') if i in B] + [Polygon(p) for p in MORE['golconda-fort']], 'palaces, mosques and halls of the citadel, its lawns and courts')
t = open('src/landmarks/golconda-wall/line.ts').read(); L = [json.loads(p) for p in re.findall(r"p:(\[\[.*?\]\]),open", t)]
write('golconda-wall', [LineString([q[:2] for q in p]).buffer(4, join_style=2) for p in L], 'the walls, and room to see their foot')
