"""The wall round Nehru Zoological Park, along OpenStreetMap's outline of the zoo (way 27937605), pushed inwards where that runs in a road, with gaps where roads go through.
    HYD_AREA=attapur-zoo data/.venv/bin/python pipeline/attapur-zoo/walls.py      -> src/landmarks/zoo-gate/wall.json      (after `make.py attapur-zoo bake`; run it again when roads change)
A photo of the gate (Wikimedia Commons, Nehru zoological park 4176, looked at only) shows it: courses of grey stone, on top a railing with spikes. guess: that it goes on like this all round; none stands along the lake."""
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from geo import *
import shapely
from shapely import LineString, Point, Polygon

CLEAR, GAP, STEP = 2.6, 1.6, 6.      # metres from a road's edge to the wall; from a road that goes through to the end of the wall; between two points
LAKE = [(6745., 10212.), (5736., 9474.)]      # from here to there the dam and the shore are the border
GATE = Polygon([(7236, 9612), (7340, 9630), (7362, 9700), (7330, 9720), (7240, 9716)])      # gate, forecourt and ticket hall: src/landmarks/zoo-gate draws them

def main():
    z = next(e for e in load_osm('land') if e['id'] == 27937605); p = np.array(way_xz(z))[:-1]; at = lambda q: int(np.hypot(*(p - q).T).argmin()); a, b = at(LAKE[0]), at(LAKE[1]); p = np.concatenate([p[b:], p[:a + 1]]); park = Polygon(np.array(way_xz(z))).buffer(0)
    E = [e for e in load('level')['edges'] if len(e['p']) > 1 and not e['bridge'] and not e['tunnel']]; big = [LineString(e['p']).buffer(e['w'] / 2) for e in E if e['cls'] != 'foot' and (e['cls'] != 'service' or not park.buffer(-3).contains(LineString(e['p']).interpolate(.5, normalized=True)))]
    street = shapely.union_all([g for g in big]); inner = shapely.union_all([LineString(e['p']).buffer(e['w'] / 2 + GAP) for e in E]); line = LineString(p)
    # a line that keeps CLEAR from every street outside: the border of what is left of the park
    free = park.difference(street.buffer(CLEAR)).buffer(-.5).buffer(.5); free = max(getattr(free, 'geoms', [free]), key=lambda g: g.area); ring = LineString(free.exterior.coords); s0, s1 = ring.project(Point(p[0])), ring.project(Point(p[-1]))
    q = [ring.interpolate((s0 + (s if (s1 - s0) % ring.length < ring.length else 0)) % ring.length) for s in np.arange(0, (s1 - s0) % ring.length, 1.5)]; w = LineString([(k.x, k.y) for k in q]); other = LineString([(k.x, k.y) for k in [ring.interpolate((s1 + s) % ring.length) for s in np.arange(0, (s0 - s1) % ring.length, 1.5)]])
    w = max((w, other), key=lambda l: -np.mean([line.distance(Point(c)) for c in l.coords[::20]])).simplify(.25); B = shapely.union_all([Polygon(b['p']).buffer(.5) for b in json.load(open(f'{WORLD}/buildings/all.json'))])      # where a house stands on the line it is the wall
    k = w.difference(inner).difference(GATE).difference(B); parts = [g for g in getattr(k, 'geoms', [k]) if g.length > 5]; out = [np.round(np.array(g.coords), 1).tolist() for g in parts]
    with open(f'{ROOT}/src/landmarks/zoo-gate/wall.json', 'w') as f: f.write('[\n' + ',\n'.join(json.dumps(l) for l in out) + '\n]\n')
    print(len(out), 'pieces,', round(sum(g.length for g in parts)), 'm of', round(w.length)); return parts, E

if __name__ == '__main__': main()
