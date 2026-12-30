"""The railway of a section, for the model in src/landmarks/rail.ts.   HYD_AREA=<id> python pipeline/section/rail.py      -> src/landmarks/<id>-rail/line.json

Run it after `bake` and `laser.py make` (without laser points it works too). Tracks, platforms and what passes below are OpenStreetMap's. The height of the rails comes from the
NASA laser points that lie on the stones (notes 'railway' in pipeline/<id>/ground_points.csv), joined by a line as even as a railway's; between them, and where there are none, it stays
near the ground of the map. guess: rails .3 m above the stones that the laser saw, and never lower than .5 m above the ground beside them.

Where the radar's ground is too coarse for that, a section gives the height of its rails itself: RAIL = [((x, z), y), ...] in pipeline/<id>/facts.py, from west to east. An even curve joins these places,
and the ground is cut down to the bed of the track (`bed`, called by level.py). RAIL_WEST = x lets the line begin before the section's border, where a neighbour's tracks stop;
RAIL_ZONE = [(x0, z0, x1, z1), ...] takes the tracks of those boxes and no others, where a neighbour has drawn some of ours already. The main line is the track that begins nearest to RAIL's first place.
RAIL_YARD = m: sidings leave the height of the main line and lie .8 m over the ground of the map from that many metres beside it on, as in a goods yard at the foot of the line's bank; with RAIL_RISE = True also
where the land is higher than the main line. RAIL_ISLANDS = True: platforms of such a yard have two faces where they lie between two tracks. A zone may also be a ring of points instead of a box.
RAIL_BRIDGES = [((x, z), (x, z), metres from pier to pier), ...]: a bridge from one place of the line to the other, over whatever lies below, on piers that keep clear of the roads.

Where several lines run through a section (Hussain Sagar has a junction), facts.py holds RAILS = [dict(name='<folder in src/landmarks>', RAIL=[...], take=f, gaps=[...]), ...] instead: every line gets a file of its own.
`take(tracks)` picks the line's tracks out of all tracks of the section, the main one first, and may shorten them; `gaps`: bridges over what no road passes, such as a stream, [((x, z), width, direction (x, z), floor)].
An entry may hold any of the names above instead of `take` (RAIL_ZONE, RAIL_YARD, RAIL_BRIDGES ...): Sanathnagar's branch to Ferozguda leaves the main line that way."""
import csv, json, os, sys
from pathlib import Path
from types import SimpleNamespace
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import numpy as np
import shapely
from scipy.ndimage import gaussian_filter1d, maximum_filter1d
from shapely import LineString, Point, Polygon, box
import geo

STEP, OVER, STONES = 10., .5, .3
BRIDGE = 2.4      # metres between a road and the rails above it from which on it passes below them


def smooth(p, r=9., n=3):
    """Corners of the mapped line become bends about 2 r long: rails have no corners."""
    out = [p[0]]
    for a, b, c in zip(p, p[1:], p[2:]):
        l, m = np.hypot(*(b-a)), np.hypot(*(c-b)); t = min(r, l*.45, m*.45); u, v = b+(a-b)/l*t, b+(c-b)/m*t
        out += [(1-s)**2*u+2*s*(1-s)*b+s*s*v for s in np.linspace(0, 1, n+1)]
    return np.array([*out, p[-1]])


def tracks(zone):
    """Ways of the main line and of sidings joined end to end, each as far as the section goes, from west to east."""
    left = [geo.way_xz(w) for w in geo.load_osm('roads') if w['tags'].get('railway') == 'rail' and w['tags'].get('tunnel') != 'yes' and len(w['geometry']) > 1]; out = []
    while left:
        a = left.pop(0); grown = True
        while grown:
            grown = False
            for i, b in enumerate(left):
                for x in (a, a[::-1]):
                    for y in (b, b[::-1]):
                        u, v = x[-1]-x[-2], y[1]-y[0]
                        if not grown and np.hypot(*(x[-1]-y[0])) < .5 and u@v > .9*np.hypot(*u)*np.hypot(*v): a = np.vstack([x, y[1:]]); grown = True
                if grown: left.pop(i); break
        g = LineString(smooth(a)).intersection(zone)
        for q in getattr(g, 'geoms', [g]):
            if q.geom_type == 'LineString' and q.length > 30: p = shapely.get_coordinates(q); out.append(LineString(p if p[0][0] < p[-1][0] else p[::-1]))
    return sorted(out, key=lambda l: -l.length)


