"""What is known of the roads and the metro of KPHB, JNTU and Hydernagar beyond OpenStreetMap's tags; read by pipeline/section/. Ways are OpenStreetMap's numbers. Sources and how sure each is:
docs/research/areas/kphb.md; `guess:` marks what nobody measured."""

# The two stations: the ends of their boxes, from OpenStreetMap's outlines (ways 635386173 and 635386174, 139 m long), and the height of the slab under the rails.
# KPHB Colony: NASA's laser met 36.72 m between the roof halves on 2021-02-04, and the crown of the roof at 45.4 m; both fit the slab there and the shape of the measured stations.
# JNTU College: guess: the viaduct was met at 47.65 and 48.34 m 160 and 80 m east of it (2019-11-12), it climbs .86 % there and lies level through the station.
METRO = {'name': 'Miyapur Red Line', 'stations': [((557.55, -6721.35), (695.35, -6702.45), 48.6), ((1931.15, -6203.8), (2056.2, -6142.4), 36.72)]}
OVERHEAD = (635386173, 635386174)      # their outlines over the road are no houses: the carriageways keep their width under them

# ICESat-2 on the viaduct and on the flyover (pipeline/section/laser.py): x, z, height, weight. The highest strip on the viaduct is its parapet, .6 m over the slab (guess, as in the main area); where only a few
# photons came back the reading is a mixture, so .3 m are taken off. At x 1749 the same pass met the roof of the foot bridge that crosses under the viaduct, 35.92 m.
def survey():
    V = [(853.7, -6675.1, 47.35, 2500), (773.8, -6694.0, 48.04, 2800), (1216.4, -6480.0, 43.43, 3900), (1585.6, -6366.8, 39.0, 4000), (1749.4, -6288.8, 40.02, 3900), (2134.0, -6107.0, 34.6, 3500)]
    F = [(1006.2, -5763.8, 28.42, 2100), (890.9, -5503.8, 31.35, 2700), (887.2, -5468.0, 30.01, 1850)]
    return [('Hyderabad Metro', *v) for v in V] + [('JNTU Malaysian Twp Flyover', *v) for v in F]

NH65 = 'Mumbai Highway · NH 65'      # as it is written west of our border
NAMES = {'Nizampet - JNTU Road Mumbai Highway': NH65, 'Nizampet - Miyapur Road Mumbai Highway': NH65, '5': 'Street No. 5', '6': 'Street No. 6', 'High Tension Line': 'High Tension Line Road', 'Cbcid Colony Main Road': 'CBCID Colony Main Road',
         'cbcid colony main road': 'CBCID Colony Main Road', 'Kphb Main Road': 'KPHB Main Road', 'KPHB Road No 1 Road': 'KPHB Road No. 1', 'Gowthami Pg Boys Hostel Road': '', 'Shortcut From CRC To Mechanical Block': '', 'Shortcut From CRC To Temple': '',
         'Shortcut To Girls Hostel': '', 'WAY TO CRC': '', 'Plot no.40/P Driveway': '', 'Number 5-1-1': '', 'Service Road': '', 'Sion Fellowship Church': 'Sion Fellowship Church Lane',
         'Vertex Lake Veiw Road': 'Vertex Lake View Road', 'Usha Mullapudi Rd': 'Usha Mullapudi Road', 'Green Field St': 'Green Field Street', 'Park St': 'Park Street', 'W Mont Street': 'West Mont Street', 'Vasanth Nagar Road No 21': 'Vasanth Nagar Road No. 21',
         'PVR Sri Sai Hills Main St': 'PVR Sri Sai Hills Main Street', 'Bhagyanagar Colony Ext Rd': 'Bhagyanagar Colony Extension Road', 'Jspiders Road': ''}

FLYOVER = (688086618, 688086619, 896405384, 896405385)
WAYS = {
    # JNTU - Malaysian Township flyover, opened April 2019: three lanes each way on one deck with a low painted kerb between them (street photos of 2019 to 2024).
    # guess: 9 m for each half with its strips, as much as OpenStreetMap's two lines, 9.2 to 11.2 m apart, leave room for
    **{w: dict(lanes=3, w=9.0, fix=True) for w in FLYOVER},
}

def deck_more(o):
    """Low yellow and black kerb with twin lamps between the two halves of the flyover."""
    if o['name'] == 'JNTU Malaysian Twp Flyover': o.update(median=1)

# Drawn by the stations' models (src/landmarks/metro-stations/jntu.ts, kphb.ts): their foot bridges and stairs
STATION = {769175595, 769175596, 1480563308, 1480563309, 1480563311, 1480563313, 1480563314, 1411060195, 1411060196, 1411060197, 1480563304, 1480563305, 1480563306}
# Drives of a fenced plot on the border to Miyapur that were mapped after Miyapur was built: they would end at its edge
CUT = {354537666, 824874349, 824874351}

