"""What is known of the roads, the lake, the metro, the railways and the flyovers round Hussain Sagar beyond OpenStreetMap's tags; read by pipeline/section/. Sources and how sure each is:
docs/research/areas/hussain-sagar.md; `guess:` marks what nobody measured."""

RED = 'Miyapur Red Line'      # the name its pieces have next door: the game makes one line of pieces of the same name

# The lake: laser on 13 days from 2019 to 2026, -46.47 to -46.11, the middle -46.2 (513.8 m above the sea; the full level that the city's water board names is 513.41). The radar map of 2011 to 2015 has it 1.3 m lower.
LAKES = {'Hussain Sagar': -46.2, 'water 11323112': -45.5}

# Khairatabad station: OpenStreetMap's outline (way 635386189, 124 m). Slab: laser on the parapets 60 m before it (-29.5) and 150 m behind it (-28.3), .6 m over the slab.
# From there the line climbs with the street to Lakdi-ka-pul: on a photo of 14 April 2026 (1011572261303092) the head of a pier stands some 9 m over the street at (8230, 3270), and the laser met -24.75 above the railway.
METRO = {'grade': .04, 'name': RED, 'turn': (RED,), 'stations': [((8258.05, 2876.5), (8277.1, 2998.9), -29.7, RED)],
    'at': {RED: [((8092., 2663.), -28.3), ((8207., 2761.), -30.1), ((8244., 3158.), -28.9), ((8230., 3300.), -25.6), ((8258., 3422.), -24.6), ((8382., 3471.), -25.35), ((8480., 3515.), -28.03), ((8571., 3616.), -29.4), ((8634., 3684.), -30.)]},
    'over': {RED: [((8092, 2663), 13.2), ((8207, 2761), 11.8), ((8258, 2876), 12.), ((8277, 2999), 11.), ((8244, 3158), 9.8), ((8230, 3300), 9.), ((8258, 3422), 8.), ((8382, 3471), 12.), ((8480, 3515), 13.), ((8571, 3616), 12.4)]}}
OVERHEAD = (635386189,)


def survey():
    """NASA ICESat-2 on the flyovers (pipeline/section/laser.py): x, z, height, weight. The readings on the viaduct stand in METRO: the highest strip there is its parapet, .6 m over the slab (guess, as in the main area)."""
    return [
        ('Khairatabad Flyover', 8480., 2482., -37.2, 2500.), ('Khairatabad Flyover', 8664., 2530., -43.4, 2500.), ('Telugu Talli Flyover', 9440., 3335., -33.8, 2500.), ('Telugu Talli Flyover', 9500., 3325., -33.2, 2500.),
        ('Telugu Talli Flyover', 9940., 3058., -41.4, 2500.), ('Telugu Talli Flyover', 9954., 3034., -42.6, 2500.)]


# ---- the dam. Its road is level, 4 to 5 m over the water: laser on five passes beside (10540, 2140), -42.05 to -41.9 (2019 and 2022), and at (9950, 2995), -40.93 and -40.8 (2020 and 2025). The radar's ground, which knows no
# edge between water and trees, has it 3 to 5 m too low. guess: an even slope between these places; its two ends, +-.7 m
CREST = [((10985., 1330.), -42.5), ((10968., 1391.), -42.4), ((10900., 1650.), -42.2), ((10540., 2140.), -42.), ((9950., 2990.), -40.9), ((9885., 3095.), -41.2), ((9846., 3160.), -42.0)]
BUND = 'Tank Bund Road'
SHORE = 11.9      # metres from the middle of the western carriageway to the wall over the water: OpenStreetMap's shore, 10.7 to 12 m, and 11 to 12.5 m on a street photo (1149051279956229, scaled by an auto rickshaw)
EAST = 17.        # as far the garden with the statues stays level behind the kerb of the eastern carriageway, from its middle; behind it the dam falls off to Lower Tank Bund Road

FOOT = {209298782, 749677534, 209298786, 749677539,      # stairs and foot bridges of the metro station: src/landmarks/metro-stations
        209298791, 209298784, 209298787, 338980264, 351911381, 351911530, 339117814, 351920536, 351920605, 339120566,      # of the four railway stations: src/landmarks/hussain-sagar-rail, khairatabad-rail
        209064443, 355697909, 355706332}      # the red bridge over NTR Marg: src/landmarks/ntr-marg