def first(T, facts):
    """The main line before the others: the longest track, or the one at the first place of RAIL."""
    p = Point(facts.RAIL[0][0]) if hasattr(facts, 'RAIL') and hasattr(facts, 'RAIL_ZONE') else None; m = min(T, key=lambda t: t.distance(p)) if p else T[0]; return [m, *(t for t in T if t is not m)]


def lines(facts):
    """One entry for each line of the section: the facts themselves where there is only one."""
    return [SimpleNamespace(**{'gaps': [], **r}) for r in facts.RAILS] if hasattr(facts, 'RAILS') else [facts]


def mine(facts):
    """The tracks of a line, the main one first."""
    if hasattr(facts, 'take'):
        if 'all' not in _R: _R['all'] = tracks(box(geo.PX0, geo.PZ0, geo.PX1, geo.PZ1).buffer(-.5))
        return facts.take(_R['all'])
    return first(tracks(region(facts)), facts)


class Rails:
    """The main track of a section that knows how high its rails lie (RAIL in facts.py)."""
    def __init__(s, facts):
        from scipy.interpolate import PchipInterpolator
        s.facts = facts; s.line = mine(facts)[0]; u = [s.line.project(Point(p)) for p, _ in facts.RAIL]; f = PchipInterpolator(u, [y for _, y in facts.RAIL], extrapolate=False)
        s.at = lambda v: f(np.clip(v, u[0], u[-1]))
    def height(s, x, z): return s.at(shapely.line_locate_point(s.line, shapely.points(x, z)))


class Several:
    """The Rails of a section with more than one line: every place takes its height from the line next to it."""
    def __init__(s, all): s.all = all
    def height(s, x, z):
        P = shapely.points(x, z); d = np.stack([shapely.distance(r.line, P) for r in s.all]); return np.take_along_axis(np.stack([r.height(x, z) for r in s.all]), d.argmin(0)[None], 0)[0]


_R = {}
def given():
    """The Rails of this section, or None."""
    if 'r' not in _R: facts = geo.own('facts'); _R['r'] = Several([Rails(f) for f in lines(facts)]) if hasattr(facts, 'RAILS') else Rails(facts) if hasattr(facts, 'RAIL') else None
    return _R['r']


def region(facts):
    """The section, and on to RAIL_WEST where the line begins before it; or the boxes RAIL_ZONE alone."""
    if hasattr(facts, 'RAIL_ZONE'): return shapely.union_all([box(*b) if isinstance(b[0], (int, float)) else Polygon(b) for b in facts.RAIL_ZONE])
    b = box(geo.PX0, geo.PZ0, geo.PX1, geo.PZ1).buffer(-.5); w = getattr(facts, 'RAIL_WEST', None); return b if w is None else b.union(box(w, geo.PZ0-80, geo.PX0+1, geo.PZ0+200))


def bed(E, goal, wr, near):
    """Ground that would cover the track is cut down to its bed, .8 m below the rails; outside it a bank rises 1 in 2. Lower ground stays: the model draws the bank under the rails."""
    R = given()
    for r in R.all if isinstance(R, Several) else [R] if R else []: _bed(r, goal, wr, near)


