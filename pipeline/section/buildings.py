"""Buildings of a new section, by the rules of the main area (bake_buildings.py) and of Miyapur (miyapur/heights.py): outlines from OpenStreetMap and Overture,
heights from the open height map of mid 2023.

    HYD_AREA=<id> python pipeline/section/buildings.py      -> buildings/all.json and towers.json of the area

What is known of single buildings goes into files in pipeline/<area>/, all optional: readings.json {'buildings': {id: what was seen}, 'outlines': {id: corners set by hand},
'gone': [ids]}, traced.json (buildings on no map, see trace.py), fronts.json (what fronts.py read from street photos: kind of front and paint), boards.json (shop boards read from the street, see miyapur/boards.py), boards_read.json (the same, read by fronts.py), laser.json (roofs measured by laser), towers.json {id: recipe}."""
from collections import Counter
import json
import os
import random
import sys
import zlib
from pathlib import Path

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import numpy as np
import shapely
from shapely import LineString, Polygon, box

import bake_buildings as city
import buildings_lib as lib
import geo
import open_names
from miyapur import boards, names
from miyapur.heights import Heights as Measured
from section.stations import station

PIPE = Path(geo.ROOT)/'pipeline'
HERE = PIPE/geo.AREA
boards.FILE = HERE/'boards.json'
PUB = Path(geo.ROOT)/'public/world'
BOX = box(geo.PX0, geo.PZ0, geo.PX1, geo.PZ1)
BEYOND = 40         # houses this far beyond the edge still stand, so that the last street has both its sides


def read(name):
    f = HERE/name
    return json.loads(f.read_text()) if f.exists() else {}


SEEN = read('readings.json')
for _i, _r in read('towers.json').items():      # a tower's recipe says how high it is and how many storeys it has
    if 'h' in _r and 'floors' in _r: SEEN.setdefault('buildings', {})[_i] = {'lv': _r['floors'], 'h': _r['h'], **{k: _r[k] for k in ('name',) if k in _r}, **SEEN.get('buildings', {}).get(_i, {})}
PHOTO = read('fronts.json').get('buildings', {})
HIGH = {}      # {house: the floor of its highest board on a photo}: it has at least this floor, whatever the height map says (it tends to be low)
for q in read('boards_read.json').get('boards', []): HIGH[q['id']] = max(HIGH.get(q['id'], 0), q['floor'])
TRACED = {i: p for i, p in read('traced.json').items() if i != '_'}      # buildings that no map has, from the height map (trace.py)


class Heights(Measured):
    """The rules of Miyapur with this area's own laser roofs."""
    def __init__(s):
        s.raster = lib.Raster()
        s.laser = read('laser.json')
        a = s.laser.pop('_', {}).get('raster_fix') or json.loads((Path(geo.ROOT)/'data/survey/building_heights.json').read_text())['_']['raster_fix']['coef']
        s.fix = lambda v: a[0]+a[1]*v+a[2]*max(v-30, 0)+a[3]*max(v-68, 0)
        s.out = Counter()

    def top(s, b):
        """Some mappers wrote 20 m for one storey or 90 m for four. Where height and storeys contradict each other, the height map decides."""
        t = b['tags']; m, lv = lib.num(t.get('height')), city.tag_levels(t)
        if m and lv and b['r'] and not .45 < m/(3.1*lv+1) < 2.2: b = dict(b, tags={k: v for k, v in t.items() if k not in ('height', 'building:levels')})
        return super().top(b)

    def stands(s, b):
        ok = super().stands(b)
        return ok or b['id'] in SEEN.get('buildings', {})


def tables(name):
    """That table of every area that touches this one, from the published files."""
    for a in geo.AREAS['areas']:
        f = (PUB if a['id'] == 'hitec' else PUB/'areas'/a['id'])/name
        if a['id'] != geo.AREA and f.exists() and box(*geo.borders(a)).intersects(BOX.buffer(80)): yield json.loads(f.read_text())


def neighbours():
    """Buildings of the areas next door that reach near this one: they were there first."""
    return [p for t in tables('buildings/all.json') for b in t if (p := Polygon(b['p'])).intersects(BOX.buffer(80))]


def corridors():
    """The ground that roads and rails need, with a kerb's width beside it."""
    out = []
    for t in [json.loads(Path(geo.WORLD, 'roads.json').read_text()), *tables('roads.json')]:
        for e in t['edges']:
            if e['cls'] == 'foot' or len(e['pts']) < 2 or e.get('tunnel'): continue
            L = LineString([(q[0], q[2]) for q in e['pts']])
            if L.intersects(BOX.buffer(80)): out.append(L.buffer(e['w']/2+(.82 if e['cls'] in ('primary', 'trunk') else .43), quad_segs=3))
    for w in geo.load_osm('lines'):
        if w.get('tags', {}).get('railway') in ('rail', 'light_rail') and w.get('tags', {}).get('tunnel') != 'yes' and len(w.get('geometry') or []) > 1: out.append(LineString(geo.way_xz(w)).buffer(2.9, quad_segs=2))
    return shapely.STRtree(out)


