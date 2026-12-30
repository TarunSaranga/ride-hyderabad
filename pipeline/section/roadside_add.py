"""Huts, push carts and walls (roadside.py) for a section that is in the game already, without baking it again: everything else there stays as it is.

    HYD_AREA=<id> python pipeline/section/roadside_add.py [--dry]      then: python pipeline/section/join.py finish <id>

Works on public/world and needs of the raw data only the open map (node tools/fetch-osm.mjs --area=<id> land lines roads). What stands there, landmarks too, is asked from the game's own code
(solids.ts). The new things go where nothing stands; bushes and weeds in their place are taken out, trees are not. A section that has them is left alone, so it can be run twice.
A later bake of the section puts them down by the same rules (streets.py), not at exactly the same places. Only the street scripts of Miyapur and HITEC City (scatter_props.py) do not know them: there run this after a bake."""
import gzip, json, math, os, struct, subprocess, sys, zlib
from pathlib import Path
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import numpy as np
import shapely
from shapely import LineString, Point, Polygon
import geo, scatter_pack, town
from section import roadside
from section.streets import grounds, kept

OUT = Path(geo.WORLD, 'scatter'); NEW = ('tarp_hut', 'tarp_shut', 'veg_cart', 'tarp_cart', 'wall_sheet', 'wall_plot', 'sheet_board'); GAP = .45      # metres between a new thing and what stands there


def ground():
    """The heights as they are shipped, for Town (it reads them from the bake)."""
    m = json.loads(Path(geo.WORLD, 'height.json').read_text()); b = Path(geo.WORLD, m.get('file', 'height.bin')).read_bytes(); h = np.frombuffer(gzip.decompress(b) if b[:2] == b'\x1f\x8b' else b, '<i2').reshape(m['nz'], m['nx'])
    assert (m['x0'], m['z0'], m['step']) == (geo.TX0, geo.TZ0, geo.STEP), 'another grid of heights'; return dict(h=h)


def unpack(b):
    """props.bin (src/props/pack.ts) as [[i, j, [thing, ...]], ...], each thing as scatter_pack.props takes it."""
    n, nt = struct.unpack_from('<II', b, 4); T = [struct.unpack_from('<hhI', b, 12 + 8 * k) for k in range(nt)]; o = 12 + 8 * nt; extra = np.frombuffer(b, '<f4', n, o); o += 4 * n; C = [np.frombuffer(b, t, n, o + 2 * n * k) for k, t in enumerate(('<u2', '<u2', '<u2', '<i2', '<u2', '<u2', '<u2', '<i2'))]; out, at = [], 0
    for i, j, c in T:
        L = []
        for q in range(at, at + c):
            k, x, z, y, h, s, seed, second = (int(v[q]) for v in C); L.append([k, (i + x / 65535) * geo.TILE, y / 100, (j + z / 65535) * geo.TILE, h * 360 / 65536, s / (100 if k == 100 else 1000), seed, float(extra[q]), *([] if second == -32768 else [second])])
        out.append([i, j, L]); at += c
    return out


def lopped(b, keep):
    """What stands behind the list of plants. HITEC City names there the trees that are lopped over a lane, by their number in the list (scatter_plants.py): they get their new numbers."""
    at = b.rfind(b'LOP1')
    if at < 0: return b
    m = struct.unpack_from('<I', b, at + 4)[0]; low, high, turn, how = (np.frombuffer(b, np.uint8, m, at + 8 + k * m) for k in range(4)); no = np.cumsum(low + high.astype(int) * 256); s = keep[no]; d = np.diff((np.cumsum(keep) - 1)[no[s]], prepend=0); assert (d < 65536).all()
    return b[:at] + b'LOP1' + struct.pack('<I', len(d)) + b''.join(v.astype(np.uint8).tobytes() for v in (d & 255, d >> 8, turn[s], how[s])) + b[at + 8 + 4 * m:]


