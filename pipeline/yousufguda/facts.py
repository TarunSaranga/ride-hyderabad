"""What is known of Yousufguda's roads and its metro beyond OpenStreetMap's tags; read by pipeline/section/. Sources and how sure each is: docs/research/areas/yousufguda.md."""

# Yusufguda station: the two ends of its box, from OpenStreetMap's outline (way 635428048, drawn after it was built). Level unknown: 15 m over the street as at the four stations of HITEC City (guess).
METRO = {'name': 'Hyderabad Metro Blue Line', 'stations': [((4681.55, 384.6), (4731.05, 254.85), None)]}

# Outlines of the station over the road: the finished one, its parts, and an old one `In construction` beside it. No houses, so the road keeps its width under them.
OVERHEAD = (635428048, 310477385)

# Yousufguda Main Road south of the checkpost: OpenStreetMap's two carriageways lie 5 to 9 m too far east of the viaduct, which on every street photo of 2020 stands in the median (KartaView 2080250).
# They are laid round the viaduct again. Metres from its middle, west and east; guess: from the photos, 2 to 2.5 cars wide with the footpath's kerb about 9 m out; +-0.7 m.
WEST, EAST, ASIDE = (419440700, 312369622), (980903584, 980903585, 980903586), 5.2
SOUTH_OF, FADE = 206., 24.      # from here on north the mapped lines are right

# Slips of the pen in the mapped names
NAMES = {'Road Numbaer 10 C': 'Road No. 10C', 'Ceoss Road 10': 'Cross Road 10', 'Roasd No 5': 'Road No. 5'}

def shape(E, pos, split, c):
    import numpy as np, shapely
    from shapely import LineString
    from section.metro import _straight, _tracks
    p = next(p for _, p in _tracks() if LineString(p).distance(shapely.Point(4706, 320)) < 20); p = _straight(p, *METRO['stations'][0][:2]); line = LineString(p); moved = {}
    for e in E:
        if not e.get('given'): e['name'] = NAMES.get(e['name'], e['name'])
    def to(q, side):
        """Where a point of a carriageway belongs: beside the viaduct at the same place along it."""
        s = line.project(shapely.Point(q)); a, b = (shapely.get_coordinates(line.interpolate(v))[0] for v in (max(s - 2, 0), min(s + 2, line.length))); u = (b - a) / np.hypot(*(b - a)); n = np.array([-u[1], u[0]])
        if n[0] < 0: n = -n      # n points east
        t = np.clip((q[1] - SOUTH_OF) / FADE, 0, 1); t = t * t * (3 - 2 * t); return q * (1 - t) + (shapely.get_coordinates(line.interpolate(s))[0] + n * side * ASIDE) * t
    mine = [(e, -1 if any(w in WEST for w in e['ways']) else 1) for e in E if not e.get('given') and any(w in (*WEST, *EAST) for w in e['ways']) and max(q[1] for q in e['p']) > SOUTH_OF and max(q[0] for q in e['p']) < 4860]
    for e, side in mine:
        q = np.array([to(v, side) if v[1] > SOUTH_OF else v for v in shapely.get_coordinates(LineString(e['p']).segmentize(6.))])
        for k, i in ((e['a'], 0), (e['b'], -1)): moved.setdefault(k, (pos[k].copy(), q[i].copy())); q[i] = moved[k][1]
        e['p'] = q
    n = 0
    for e in E:      # side roads follow their crossing; the shift fades out over 30 m
        if any(e is f for f, _ in mine): continue
        for k, i in ((e['a'], 0), (e['b'], -1)):
            if k not in moved or np.hypot(*(moved[k][1] - moved[k][0])) < .05: continue
            q = shapely.get_coordinates(LineString(e['p']).segmentize(5.)); s = np.r_[0, np.cumsum(np.hypot(*np.diff(q, axis=0).T))]; s = s if i == 0 else s[-1] - s; t = np.clip(1 - s / min(30., s.max()), 0, 1); e['p'] = q + (t * t * (3 - 2 * t))[:, None] * (moved[k][1] - moved[k][0]); n += 1
    for k, (_, q) in moved.items(): pos[k] = q
    c(f'Yousufguda Main Road laid round the viaduct: {len(mine)} pieces, {n} ends of side roads'); return E
