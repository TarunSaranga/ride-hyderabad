"""The park round Nalla Cheruvu, opened again on 9 March 2026: track, lawns, stage, fence, lamps and benches.   HYD_AREA=kukatpally python pipeline/kukatpally/nalla.py   -> src/landmarks/nalla-cheruvu/plan.json, data/dossier/clear/nalla-cheruvu.json, lamps and benches into streets.json
local.py takes the ground from here. Known: the water and the bare road west of it (Sentinel-2, 7 April and 13 December 2026), a bright spot between the two pools on both days, and from the news of the opening: a track of 1.5 km, fences along the water and
round the whole, benches all round, a stage at a small pond for Bathukamma, islands. guess: where on the bank each of them stands."""
import json, os, sys
from pathlib import Path
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import numpy as np
import shapely
from shapely import LineString, Point, Polygon
from kukatpally.facts import ISLAND, NORTH_POOL, POOL, _round
from geo import load_osm, way_xz
ROOT = Path(__file__).resolve().parents[2]
LANES = {144262788, 1465030040, 354537872, 215523191}      # OpenStreetMap's lanes along the shore and Venkat Rao Nagar Road, which ends at the park, 6 m wide as the bake lays them: the park ends 1.6 m before them
LANE = shapely.union_all([LineString(way_xz(w)) for w in load_osm('roads') if w['id'] in LANES]).buffer(3 + 1.6)

LAKE, POND = _round(POOL), _round(NORTH_POOL)
ROAD = LineString([(3640, -5371), (3645, -5470), (3640, -5530), (3623, -5590), (3613, -5650), (3614, -5720), (3632, -5772), (3668, -5792), (3712, -5789)])      # bare earth
TRACK = shapely.union_all([LAKE, POND, Polygon([(3690, -5700), (3760, -5700), (3790, -5727), (3752, -5745), (3690, -5732), (3655, -5730)])]).buffer(24).buffer(-16).difference(LANE.buffer(2.6)).buffer(-4).buffer(4).simplify(.4)      # its middle, 8 m from the water, nearer where a lane leaves no room
STAGE = ((3727., -5717.5), 14., 9., 8.)      # middle, long, deep, compass turn
EDGE = shapely.union_all([TRACK.buffer(9), Polygon([(3650, -5705), (3700, -5705), (3700, -5420), (3665, -5420), (3655, -5470), (3650, -5530), (3634, -5590), (3625, -5650)])]).buffer(6).buffer(-6).difference(ROAD.buffer(8).union(LANE)).buffer(-1).buffer(1).simplify(.3)

def stage():
    (x, z), L, D, w = STAGE; return shapely.affinity.rotate(shapely.box(x - L / 2, z - D / 2, x + L / 2, z + D / 2), w)

def ground():
    """grass, plaza, soil"""
    path = TRACK.exterior.buffer(1.5); court = stage().buffer(5, join_style='mitre'); wet = shapely.union_all([LAKE, POND]); way = LineString([STAGE[0], (3700, -5729), (3640, -5729)]).buffer(1.5)
    paved = shapely.union_all([path, court, way]).difference(wet.buffer(2.4)); island = Point(*ISLAND[:2]).buffer(ISLAND[2])
    return [EDGE.difference(wet).difference(paved), island], [paved], [ROAD.buffer(7.5)]

def lakeside():
    """The low painted wall with chain-link on it between Yellamma Kunta and Gajularamaram Road (Mapillary 1898865624369038 and others of 11 October 2025), 2.3 m from the kerb. On the photos it runs beside the ditch of the lake and ends before the trees."""
    from geo import WORLD, load_osm
    f = next(p for p in (ROOT / 'data/build/world/areas/kukatpally/roads.json', ROOT / 'public/world/areas/kukatpally/roads.json') if p.exists()); lake = next(Polygon(way_xz(w)) for w in load_osm('land') if w['id'] == 129523142); out = []
    for e in json.loads(f.read_text())['edges']:
        if e['name'] != 'Gajularamaram Road' or len(e['pts']) < 2: continue
        l = LineString(np.array(e['pts'])[:, [0, 2]])
        for g in [l.parallel_offset(e['w'] / 2 + 2.3, k, join_style='mitre') for k in ('left', 'right')]:
            if lake.distance(l) > lake.distance(g) + 1: out += [p for p in shapely.get_parts(g.intersection(shapely.box(2600, -7114, 2720, -7076))) if p.length > 6]
    roads = shapely.union_all([LineString(np.array(e['pts'])[:, [0, 2]]).buffer(e['w'] / 2 + 1.) for e in json.loads(f.read_text())['edges'] if len(e['pts']) > 1]); out = [q for p in out for q in shapely.get_parts(p.difference(roads)) if q.length > 6]
    return [[[round(float(x), 1), round(float(z), 1)] for x, z in p.simplify(.2).coords] for p in out]

