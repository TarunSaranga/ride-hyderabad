"""Runs the ground pipeline and writes the tables of public/world. Stages are cached in data/build and rerun only when stale.
  data/.venv/bin/python pipeline/bake_ground.py            what changed
  data/.venv/bin/python pipeline/bake_ground.py tables     only the json/bin tables
  data/.venv/bin/python pipeline/bake_ground.py manifest   only manifest.json"""
from geo import *
from ground_kerbs import FLYOVER
import sys, re, gzip, subprocess
HELP = {'terrain_dem': ['terrain_laser'], 'roads_graph': ['roads_local', 'ground_sattva', 'ground_mindspace', 'ground_kcroad'], 'roads_profile': ['ground_sattva', 'ground_mindspace', 'ground_podium', 'ground_inorbit', 'ground_kcroad', 'ground_pits', 'terrain_laser'],
        'ground_polys': ['deck_cross', 'ground_kerbs', 'ground_inorbit', 'ground_mindspace', 'ground_kcroad'], 'ground_paint': ['ground_kcroad'], 'ground_mesh': ['ground_kerbs']}      # modules a stage imports
STAGES = [('terrain_dem', 'dem', []), ('roads_graph', 'graph', []), ('roads_profile', 'level', ['dem', 'graph']), ('ground_polys', 'polys', ['level']), ('ground_paint', 'paint', ['level', 'polys_src']), ('ground_mesh', 'mesh_stats', ['polys_src', 'paint'])]
SURF = surfaces()

def r2(v): v = round(float(v), 2); return int(v) if v == int(v) else v
def dump(name, obj):
    with open(f'{WORLD}/{name}', 'w') as f: json.dump(obj, f, separators=(',', ':'), ensure_ascii=False)

