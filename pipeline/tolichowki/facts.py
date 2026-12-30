"""What is known of the roads and the ground of Tolichowki and Film Nagar beyond OpenStreetMap; read by pipeline/section/. Ways are OpenStreetMap's numbers, points are metres on the map,
heights the game's (metres above sea less 560). Sources and how sure each is: docs/research/areas/tolichowki.md."""

# Shore of Lotus Pond (OpenStreetMap way 361685060, simplified to 1.6 m), and the bends of two lanes from which people walk in
POND = [(3877, 2603), (3875, 2609), (3880, 2632), (3870, 2657), (3876, 2665), (3884, 2667), (3892, 2672), (3919, 2703), (3914, 2724), (3916, 2736), (3928, 2743), (3948, 2748), (3963, 2754), (3995, 2771), (4027, 2752), (4030, 2728), (4036, 2722), (4044, 2718),
        (4049, 2712), (4047, 2680), (4044, 2672), (4008, 2657), (4000, 2650), (3984, 2626), (3974, 2616), (3940, 2599), (3924, 2583), (3904, 2582), (3884, 2600)]
WAYS_IN = [(3880., 2724.), (4027., 2615.)]

def shape(E, pos, split, c):
    """The walk round Lotus Pond, which no map has: Telangana Today of 27 March 2021 gives it over 1.2 km, with all its branches. guess: its course, 5.5 m from the shore, and where people come in."""
    import numpy as np
    from shapely import LineString, Point, Polygon
    from shapely.ops import substring
    ring = LineString(Polygon(POND).buffer(12).buffer(-6.5).simplify(.4).exterior.coords); foot = next(e for e in E if e['cls'] == 'foot' and not e.get('given') and not e['bridge'] and not e['steps'])
    def add(a, b, p): pos.setdefault(a, p[0].copy()); pos.setdefault(b, p[-1].copy()); E.append({**foot, 'name': '', 'a': a, 'b': b, 'p': p, 'ways': [361685060], 'w': 2.2, 'w0': 2.2})
    at = sorted((ring.project(Point(q)), k) for k, q in enumerate(WAYS_IN)); cut = [f'lotus{k}' for _, k in at]
    for (s, k), n in zip(at, cut):
        node = min(((key, np.hypot(*(np.asarray(v) - WAYS_IN[k]))) for key, v in pos.items()), key=lambda v: v[1])
        if node[1] < 3: add(n, node[0], np.array([ring.interpolate(s).coords[0], tuple(pos[node[0]])], float))
    (s0, _), (s1, _) = at; add(cut[0], cut[1], np.array(substring(ring, s0, s1).coords)); a, b = (np.array(substring(ring, *v).coords) for v in ((s1, ring.length), (0, s0))); add(cut[1], cut[0], np.r_[a, b[1:]])
    c('walk round Lotus Pond,', round(ring.length), 'm'); return E

# Deck of the Tolichowki Flyover from west to east, both carriageways: (x, height). At x 3208 and 3379 NASA's ICESat-2 crossed it (pipeline/section/laser.py, passes of 2 March 2023 and 3 March 2024: -28.0 and -25.8); the ends lie on the road.
# guess: between and east of the two passes it runs level over the hollow, 7.3 m over the street, and comes down with 4 %, as on photos.
FLYOVER, DECK = {'Tolichowki Flyover'}, [(3194., -28.25), (3209., -27.95), (3250., -27.35), (3300., -26.6), (3340., -26.1), (3379., -25.8), (3430., -25.5), (3500., -25.2), (3560., -25.), (3610., -25.05), (3645., -25.75), (3685., -27.15), (3730., -28.95), (3765., -30.1)]

def pins(E, e, p):
    """Heights of the flyover's deck: (sample, share of the way to the next one, height, weight)."""
    if e.get('name') not in FLYOVER: return []
    out = []
    for k in range(0, len(p) - 1, 3):
        x = float(p[k][0])
        if DECK[0][0] < x < DECK[-1][0]: i = next(i for i in range(1, len(DECK)) if x <= DECK[i][0]); (a, y), (b, w) = DECK[i - 1:i + 1]; out.append((k, 0., y + (w - y) * (x - a) / (b - a), 2500.))
    return out

def ground():
    """The road under the flyover. The laser saw the ground 0.9 m below the radar map just south of it ((3114, 4271): -30.38) and the feet and the middle of the deck 0.6 to 1.5 m below what the radar map would
    carry. guess: that error fades out towards the eastern foot, where no pass crossed."""
    return [(3203., 4086., -27.75), (3254., 4152., -29.7), (3319., 4207., -31.8), (3384., 4263., -33.), (3448., 4320., -33.3), (3523., 4360., -33.1), (3607., 4376., -32.6), (3693., 4380., -31.9), (3777., 4393., -30.8)]