def plants(b):
    """plants_all.bin (scatter_pack.plants): places, heights and kinds, and a function that writes the list without some of them."""
    n = struct.unpack_from('<I', b, 4)[0]; x0, z0, w, h = struct.unpack_from('<4f', b, 8); nx, nz = round(w / 32), round(h / 32); o = 24 + 2 * nx * nz; cell = np.repeat(np.arange(nx * nz), np.frombuffer(b, '<u2', nx * nz, 24)); P = [np.frombuffer(b, np.uint8, n, o + k * n).astype(int) for k in range(7)]
    q = P[2] | P[3] << 8; y = np.cumsum(np.where(q & 1, -(q + 1 >> 1), q >> 1)); tall = np.zeros(256)
    for i, m in town.PLANTS.values(): tall[i] = m
    def without(gone):
        keep = ~gone; e = np.diff(y[keep], prepend=0); e = np.where(e < 0, -2 * e - 1, 2 * e); assert e.max() < 65536; R = [p[keep] for p in P]; R[2], R[3] = e & 255, e >> 8
        return b[:4] + struct.pack('<I', int(keep.sum())) + b[8:24] + np.bincount(cell[keep], minlength=nx * nz).astype('<u2').tobytes() + b''.join(v.astype(np.uint8).tobytes() for v in R) + lopped(b[o + 7 * n:], keep)
    return x0 + (cell % nx) * 32 + (P[0] + .5) / 8, z0 + (cell // nx) * 32 + (P[1] + .5) / 8, tall[P[4]] * (P[6] & 127) / 25, without


def inflated(b): return gzip.decompress(b) if b[:2] == b'\x1f\x8b' else b


def finished(old, trees=True):
    """The section as it stands in the game: a Town in which the place of every thing (`old`, from unpack) and of everything solid is taken. Without `trees` their trunks are free: crowns_add.py plants anew.
    With it how many solids there are and which plants a landmark counts on, as a function of places."""
    level = ground(); water = json.loads(Path(geo.WORLD, 'water.json').read_text()) if Path(geo.WORLD, 'water.json').exists() else []; level['water'] = [dict(poly=Polygon(w['rings'][0], w['rings'][1:]).buffer(0)) for w in water if w.get('rings')]
    load = geo.load; geo.load = lambda name: level if name == 'level' else load(name)
    t = town.Town(zlib.crc32(geo.AREA.encode()) % 10 ** 6); yards = grounds(t); t.clear += [Polygon(r).buffer(0) for r in kept('plants') + kept('paved') + kept('props')]; t.bare += t.clear[yards:]
    flat = {town.PROPS[k] for k in town.FLAT} | {town.PROPS['wire']}
    for _, _, L in old:
        for r in L:
            if r[0] not in flat: t.reserve(r[1], r[3], GAP)
    solid = json.loads(subprocess.check_output(['node', str(Path(__file__).with_name('solids.ts')), *map(str, (geo.TX0, geo.TZ0, geo.TX1, geo.TZ1))])); S = []
    for x, z, u, v, r, what in solid:      # walls and posts of the finished game, the trunks of its trees too
        if what.startswith('plant') and not trees: continue
        if not what.startswith(('plant', 'prop')): S.append((LineString([(x, z), (u, v)]) if (x, z) != (u, v) else Point(x, z)).buffer(r + .1, quad_segs=2))
        for s in np.linspace(0, 1, max(1, int(math.hypot(u - x, v - z))) + 1): t.reserve(x + (u - x) * s, z + (v - z) * s, r + .1)
    t.houses = shapely.STRtree([*t.houses.geometries, *S]); listed = [(q['x'], q['z']) for g in Path(geo.ROOT, 'data/dossier/clear').glob('*.json') for q in json.loads(g.read_text()).get('trees', [])]
    def own(x, z): k = np.zeros(len(x), bool); k[shapely.STRtree(shapely.points(x, z)).query(shapely.points(listed), predicate='dwithin', distance=.8)[1]] = True; return k
    return t, len(solid), own


def main():
    f = OUT / 'props.bin'; raw = f.read_bytes(); old = unpack(inflated(raw)); ids = {town.PROPS[k] for k in NEW}; n = sum(r[0] in ids for _, _, L in old for r in L)
    if n: print(geo.AREA, 'has them already:', n); return
    assert scatter_pack.props(old) == inflated(raw), 'props.bin does not come out as it went in'
    t, solid, own = finished(old); px, pz, high, without = plants((OUT / 'plants_all.bin').read_bytes()); own = own(px, pz)
    for x, z, h, k in zip(px, pz, high, own):
        if h > 2.6 or k: t.reserve(x, z, 1.5 if k else .35)      # what a landmark planted stays, however low
    walls = {town.PROPS[k] for k in ('wall_it', 'wall_site', 'wall_precast', 'wall_paint', 'wall_pier')}; t.fences = [Point(r[1], r[3]).buffer(1.5, quad_segs=2) for _, _, L in old for r in L if r[0] in walls]      # a plot with a wall needs no other
    print(geo.AREA, solid, 'solids,', sum(len(L) for _, _, L in old), 'things,', len(px), 'plants', flush=True)
    roadside.seen(t); roadside.walls(t); roadside.huts(t)
    new = [(i, j, r) for (i, j), L in t.items.items() for r in L]; wide = {town.PROPS[k]: 2.5 for k in ('wall_sheet', 'wall_plot', 'sheet_board')}; stall = {town.PROPS[k] for *_, k in t.stalls}; low = np.flatnonzero((high <= 2.6) & ~own); tree = shapely.STRtree(shapely.points(px[low], pz[low])); gone = np.zeros(len(px), bool)
    for _, _, r in new:      # what grows where a wall or a hut stands now
        a = math.radians(r[4]); w = wide.get(r[0]); s = r[7] if len(r) > 7 and r[7] else 1.; g = LineString([(r[1] - w * s * math.cos(a), r[3] - w * s * math.sin(a)), (r[1] + w * s * math.cos(a), r[3] + w * s * math.sin(a))]).buffer(.7) if w else Point(r[1], r[3]).buffer(1.9 if r[0] in stall else .9); gone[low[tree.query(g, predicate='contains')]] = True
    tiles = {(i, j): L for i, j, L in old}
    for i, j, r in new: tiles.setdefault((i, j), []).append(r)
    rows = [(i, j, sorted(L, key=lambda v: (v[0], v[1], v[3]))) for (i, j), L in sorted(tiles.items())]; data = scatter_pack.props(rows)
    print(len(new), 'new things:', dict(t.count.most_common(12)), '; low plants taken out:', int(gone.sum()), flush=True)
    if '--dry' in sys.argv: return
    f.write_bytes(gzip.compress(data, 9, mtime=0) if raw[:2] == b'\x1f\x8b' else data); (OUT / 'plants_all.bin').write_bytes(without(gone))


if __name__ == '__main__': main()