def deck_ids(decks):
    """Landmarks and tests name decks by id, so a deck keeps the id of the published deck of the same name whose ends lie nearest (within 6 m); new ones take free numbers."""
    f = f'{WORLD.replace(TILES, ROOT + "/public/world", 1)}/decks.json'; old = json.load(open(f)) if os.path.exists(f) else []; ids = [None] * len(decks); taken = set(); base = [re.sub(r'[^a-z0-9]+', '-', d['name'].lower().replace('–', '-')).strip('-') or d['kind'] for d in decks]; base = [q if HITEC or q.startswith(AREA) else f'{AREA}-{q}' for q in base]; C = []      # the area's id in front: names are told apart over the whole map
    for k, d in enumerate(decks):
        p = d['p']
        for o in old:
            if re.sub(r'-\d+$', '', o['id']) != base[k]: continue
            q = np.array(o['pts'], float)[:, [0, 2]]; e = min(max(np.hypot(*(p[0] - q[a])), np.hypot(*(p[-1] - q[b]))) for a, b in ((0, -1), (-1, 0))); m = min(np.hypot(*(p[len(p) // 2] - v)) for v in q)
            if e < 6 or min(np.hypot(*(p[i] - q[j])) for i in (0, -1) for j in (0, -1)) < 3 and m < 5: C.append((e, k, o['id']))
    for e, k, i in sorted(C):
        if ids[k] is None and i not in taken: ids[k] = i; taken.add(i)
    for k in range(len(decks)):
        n = 1
        while ids[k] is None:
            i = f'{base[k]}-{n}'; n += 1
            if i not in taken: ids[k] = i; taken.add(i)
    return ids

def water_boxes(W):
    """x0, z0, x1, z1, level of every lake, a metre round it, apart from each other. Where a lake's box reaches into another's, both are cut into strips along their shores."""
    import shapely
    def boxes(w, strip):
        x0, z0, x1, z1 = w['poly'].bounds
        if not strip: return [[r2(x0 - 1), r2(z0 - 1), r2(x1 + 1), r2(z1 + 1), w['y']]]
        out = []
        for z in np.arange(z0, z1, strip):
            for g in shapely.get_parts(shapely.union_all([p.envelope for p in shapely.get_parts(shapely.clip_by_rect(w['poly'], x0, z, x1, min(z + strip, z1)).buffer(.3)) if not p.is_empty])): a, _, b, _ = g.bounds; out.append([r2(a - .7), r2(z - 1 if z == z0 else z), r2(b + .7), r2(z + strip if z + strip < z1 else z1 + 1), w['y']])
        return out
    clash = lambda a, b: a[4] != b[4] and not (a[0] >= b[2] or a[2] <= b[0] or a[1] >= b[3] or a[3] <= b[1]); part = [0.] * len(W)
    for strip in (0., 16., 4., 1.):
        B = [boxes(w, s) for w, s in zip(W, part)]; bad = {k for i in range(len(W)) for j in range(i) if any(clash(a, b) for a in B[i] for b in B[j]) for k in (i, j)}
        if not bad: break
        part = [{0.: 16., 16.: 4.}.get(s, 1.) if k in bad else s for k, s in enumerate(part)]
    assert not bad, ('lakes too close to each other', [W[k]['name'] for k in bad]); return [b for q in B for b in q]

def behind(q, y, h, cell=16):
    """The game's sheet of water reaches a square of 16 m past the shore, under the banks (src/water/shape.ts). Behind a dam the land can lie lower than the lake: such squares are named here and left out there."""
    import shapely; from scipy.ndimage import binary_dilation, binary_propagation
    x0, z0, x1, z1 = q.bounds; a, c = math.floor(x0 / cell) - 1, math.floor(z0 / cell) - 1; w, d = math.ceil(x1 / cell) + 1 - a, math.ceil(z1 / cell) + 1 - c; I, J = np.meshgrid(np.arange(w), np.arange(d)); on = np.zeros((d, w), bool)
    for u, v in ((.5, .5), (.1, .1), (.9, .1), (.1, .9), (.9, .9)): on |= shapely.contains_xy(q, (a + I + u) * cell, (c + J + v) * cell)
    p = np.floor(shapely.get_coordinates(q) / cell).astype(int); on[p[:, 1] - c, p[:, 0] - a] = True
    X, Z = np.meshgrid(np.arange(w * cell // 4 + 1) * 4 + a * cell, np.arange(d * cell // 4 + 1) * 4 + c * cell); i, j = ((X - TX0) // STEP).astype(int), ((Z - TZ0) // STEP).astype(int); ok = (i >= 0) & (j >= 0) & (i < NX) & (j < NZ)
    low = ok & (h[np.clip(j, 0, NZ - 1), np.clip(i, 0, NX - 1)] < (y - .1) * 100); lake = shapely.contains_xy(q, X, Z); low &= ~binary_propagation(lake, mask=low | lake)      # lower than the water, and no way for the water to get there
    out = [[int(a + i), int(c + j)] for j, i in zip(*np.nonzero(binary_dilation(on, np.ones((3, 3), bool)) & ~on)) if low[j * 4:j * 4 + 5, i * 4:i * 4 + 5].any()]
    return {'dry': out} if out else {}

def walled(q, walls):
    """Strips along a wall that stands in the lake (`walls(E)` in a section's local.py): the ground is left out there and its lattice keeps the height of the wall's top, so the game is told that the water is deep right up to the wall.
    5 m wider than the strip, because heights are read between points 4 m apart; under the wall's own ground nobody sees it. In pieces of 64 m."""
    import shapely
    g = walls.buffer(5).simplify(.3)
    if g.is_empty or not g.intersects(q): return {}
    x0, z0, x1, z1 = g.bounds; out = [p for x in np.arange(math.floor(x0 / 64), x1 / 64) for z in np.arange(math.floor(z0 / 64), z1 / 64) for p in [g.intersection(shapely.box(x * 64, z * 64, x * 64 + 64, z * 64 + 64))] if p.area > .1]
    return {'wall': [[[round(a, 1), round(b, 1)] for a, b in p.exterior.coords[:-1]] for m in out for p in getattr(m, 'geoms', [m]) if p.geom_type == 'Polygon']}


def tables():
    c = Clock(); L, P = load('level'), load('polys'); os.makedirs(WORLD, exist_ok=True)
    P['decks'] = [d for d in P['decks'] if not d.get('given')]      # those of a neighbouring area stand in its own table
    L['h'].astype('<i2').tofile(f'{WORLD}/height.bin'); lake = next((w for w in L['water'] if (not w.get('given') if AREA != 'hitec' else w['name'] == 'Durgam Cheruvu')), None)      # elsewhere the first one: the recipe of the area puts its main lake there
    heights = {'x0': TX0, 'z0': TZ0, 'nx': NX, 'nz': NZ, 'step': STEP, **({'lakeY': lake['y']} if lake else {}), 'kerbClass': 1}
    if AREA != 'hitec':
        # The surface tiles identify water precisely. The non-overlapping
        # boxes select its elevation, even before any renderer has started.
        bounds = water_boxes([w for w in L['water'] if not w.get('given') and not w['poly'].is_empty])
        heights['waters'] = bounds
    dump('height.json', heights)
    W = []; mats = getattr(own('facts'), 'MATS', {}) if AREA != 'hitec' else {}      # lakes with beds of floating plants: no mud there (shores in src/ground/index.ts)
    walls = getattr(own('local'), 'walls', None) if AREA != 'hitec' else None; walls = walls(L['edges']) if walls else None
    for w in L['water']:
        if w.get('given'): continue
        g = w['poly'].simplify(.3)
        for q in getattr(g, 'geoms', [g]): W.append({'name': w['name'], 'y': w['y'], 'rings': [[[r2(x), r2(z)] for x, z in r.coords[:-1]] for r in [q.exterior, *q.interiors]], **behind(q, w['y'], L['h']), **({'mats': 1} if w['name'] in mats else {}), **(walled(q, walls) if walls is not None else {})})      # one entry a pond: the first ring is its shore, the others are islands
    dump('water.json', W)
    E, nodes = L['edges'], L['nodes']; keep = [i for i, e in enumerate(E) if not e['out']]; ei = {i: k for k, i in enumerate(keep)}; ni, N, ny = {}, [], {}
    for i in keep:
        e = E[i]
        for k, q in (('a', 0), ('b', -1)):
            n = e[k]
            if n not in ni: ni[n] = len(N); N.append([r2(e['p'][q][0]), r2(e['p'][q][1]), nodes[n][2]]); ny[n] = float(e['y'][q])
            elif abs(ny[n] - e['y'][q]) > .02: print('    node height mismatch', nodes[n][:2], ny[n], e['y'][q], e['name'])
    order = {v: k for k, v in ni.items()}; out = []; ROAD = getattr(own('facts'), 'road_more', None); EDGE = getattr(None if AREA == 'hitec' else own('local'), 'edges', None); old = lambda e: bool(EDGE and EDGE.old(e))
    for i in keep:
        e = E[i]; s = 'dirt' if e['surf'] == 'dirt' else 'concrete' if e['surf'] == 'concrete' else 'path' if e['cls'] == 'foot' else 'asphalt_old' if (e['cls'] in ('residential', 'service') or old(e)) and not e['bridge'] else 'asphalt'
        o = dict(a=ni[e['a']], b=ni[e['b']], pts=[[r2(x), r2(y), r2(z)] for (x, z), y in zip(e['p'], e['y'])], w=round(e['w'], 1), lanes=e['lanes'], oneway=bool(e['oneway']), cls=e['cls'], name=e['name'], layer=e['layer'], bridge=bool(e['bridge'] or e['emb']), tunnel=bool(e['tunnel']), kmh=e['kmh'], surf=SURF[s][0])
        if e['steps']: o['steps'] = True
        if e.get('park'): o['park'] = e['park']      # width of the strip for parked cars along the left edge, inside w
        if ROAD: ROAD(o)      # what an area knows of a road's cross-section, for the traffic; the ground keeps its width
        out.append(o)
    D = []; names = deck_ids(P['decks']); from deck_cross import cross      # what this area and the one next door know of the cross-section of a deck
    from ground_polys import deck_holes
    past = lambda d: d['e'] is not None and d['e'].get('out') and any(a['id'] != AREA and a['box'][0] < d['p'][len(d['p']) // 2][0] < a['box'][2] and a['box'][1] < d['p'][len(d['p']) // 2][1] < a['box'][3] for a in AREAS['areas'])      # a stub past our border, where another area has the whole deck
    names = [i for i, d in zip(names, P['decks']) if not past(d)]; P['decks'] = [d for d in P['decks'] if not past(d)]
    for d in P['decks']:
        o = dict(id=names[len(D)], kind=d['kind'], name=d['name'] if d['name'] not in ('ramp', 'foot bridge') else '', pts=[[r2(x), round(float(y), 3), r2(z)] for (x, z), y in zip(d['p'], d['y'])], w=round(d['w'], 2), thick=THICK[d['kind']],
                 rail={'cable': 'crash+rail', 'flyover': 'crash', 'underpass': 'wall', 'metro': 'parapet', 'foot': 'rail', 'ramp': 'crash'}[d['kind']], walk=[1.8, 0] if d['kind'] == 'cable' and 'Cable' in d['name'] else [0, 0], level=d['level'], surf=SURF['path' if d['kind'] == 'foot' else 'ballast' if d['kind'] == 'metro' else 'asphalt'][0])
        if d['i'] in ei: o['edge'] = ei[d['i']]; o['edges'] = [ei[d['i']]]
        if d.get('draw') is False: o['draw'] = False
        if 'Bridge Approach' in d['name'] and d['p'][:, 0].min() < 488 < d['p'][:, 0].max():      # concrete up to a straight cut at x 488, asphalt from there to the bridge (kv_3322917_148, kv_3277305_124; +-5 m)
            q = d['p']; k = int(np.flatnonzero((q[:-1, 0] - 488) * (q[1:, 0] - 488) <= 0)[0]); at = cum(q)[k] + abs(488 - q[k, 0]) / max(abs(q[k + 1, 0] - q[k, 0]), 1e-6) * np.hypot(*(q[k + 1] - q[k])); w_, e_ = SURF['concrete'][0], SURF['asphalt'][0]
            first, then = (w_, e_) if q[0, 0] < 488 else (e_, w_); o['surf'] = first; o['surfs'] = [[0, first], [round(float(at), 1), then]]
        if o['id'] in FLYOVER: o['paint'] = 2      # green and white, see ground_kerbs.py
        if d['fill']: o['fill'] = d['fill']
        side = cross(o)
        if side and 'edge' in o: out[o['edge']].update(w=side[0], lanes=side[1])
        if d['cover']: o['cover'] = [[round(a, 2), round(b, 2)] for a, b in d['cover']]
        D.append(o)
    # where exactly two decks meet, both get half a metre of the same heading, so that their square ends touch along one line
    end = {}
    for k, d in enumerate(P['decks']):
        if d['e'] is not None and d['kind'] != 'foot':
            for q, n in ((0, d['e']['a']), (-1, d['e']['b'])): end.setdefault(n, []).append((k, q))
    for L_ in end.values():
        if len(L_) != 2: continue
        u = []
        for k, q in L_: p = np.array(D[k]['pts']); v = (p[1] - p[0])[[0, 2]] if q == 0 else (p[-1] - p[-2])[[0, 2]]; u.append(v / np.hypot(*v) * (1 if q == 0 else -1))      # away from the joint
        m = u[0] - u[1]; l = np.hypot(*m)
        if l < 1.8 or l > 1.99999: continue                               # a real corner, or straight already
        m /= l
        for (k, q), sg in zip(L_, (1, -1)):
            p = D[k]['pts']; J = p[q]; nx = p[1 if q == 0 else -2]; w = .5 / max(math.hypot(nx[0] - J[0], nx[2] - J[2]), .6); new = [round(J[0] + sg * m[0] * .5, 3), round(J[1] + (nx[1] - J[1]) * w, 3), round(J[2] + sg * m[1] * .5, 3)]; p.insert(1 if q == 0 else len(p) - 1, new)
    dump('roads.json', {'nodes': [[n[0], r2(ny[order[k]]), n[1], n[2]] for k, n in enumerate(N)], 'edges': out})
    dump('decks.json', D)
    B = load('paint')['bumps'] if os.path.exists(f'{BUILD}/paint.pkl') else []
    if AREA not in ('hitec', 'miyapur', 'kondapur'): B = [b for b in B if not any(q[0] <= b[0] <= q[2] and q[1] <= b[1] <= q[3] for q in map(borders, (a for a in AREAS['areas'] if a['id'] != AREA)))]      # those of a neighbour stand in its own table
    dump('bumps.json', B)
    c(f'tables: {len(N)} nodes, {len(out)} edges, {len(D)} decks')

THICK = {'cable': 1.9, 'flyover': 1.7, 'underpass': 0.9, 'metro': 2.1, 'foot': 0.5, 'ramp': 0.9}

def manifest():
    """Size and digest of the files of this area: its tables, and its tiles among those of all areas."""
    F, mine = {}, {f't_{i}_{j}.bin' for i, j in tiles()}; kinds = ('ground', 'paint', 'surf')
    def note(path, name): b = open(path, 'rb').read(); F[name] = [len(b), hashlib.sha1(b).hexdigest()[:12]]
    for r, ds, fs in os.walk(WORLD):
        if r == WORLD: ds[:] = [d for d in ds if d != 'areas' and d not in kinds]
        for f in sorted(fs):
            if f != 'manifest.json' and not f.startswith('.'): note(f'{r}/{f}', os.path.relpath(f'{r}/{f}', WORLD))
    for k in kinds:
        for f in sorted(os.listdir(f'{TILES}/{k}')):
            if f in mine: note(f'{TILES}/{k}/{f}', f'{k}/{f}')
    dump('manifest.json', {'files': dict(sorted(F.items()))}); print('  manifest:', len(F), 'files', round(sum(v[0] for v in F.values()) / 1e6, 1), 'MB raw')

def publish():
    """Copies a bake made aside (HYD_WORLD=...) over public/world in a second or two, so that nobody reads a half-new world."""
    import shutil
    src, dst = WORLD, WORLD.replace(TILES, f'{ROOT}/public/world', 1); os.makedirs(dst, exist_ok=True); assert os.path.realpath(src) != os.path.realpath(dst), 'set HYD_WORLD to the bake'; n = 0
    for f in ('height.bin', 'height.json', 'roads.json', 'decks.json', 'water.json', 'bumps.json'): shutil.copyfile(f'{src}/{f}', f'{dst}/{f}'); n += 1
    for d in ('ground', 'paint', 'surf'):
        os.makedirs(f'{ROOT}/public/world/{d}', exist_ok=True)
        for f in os.listdir(f'{TILES}/{d}'): shutil.copyfile(f'{TILES}/{d}/{f}', f'{ROOT}/public/world/{d}/{f}'); n += 1
    if os.path.realpath(BUILD) != os.path.realpath(area_build(AREA)):      # the stages' results belong to the published ground: buildings and plants read them
        for f in ('dem', 'graph', 'level', 'polys', 'paint', 'mesh_stats'):
            if os.path.exists(f'{BUILD}/{f}.pkl'): shutil.copyfile(f'{BUILD}/{f}.pkl', f'{area_build(AREA)}/{f}.pkl.new'); os.replace(f'{area_build(AREA)}/{f}.pkl.new', f'{area_build(AREA)}/{f}.pkl')
    print('  published', n, 'files')

def main():
    a = sys.argv[1:]; mine = sorted(str(p) for d in (AREA, 'section') if d == AREA or AREA not in ('hitec', 'miyapur', 'kondapur') for p in __import__('pathlib').Path(f'{ROOT}/pipeline/{d}').glob('*.py')) if own('roads') else []      # an area's own recipes count for every stage
    if a == ['publish']: publish(); subprocess.run([sys.executable, __file__, 'manifest'], check=True, env={k: v for k, v in os.environ.items() if k not in ('HYD_WORLD', 'HYD_BUILD')}); return
    if not a:
        rerun = False
        for mod, out, deps in STAGES:
            if not os.path.exists(f'{ROOT}/pipeline/{mod}.py'): continue
            if rerun or stale(out, f'{ROOT}/pipeline/{mod}.py', *[f'{ROOT}/pipeline/{m}.py' for m in HELP.get(mod, [])], *mine, *[d for d in deps if d != 'polys_src']): print('==', mod, flush=True); subprocess.run([sys.executable, f'{ROOT}/pipeline/{mod}.py'], check=True); rerun = True
    if not a or 'tables' in a: tables()
    if TILES.endswith('public/world'): manifest()

if __name__ == '__main__': main()
