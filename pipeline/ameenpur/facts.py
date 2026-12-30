"""What is known of Ameenpur's roads beyond the map; read by pipeline/section/roads.py.

Sources: photographs of Mapillary (CC BY-SA 4.0), sequences of 11 February and 20 September 2020 and 11 April 2026, read, not copied; names from OpenStreetMap
and from the addresses of shops in Overture places; heights from NASA ICESat-2; the line of the dam from the Sentinel-2 picture of 13 December 2026.
The map draws the two halves of a divided road 7 to 8 m apart. Two lanes of 7.2 m would leave no room for the divider, so the halves are as wide as on the photographs."""
import numpy as np
import shapely
from shapely import LineString, Point, Polygon

from geo import NX, NZ, STEP, TX0, TZ0, Grid, load

# Water levels from NASA ICESat-2 (ATL03 and ATL13), game metres. The radar map of 2011 to 2015 saw Ameenpur Lake nearly dry, at -3. The laser saw it at -1.3 to 0.1 in 2018 to 2020, at 2.1 after
# the rains of autumn 2020 and since: 2.17 on 30 January 2024, 2.12 on 26 January 2026, 2.4 on 28 August 2026. The pond south of it stands at the same level. Bandam Kommu Lake: 2 November 2022.
LAKES = {'Ameenpur Lake': 2.1, 'water 1543203511': 2.1, 'BANDAMKOMMU LAKE': -10.47}

# The old dam of Ameenpur Lake: a pale crest with a dark, overgrown slope below it on the satellite picture. The laser crossed it on 11 May 2020 at (-5889, -9158): 6.0 m on the crest, 3.8 six metres
# below it, 2.0 at 14 m, -0.2 at 18 m, -1.0 on the track at its foot, -3.1 in the fields beyond. guess: the same height along its whole length, falling to the road at the north end.
DAM = [(-6203, -9466), (-6168, -9424), (-6130, -9384), (-6062, -9334), (-6020, -9308), (-5960, -9243), (-5902, -9187), (-5878, -9148), (-5851, -9101), (-5832, -9070)]
CREST, WIDE, FALL, WET = 6., 2., .37, .55      # height, half width, slope to the fields, slope to the water
BEHIND = [(-7700, -10300), (-6236, -10300), (-6236, -9500), *DAM, (-5760, -9000), (-5700, -8900), (-5660, -8850), (-5650, -8450), (-7700, -8450)]      # land that the dam and the road north of it keep dry; it may lie lower than the water
SHORE = {'Ameenpur Lake': (.8, 70), 'water 1543203511': (.8, 40), 'BANDAMKOMMU LAKE': (1.1, 30)}      # guess: a road this near a lake lies at least so much above its water; the radar map has some of them below it

HMT, MAIN = 'HMT Swarnapuri Colony Main Road', 'Ameenpur Road'      # the first after the addresses of three shops on it; the map gives it no name
half = lambda **k: dict(dict(lanes=2, w=5.8, fix=True), **k)

# HMT Swarnapuri: two lanes each way, 5.8 to 6.5 m of tar, a planted divider 2 to 3 m wide with yellow and black kerb stones (photographs of September 2020)
WAYS = {w: half(name=HMT) for w in (359796491, 359796492, 1201637349, 348675967, 1425775537, 1425776220, 1271353548, 1138296885, 1536102001)}
for w in (312377005, 822444058, 822444059, 1271353549): WAYS[w] = half()      # Road No. 7. guess: like the avenue it leaves
for w in (1499520217, 1499520220, 1560108900): WAYS[w] = half(name=MAIN)      # guess: the width; the road was one carriageway of 8 m in 2020 and has been divided since
for w in (1272703923, 1272704295): WAYS[w] = half(w=6.2)                      # the road along the west side of Ameenpur Lake. guess: the width
for w in (1272670040, 1272670041, 390934335, 1272668714, 419681913): WAYS[w] = half(w=5.)      # the boulevard of a colony west of the roundabout. guess: the width

WAYS[819340201] = dict(w=5., fix=True)                                          # the lane under the arch of Lakshmi Homes: about 5.3 m between its posts on the photographs

# In the map some lanes carry the name of a house or of a person instead of their own: those get none.
SPELL = {'Number 4F': 'Road No. 4F', **{n: '' for n in ('Gopal Reddy', 'Sai Nilayam', 'Lakshmi Nivas', 'Koganti Nanandam Homes')}}


def lakes(): return [(w, *SHORE[w['name']]) for w in load('dem')['water'] if w['name'] in SHORE]


def known(E):
    """Roads beside a lake stay above its water: (edge, metres along it, height, weight)."""
    out, bare, dry = [], Grid(load('dem')['bare']), Polygon(BEHIND)
    for w, up, far in lakes():
        for i, e in enumerate(E):
            l = LineString(e['p'])
            if e.get('given') or e['bridge'] or l.distance(w['bed']) > far: continue
            for s in np.arange(0, l.length + 1, 8.):
                p = l.interpolate(min(s, l.length))
                if p.distance(w['bed']) > far or dry.contains(p) and w['name'] != 'BANDAMKOMMU LAKE': continue
                if bare.at(np.array([p.x]), np.array([p.y]))[0] < w['y'] + up: out.append((i, min(s, l.length), w['y'] + up, .2))
    # Chandanagar's edge lies up to 3 m lower than the radar map here. A lane that runs along the border close to it keeps to the height next door and climbs from there, 8 cm a metre.
    from section import seam
    h, own = seam.heights(); edge = Grid(np.where(own, h, 0).astype(np.float32))
    for i, e in enumerate(E):
        l = LineString(e['p'])
        if e.get('given') or not l.dwithin(LineString([(-5888, -7680), (-3958, -7680)]), 14): continue
        for s in np.arange(0, l.length + 1, 6.):
            p = l.interpolate(min(s, l.length)); d = -7680 - p.y
            if 0 <= d < 14 and -5880 < p.x < -3966: out.append((i, min(s, l.length), float(edge.at(np.array([p.x]), np.array([-7679.]))[0]) + .08 * d, .05))
    return out


def hold(E, goal, wr, near):
    """The dam; and no ground below the water beside it where nothing keeps the water out."""
    X, Z = np.meshgrid(TX0 + np.arange(NX) * STEP, TZ0 + np.arange(NZ) * STEP); P = shapely.points(X, Z); bare = Grid(load('dem')['bare']).at(X, Z); dam, dry = LineString(DAM), Polygon(BEHIND)
    free = (near > 1.5) & (wr < 1e6); d = shapely.distance(P, dam); t = shapely.line_locate_point(dam, P); top = CREST - 2.7 * np.clip(1 - t / 60, 0, 1); y = top - np.where(shapely.contains(dry, P), FALL, WET) * np.maximum(d - WIDE, 0)
    m = free & (d < 26) & (t > .5) & (y > bare) & (near > 5.7); goal[m], wr[m] = y[m], 5e3
    m = free & ~m & (d < 70) & (near > 5.7) & shapely.contains(dry, P); goal[m], wr[m] = bare[m], np.maximum(wr[m], 400)      # else the bank of the lake is drawn on behind the dam
    for w, up, far in lakes():
        d = shapely.distance(P, w['poly']); m = (near > 5.7) & (d > 0) & (d < far * 2) & (bare < w['y'] + .45) & (wr < 300) & ~shapely.contains(dry, P); goal[m], wr[m] = w['y'] + .45, 60


def shape(E, pos, split, c):
    for e in E:
        if not e.get('given'): e['name'] = SPELL.get(e['name'], e['name'])
    return E
