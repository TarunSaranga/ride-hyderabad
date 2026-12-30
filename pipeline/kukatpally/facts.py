"""What is known of the roads, the lakes and the metro of Kukatpally and Vivekananda Nagar beyond OpenStreetMap's tags; read by pipeline/section/. Ways are OpenStreetMap's numbers. Sources and how sure each is:
docs/research/areas/kukatpally.md; `guess:` marks what nobody measured."""
from shapely import Point, Polygon

# No station lies in this section, but the line runs straight through the two beside it: KPHB Colony in the west, Kukatpally in the south (levels: their own facts.py)
METRO = {'name': 'Miyapur Red Line', 'stations': [((1931.15, -6203.8), (2056.2, -6142.4), 36.72), ((2999.98, -5271.57), (3080.18, -5156.25), None)]}

def survey():
    """ICESat-2 on the viaduct (pipeline/section/laser.py): x, z, height of the slab, weight. The highest strip is the parapet, .6 m over the slab; two passes of 2019 and 2021, 6 to 9 m apart each time, agree to .2 m."""
    return [('Hyderabad Metro', *v) for v in ((2134., -6107., 34.3, 3500), (2547.2, -5894.8, 24.4, 4000), (2854.3, -5493., 18.3, 4000))]

# The two lakes. Both lay dry for works on 13 December 2026 and are shown as they were on 7 April 2026: Yellamma Kunta full to its mapped shore (level: laser on its water, December 2021);
# Nalla Cheruvu as it was dug out and opened again in March 2026, drawn from that day's satellite picture (+-5 m), because OpenStreetMap still has the old marsh.
KEEP = ('Yellamma Kunta',)
LAKES = {'Yellamma Kunta': 7.0}
DRY = (129532522,)
NALLA = -6.4      # guess: the level, a quarter of a metre below the lowest lane along its eastern shore (radar: -6.1); the radar map's bed of -5.5 is older than the digging, which took 2 m of it
POOL = [(3697, -5706), (3734.8, -5709.3), (3761, -5706), (3789, -5731.6), (3803.8, -5711), (3829, -5699.6), (3856, -5686), (3871.8, -5664.5), (3875.5, -5633.8), (3868, -5595.8), (3856.8, -5558.4), (3841.8, -5521), (3823, -5479.6), (3800.4, -5449.5), (3773.5, -5422.6), (3746.7, -5411.3),
        (3716, -5409.4), (3687.2, -5415.5), (3687.2, -5447.2), (3676, -5473.4), (3674.2, -5496.7), (3685.2, -5519), (3683.5, -5544), (3677.8, -5571), (3694.8, -5597.8), (3700.2, -5630), (3690.7, -5648.6), (3700.2, -5667.5)]
ISLAND = (3757., -5650.5, 21.)
NORTH_POOL = [(3649, -5727), (3651, -5741.6), (3668, -5756.5), (3701, -5766), (3735, -5767.7), (3757, -5762), (3753.4, -5749), (3734.8, -5735.5), (3705, -5725.8), (3671.6, -5725)]

def _round(p, r=5.):
    return Polygon(p).buffer(-r).buffer(2 * r).buffer(-r).simplify(.25)

def water():
    """The two pools of Nalla Cheruvu; called by terrain_dem.py."""
    x, z, r = ISLAND; out = []
    for g in (_round(POOL).difference(Point(x, z).buffer(r, 24)), _round(NORTH_POOL)): out.append(dict(name='Nalla Cheruvu', y=NALLA, raw=NALLA, bank=NALLA, poly=g, bed=g, firm=True))
    return out