def _bed(R, goal, wr, near):
    X, Z = np.meshgrid(geo.TX0+np.arange(geo.NX)*geo.STEP, geo.TZ0+np.arange(geo.NZ)*geo.STEP); P = shapely.points(X, Z); d = np.full(X.shape, 1e9); near_line = shapely.dwithin(R.line, P, 40); facts = R.facts; T = shapely.union_all([t for t in mine(facts) if not hasattr(facts, 'RAIL_YARD') or t is R.line or R.line.hausdorff_distance(t) < 40 or max(R.line.distance(Point(q)) for q in t.coords) < 14])
    d[near_line] = shapely.distance(T, P[near_line]); k = (d < 30) & (near > 1.5) & (wr < 1e6); y = np.zeros(X.shape); y[k] = R.height(X[k], Z[k])-.8+np.maximum(d[k]-5, 0)*.5
    bare = geo.Grid(geo.load('dem')['bare']).at(X, Z); m = k & (bare > y) & (np.where(d < 9, 2e4, 900) > wr); goal[m], wr[m] = y[m], np.where(d[m] < 9, 2e4, 900)


def doors(own_name=None):
    """Where the tracks of the sections next door end, with the height of their rails there: ours go on from it. Hafeezpet's file has no heights; its model takes the mean ground of 30 m and .55 m for the stones."""
    from section import seam
    out = [(Point(p[:2]), p[2]) for f in sorted(Path(geo.ROOT, 'src/landmarks').glob('*/line.json')) if f.parent.name != (own_name or f'{geo.AREA}-rail') for t in json.loads(f.read_text())['tracks'] for p in (t['p'][0], t['p'][-1])]
    h, own_, *_ = seam.heights(); g = geo.Grid(np.where(own_, h, 0)); there = geo.Grid(own_.astype(float))
    for t in json.loads(Path(geo.ROOT, 'src/landmarks/hafeezpet-rail/tracks.json').read_text()):
        l = LineString(t['p'])
        for s in (0, l.length):
            q = shapely.get_coordinates(shapely.line_interpolate_point(l, np.abs(s-np.arange(0, 31, 6.)))); q = q[(q[:, 0] > geo.TX0) & (q[:, 0] < geo.TX1) & (q[:, 1] > geo.TZ0) & (q[:, 1] < geo.TZ1)]
            q = q[there.at(q[:, 0], q[:, 1]) > .99] if len(q) else q
            if len(q) > 2: out.append((l.interpolate(s), float(g.at(q[:, 0], q[:, 1]).mean())+.55))
    return out


def main():
    facts = geo.own('facts')
    if not hasattr(facts, 'RAILS'): return line(facts, None)
    for r in given().all: print(r.facts.name); line(r.facts, r)


