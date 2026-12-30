"""What is known of the roads, the railway and the metro of Moosapet and Kukatpally south beyond OpenStreetMap's tags; read by pipeline/section/. Ways are OpenStreetMap's numbers. Sources and how sure each is:
docs/research/areas/moosapet.md; `guess:` marks what nobody measured."""
import json
from pathlib import Path
import shapely


# The four stations from north-west to south-east: the ends of their boxes, from OpenStreetMap's outlines (ways 635386175 to 635386179, 138 to 141 m long), and the height of the slab under the rails.
# Balanagar: NASA's laser met the parapet beside its eastern end at 0.0 m (2020-03-10) and between 100 and 300 m west of it at -.4 to -1.5 m; the line lies level here while the street falls.
# Bharat Nagar: its hall lies level with the road of the flyover beside it (street photos of 2018 and 2019), 6.7 m below the platforms, +-.5 m. guess: Kukatpally and Moosapet 15 m over the street; at Kukatpally a camera
# solved on the end wall (Mapillary 1842794615901749) says 15 to 15.5 m.
METRO = {'name': 'Miyapur Red Line', 'stations': [((2999.98, -5271.57), (3080.18, -5156.25), None), ((4083.94, -4335.55), (4198.68, -4258.4), -0.6), ((4525.38, -3828.66), (4602.92, -3712.41), None), ((4969.28, -2941.96), (5026.54, -2814.25), -3.9)]}
OVERHEAD = (635386175, 635386176, 635386177, 635386179)      # their outlines over the road are no houses

def survey():
    """ICESat-2 on the viaduct between the stations (pipeline/section/laser.py): x, z, height of the slab, weight. The highest strip is the parapet, .6 m over the slab; where few photons came back .5 m are taken off."""
    return [('Hyderabad Metro', *v) for v in ((2935., -5366., 17.4, 2500), (3595., -4741., 3.9, 900), (3781., -4556., -.9, 2500), (3878., -4484., -2., 2500), (3988., -4402., -1.5, 2500), (4207., -4250., -.6, 2000))]

# Levels of the lakes, from the laser on their water, 2019 to 2024; the first two are filled to their mapped shore, though the radar saw them low and overgrown (hyacinth: MATS)
LAKES = {'IDPL Tank': -7.6, 'Kamuni Cheruvu': -4.8, 'water 144266182': -13.5}
KEEP = ('IDPL Tank', 'Kamuni Cheruvu')
_m = Path(__file__).with_name('mats.json')
MATS = {k: shapely.union_all([shapely.Polygon(r[0], r[1:]).buffer(0) for r in v]) for k, v in json.loads(_m.read_text()).items()} if _m.exists() else {}      # water hyacinth: mats.py

NH65 = 'Mumbai Highway'      # as it is written next door in Borabanda; OpenStreetMap joins two names
NAMES = {'Kukkatpally Main Road - Mumbai Highway': NH65, 'Moosapet Road - Mumbai Highway': NH65, 'Balanagar - Moosapet Y Junction Road': 'Balanagar Road', 'Moosapet Y Junction - Balanagar Road': 'Balanagar Road', 'Moosapet New': '', 'On PIDC Road': 'IDPL Road',
         'Bjp Road': 'BJP Road', 'Bharath Nagar Station Road': 'Bharat Nagar Station Road', 'Goods Shed Road, Moosapet': 'Goods Shed Road', '15 Feet Wide': '', 'Pedestrian Island': '', 'Aziz Kirana Store Road': '', 'Maruthi Nagar, Moosapet': 'Maruthi Nagar', 'Type-II, Industrial Estate Kukatpally': 'Industrial Estate Road',
         'TGSRTC Kukatpally Bus Depot Inner Road': '', 'TGSRTC Prasanth Nagar Bus Station Inner Road': '', 'Kukatpally Road': 'Kukatpally Road'}

