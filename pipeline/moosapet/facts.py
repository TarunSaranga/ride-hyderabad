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

POTS = {'Moosapet Flyover': (3.1, 9)}      # plants in clay pots along the median, one every 3.1 m, and in place of each ninth a lamp with two arms (street photos of September 2018 and January 2019)

def road_more(o):
    if o['name'] == 'Moosapet Flyover' and o['bridge']: o['w'] = 11.6      # what footpath and median leave of the deck

def deck_more(o):
    if o['name'] == 'Moosapet Flyover': o.update(walk=[1.6, 0], median=1, paint=1, rail='beams')      # paint 1: black and white blocks; a railing of red posts and three white rails along the footpath

# Drawn by the models of the stations (src/landmarks/metro-stations/kukatpally.ts, balanagar.ts, moosapet.ts, bharat.ts) and of the railway (src/landmarks/moosapet-rail): foot bridges and stairs
STATION = {*range(1480563323, 1480563354), 1410833455, 1410833456, 1410833457, 1410833458, *range(1480567593, 1480567607)}
FOOT = {130510831, 130510833, 130510835, 130510836, 130510837}

WIDE, INNER = 13.4, 2.1      # the highway's carriageway next door in KPHB and Miyapur; from the middle of the viaduct to the kerb of the planters

# Middle of the highway's carriageways at the stations, metres from the viaduct: (station in METRO, side: 1 = south-west, middle). From the planters 2.1 m out to the foot of the columns and stairs, which the photos show on the footpath; +-1 m
BESIDE = [(0, -1, 7.8), (0, 1, 8.8), (1, -1, 7.7), (1, 1, 7.8), (2, -1, 8.1), (2, 1, 8.1)]