def crest():
    """The dam from north to south as one line, with the height of its road: (LineString along the western carriageway's OpenStreetMap line, function of the metres along it)."""
    import numpy as np
    from shapely import LineString, Point
    l = LineString([p for p, _ in CREST]); s = [l.project(Point(p)) for p, _ in CREST]; return l, lambda x, z: np.interp(_along(l, x, z), s, [y for _, y in CREST])


def _along(l, x, z):
    import shapely
    return shapely.line_locate_point(l, shapely.points(x, z))


NAMES = {'secretriat road': 'Secretariat Road', 'lakdikapool road': 'Lakdi-ka-pul Road', 'lakdikapul road': 'Lakdi-ka-pul Road', 'himayath nagar main road': 'Himayat Nagar Main Road', 'khairtabad market road': 'Khairatabad Market Road', 'rastrapathi road (r.p road)': 'Rashtrapati Road',
         'nayini narsimha reddy steel bridge': 'Nayini Narasimha Reddy Steel Bridge', 'medicity hospital rad': 'Medicity Hospital Road', 'chintal basti main road': 'Chintal Basti Main Road', "minister's road": 'Minister Road', 'maqta road': 'Maqta Road', 'kammari krishna st': 'Kammari Krishna Street',
         'masjid al- habeeb': 'Masjid Al-Habeeb Road', 'fob': ''}


def _bund(E, c):
    """The carriageway that has no name on the map gets that of its twin."""
    from shapely import LineString
    B = [LineString(e['p']) for e in E if e['name'] == BUND]; n = 0
    for e in E:
        l = LineString(e['p']); m = l.interpolate(.5, normalized=True)
        if not e.get('given') and not e['name'] and e['cls'] == 'trunk' and e['oneway'] and not e['bridge'] and 1360 < m.y < 3215 and min(b.distance(m) for b in B) < 12: e['name'] = BUND; n += 1
    c('pieces of Tank Bund named after their twin:', n)
    for e in E:
        if e['name'] == BUND and e['oneway'] and not e.get('given') and 1440 < LineString(e['p']).interpolate(.5, normalized=True).y < 3090: e['twin'] = True


def shape(E, pos, split, c):
    import numpy as np
    import shapely
    from shapely import LineString
    from section.dual import spread
    from section.metro import _straight, _tracks
    from section.viaduct import around
    n = len(E); E[:] = [e for e in E if e.get('given') or not FOOT & set(e['ways'])]; c('foot bridges left to the stations:', n - len(E))
    for e in E:
        if not e.get('given'): e['name'] = NAMES.get(' '.join((e['name'] or '').lower().split()), e['name'])
    for e in E:
        w = set(e['ways'])
        if e.get('given'): continue
        # foot paths beside Necklace Road, 4 m from its lane, over streams that the road crosses on a low culvert; the last metres of Khairatabad Flyover, where its ramp lies on the ground already and one lane turns off
        if w & {178744432, 178744428} or w == {209298785} or w == {176414373} and LineString(e['p']).length < 40: e.update(bridge=False, layer=0)
        # the drive before the Secretariat's eastern porch runs under it, between its two rows of columns; the map has it 5 m further out (guess: that it bends)
        if 1419437488 in w: p = shapely.get_coordinates(LineString(e['p']).segmentize(4.)); p[:, 0] -= 5. * np.clip(np.minimum(p[:, 1] - 3085, 3162 - p[:, 1]) / 14, 0, 1); e['p'] = p
    _bund(E, c)
    # The piers stand in a planted divider between black and white kerbs, three lanes on each side (photos of 10 January 2019, 8 March 2020 and 14 April 2026; +-.7 m)
    line = max((LineString(_straight(p, *METRO['stations'][0][:2])) for _, p in _tracks()), key=lambda l: l.length); around(E, pos, c, line, [dict(names=('Lakdi-ka-pul Road',), on=(0, line.length), aside=6.2, w=9.4, lanes=3)])
    # Tank Bund is one carriageway of 14 m with two white lines along its middle, two lanes for each way (street photos of October 2025; +-.7 m each half)
    E = spread(E, pos, c, [dict(names=(BUND,), w=7., lanes=2, median=0., where=lambda x, z: 1440 < z < 3090),
                              dict(names=('NTR Marg',), w=9.6, lanes=3, median=.7, where=lambda x, z: 2560 < z < 3290 and x < 9420),
                              dict(names=('Telugu Talli Flyover',), bridge=True, w=7.2, lanes=2, median=.75),      # the map's two lines come within 5.5 m of each other in its bend
                              dict(names=('Necklace Road',), w=7.2, lanes=2, median=2.4)])
    for e in E:
        if e.get('twin'): e.update(w=7.2, w0=7.2, fix=True)      # the two halves touch
        if e['name'] == 'Telugu Talli Flyover' and e['oneway'] and not e.get('given'): e.update(w=7.2, w0=7.2, lanes=2, fix=True)      # guess: two lanes each way of 3.6 m, its middle lines lie 8 m apart
    # what is left between kerb and ramp, two lanes: Secretariat Road on both sides of Telugu Talli Flyover's western end, Indira Park Road beside the steel bridge
    for e in E:
        w = next((v for k, v in {312539051: 7.4, 313220788: 7., 570709695: 7.1}.items() if k in e['ways']), None)
        if w and e['w'] > w and not e.get('given') and not e['bridge']: e.update(w=w, w0=w, lanes=2)      # the common step narrows them further where they need it
    return E