def footprints(water):
    seen, gone = SEEN.get('buildings', {}), set(SEEN.get('gone', []))
    keep = set(seen)
    bs = [b for b in lib.load(keep, city.log) if (b['src'] == 'osm' or b.get('conf', 1) >= .62 or b['id'] in keep) and b['id'] not in gone]
    n = len(bs); bs = [b for b in bs if b['id'] in keep or not station(b['poly'])]; city.log(n - len(bs), 'outlines are metro stations')
    zone = BOX.buffer(BEYOND, join_style='mitre')
    bs = [b for b in bs if zone.contains(b['poly'].representative_point())]
    bs.sort(key=lambda b: b['id'])
    ours = {i: Polygon(p) for i, p in {**TRACED, **SEEN.get('outlines', {})}.items() if i not in gone and not (i in TRACED and station(Polygon(p)))}
    if ours:            # nothing else stands under an outline that was set by hand
        hand = shapely.STRtree(list(ours.values()))
        bs = [dict(b, poly=ours[b['id']]) if b['id'] in ours else b for b in bs if b['id'] in ours or not any(b['poly'].intersection(hand.geometries[i]).area > .4*b['poly'].area for i in hand.query(b['poly'], predicate='intersects'))]
        have = {b['id'] for b in bs}
        bs += [dict(id=i, src='dossier', tags={}, poly=p, part=False, n=0, conf=1) for i, p in ours.items() if i not in have]
    bs = lib.merge(bs, keep | set(ours), city.log)
    old = neighbours()
    tree = shapely.STRtree(old)
    n = len(bs)
    bs = [b for b in bs if not len(ix := tree.query(b['poly'], predicate='intersects')) or shapely.union_all([old[i] for i in ix]).intersection(b['poly']).area < .15*b['poly'].area]
    city.log(n-len(bs), 'outlines belong to the areas next door')
    if water:
        w = shapely.union_all(water); shapely.prepare(w)
        bs = [b for b in bs if not w.contains(b['poly'].representative_point())]
    roads, out = corridors(), []
    for b in bs:
        p = b['poly']
        near = [old[i] for i in tree.query(p, predicate='intersects')] + [roads.geometries[i] for i in roads.query(p, predicate='intersects')]
        if near: p = p.difference(shapely.union_all(near))
        for k, q in enumerate(sorted(lib.polys(p), key=lambda q: -q.area)[:3]):
            if k and q.area < 100: continue
            q = lib.blunt(lib.tidy(q, .18))
            q = lib.on_grid(q) if q is not None and q.area >= 15 else None
            if q is None or not q.is_valid or q.area < 30 and lib.width(q) < 2.75 or b['id'] in TRACED and q.area < 50: continue
            out.append(dict(b, poly=q, id=b['id']+(f'.part{k}' if k else ''), dos={}))
    return out


class Character:
    """What the houses round about are like, where their fronts were read from photos: a house that no photo shows takes after them. guess: the photos see 5 to 10 % of the houses, those on
    larger streets first, so the common shares count as much as `HALF` read houses next door; what stands `FAR` metres away counts little."""
    HALF, FAR = 4., 180.

    def __init__(s, bs):
        at = {b['id'].split('.part')[0]: b['poly'].centroid for b in bs}; s.of = {}
        for i, r in {**PHOTO, **{k: v for k, v in SEEN.get('buildings', {}).items() if 'style' in v}}.items():
            if i in at and r.get('style'): s.of.setdefault(r['style'], []).append((at[i].x, at[i].y, None if r.get('look') else r.get('col')))
        s.n = sum(map(len, s.of.values()))

    def near(s, style, x, z): return [(np.exp(-((x-u)**2+(z-v)**2)/s.FAR**2), c) for u, v, c in s.of.get(style, ())]

    def paint(s, style, shares, x, z):
        """Shares of the paints of a style, bent towards those seen near this place."""
        w = np.array(shares, float); w *= s.HALF/w.sum()
        for q, c in s.near(style, x, z):
            if c is not None and c < len(w): w[c] += q
        return w

    def shops(s, x, z, common=.71):
        """How likely a house on a larger street has shops at its foot."""
        a = {k: sum(q for q, _ in s.near(k, x, z)) for k in ('mixed_shop', 'apt_balcony', 'house', 'villa')}; return (common*s.HALF+a['mixed_shop'])/(s.HALF+sum(a.values()))


