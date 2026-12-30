"""Ground on which nothing is planted, for the models of this section: rings round what they draw and room to see it from the road.
    data/.venv/bin/python pipeline/neknampur/clear.py      -> data/dossier/clear/{taramati-baradari,premamati-mosque,gandipet-road}.json"""
import os, sys, json, re; os.environ['HYD_AREA'] = 'neknampur'; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
import numpy as np, geo
from shapely.geometry import LineString, Point, Polygon
from shapely.ops import unary_union
def write(id, rings, why):
    g = unary_union(rings); out = [[[round(x, 1), round(z, 1)] for x, z in p.simplify(.3).exterior.coords[:-1]] for p in getattr(g, 'geoms', [g])]
    json.dump(dict(id=id, why=why, source=f'src/landmarks/{id}', plants=out, props=out), open(f'{geo.ROOT}/data/dossier/clear/{id}.json', 'w'), indent=1); print(id, len(out), 'rings', round(g.area), 'm2')
def square(at, turn, u0, v0, u1, v1):
    a = np.radians(turn); return Polygon([(at[0] + u * np.cos(a) - v * np.sin(a), at[1] + u * np.sin(a) + v * np.cos(a)) for u, v in ((u0, v0), (u1, v0), (u1, v1), (u0, v1))])
def lines(f, name):
    t = open(f'{geo.ROOT}/src/landmarks/{f}').read(); return [tuple(map(float, q)) for q in re.findall(r'\[(-?[\d.]+), (-?[\d.]+)\]', re.search(name + r': P\[\] = \[(\[.*?\])\]', t)[0])]
T, M = (-513.4, 6848.), (-349.3, 6465.7); F = 'taramati-baradari/front.ts'
write('taramati-baradari', [square(T, 4.26, -24, -26, 24, 24), square(T, 4.26, 22, 3, 40, 12)]      # terrace, stairs
      + [LineString(lines(F, n)).buffer(1.6) for n in ('FENCE', 'EAST', 'WALL')] + [Polygon([(-488, 6786.5), (-447, 6785.5), (-396, 6786.5), (-396, 6795), (-424, 6801), (-424, 6806), (-449, 6804), (-488, 6804)]), square((-438.2, 6819.6), 4.35, -13, -18, 13, 18)],
      'the terrace with its stairs, the restaurant, the hoops before it and the gate; the photos of June 2020 show lawn between them')
write('premamati-mosque', [square(M, 4.6, -15.5, -25, 31.5, 22.5)], 'the terrace and the mosque')
R = json.load(open(f'{geo.ROOT}/src/landmarks/gandipet-road/lines.json')) if os.path.exists(f'{geo.ROOT}/src/landmarks/gandipet-road/lines.json') else {'pieces': []}
if R['pieces']: write('gandipet-road', [LineString([q[:2] for q in p['p']]).buffer(1., cap_style=2) for p in R['pieces']], 'the walls and fences themselves')