def _lay(E, pos):
    """Small roads whose mapped line runs into something that stands: stairs and columns of the stations, the pumps of a petrol station, a divider, a tower. Moved by hand, 1 to 9 m; guess: how the real ones pass."""
    import numpy as np, shapely
    from shapely import LineString
    xy = lambda i: np.array(pos[i], float)
    def node(x, z): k = min(pos, key=lambda i: np.hypot(*(xy(i) - (x, z)))); assert np.hypot(*(xy(k) - (x, z))) < 1.5, (x, z); return k
    def road(x, z, cls): e = min((e for e in E if e['cls'] == cls), key=lambda e: LineString(e['p']).distance(shapely.Point(x, z))); assert LineString(e['p']).distance(shapely.Point(x, z)) < 1.5, (x, z, cls); return e
    def nudge(moves, far=30.):
        """Crossings to new places; the roads follow over `far` metres."""
        to = {node(x, z): np.array(q, float) for x, z, *q in moves}; by = {k: q - xy(k) for k, q in to.items()}
        for e in E:
            if not (e['a'] in to or e['b'] in to): continue
            q = shapely.get_coordinates(LineString(e['p']).segmentize(4.)); s = np.r_[0, np.cumsum(np.hypot(*np.diff(q, axis=0).T))]; o = np.zeros_like(q)
            for k, t in ((e['a'], s), (e['b'], s[-1] - s)):
                if k in to: t = np.clip(1 - t / min(far, s[-1]), 0, 1); o += (t * t * (3 - 2 * t))[:, None] * by[k]
            e['p'] = q + o
        for k, q in to.items(): pos[k] = q
    # A fork north of the bridge at the IDL lake, mapped on the nose of the divider: the wheel would climb it
    nudge([(3620.9, -4682.3, 3618.4, -4682.8)], 8.)
    # Moosapet station: the lane beside the south-western stairs. Bharat Nagar: the street below the flyover, between the columns of the viaduct and the stairs
    nudge([(4490.3, -3842.7, 4489.4, -3842.1), (4508.1, -3814.1, 4507.2, -3813.5)])
    nudge([(5032.3, -2825.1, 5031.6, -2825.5), (5020., -2851.3, 5019.5, -2851.6), (5007.7, -2877.2, 5007.2, -2877.5)])
    for e in E:
        if e['name'] == 'Bharat Nagar Station Road' and 4985 < np.mean([p[0] for p in e['p']]) < 5060 and np.mean([p[1] for p in e['p']]) > -2925: e['w'] = e['w0'] = 5.6; e['fix'] = True
    # The lane off it passes between two columns, not through one
    k = node(4994.2, -2905.9); q = np.array([4997.8, -2898.2])
    for e in E:
        if k not in (e['a'], e['b']): continue
        p = np.array(e['p'], float); p = p if e['a'] == k else p[::-1]      # from the crossing on
        if e['cls'] == 'residential': p = np.array([q, [4991.6, -2891.8], [4986.4, -2888.8], *p[np.cumsum(np.r_[0, np.hypot(*np.diff(p, axis=0).T)]) > 25]])
        else: l = LineString(p); s = l.project(shapely.Point(q)); p = np.array([q, *p[1:]]) if s < .5 else np.array([q, *[c for c in p if l.project(shapely.Point(c)) > s + 1.]])
        e['p'] = p if e['a'] == k else p[::-1]
    pos[k] = q
    # Balanagar station: the lane under the south-western stairs, between their columns; the street behind the north-eastern stairs goes round their columns into the drive next to them
    nudge([(4115.8, -4304.8, 4112.8, -4306.8), (4103.5, -4287.2, 4100.6, -4289.2)]); e = road(4106.7, -4298., 'residential'); e['w'] = e['w0'] = 5.; e['fix'] = True
    e = road(4075., -4365., 'tertiary'); k = node(4101.4, -4352.5); p = np.array(e['p'], float); assert e['oneway'] and np.hypot(*(p[-1] - (4087.9, -4342.1))) < 3
    e['p'] = np.array([*p[p[:, 0] < 4050], [4061.2, -4377.4], [4075., -4368.1], [4089., -4358.6], [4095.5, -4355.], xy(k)]); e['b'] = k; e['w'] = e['w0'] = 5.4; e['fix'] = True
    # The petrol station at the IDL lake: the drive passes between its two rows of pumps
    e = road(3739.4, -4545.9, 'service'); p = np.array(e['p'], float); back = p[0][1] < p[-1][1]; p = p[::-1] if back else p
    p = np.array([p[0], [3757.5, -4555.3], [3753., -4551.], [3749.5, -4545.5], [3747.3, -4541.], [3745.3, -4538.9], [3743.2, -4538.9], [3740.2, -4541.3], [3733.3, -4547.3], [3731.1, -4549.8], [3730.9, -4552.6], [3732.5, -4556.3], [3736.5, -4560.5], p[-1]]); e['p'] = p[::-1] if back else p
    # The drive between the wings of a high tower ends before the part that joins them
    e = road(3024.5, -3175., 'service'); p = np.array(e['p'], float); k, i = (e['b'], -1) if p[-1][1] > p[0][1] else (e['a'], 0); q = np.array([3025.1, -3183.5]); keep = p[p[:, 1] < -3185.]; e['p'] = np.array([*keep, q]) if i else np.array([q, *keep]); pos[k] = q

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
    _lay(E, pos); c('NH 65 widened:', dict(sorted(W.items()))); return E

# The railway enters from Borabanda at (3890, -2424), 11 m below our border; the corner in the west is already drawn there. The line is made for these boxes alone.
# Height of the rails: laser in the west (Borabanda's facts.py); guess from there on: down to the station as evenly as the land allows, at most 1 in 90; .6 m over the radar's ground beside the platforms.
RAIL_ZONE = [(3889.8, -2990., 5375.5, -2415.), (3700., -2990., 3889.8, -2462.)]
RAIL = [((3890, -2424), -7.5), ((4100, -2475), -9.8), ((4500, -2560), -12.6), ((4869, -2672), -13.7), ((5200, -2660), -14.7), ((5375, -2645), -15.3)]
RAIL_YARD = 22.      # the goods yard lies lower than the main line: the laser met its stones at -14.3 m where the main line passes at about -9.5