def grounds(bs):
    """Marks what stands on the large grounds of companies and authorities (mapped, over 7,000 m2), but not a village that such an outline takes in: 14 and more small houses close together."""
    A = [a[0] for a in city.areas() if a[1] in ('commercial', 'government') and a[0].area > 7000]
    if not A: return
    from scipy.spatial import cKDTree
    t = shapely.STRtree(A); C = np.array([b['poly'].centroid.coords[0] for b in bs]); size = np.array([b['poly'].area for b in bs]); kd = cKDTree(C)
    for i in set(t.query([b['poly'].representative_point() for b in bs], predicate='within')[0].tolist()):
        near = kd.query_ball_point(C[i], 45); bs[i]['campus'] = len(near) < 14 or float(np.median(size[near])) >= 150


def choose(b, rng, h, round_about=None):
    """guess: use and style of a building that nobody has read or tagged, from its plot, its front and its height."""
    area, t, kind = b['poly'].area, b['tags'], b.get('kind')
    use, style = city.of_tags(t, area)
    if style: return use, style
    if kind == 'school': return 'school', 'institute'
    if kind == 'hospital': return 'hospital', 'hospital' if area > 200 else 'office_small'
    if kind == 'hotel' and area > 200: return 'hotel', 'hotel'
    if kind == 'worship:hindu' and area < 900: return 'worship', 'temple'
    if kind == 'worship:muslim' and area < 1500: return 'worship', 'mosque'
    if use == 'industrial' or t.get('building') == 'warehouse': return 'industrial', 'tin_shed'
    if b.get('campus') and use not in ('apartments', 'shop'):      # guess: what stands on large company grounds belongs to the company: guard rooms and plant rooms, canteens, offices, no flats and no villas
        return ('shed', 'institute') if area <= 150 and h < 7 else ('office', 'office_small' if h < 22 else rng.choice(['it_acp_ribbon', 'it_beige', 'it_glass_blue']))
    if area < 36 and h < 6 and not b['named']: return 'shed', 'tin_shed'
    if use == 'office' or area > 650 and b['front'] == 'main' and use != 'apartments' and h < 45: return 'office', 'office_small' if h < 22 else rng.choice(['it_acp_ribbon', 'it_beige', 'it_glass_blue'])
    if use == 'apartments' and h > 24: return 'apartments', 'apt_tower'
    if h > 25 and use != 'office': return 'apartments', 'apt_tower'      # nobody builds a shop house of eight storeys; its ground floor still takes the shops
    if use == 'shop' or b['named'] or b['pl'] or b['front'] in ('main', 'mid') and rng.random() < (round_about.shops(*b['poly'].centroid.coords[0]) if round_about else .71): return 'shop', 'mixed_shop'
    if h > 25 or area > 750 and h > 17: return 'apartments', 'apt_tower'
    if h > 10 or use == 'apartments' or area > 200: return 'apartments', 'apt_balcony'
    if b['front'] == 'lane' and area > 68 and rng.random() < .065: return 'shop', 'mixed_shop'
    return 'house', 'villa' if area > 118 and rng.random() < .25 else 'house'