NH65 = 'Mumbai Highway'      # as it is written next door in Moosapet and Borabanda; OpenStreetMap joins two names
NAMES = {'Kukkatpally Main Road - Mumbai Highway': NH65, 'Nizampet - JNTU Road Mumbai Highway': NH65, 'KPHB Road No 1 Road': 'KPHB Road No. 1', 'Usha Mullapudi Rd': 'Usha Mullapudi Road', 'Jagathgiri Gutta': 'Jagathgiri Gutta Road',
         'Sheshadri Nagar': 'Sheshadri Nagar Road', 'Venkat Rao Nagar': 'Venkat Rao Nagar Road', 'No 10 Rd': 'Road No. 10', 'No 16 Rd': 'Road No. 16', 'Number 9A': 'Road No. 9A', 'Number 10A': 'Road No. 10A', 'Number 20A': 'Road No. 20A',
         'A S Raju Nagar Rd': 'A.S. Raju Nagar Road', 'Jayanagar Rd': 'Jayanagar Road', 'RK St': 'RK Street', 'Green Field St': 'Green Field Street', 'W Mont Street': 'West Mont Street'}

# Foot ways that the model of KPHB Colony station draws (src/landmarks/metro-stations/kphb.ts)
STATION = {769175595, 769175596, *range(1480563304, 1480563315)}

# Jagathgiri Gutta Road is a bazaar street without a divider, as wide as four small cars (Mapillary, two drives of 2019: +-1 m); OpenStreetMap's tag of one lane would leave 4 m. On its northern bridge the lanes run apart.
BAZAAR = 'Jagathgiri Gutta Road'

# Signals: lamps on masts at the kerb, street photos of 3 June and 14 July 2025 (highway) and of 2019 (Vivekananda Nagar Road). guess: that all still work
SIGNALS = [((2647.3, -5789.8), 3, 'Mapillary, drive rAKkXBgeilapbfQTq34R5P'), ((2600.4, -5850.4), 3, 'the same'), ((2078.1, -6124.3), 3, 'the same'), ((2098.8, -6133.9), 3, 'the same'), ((2764.7, -5991.0), 3, 'Mapillary, 2019'), ((2760.4, -5995.4), 3, 'the same'),
           ((3069.4, -6297.6), 3, 'Mapillary, 2019'), ((3066.2, -6300.8), 3, 'the same')]

# The arch of Jagathgiri Gutta (src/landmarks/jagathgirigutta-arch) has a pillar in the middle of the bazaar street, OpenStreetMap's way 1179938954; the lanes part round it. Place: two photos of 2 February 2019, moved on to the mapped line, +-3 m
ARCH, STREET = (4580.9, -7117.6), 1179938954

def part(E, pos, split, c, long=15., off=3.5):
    """The street at its true width, 14 m between the outer pillars, and its two halves on either side of the middle one."""
    import numpy as np
    from shapely import LineString
    for e in [e for e in E if STREET in e['ways'] and -7156 < LineString(e['p']).interpolate(.5, normalized=True).y < -7060]:
        e.update(name=BAZAAR, w=11.5, w0=11.5, lanes=4); g = LineString(e['p']); s = g.project(Point(*ARCH))
        if g.distance(Point(*ARCH)) > 3: continue
        a = max(s - long, .3); b = min(s + long, g.length - .3); e = split(E, pos, e, [q for q in (a, b) if 2 < q < g.length - 2], 'arch'); e = min(e, key=lambda q: LineString(q['p']).distance(Point(*ARCH)))
        g = LineString(e['p']); t = np.linspace(0, 1, 21); q = np.array([g.interpolate(v, normalized=True).coords[0] for v in t]); d = np.gradient(q, axis=0); d /= np.hypot(*d.T)[:, None]; n = np.stack([-d[:, 1], d[:, 0]], 1) * (np.clip(np.sin(np.pi * t) * 1.35, 0, 1) ** 1.5 * off)[:, None]
        back = {**e, 'p': (q + n)[::-1], 'a': e['b'], 'b': e['a']}; e['p'] = q - n      # traffic keeps to the left; n points to the right
        for h in (e, back): h.update(oneway=True, w=5.4, w0=5.4, lanes=2, fix=True)
        E.append(back); c('arch of Jagathgiri Gutta: lanes part over', round(g.length), 'm'); return