def known(E):
    """Tank Bund's road lies on the crest of the dam."""
    import numpy as np
    from geo import cum
    l, at = crest(); out = []
    for i, e in enumerate(E):
        if e.get('given') or e['name'] != BUND or e['bridge']: continue
        s = cum(e['p']); y = at(e['p'][:, 0], e['p'][:, 1]); out += [(i, float(t), float(v), 60.) for t, v in zip(s, y)]
    from shapely import LineString, Point
    for i, e in enumerate(E):
        if e.get('given') or e['bridge'] or e['tunnel']: continue
        l = LineString(e['p'])
        for q, y, r in LEVELS:
            if (r < 5) == (e['cls'] == 'foot') and l.distance(Point(q)) < r: out.append((i, float(l.project(Point(q))), y, 60.))
    return out


def hold(E, goal, wr, near):
    """The dam: level from the wall over the water to the back of the garden, then 1 in 1.6 down to the land behind it. Wall and stone slope over the water are drawn by src/landmarks/tank-bund."""
    import numpy as np
    import shapely
    from shapely import LineString
    import geo
    X, Z = np.meshgrid(geo.TX0 + np.arange(geo.NX) * geo.STEP, geo.TZ0 + np.arange(geo.NZ) * geo.STEP); P = shapely.points(X, Z); l, at = crest(); K = shapely.dwithin(l, P, 70) & (wr < 1e6)
    W = sorted((LineString(e['p']) for e in E if e['name'] == BUND and not e.get('given')), key=lambda q: -q.length); road = shapely.union_all(W); bare = geo.Grid(geo.load('dem')['bare']).at(X, Z); d = np.full(X.shape, 1e9); d[K] = shapely.distance(road, P[K]); t = np.full(X.shape, -1.); t[K] = shapely.line_locate_point(l, P[K])
    y = np.zeros(X.shape); y[K] = at(X[K], Z[K]); u = l.length; ok = K & (t > 6) & (t < u - 6)
    # which side: the lake lies to the west of the line from north to south
    q, r = shapely.line_interpolate_point(l, np.maximum(t - 2, 0)), shapely.line_interpolate_point(l, np.minimum(t + 2, u)); ax, az = shapely.get_x(q), shapely.get_y(q); bx, bz = shapely.get_x(r), shapely.get_y(r); wet = ((bx - ax) * (Z - az) - (bz - az) * (X - ax)) > 0
    k = ok & wet & (d < SHORE + 5.7) & (near > 1.5); goal[k], wr[k] = y[k], 2e4; near[k] = np.minimum(near[k], 5.)      # level past the wall, so that no part of the promenade hangs down to the bed; the strip over the water is a hole in the ground (local.py)
    k = ok & ~wet & (d < EAST) & (near > 1.5); goal[k], wr[k] = y[k], 2e4
    fall = y - (d - EAST) / 1.6; k = ok & ~wet & (d >= EAST) & (d < 60) & (fall > bare) & (near > 3.) & (wr < 1e4); goal[k], wr[k] = fall[k], 2e4
    # the walk between NTR Marg and the lake lies level with its road up to the wall over the water (src/landmarks/ntr-marg)
    w = walk()
    if w is not None:
        q = np.array(MARG); l = LineString(q[:, :2]); s = [l.project(shapely.Point(*v)) for v in q[:, :2]]; k = shapely.dwithin(w, P, 5.7) & (near > 1.5) & (wr < 1e6); goal[k], wr[k] = np.interp(shapely.line_locate_point(l, P[k]), s, q[:, 2]), 2e4; near[k] = np.minimum(near[k], 5.)


    # large buildings stand on level ground
    for g, h in PADS: k = shapely.dwithin(shapely.Point(*g[:2]).buffer(g[2]) if len(g) == 3 else shapely.box(*g), P, .1) & (near > 2.) & (wr < 1e4); goal[k], wr[k] = h, 2e4