def line(facts, R):
    zone = next(box(*a['box']) if 'box' in a else None for a in geo.AREAS['areas'] if a['id'] == geo.AREA) or box(geo.PX0, geo.PZ0, geo.PX1, geo.PZ1)
    zone = region(facts) if hasattr(facts, 'RAIL_ZONE') else zone; R = R or given(); T = mine(facts) if R else tracks(zone.buffer(-.5)); level = geo.load('level'); g = geo.Grid(level['h']/100)
    if not T: return print('no railway here')
    f = Path(geo.ROOT, 'pipeline', geo.AREA, 'ground_points.csv'); P = []
    if f.exists():
        for r in csv.DictReader(l for l in open(f) if not l.startswith('#')):
            if r['note'] == 'railway': x, z = geo.ll2xz(float(r['lat']), float(r['lon'])); P.append((float(x), float(z), float(r['asl_m'])-geo.Y0_ASL, float(r['sd_m']), r['date']))
    main = T[0]; s = np.arange(0, main.length+STEP, STEP).clip(max=main.length); at = shapely.get_coordinates(shapely.line_interpolate_point(main, s)); land = g.at(at[:, 0], at[:, 1])
    # what each pass saw: the highest points within 4.6 m of a track are the stones
    seen, every = {}, shapely.union_all(T)
    for x, z, y, sd, day in P:
        if every.distance(Point(x, z)) < 4.6: k = (day, round(main.project(Point(x, z))/40)); seen[k] = max(seen.get(k, (-1e9,)), (y, main.project(Point(x, z)), sd))
    n = len(s); D = np.diff(np.eye(n), 2, axis=0); A, b = [D*60, np.eye(n)*.05], [np.zeros(n-2), .05*(land+.8)]      # even slope first; the ground only where the laser saw nothing
    for y, u, sd in seen.values(): w = np.zeros(n); i = min(int(u//STEP), n-2); t = (u-s[i])/max(s[i+1]-s[i], .1); w[i], w[i+1] = 1-t, t; A.append(w[None]/sd); b.append(np.array([(y+STONES)/sd]))
    for q, h in doors(getattr(facts, 'name', None)):      # next door the rails lie already
        if main.distance(q) > 3 or not (main.project(q) < 5 or main.project(q) > main.length-5): continue
        w = np.zeros(n); w[0 if main.project(q) < 5 else -1] = 60; A.append(w[None]); b.append(np.array([60*h])); print(f'  goes on from next door at {q.x:.0f}, {q.y:.0f}: rails {h:.2f}')
    y = np.linalg.lstsq(np.vstack(A), np.concatenate(b), rcond=None)[0]
    lack = np.maximum(land+OVER-y, 0); y = y+np.maximum(gaussian_filter1d(maximum_filter1d(lack, 9), 3, mode='nearest'), lack)
    if R: y = R.at(s)
    height = lambda q: float(np.interp(main.project(q), s, y))
    for (day, _), (h, u, sd) in sorted(seen.items(), key=lambda t: t[1][1]): q = main.interpolate(u); print(f'  laser {day} at {q.x:.0f}, {q.y:.0f}: stones {h:.1f}, rails here {np.interp(u, s, y):.1f}, ground of the map {float(g.at(q.x, q.y)):.1f}')
    print(f'{len(T)} tracks, {sum(t.length for t in T):.0f} m; rails {y.min():.1f} to {y.max():.1f}, steepest {np.abs(np.diff(y)/np.diff(s).clip(1)).max():.2%}; above the ground {np.min(y-land):.1f} to {np.max(y-land):.1f} m')
    roads = json.loads(Path(geo.WORLD, 'roads.json').read_text())['edges']; gaps, over, cross = [], [], []
    for e in roads:
        q = np.array(e['pts']); l = LineString(q[:, [0, 2]])
        if e['bridge'] and l.intersects(main): p = shapely.get_parts(l.intersection(main))[0]; over.append(dict(x=round(p.x, 1), z=round(p.y, 1), floor=round(float(np.interp(l.project(p), geo.cum(q[:, [0, 2]]), q[:, 1])), 2)))
        if e['bridge'] or e['tunnel'] or not l.intersects(main): continue
        for p in shapely.get_parts(l.intersection(main)):
            k = np.hypot(q[:, 0]-p.x, q[:, 2]-p.y).argmin(); a, c = q[max(k-1, 0), [0, 2]], q[min(k+1, len(q)-1), [0, 2]]; h = height(p)-float(np.interp(l.project(p), geo.cum(q[:, [0, 2]]), q[:, 1])); d = (c-a)/np.hypot(*(c-a))
            print(f"  {e['cls']} {e['name']} at {p.x:.0f}, {p.y:.0f}: {h:.1f} m below the rails", '' if h > BRIDGE else '(too little to pass below)')
            if abs(h) < .8 and e['cls'] != 'foot': u = main.project(p); t = main.interpolate(min(u+1, main.length)), main.interpolate(max(u-1, 0)); cross.append([round(p.x, 1), round(p.y, 1), round((e['w']/2+.8)/max(abs((t[0].x-t[1].x)*d[1]-(t[0].y-t[1].y)*d[0])/2, .4), 1)])
            if h <= BRIDGE: continue
            gaps.append(dict(x=round(p.x, 1), z=round(p.y, 1), w=round(e['w'], 1), dir=[round(float(v), 3) for v in d], floor=round(height(p)-h, 2)))
            # Below a yard the bank is so wide that the road may bend under it: how far its edges reach along the main track, before and behind the crossing, over the width of the stones; beside them the slope ends at the road (`lanes`).
            bank = shapely.union_all([t.buffer(3.4) for t in T]).intersection(p.buffer(45)); on_ = [o for o in roads if not o['bridge'] and {o['a'], o['b']} & {e['a'], e['b']}]      # a road may change its name or class right beside the bridge
            lane = shapely.union_all([LineString([(v[0], v[2]) for v in o['pts']]).buffer(o['w']/2, cap_style='flat') for o in on_ if o is e or abs(np.dot(d, (lambda v: (v[-1]-v[0])/max(np.hypot(*(v[-1]-v[0])), .1))(np.array(o['pts'])[:, [0, 2]]))) > .7]).intersection(bank); lane = min(shapely.get_parts(lane), key=lambda q: (round(q.distance(p), 1), -q.area))      # of a divided road the half that crosses here
            u = [main.project(Point(c)) for c in lane.exterior.coords]; m = main.project(p); r = [round(m-min(u)+.4, 1), round(max(u)-m+.4, 1)]
            if max(r) > e['w']/2+1.2: gaps[-1]['reach'] = r; print('    its edges reach', *r, 'm along the line')
    for (x, z), w, d, floor in getattr(facts, 'gaps', []): gaps.append(dict(x=x, z=z, w=w, dir=[round(v/float(np.hypot(*d)), 3) for v in d], floor=floor))
    for a, b, span in getattr(facts, 'RAIL_BRIDGES', []):      # one long bridge instead of the short ones over each of its roads
        u, v = sorted((main.project(Point(a)), main.project(Point(b)))); m = (u+v)/2; p = main.interpolate(m); c, d = main.interpolate(m-2), main.interpolate(m+2); inside = [q for q in gaps if u-9 < main.project(Point(q['x'], q['z'])) < v+9]; gaps = [q for q in gaps if q not in inside]
        lanes = shapely.union_all([LineString([(k[0], k[2]) for k in e['pts']]).buffer(e['w']/2+1.3, cap_style='flat') for e in roads if not e['bridge']]); across = lambda t: LineString([(q.x-(e.y-q.y)*3.5, q.y+(e.x-q.x)*3.5), (q.x+(e.y-q.y)*3.5, q.y-(e.x-q.x)*3.5)]) if (q := main.interpolate(t)) and (e := main.interpolate(t+1)) else None
        n = max(1, round((v-u)/span)); at_ = []
        for t in np.linspace(u, v, n+1)[1:-1]: k = min((k for k in np.arange(-span*.48, span*.48, .5) if not across(t+k).intersects(lanes)), key=abs, default=None); at_ += [round(float(t+k-m), 1)] if k is not None else []
        gaps.append(dict(x=round(p.x, 1), z=round(p.y, 1), w=round(v-u, 1), dir=[round((c.y-d.y)/4, 3), round((d.x-c.x)/4, 3)], floor=round(min([q['floor'] for q in inside], default=height(p)-6), 2), reach=[round(m-u, 1), round(v-m, 1)], piers=at_)); print(f'  bridge of {v-u:.0f} m with piers at', at_)
    # Where a carriageway, or the deck of a flyover, lies 2.9 m beside a track, no mast of the overhead line can stand (`bare`); where a road crosses on the level of the rails, the bank is open (`cross`: x, z, half its width along the line).
    bare = []
    for e in roads:
        q = np.array(e['pts']); l = LineString(q[:, [0, 2]])
        if e['cls'] == 'foot' or e['tunnel'] or l.distance(every) > e['w']/2+3.6: continue
        lane, u = l.buffer(e['w']/2+.5, cap_style='flat'), geo.cum(q[:, [0, 2]])
        for t in T:
            for side in (-2.9, 2.9):
                for part in shapely.get_parts(t.offset_curve(side).intersection(lane)):
                    if part.geom_type != 'LineString': continue
                    for v in np.arange(0, part.length+1, 2.):
                        p = part.interpolate(min(v, part.length)); y_ = float(np.interp(l.project(p), u, q[:, 1]))
                        if height(p)-4.5 < y_ < height(p)+8: bare.append([round(p.x, 1), round(p.y, 1)])
    plats = [Polygon(geo.way_xz(w)) for name in ('roads', 'land') for w in geo.load_osm(name) if w['tags'].get('railway') == 'platform' and len(w.get('geometry') or []) > 3]
    plats = [p for i, p in enumerate(plats) if zone.contains(p.centroid) and not any(p.equals_exact(o, .1) for o in plats[:i]) and (not hasattr(facts, 'take') or main.distance(p) < 12)]
    here = box(geo.PX0, geo.PZ0, geo.PX1, geo.PZ1).buffer(-.1); plats = [max(getattr(p.intersection(here), 'geoms', [p.intersection(here)]), key=lambda q: q.area) for p in plats]      # the tracks end at the border, so the platform does too: a slanting end of it stood a metre outside
    def strip(p):
        """A platform as pairs of points across the line, its edge at the tracks and its back, with the height of its floor: .76 m above the rails, as high platforms in India."""
        at = sorted({round(main.project(Point(q))) for q in p.exterior.coords}); at = sorted({*at, *np.arange(at[0], at[-1], 12.).tolist()}); rows = []
        for u in at:
            u = min(max(u, at[0]+.4), at[-1]-.4); a, c = main.interpolate(u-1), main.interpolate(u+1); d = np.array([c.x-a.x, c.y-a.y])/2; m = np.array([main.interpolate(u).x, main.interpolate(u).y]); r = np.array([-d[1], d[0]])
            hit = LineString([m-40*r, m+40*r]).intersection(p)
            if hit.is_empty: continue
            v = sorted(((q-m)@r for q in shapely.get_coordinates(hit)), key=abs); side = np.sign(v[-1]); edge = max((float((np.array([t.interpolate(t.project(Point(m+r*side*2))).x, t.interpolate(t.project(Point(m+r*side*2))).y])-m)@r*side) for t in T if t.distance(Point(m)) < getattr(facts, 'reach', 9)), default=0)      # `reach`: tracks further apart than 9 m (Khairatabad)
            rows.append([round(float(k), 2) for k in (*(m+r*side*(edge+1.68)), *(m+r*v[-1]), height(Point(m))+.76)])
        return rows
    def sides(p):
        """Tracks along both long sides of a platform: [(track, side)], seen from the middle of the platform."""
        u = main.project(p.centroid); a, c = main.interpolate(u-1), main.interpolate(u+1); r = np.array([-(c.y-a.y), c.x-a.x])/2; o = np.array([p.centroid.x, p.centroid.y]); cut = LineString([o-40*r, o+40*r]); own_ = [(shapely.Point(q)) for q in shapely.get_coordinates(cut.intersection(p))]; out = []
        for sign, room in ((-1, 4), (1, 4), (-1, 9), (1, 9)):      # 9 m: a wide platform whose edge the map does not have
            if room == 9 and out and out[0][2] == 4: break
            e = max((float((np.array([q.x, q.y])-o)@r)*sign for q in own_), default=0); near = [(d, t) for t in T for q in shapely.get_parts(cut.intersection(t)) if q.geom_type == 'Point' and 0 < (d := float((np.array([q.x, q.y])-o)@r)*sign-e) < room]
            if near: out.append((min(near, key=lambda v: v[0])[1], sign, room))
        return [q[:2] for q in out]
    def halves(p):
        """The same rows for a yard with many tracks: the edge follows the platform's own track; an island between two tracks is two platforms back to back."""
        S = sides(p); out = []
        for t, sign in S:
            at = sorted({round(main.project(Point(q))) for q in p.exterior.coords}); at = sorted({*at, *np.arange(at[0], at[-1], 12.).tolist()}); rows = []
            for u in at:
                u = min(max(u, at[0]+.4), at[-1]-.4); a, c = main.interpolate(u-1), main.interpolate(u+1); d = np.array([c.x-a.x, c.y-a.y])/2; m = np.array([main.interpolate(u).x, main.interpolate(u).y]); r = np.array([-d[1], d[0]]); line = LineString([m-70*r, m+70*r])
                hit, k = line.intersection(p), line.intersection(t)
                if hit.is_empty or k.is_empty: continue
                v = [float((q-m)@r)*sign for q in shapely.get_coordinates(hit)]; k = min(float((q-m)@r)*sign for q in shapely.get_coordinates(k)); edge, back = k-1.68, min(v) if len(S) == 1 else (min(v)+max(v))/2
                if edge-back > 1.2: rows.append([round(float(q), 2) for q in (*(m+r*sign*edge), *(m+r*sign*back), height(Point(m))+.76)])
            if len(rows) > 1: out.append(rows)
        return out
    yard = getattr(facts, 'RAIL_YARD', None)
    def heights(t):
        q = shapely.get_coordinates(t.simplify(.02).segmentize(24.)); h = np.array([height(Point(p)) for p in q])
        if yard:
            far = np.clip((shapely.distance(main, shapely.points(q))-6)/yard, 0, 1); u = geo.cum(q); land = np.interp(np.arange(0, u[-1]+8, 8.), u, g.at(q[:, 0], q[:, 1])); land = np.interp(u, np.arange(0, u[-1]+8, 8.), gaussian_filter1d(land, 6, mode='nearest')); h = np.where((land+.8 < h) | getattr(facts, 'RAIL_RISE', False), h*(1-far)+(land+.8)*far, h)
        return np.c_[q, h]
    out = dict(tracks=[dict(id=chr(97+i) if i < 26 else 'z'+chr(71+i), p=[[round(float(v), 2) for v in p] for p in heights(t)]) for i, t in enumerate(T)], gaps=gaps, over=over,
               platforms=[q for p in plats for q in halves(p)] if len(T) > 4 and (not yard or getattr(facts, 'RAIL_ISLANDS', False)) else [strip(p) for p in plats], laser=len(seen), **({'bare': bare} if bare else {}), **({'cross': cross} if cross else {}))
    # Roads so close beside the bank that its slope would lie on them: the model ends it at their edge in a wall. [x, z, x, z, half the road's width]
    lanes = [[round(float(v), 1) for v in (*a[[0, 2]], *b[[0, 2]], e['w']/2)] for e in roads if e['cls'] != 'foot' and not e['bridge'] and not e['tunnel'] for q in [np.array(e['pts'])] for a, b in zip(q, q[1:])
             if (m := Point((a[0]+b[0])/2, (a[2]+b[2])/2)) and (d := every.distance(m)) < 22+e['w']/2 and d < 2.6+max(height(m)-(a[1]+b[1])/2, .3)*1.5+e['w']/2+1.5+np.hypot(*(b-a)[[0, 2]])/2]
    if lanes: out['lanes'] = lanes
    f = Path(geo.ROOT, 'src/landmarks', getattr(facts, 'name', None) or f'{geo.AREA}-rail', 'line.json'); f.parent.mkdir(exist_ok=True)
    f.write_text('{\n'+',\n'.join(f'"{k}": '+('[\n'+',\n'.join(json.dumps(q, separators=(',', ':')) for q in v)+'\n]' if isinstance(v, list) and v else json.dumps(v)) for k, v in out.items())+'\n}\n'); print(f, len(gaps), 'bridges,', len(plats), 'platforms')


if __name__ == '__main__': main()