WIDE, INNER = 13.4, 2.1      # the highway's carriageway next door in KPHB and Moosapet; from the middle of the viaduct to the kerb of the planters

def shape(E, pos, split, c):
    import numpy as np, shapely
    from shapely import LineString
    from section.beside import beside
    from section.dual import spread
    from section.metro import _straight, _tracks
    n = len(E); E[:] = [e for e in E if e.get('given') or not STATION & set(e['ways'])]; c('foot bridges and stairs of KPHB Colony left to its model:', n - len(E))
    p = max((p for _, p in _tracks()), key=len)
    for a, b, *_ in METRO['stations']: p = _straight(p, a, b)
    line = LineString(p); W = {}; k, s = (line.project(Point((a[0] + b[0]) / 2, (a[1] + b[1]) / 2)) for a, b, *_ in METRO['stations'])
    # The carriageways of Moosapet's piece at Kukatpally station and the northern service road at the stairs of KPHB Colony (23.4 m from the viaduct, 5.6 m wide) go on as they were laid there
    beside(E, pos, line, [(s - 112, s + 112, -1, 7.8), (s - 112, s + 112, 1, 8.8)], lambda e: e['cls'] == 'trunk', c)
    service = lambda e: 130524588 in e['ways']; beside(E, pos, line, [(k - 72, k + 78, -1, 23.4)], service, c)
    for e in E:
        if e.get('given'): continue
        e['name'] = NAMES.get(e['name'], e['name']); m = LineString(e['p']).interpolate(.5, normalized=True)
        if service(e) and m.x < 2075: e['w'] = e['w0'] = 5.6; e['fix'] = True
        if e['cls'] == 'secondary' and e['oneway'] and not e['name'] and m.x > 2600: e['name'] = 'Gajularamaram Road'      # its western half has no name on the map
        if e['cls'] == 'secondary' and e['oneway'] and not e['name'] and 2480 < m.x < 2520: e['name'] = 'NTR Nagar Road'
        if e['name'] == BAZAAR and not e['oneway'] and not e['bridge']: e['w'] = e['w0'] = 11.5; e['lanes'] = 4
        if e['cls'] != 'trunk' or e['bridge']: continue
        d = shapely.distance(shapely.points(shapely.get_coordinates(LineString(e['p']).segmentize(8.))), line)
        # Asphalt runs from the planters under the viaduct to the outer kerb, four cars wide (street photos of June and July 2025), as next door. guess: that wide wherever the mapped line leaves room for it
        if np.percentile(d, 85) > 18: continue
        e['w'] = e['w0'] = round(float(np.clip(2 * (np.percentile(d, 15) - INNER), 9.6, WIDE)), 1); e['lanes'] = 4 if e['w'] > 12.4 else 3; e['fix'] = True; W[e['w']] = W.get(e['w'], 0) + 1
    c('NH 65 widened:', dict(sorted(W.items())))
    part(E, pos, split, c)
    # Divided roads, read on street photos (+-.5 m): Vivekananda Nagar Road, blocks with a railing, 2019; Gajularamaram Road, a planter as high as a table, October 2025. guess: NTR Nagar Road like it, the road to Jagathgiri Gutta like the first
    return spread(E, pos, c, [dict(names=('Vivekananda Nagar Road',), w=7.2, lanes=2, median=.9), dict(names=('Gajularamaram Road',), w=7.4, lanes=2, median=2.), dict(names=('NTR Nagar Road',), w=7., lanes=2, median=1.5),
                              dict(names=('Kukatpally-Jagathgiri Gutta Road',), w=7.2, lanes=2, median=1.)])