FLYOVER = (28669823, 163603791)
WAYS = {
    # Moosapet flyover over the railway: three lanes and a footpath behind a black and white kerb on each half, plants in pots along the median (street photos of 2018 to 2025). Width: OpenStreetMap's two lines lie 14 m apart
    # and the photos show one deck; guess: .4 m between its halves
    **{w: dict(lanes=3, w=13.6, fix=True, name='Moosapet Flyover') for w in FLYOVER},
}

def deck_more(o):
    if o['name'] == 'Moosapet Flyover': o.update(walk=[1.6, 0], median=1)

# Drawn by the models of the stations (src/landmarks/metro-stations/kukatpally.ts, balanagar.ts, moosapet.ts, bharat.ts) and of the railway (src/landmarks/moosapet-rail): foot bridges and stairs
STATION = {*range(1480563323, 1480563354), 1410833455, 1410833456, 1410833457, 1410833458, *range(1480567593, 1480567607)}
FOOT = {130510831, 130510833, 130510835, 130510836, 130510837}

WIDE, INNER = 13.4, 2.1      # the highway's carriageway next door in KPHB and Miyapur; from the middle of the viaduct to the kerb of the planters

# Middle of the highway's carriageways at the stations, metres from the viaduct: (station in METRO, side: 1 = south-west, middle). From the planters 2.1 m out to the foot of the columns and stairs, which the photos show on the footpath; +-1 m
BESIDE = [(0, -1, 7.8), (0, 1, 8.8), (1, -1, 7.7), (1, 1, 7.8), (2, -1, 8.1), (2, 1, 8.1)]

def shape(E, pos, split, c):
    import numpy as np, shapely
    from shapely import LineString
    from section.beside import beside
    from section.metro import _straight, _tracks
    n = len(E); E[:] = [e for e in E if e.get('given') or not (STATION | FOOT) & set(e['ways'])]; c('foot bridges and stairs of the stations left to their models:', n - len(E))
    p = max((p for _, p in _tracks()), key=len)
    for a, b, *_ in METRO['stations']: p = _straight(p, a, b)
    line = LineString(p); W = {}; at = [line.project(shapely.Point((a[0] + b[0]) / 2, (a[1] + b[1]) / 2)) for a, b, *_ in METRO['stations']]
    beside(E, pos, line, [(at[i] - 112, at[i] + 112, k, off) for i, k, off in BESIDE], lambda e: e['cls'] == 'trunk' and not e['bridge'], c)
    for e in E:
        if e.get('given'): continue
        e['name'] = NAMES.get(e['name'], e['name'])
        if e['cls'] != 'trunk' or e['bridge'] or set(FLYOVER) & set(e['ways']): continue
        q = shapely.get_coordinates(LineString(e['p']).segmentize(8.)); d = shapely.distance(shapely.points(q), line)
        # Asphalt runs from the planters under the viaduct to the outer kerb, four cars wide (street photos of 2018 to 2025), as next door in KPHB. guess: that wide wherever the mapped line leaves room for it
        if np.percentile(d, 85) > 16: continue
        e['w'] = e['w0'] = round(float(np.clip(2 * (np.percentile(d, 15) - INNER), 9.6, WIDE)), 1); e['lanes'] = 4 if e['w'] > 12.4 else 3; e['fix'] = True; W[e['w']] = W.get(e['w'], 0) + 1
    c('NH 65 widened:', dict(sorted(W.items()))); return E

# The railway enters from Borabanda at (3890, -2424), 11 m below our border; the corner in the west is already drawn there. The line is made for these boxes alone.
# Height of the rails: laser in the west (Borabanda's facts.py); guess from there on: down to the station as evenly as the land allows, at most 1 in 90; .6 m over the radar's ground beside the platforms.
RAIL_ZONE = [(3889.8, -2990., 5375.5, -2415.), (3700., -2990., 3889.8, -2462.)]
RAIL = [((3890, -2424), -7.5), ((4100, -2475), -9.8), ((4500, -2560), -12.6), ((4869, -2672), -13.7), ((5200, -2660), -14.7), ((5375, -2645), -15.3)]
RAIL_YARD = 22.      # the goods yard lies lower than the main line: the laser met its stones at -14.3 m where the main line passes at about -9.5
