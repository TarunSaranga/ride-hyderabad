"""Buildings of a new section, by the rules of the main area (bake_buildings.py) and of Miyapur (miyapur/heights.py): outlines from OpenStreetMap and Overture,
heights from the open height map of mid 2023.

    HYD_AREA=<id> python pipeline/section/buildings.py      -> buildings/all.json and towers.json of the area

What is known of single buildings goes into files in pipeline/<area>/, all optional: readings.json {'buildings': {id: what was seen}, 'outlines': {id: corners set by hand},
'gone': [ids]}, outlines.json (buildings on no map, traced by this script the first time it runs), boards.json (shop boards read from the street, see miyapur/boards.py), laser.json (roofs measured by laser), towers.json {id: recipe}."""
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
from miyapur import boards, names
from miyapur.heights import Heights as Measured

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


class Heights(Measured):
    """The rules of Miyapur with this area's own laser roofs."""
    def __init__(s):
        s.raster = lib.Raster()
        s.laser = read('laser.json')
        a = s.laser.pop('_', {}).get('raster_fix') or json.loads((Path(geo.ROOT)/'data/survey/building_heights.json').read_text())['_']['raster_fix']['coef']
        s.fix = lambda v: a[0]+a[1]*v+a[2]*max(v-30, 0)+a[3]*max(v-68, 0)
        s.out = Counter()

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


def trace(bs):
    """Outlines of what stands in the open height map away from every mapped footprint, on its own grid of 1 m: a rectangle where the region is nearly one, else its simplified edge.
    Finer than from_raster() of buildings_lib.py, which works on 2 m and leaves the size of a house free round every mapped one."""
    from PIL import Image, ImageDraw
    from scipy import ndimage as nd
    R, out = lib.Raster(), []
    H, B = nd.uniform_filter(R.h, 3), BOX.buffer(BEYOND)
    im = Image.new('L', (H.shape[1], H.shape[0]))
    d = ImageDraw.Draw(im)
    draw = lambda q: d.polygon([(x-R.x0, z-R.z0) for x, z in q.exterior.coords], fill=1, outline=1)
    for q in [b['poly'] for b in bs]+neighbours(): draw(q)
    disc = lambda r: np.hypot(*np.mgrid[-r:r+1, -r:r+1]) <= r+.3
    for lo in (24, 13, 7, 4.5):         # towers first, so that what is lower beside them does not swallow them
        m = np.asarray(im) > 0
        free = (H > lo) & ~nd.binary_dilation(m, disc(1)) & ~nd.binary_dilation(m & (H > 25), disc(4))      # tall buildings lean and bleed in the height map
        core = nd.binary_opening(free, disc(4))
        lab, n = nd.label(nd.binary_dilation(core, disc(3), mask=free))
        for k, sl in enumerate(nd.find_objects(lab), 1):
            z, x = np.nonzero(lab[sl] == k)
            if len(z) < 110: continue
            if lo > 8:      # a real tower stands above what is round it; a step in the threshold does not
                a, b = (slice(max(v.start-4, 0), v.stop+4) for v in sl)
                me = lab[a, b] == k
                ring = nd.binary_dilation(me, disc(3)) & ~nd.binary_dilation(me, disc(1)) & ~m[a, b]
                if ring.any() and np.median(H[a, b][ring]) > .72*np.percentile(H[a, b][me], 75): continue
            X, Z, h = R.x0+sl[1].start+x, R.z0+sl[0].start+z, H[sl][z, x]
            on = h > .5*np.percentile(h, 75)        # the edge of a wall lies where the blurred map is at half its height
            g = lib.biggest(shapely.union_all(shapely.box(X[on], Z[on], X[on]+1, Z[on]+1)).buffer(1.5, join_style='mitre').buffer(-1.5, join_style='mitre'))
            r = g.minimum_rotated_rectangle
            fill = g.area/r.area
            q = r.buffer(-(1-fill)*lib.width(r)/4, join_style='mitre') if fill > .74 else g.simplify(2.2)
            q = lib.tidy(lib.biggest(q if q.is_valid else shapely.make_valid(q)), .6)
            if q is None or q.area < 90 or lib.width(q) < 7 or not B.contains(q.representative_point()): continue
            draw(q)
            out.append(('g%d_%d' % (round(q.centroid.x), round(q.centroid.y)), q))
    return out


def traced(bs):
    """Buildings that stood in mid 2023 and are on no map. Traced once into pipeline/<area>/outlines.json (position good to about 3 m, shape approximate), so that their
    ids stay; one drops out as soon as a map has the building."""
    f = HERE/'outlines.json'
    if not f.exists():
        rows = [f'"{k}": {json.dumps(np.round(np.asarray(q.exterior.coords)[:-1], 1).tolist())}' for k, q in trace(bs)]
        HERE.mkdir(exist_ok=True)
        f.write_text('{\n"_": "Buildings that stood in mid 2023 and that neither OpenStreetMap nor Overture has, traced from the open height map (Google Research, Open Buildings 2.5D Temporal, CC BY 4.0) by section/buildings.py. Position about 3 m good, shape approximate.",\n'+',\n'.join(rows)+'\n}\n')
    tree, out = shapely.STRtree([b['poly'] for b in bs]), []
    for k, ring in json.loads(f.read_text()).items():
        if k[0] == '_' or k in SEEN.get('gone', []): continue
        q = Polygon(ring)
        near = shapely.union_all([bs[i]['poly'] for i in tree.query(q, predicate='intersects')])
        if near.intersection(q).area > .25*q.area: continue
        q = lib.tidy(lib.biggest(q.difference(near.buffer(.3)))) if near.intersects(q) else q
        if q is not None: out.append(dict(id=k, src='raster', tags={}, poly=q, part=False, n=0, conf=1))
    city.log('on no map, traced from the height map', len(out))
    return out