BUND, SHORE = 8.6, 129523142
def hold(E, goal, wr, near):
    """The bund of Yellamma Kunta falls to Gajularamaram Road. The common rule keeps 40 m of ground round a lake over its water; here the road runs 15 to 45 m from the shore and 1 to 1.5 m below the water, as the laser of December 2021 has it: bund 8.9, water 7.0,
    road 6.0, ground beside the road 5.3 to 6.3. The bund is 9 m wide and falls by 1 in 2.2; from the lane to the petrol station the ground falls evenly to the road."""
    import numpy as np, shapely
    from shapely import LineString, Polygon
    from geo import NX, NZ, STEP, TX0, TZ0, load_osm, way_xz
    lake = next(Polygon(way_xz(w)) for w in load_osm('land') if w['id'] == SHORE); box = shapely.box(2560, -7215, 2800, -6870)
    js, is_ = np.s_[max(0, int((-7215 - TZ0) / STEP)):int((-6870 - TZ0) / STEP)], np.s_[max(0, int((2560 - TX0) / STEP)):int((2800 - TX0) / STEP)]; X, Z = np.meshgrid(TX0 + np.arange(NX)[is_] * STEP, TZ0 + np.arange(NZ)[js] * STEP); P = shapely.points(X, Z)
    def way(F):
        """distance from the edge of the nearest of these roads, and its height there"""
        d, y = np.full(X.shape, 1e9), np.zeros(X.shape)
        for e in F:
            l = LineString(e['p']); q = shapely.distance(P, l) - e['w'] / 2; s = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(np.asarray(e['p']), axis=0).T))]); k = q < d; d[k] = q[k]; y[k] = np.interp(shapely.line_locate_point(l, P[k]), s, e['y'])
        return d, y
    near_ = [e for e in E if 'y' in e and not e['bridge'] and e['cls'] != 'foot' and len(e['p']) > 1 and LineString(e['p']).intersects(box)]; main = [e for e in near_ if e['name'] == 'Gajularamaram Road']; d, y = way(main); a, b = way([e for e in near_ if e['name'] != 'Gajularamaram Road'])
    line = shapely.union_all([LineString(e['p']).buffer(e['w'] / 2 + 6) for e in E if e['name'] == 'Gajularamaram Road' and len(e['p']) > 1]).buffer(5).buffer(-10); side = next(g for g in shapely.get_parts(box.difference(line)) if g.intersects(lake)); wet = shapely.distance(P, lake)
    k = shapely.contains_xy(side, X, Z) & (wet > 0) & (d < 46) & (near[js, is_] > 5.7); h = np.maximum.reduce([y + .1, BUND - np.maximum(wet - 9, 0) / 2.2, b - np.maximum(a - 2, 0) / 9])
    G, W = goal[js, is_], wr[js, is_]; G[k], W[k] = h[k], 900.; print(f'    bund of Yellamma Kunta: {int(k.sum())} cells fall to the road')
    # Nalla Cheruvu: the common shore rule raises the bank to 1.6 m over the water, and the track would hang half way down from there to the lane east of it; here the ground on both sides of the lane is as high as the lane
    from kukatpally import nalla
    wet = nalla.LAKE.union(nalla.POND); x0, z0, x1, z1 = nalla.EDGE.buffer(40).bounds; js, is_ = np.s_[int((z0 - TZ0) / STEP):int((z1 - TZ0) / STEP) + 2], np.s_[int((x0 - TX0) / STEP):int((x1 - TX0) / STEP) + 2]
    X, Z = np.meshgrid(TX0 + np.arange(NX)[is_] * STEP, TZ0 + np.arange(NZ)[js] * STEP); P = shapely.points(X, Z); d, y = way([e for e in E if 'y' in e and not e['bridge'] and nalla.LANES & set(e['ways']) and len(e['p']) > 1]); w = shapely.distance(P, wet)
    k = (w > 0) & (w < 44) & (d < 30) & (near[js, is_] > 5.7) & (y < NALLA + 1.5); G, W = goal[js, is_], wr[js, is_]; G[k], W[k] = np.maximum(y, NALLA + .3)[k], 900.; print(f'    shore of Nalla Cheruvu: {int(k.sum())} cells as high as the lanes')