# Signals: lamps at Nizampet X Roads, east of JNTU College station, on a street photo of December 2019; at JNTU Road a mast with an arm over the road at the pier, October 2024. guess: that both still work
SIGNALS = [((718.8, -6707.4), 3, 'Mapillary 471061090632213, 28 December 2019'), ((721.8, -6690.1), 3, 'the same'), ((1261.9, -6477.2), 3, 'Mapillary 539862318764921, 24 October 2024'), ((1264.6, -6455.0), 3, 'the same')]

WIDE, INNER = 13.4, 2.1      # the highway's carriageway next door in Miyapur; from the middle of the viaduct to the kerb of the planters (street photos, 2024 to 2026; +-0.5 m)

# Lines of OpenStreetMap that lie metres beside the road at the stations: way numbers, from and to in x, new distance from the middle of the viaduct, and the width between kerbs where it is known.
# JNTU College: the southern carriageway runs between the planters and the first row of columns of the station's rooms, 15.6 m from the middle (camera solved on Mapillary 471061090632213 and 2991588027832671; +-1 m).
# KPHB Colony: the northern service road leaves room for two rows of columns, 16 to 20 m from the middle (512361126779114; +-1 m). guess: its width
BESIDE = [((313514734, 362161865), 500., 780., 8.7, None), ((130524588,), 1928., 2062., 23.4, 5.6)]

def beside(E, pos, line, c):
    """Lays those pieces where the photos have them; it fades in over 60 m at both ends, and crossings and side roads follow."""
    import numpy as np, shapely
    from shapely import LineString
    moved = {}; mine = []
    for ways, x0, x1, off, w in BESIDE:
        for e in E:
            if e.get('given') or not set(ways) & set(e['ways']): continue
            q = shapely.get_coordinates(LineString(e['p']).segmentize(6.)); t = np.clip(np.minimum(q[:, 0] - x0, x1 - q[:, 0]) / 60 + 1, 0, 1); t = t * t * (3 - 2 * t)
            if t.max() == 0: continue
            s = shapely.line_locate_point(line, shapely.points(q)); a = shapely.get_coordinates(shapely.line_interpolate_point(line, s)); d = q - a; r = np.hypot(*d.T)[:, None]; g = q + (a + d / r * off - q) * t[:, None]; mine.append(e)
            for k, i in ((e['a'], 0), (e['b'], -1)): g[i] = moved.setdefault(k, (np.array(pos[k], float), g[i].copy()))[1]
            e['p'] = g
            if w and t.mean() > .5: e['w'] = e['w0'] = w; e['fix'] = True
    n = 0
    for e in E:
        if e.get('given') or any(e is f for f in mine): continue
        for k, i in ((e['a'], 0), (e['b'], -1)):
            if k not in moved or np.hypot(*(moved[k][1] - moved[k][0])) < .05: continue
            q = shapely.get_coordinates(LineString(e['p']).segmentize(5.)); s = np.r_[0, np.cumsum(np.hypot(*np.diff(q, axis=0).T))]; s = s if i == 0 else s[-1] - s; t = np.clip(1 - s / min(30., s.max()), 0, 1); e['p'] = q + (t * t * (3 - 2 * t))[:, None] * (moved[k][1] - moved[k][0]); n += 1
    for k, (_, q) in moved.items(): pos[k] = q
    c('roads at the stations laid where the photos have them:', len(mine), 'pieces,', n, 'ends of side roads, farthest', round(max((float(np.hypot(*(b - a))) for a, b in moved.values()), default=0), 1), 'm')

def shape(E, pos, split, c):
    import numpy as np, shapely
    from shapely import LineString
    from section.metro import _straight, _tracks
    n = len(E); E[:] = [e for e in E if e.get('given') or not (STATION | CUT) & set(e['ways'])]; c('foot bridges of the stations and cut-off drives left out:', n - len(E))
    p = max((p for _, p in _tracks()), key=len)
    for a, b, *_ in METRO['stations']: p = _straight(p, a, b)
    line = LineString(p); W = {}; beside(E, pos, line, c)
    for e in E:
        if e.get('given'): continue
        e['name'] = NAMES.get(e['name'], e['name'])
        if e['cls'] != 'trunk' or e['name'] != NH65: continue
        q = shapely.get_coordinates(LineString(e['p']).segmentize(8.)); d = shapely.distance(shapely.points(q), line)
        # Street photos show asphalt from the planters under the viaduct to the outer kerb, four cars wide or more; OpenStreetMap's tag of two lanes would leave 15 m of empty median.
        # guess: as wide as in Miyapur wherever its mapped line leaves room for that
        e['w'] = e['w0'] = round(float(np.clip(2 * (np.percentile(d, 15) - INNER), 9.6, WIDE)), 1); e['lanes'] = 4 if e['w'] > 12.4 else 3; e['fix'] = True; W[e['w']] = W.get(e['w'], 0) + 1
    c('NH 65 widened:', dict(sorted(W.items()))); return E