def known(E):
    """The ring road of the police command centre lies level with its plaza on the south side; the radar map is from before the building and lets it fall 4 m there. guess: the metres (the plaza is level with Road No. 12 on photos).
    The lane on the border of Jubilee Hills (way 352234262) runs straight from one end to the other: both ends are given by the neighbour, 3 m above the radar map.
    The walk round Lotus Pond keeps 0.9 to 2.3 m above the water: the radar map saw the crowns of the trees there and would lay it on a bank of 4 m. guess: the metres."""
    import numpy as np
    from geo import cum, Grid, load
    out = []; bare = Grid(load('dem')['bare'])
    for i, e in enumerate(E):
        if 361685060 in e['ways']:
            q = np.asarray(e['p'], float); s = cum(q); way_in = s[-1] < 60
            for t in np.arange(0, s[-1], 7.):
                x, z = np.interp(t, s, q[:, 0]), np.interp(t, s, q[:, 1]); d = min(np.hypot(x - a, z - b) for a, b in ((3908.2, 2723.7), (3996.6, 2635.)))      # the two places where people come down from the lanes
                if not way_in or t < 1: out.append((i, float(t), float(min(bare.at(np.array([x]), np.array([z]))[0], 18.6 + 1.2 * np.exp(-(d / 25) ** 2))), 20.))
            continue
        if 352234262 in e['ways'] and not e.get('given'):
            L = float(cum(e['p'])[-1]); up = e['p'][0][0] < e['p'][-1][0]; out += [(i, L * t, 27.6 - 2.7 * (t if up else 1 - t), 20.) for t in (.2, .4, .6, .8)]
        if e.get('given') or not {1521211338, 1521211340} & set(e['ways']): continue
        s = cum(e['p']); q = np.asarray(e['p'], float)
        for x in np.arange(4677.7, 4810, 6.):      # the south lane, from the drive's mouth to the east corner
            d = np.hypot(q[:, 0] - x, q[:, 1] - np.interp(x, [4677.7, 4809.2], [2610.7, 2607.5])); k = int(d.argmin())
            if d[k] < 4: out.append((i, float(s[k]), float(np.interp(x, [4677.7, 4717.5, 4763.4, 4809.2], [30.3, 30.1, 29.5, 28.7])), 20.))
    return out

# Middle and reach of the places where the laser saw the ground more than 4 m off the radar map: the steep hill of Hakeem Baba's dargah, and the old pond in the hollow east of it (metres)
STEEP = [(3249., 2935., 150.), (3590., 3045., 110.)]

def hill(X, Z, bare, raw):
    """The hill of the dargah falls 13 m in 45 m to the south; the radar map spreads that over 100 m. The laser's heights (ground_points.csv, one pass of 9 March 2021 and one of 3 March 2024) pull the ground to them;
    guess: how far to both sides of the pass (the pull halves within about 30 m)."""
    import numpy as np
    from pathlib import Path
    from scipy.interpolate import RegularGridInterpolator
    import geo
    L = [l.split(',') for l in Path(__file__).with_name('ground_points.csv').read_text().splitlines()[2:]]; P = np.array([((float(b) - geo.LON0) * geo.MX, (geo.LAT0 - float(a)) * geo.MZ, float(y) - 560) for a, b, y, *_ in L])
    P = P[np.any([np.hypot(P[:, 0] - x, P[:, 1] - z) < r for x, z, r in STEEP], 0)]; at = RegularGridInterpolator((Z[:, 0], X[0]), bare); r = P[:, 2] - at(P[:, 1::-1]); S, R, N = 5., 38., .7
    k = lambda a, b: S * S * (lambda q: (1 + 3 ** .5 * q) * np.exp(-3 ** .5 * q))(np.hypot(a[:, None, 0] - b[None, :, 0], a[:, None, 1] - b[None, :, 1]) / R)
    w = np.linalg.solve(k(P, P) + np.eye(len(P)) * N ** 2, r); out = bare.copy()
    for x, z, reach in STEEP:
        d = np.hypot(X - x, Z - z); m = d < reach; Q = np.stack([X[m], Z[m]], 1); t = np.clip((reach - d[m]) / 40, 0, 1); out[m] += (k(Q, P) @ w) * t * t * (3 - 2 * t)
    v = P[:, 2] - RegularGridInterpolator((Z[:, 0], X[0]), out)(P[:, 1::-1]); print(f'    hill: {len(P)} laser heights, off by {np.abs(r).mean():.1f} m before and {np.abs(v).mean():.2f} m after')
    return out