def make(b, styles, sizes, g, shares, round_about):
    seed = zlib.crc32(b['id'].encode()) & 65535
    rng = random.Random(seed)
    city.base(b, g)
    r, known = SEEN.get('buildings', {}).get(b['id'].split('.part')[0]) or {}, sizes.top(b)
    lv, src = r.get('lv'), 'dossier'
    if known: h, said, how = known
    else:
        # guess: nothing shows how tall it is; mostly newer than the height map of mid 2023, or a yard wall mapped as a house
        use = city.of_tags(b['tags'], b['poly'].area)[0] or ('shed' if b['poly'].area < 36 else 'house' if b['poly'].area < 150 else 'apartments')
        said, how = 1 if b['gone'] else city.guess_levels(b, use, rng), 'guess'
        h = 3.1*said+1
    use, style = choose(b, rng, 3.3*lv+1 if lv else h, round_about)
    p = PHOTO.get(b['id'].split('.part')[0], {})
    if p.get('style') and not r.get('style') and fits(style, p['style'], b, h): use, style = p['use'], p['style']
    use, style = r.get('use', use), r.get('style', style)
    s = styles[style]
    if lv:
        # Storeys were counted from the street; a measurement that agrees with them gives the metres.
        own = city.height_of(lv, s)
        if not (known and how != 'overture' and .82 < h/own < 1.22): h = own
        if known and how in ('laser', 'raster'): src = how if h != own else 'dossier'
    else:
        lv, src = said, how
        if src == 'guess': h = city.height_of(lv, s)
        if style in ('canopy', 'tin_shed'): h, lv = min(max(b['roof'] or h, 3.), 10.5), 1
        elif style in ('temple', 'mosque'): h, lv = min(h if src != 'guess' else 6.4, 16), None
        else: h = max(s['groundH']+s['parapet'], h)
        h, lv = sizes.snap(h, lv, src if style not in ('canopy', 'tin_shed') else 'tag', style, s)
        if HIGH.get(b['id'], 0) >= (lv or 99): lv = HIGH[b['id']]+1; h = max(h, city.height_of(lv, s)); src = 'dossier'
    if r.get('h'): h, src = r['h'], 'dossier'
    b['dos'] = {k: r[k] for k in ('name', 'lm') if r.get(k) or k == 'name' and k in r}      # an empty name takes a wrong one of the open data away
    if b['id'] in MODELS: b['dos'].setdefault('lm', MODELS[b['id']])         # docs/research/landmarks/<id>.json says that a model draws it
    o = city.emit(b, styles, style, use, seed, rng, h, lv or 1, src)
    if r.get('look'): o['look'] = r['look']
    if 'col' in r: o['col'] = r['col']
    elif style == p.get('style') and 'col' in p:
        o['col'] = p['col']
        if p.get('look'): o['look'] = p['look']
    elif style in shares:       # the colours that ordinary buildings have here, counted from the street
        w = round_about.paint(style, shares[style], *b['poly'].centroid.coords[0]); u = zlib.crc32(('wall '+b['id']).encode())/2**32*sum(w)
        for i, v in enumerate(w):
            u -= v
            if u < 0: o['col'] = i; break
    return o


def fits(own, seen, b, h):
    """Whether the kind of front read from a photo may replace the rule's. Shops that were seen are there; a front without shops says less, because hedges and cars hide the ground floor."""
    plain = ('mixed_shop', 'apt_balcony', 'house', 'villa', 'office_small')
    if own not in plain or own == seen: return own == seen
    if seen == 'mixed_shop': return h < 26
    if seen in ('house', 'villa'): return h < 13 and own != 'mixed_shop'
    return own != 'mixed_shop' if seen == 'apt_balcony' else b['poly'].area > 60


MODELS = city.landmark_ids()      # {building: the landmark that draws it}


def main():
    level = geo.load('level') if (Path(geo.BUILD)/'level.pkl').exists() else None
    g = geo.Grid(level['h']/100) if level else None
    roads, where = lib.roads()
    city.log('roads from', where)
    sizes, styles = Heights(), json.loads((Path(geo.ROOT)/'src/build/styles.json').read_text())
    shares = json.loads((PIPE/'miyapur/seen.json').read_text())['colours']
    bs = [b for b in footprints([w['poly'] for w in level['water']] if level else []) if sizes.stands(b)]
    city.log(len(bs), 'stand; left out', dict(sizes.out))
    tree = shapely.STRtree([b['poly'] for b in bs])
    shops, why = city.named_places()
    shops = boards.add(boards.add(shops, why, HERE/'boards_read.json', 'r'), why)      # what a person read stands before what fronts.py read
    shops += open_names.places(shops, why)
    city.fronts(bs, tree, roads)
    city.attach(bs, tree, city.near_places(shops, open_names.crowds()))
    city.attach_names(bs, tree, shops, why)
    names.attach(bs, tree, why); grounds(bs)
    round_about = Character(bs)
    city.log(len(PHOTO), 'fronts read from photos,', round_about.n, 'houses give the others their character')
    rows = [make(b, styles, sizes, g, shares, round_about) for b in bs]
    names.write(bs, rows)
    city.shops(bs, rows, styles, why)
    out = Path(geo.WORLD)
    (out/'buildings').mkdir(parents=True, exist_ok=True)
    (out/'buildings/all.json').write_text('['+','.join(map(city.fmt, rows))+']')
    by = {o['id']: o for o in rows}
    towers = [{**{k: by[i][k] for k in ('id', 'name', 'p', 'h', 'y', 'dy', 'lv', 'use', 'seed') if k in by[i]}, 'r': r} for i, r in read('towers.json').items() if i in by]
    (out/'towers.json').write_text(json.dumps(dict(v=1, towers=towers), ensure_ascii=False, separators=(',', ':'), default=lambda a: np.asarray(a).round(2).tolist()))
    city.log(len(rows), 'buildings', dict(Counter(r['src'] for r in rows)), len(towers), 'towers')
    city.log('names left out', dict(Counter(why.values()).most_common(8)))
    city.log('styles', dict(Counter(r['style'] for r in rows)))


if __name__ == '__main__': main()