# (x, z, radius) or a box, and its level: hall of the Ambedkar statue, forecourt of the Martyrs' Memorial, the Secretariat. guess: the mean of the radar's ground there, +-.6 m
PADS = [((8965.9, 2737.6, 48.), -42.2), ((9488., 3190., 9616., 3288.), -41.15), ((9102., 3022., 9232., 3224.), -40.5)]


def walk():
    """The paved walk on the lake's side of NTR Marg, up to z = 2990 (marg.py writes it)."""
    import json, os
    import geo, shapely
    f = f'{geo.ROOT}/data/dossier/clear/ntr-marg.json'
    return shapely.union_all([shapely.Polygon(r).buffer(0) for r in json.load(open(f))['paved']]).intersection(shapely.box(8800, 2500, 9480, 2990)) if os.path.exists(f) else None


# ---- the railways. Two lines from Begumpet: to Secunderabad along the north shore, on a bank 4 to 5 m high, and to Nampally along Raj Bhavan; a link from one to the other makes the triangle of Hussain Sagar Junction.
# Heights of the rails: laser on the stones and .3 m for sleeper and rail at (8711, 155), (8902, 120), (8943, 100), (9636, 110), (9676, 145), (10610, 427), (10700, 460) and, for the link, (8682, 455);
# at Khairatabad the lowest photons beside the platforms (-41.1), at Lakdi-ka-pul those in the cutting under the road (-43.5). Between James Street and the bridge over Mahatma Gandhi Road the line climbs so that
# buses pass below it. guess: everywhere else, +-1 m; the railway gate at Khairatabad lies level with its lane
# NTR Marg runs level along the lake, 2.6 m over the water: laser on the road at (9393, 2955), -43.68, and beside the round place at (8788, 2564), -43.17. In between no beam met it; the radar's ground rides on the rain trees of NTR
# Gardens there, 1.5 to 2 m higher. guess: the even line between the two, +-.5 m
MARG = [(8800, 2562, -43.4), (8868, 2582, -43.5), (8905, 2592, -43.6), (8947, 2604, -43.6), (9006, 2615, -43.6), (9066, 2619, -43.6), (9126, 2623, -43.6), (9166, 2627, -43.6), (9225, 2638, -43.6), (9283, 2653, -43.6), (9332, 2686, -43.6), (9350, 2743, -43.7), (9362, 2802, -43.85), (9370, 2841, -43.95), (9381, 2900, -43.9), (9391, 2950, -43.62)]


def ground():
    """NTR Marg before the Secretariat and the shore beside it: the radar map lies up to 2 m too low there. Lowest laser photons of 8 December 2020 and 2 March 2023, and open ground of the same days (+-.4 m). And both sides of the same road along the lake."""
    import numpy as np
    p = np.array(MARG); t = np.gradient(p[:, :2], axis=0); t /= np.hypot(*t.T)[:, None]; other = np.c_[p[:, 0] - t[:, 1] * 10.5, p[:, 1] + t[:, 0] * 10.5, p[:, 2]]
    return [tuple(q) for q in p] + [tuple(q) for q in other] + [(9393, 2955, -43.6), (9388, 3002, -43.65), (9385, 3037, -43.65), (9380, 3080, -43.55), (9376, 3128, -43.6), (9372, 3160, -43.3), (9368, 3199, -43.1), (9364, 3234, -41.7), (9450, 3222, -43.7), (9455, 3182, -43.8), (9458, 3150, -43.5), (9464, 3091, -43.4), (9467, 3062, -43.5)]


def _pick(T, x, z):
    from shapely import Point
    return min(T, key=lambda t: t.distance(Point(x, z)))


def _from(T, x, z):
    """The track that begins here."""
    return min(T, key=lambda t: abs(t.coords[0][0] - x) + abs(t.coords[0][1] - z))


def _part(t, *b):
    """The part of a track inside a box."""
    from shapely import box
    g = t.intersection(box(*b)); return max(getattr(g, 'geoms', [g]), key=lambda q: q.length)


def _north(T): return [_pick(T, 8711, 155), _part(_pick(T, 9600, 108), 9030, -1, 11264, 700)]
def _south(T): return [_from(T, 8287, 0), _from(T, 8357, 24)]
def _link(T): return [_part(_from(T, 8363, 1063), 8300, 60, 9058, 1062), _from(T, 8494, 767), _from(T, 8402, 922)]