if __name__ == '__main__':
    houses = shapely.union_all([Polygon(way_xz(w)).buffer(1) for w in load_osm('buildings') if w['type'] == 'way' and len(w.get('geometry') or []) > 3])
    walls = [w for g in shapely.get_parts(EDGE) if g.area > 500 for w in shapely.get_parts(shapely.line_merge(LineString(g.exterior).difference(houses))) if w.length > 6]
    rim = max(shapely.get_parts(EDGE), key=lambda g: g.area).exterior; gates = [rim.interpolate(rim.project(Point(*q))) for q in ((3633, -5732), (3752, -5394))]; walls = [w for g in walls for w in shapely.get_parts(g.difference(shapely.union_all([q.buffer(4) for q in gates]))) if w.length > 4]
    inner = [LineString(LAKE.buffer(3.2).simplify(.4).exterior), LineString(POND.buffer(3.2).simplify(.4).exterior)]; keep = stage().buffer(4); inner = [w for g in inner for w in shapely.get_parts(g.difference(keep)) if w.length > 4]
    ring = LineString(TRACK.exterior); P = lambda g: [[round(float(x), 1), round(float(z), 1)] for x, z in g.coords]
    def at(d, off):
        a, b = ring.interpolate(d % ring.length), ring.interpolate((d + .5) % ring.length); u = np.array([b.x - a.x, b.y - a.y]); u /= np.hypot(*u); n = np.array([-u[1], u[0]])
        if LAKE.union(POND).distance(Point(a.x + n[0], a.y + n[1])) < LAKE.union(POND).distance(a): n = -n
        q = np.array([a.x, a.y]) + n * off; return [round(float(q[0]), 1), round(float(q[1]), 1), round(float(np.degrees(np.arctan2(-n[0], n[1]))) % 360, 1)]      # looks at the water
    lamps = [at(d, 2.1) for d in np.arange(6, ring.length, 24)]; benches = [at(d, 2.6) for d in np.arange(18, ring.length, 24)]
    out = {'_': 'Written by pipeline/kukatpally/nalla.py; places are guesses, see there.', 'outer': [P(w.simplify(.3)) for w in walls], 'inner': [P(w) for w in inner], 'stage': [*STAGE[0], *STAGE[1:]], 'lakeside': lakeside(), 'gates': [[round(g.x, 1), round(g.y, 1), w] for g, w in zip(gates, (270, 180))]}
    f = ROOT / 'src/landmarks/nalla-cheruvu/plan.json'; f.parent.mkdir(exist_ok=True); f.write_text(json.dumps(out) + '\n')
    court = [P(stage().buffer(5, join_style='mitre').exterior)]; (ROOT / 'data/dossier/clear/nalla-cheruvu.json').write_text(json.dumps({'id': 'nalla-cheruvu', 'source': 'pipeline/kukatpally/nalla.py', 'plants': court, 'props': court}) + '\n')
    f = Path(__file__).with_name('streets.json'); S = json.loads(f.read_text()); S['seen'] = [q for q in S.get('seen', []) if q[0] not in ('lamp_garden', 'bench')]      # the compass turn; a bench looks to its heading + 180
    S['seen'] += [['lamp_garden', x, z, .2, w] for x, z, w in lamps] + [['bench', x, z, .7, round((w + 180) % 360, 1)] for x, z, w in benches]; f.write_text(json.dumps(S, ensure_ascii=False, indent=1) + '\n')
    print('track', round(ring.length), 'm; outer fence', round(sum(w.length for w in walls)), 'm in', len(walls), '; inner', round(sum(w.length for w in inner)), 'm;', len(lamps), 'lamps', len(benches), 'benches; park', round(EDGE.area), 'm2, water', round(LAKE.area + POND.area), 'm2')