def footprints(water):
    seen, gone = SEEN.get('buildings', {}), set(SEEN.get('gone', []))
    keep = set(seen)
    bs = [b for b in lib.load(keep, city.log) if (b['src'] == 'osm' or b.get('conf', 1) >= .62 or b['id'] in keep) and b['id'] not in gone]
    zone = BOX.buffer(BEYOND, join_style='mitre')
    bs = [b for b in bs if zone.contains(b['poly'].representative_point())]
    bs.sort(key=lambda b: b['id'])
    ours = {i: Polygon(p) for i, p in SEEN.get('outlines', {}).items()}
    if ours:            # nothing else stands under an outline that was set by hand
        hand = shapely.STRtree(list(ours.values()))
        bs = [dict(b, poly=ours[b['id']]) if b['id'] in ours else b for b in bs if b['id'] in ours or not any(b['poly'].intersection(hand.geometries[i]).area > .4*b['poly'].area for i in hand.query(b['poly'], predicate='intersects'))]
        have = {b['id'] for b in bs}
        bs += [dict(id=i, src='dossier', tags={}, poly=p, part=False, n=0, conf=1) for i, p in ours.items() if i not in have]
    bs = lib.merge(bs, keep | set(ours), city.log)
    bs += [b for b in traced(bs) if zone.contains(b['poly'].representative_point())]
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
            q = lib.tidy(q, .18)
            q = lib.on_grid(q) if q is not None and q.area >= 15 else None
            if q is None or not q.is_valid or q.area < 30 and lib.width(q) < 2.75: continue
            out.append(dict(b, poly=q, id=b['id']+(f'.part{k}' if k else ''), dos={}))
    return out


def choose(b, rng, h):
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
    if area < 36 and h < 6 and not b['named']: return 'shed', 'tin_shed'
    if use == 'office' or area > 650 and b['front'] == 'main' and use != 'apartments' and h < 45: return 'office', 'office_small' if h < 22 else rng.choice(['it_acp_ribbon', 'it_beige', 'it_glass_blue'])
    if use == 'apartments' and h > 24: return 'apartments', 'apt_tower'
    if use == 'shop' or b['named'] or b['pl'] or b['front'] in ('main', 'mid') and rng.random() < .71: return 'shop', 'mixed_shop'
    if h > 25 or area > 750 and h > 17: return 'apartments', 'apt_tower'
    if h > 10 or use == 'apartments' or area > 200: return 'apartments', 'apt_balcony'
    if b['front'] == 'lane' and area > 68 and rng.random() < .065: return 'shop', 'mixed_shop'
    return 'house', 'villa' if area > 118 and rng.random() < .25 else 'house'


def make(b, styles, sizes, g, shares):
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
    use, style = choose(b, rng, 3.3*lv+1 if lv else h)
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
    if r.get('h'): h, src = r['h'], 'dossier'
    b['dos'] = {k: r[k] for k in ('name', 'lm') if r.get(k)}
    o = city.emit(b, styles, style, use, seed, rng, h, lv or 1, src)
    if r.get('look'): o['look'] = r['look']
    if 'col' in r: o['col'] = r['col']
    elif style in shares:       # the colours that ordinary buildings have here, counted from the street
        u, w = zlib.crc32(('wall '+b['id']).encode())/2**32*sum(shares[style]), shares[style]
        for i, v in enumerate(w):
            u -= v
            if u < 0: o['col'] = i; break
    return o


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
    shops = boards.add(shops, why)
    city.fronts(bs, tree, roads)
    city.attach(bs, tree, city.near_places(shops))
    city.attach_names(bs, tree, shops, why)
    names.attach(bs, tree, why)
    rows = [make(b, styles, sizes, g, shares) for b in bs]
    names.write(bs, rows)
    city.shops(bs, rows, styles, why)
    out = Path(geo.WORLD)
    (out/'buildings').mkdir(parents=True, exist_ok=True)
    (out/'buildings/all.json').write_text('['+','.join(map(city.fmt, rows))+']')
    by = {o['id']: o for o in rows}
    towers = [{**{k: by[i][k] for k in ('id', 'name', 'p', 'h', 'y', 'dy', 'lv', 'use', 'seed') if k in by[i]}, 'r': r} for i, r in read('towers.json').items() if i in by]
    (out/'towers.json').write_text(json.dumps(dict(v=1, towers=towers), ensure_ascii=False, separators=(',', ':'), default=lambda a: np.asarray(a).round(1).tolist()))
    city.log(len(rows), 'buildings', dict(Counter(r['src'] for r in rows)), len(towers), 'towers')
    city.log('names left out', dict(Counter(why.values()).most_common(8)))
    city.log('styles', dict(Counter(r['style'] for r in rows)))


if __name__ == '__main__': main()