RAILS = [
    dict(name='hussain-sagar-rail', take=_north, gaps=[((9189., 31.5), 16., (.25, 1.), -48.5), ((10290.5, 329.5), 7., (.3, 1.), -46.)],
         RAIL=[((8302, 0), -40.3), ((8711, 155), -39.5), ((8903, 119), -40.5), ((8943, 100), -40.5), ((9320, 8), -40.2), ((9636, 110), -39.9), ((9676, 145), -40.1), ((9765, 198), -40.4), ((9919, 251), -40.5), ((10300, 332), -40.6), ((10610, 427), -40.4), ((10700, 460), -39.6),
               ((10855, 507), -38.4), ((11194, 615), -36.2), ((11264, 639), -35.8)]),
    dict(name='khairatabad-rail', take=_south, reach=15, gaps=[((8385.5, 1279.5), 5., (1., .3), -45.5), ((8306., 2429.), 9., (1., .25), -46.)],
         RAIL=[((8287, 0), -40.3), ((8640, 400), -39.7), ((8486, 755), -40.1), ((8355, 1086), -40.6), ((8480, 1590), -40.9), ((8412, 2022), -40.6), ((8288, 2483), -40.8), ((8292, 2770), -40.8), ((8322, 2985), -40.8), ((8383, 3465), -43.3), ((8421, 3584), -43.9)]),
    dict(name='hussain-sagar-link', take=_link, RAIL=[((8373, 1003), -40.52), ((8486, 770), -40.12), ((8681, 455), -39.72), ((8820, 230), -40.2), ((8900, 143), -40.51), ((9056, 60), -40.42)])]
# Levels that streets have at single places, and how far from the place their middle may lie: the railway gate; both ends of the bridge at Lakdi-ka-pul (laser on the street beside it, -36.1); the underpass west of James Street station;
# Mahatma Gandhi Road under the railway (laser beside it, -42.2); the open crossings of Maqta Road and of a foot path near Khairatabad; the walled ramp that Khairatabad Flyover comes down on, east of its last pier (laser, -43.4)
LEVELS = [((8322., 2985.), -40.85, 6.), ((8372., 3460.), -36.5, 9.), ((8407., 3467.), -36.7, 9.), ((10855., 507.), -44.6, 14.), ((11196., 616.), -42.6, 14.), ((8667., 2532.), -43.5, 10.), ((8412., 2022.), -40.65, 7.), ((8615., 277.), -39.95, 4.)]

# The bridge over the cutting at Lakdi-ka-pul, old and thin: its road goes on level from one end to the other, 6.7 m over the rails. guess: that its deck has no hump
CUTTING = {110704157: (-36.53, -36.92), 166454732: (-36.53, -36.63)}


def pins(E, e, p):
    """Where a deck is held: (sample, share of the way to the next one, height, weight)."""
    from geo import cum
    h = next((CUTTING[w] for w in e['ways'] if w in CUTTING), None)
    if h is None: return []
    s = cum(p); return [(min(k, len(p) - 2), float(k == len(p) - 1), float(h[0] + (h[1] - h[0]) * t / s[-1]), 6000.) for k, t in enumerate(s)]


# Khairatabad Flyover: frangipani in clay pots and lamps with two arms on the divider, grey posts with three white rails along the edge (Mapillary 465789111389952 of January 2019, 307236557531163 of September 2018).
# Telugu Talli Flyover: sand-coloured, a plain parapet with yellow and black blocks at its foot and a dark pipe on it, a painted ramp wall (street photos of 2021 and 2025)
POTS = {'Khairatabad Flyover': (3.1, 9, (8480., 2482.))}


def deck_more(o):
    if o['name'] == 'Khairatabad Flyover': o.update(median=1, rail='beams-grey')      # guess: the divider runs to both ends
    if o['name'] == 'Telugu Talli Flyover': o.update(paint=3, tone='sand', art=True, median=1)


# Necklace Road: walls of stone with yellow and black coping round palms and clipped conifers, dark lamps with two arms (street photos of October 2025). guess: the kinds between the palms
PLANTERS = {'Necklace Road': dict(kind='planter_yb', bushes=[('cypress', .35, .5), ('ixora', .7, 1.), ('duranta', .8, 1.2), ('areca', .5, .8), ('bougpink', .5, .9), ('goldcone', .5, .8)], step=1.7, lamp=30)}
