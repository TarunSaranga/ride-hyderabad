"""Puts a section of pipeline/sections.json into the game, and settles what it shares with the areas that are there already.

    python pipeline/section/join.py start <id>     first of all: its entry goes into src/core/areas.json, and what the neighbours drew inside it goes: ends of flyovers, and Miyapur's roads and houses (trim.py)
    python pipeline/section/join.py finish <id>    last of all: the lists of files of all areas are made again (their tiles changed at the border), and what the game loads piece by piece

Both may be run again at any time, and have to be after `main` was merged: then take main's version of src/core/areas.json, public/world/*.json, public/world/areas/<other>/ and every
manifest.json, and run both. Nothing of that is ever merged by hand."""
import json, os, subprocess, sys
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); F = f'{ROOT}/src/core/areas.json'
row = lambda a: '    { ' + ', '.join(f'"{k}": {json.dumps(a[k], ensure_ascii=False)}' for k in ('id', 'name', 'box', 'fetch')) + ' }'

def start(i):
    A = json.load(open(F)); a = next((a for a in A['areas'] if a['id'] == i), None)
    if not a:
        a = next((a for a in json.load(open(f'{ROOT}/pipeline/sections.json'))['areas'] if a['id'] == i), None)
        if not a: sys.exit(f'{i} is not in pipeline/sections.json')
        A['areas'].append(a); body = ',\n'.join(row(q) for q in A['areas'])
        with open(F, 'w') as f: f.write(f'{{\n  "lat": {A["lat"]},\n  "lon": {A["lon"]},\n  "areas": [\n{body}\n  ]\n}}\n')
        print(i, 'is an area of the game now')
    os.environ['HYD_AREA'] = i; sys.path.insert(0, f'{ROOT}/pipeline')
    from geo import AREAS, borders
    from section.seam import PUB, stub
    from section.trim import trim
    x0, z0, x1, z1 = borders(a); n = 0; from geo import own; pooled = getattr(own('facts'), 'POOLED', ())
    for b in AREAS['areas']:
        f = PUB + ('' if b['id'] == 'hitec' else f"/areas/{b['id']}") + '/decks.json'
        if b['id'] == i or not os.path.exists(f): continue
        k = drain(os.path.dirname(f), pooled, (x0, z0, x1, z1)) if pooled else 0
        if k: print('  ', b['id'], 'gives up', k, 'pieces of its river here')
        D = json.load(open(f)); mid = lambda d: d['pts'][len(d['pts']) // 2]; keep = [d for d in D if not (stub(d, borders(b)) and x0 < mid(d)[0] < x1 and z0 < mid(d)[2] < z1)]
        if len(keep) < len(D):
            with open(f, 'w') as h: json.dump(keep, h, separators=(',', ':'), ensure_ascii=False)
            n += len(D) - len(keep); print('  ', b['id'], 'gives up', [d['id'] for d in D if d not in keep])
        said = trim(os.path.dirname(f), borders(b), (x0, z0, x1, z1), ROOT)
        if said: print('  ', b['id'], 'gives up what it drew here:', ', '.join(f'{v} {k}' for k, v in said.items()))
    print(n, 'ends of flyovers taken out of the neighbours')

def drain(d, names, box):
    """Takes a neighbour's river out of our box, where it falls to levels of our own (`POOLED` in facts.py). Returns how many pieces changed."""
    import shapely
    fw, fh = f'{d}/water.json', f'{d}/height.json'
    if not os.path.exists(fw): return 0
    W = json.load(open(fw)); ours = shapely.box(*box); out, n, lv = [], 0, set()
    for w in W:
        g = shapely.Polygon(w['rings'][0], w['rings'][1:]).buffer(0) if w['name'] in names else None
        if g is None or g.intersection(ours).area < .5: out.append(w); continue
        n += 1; lv.add(w['y']); q = g.difference(ours)
        for p in getattr(q, 'geoms', [q]):
            if p.area > 1: out.append({**w, 'rings': [[[round(x, 2), round(z, 2)] for x, z in r.coords[:-1]] for r in (p.exterior, *p.interiors)]})
    if n:
        H = json.load(open(fh)); keep = []
        for b in H.get('waters', []):
            q = shapely.box(*b[:4])
            if b[4] in lv and q.intersection(ours).area > 0: q = q.difference(ours)
            if q.area > .01: keep.append([round(v, 2) for v in q.bounds] + [b[4]])
        H['waters'] = keep
        for f, v in ((fw, out), (fh, H)):
            with open(f, 'w') as h: json.dump(v, h, separators=(',', ':'), ensure_ascii=False)
    return n

def finish(i):
    env = {k: v for k, v in os.environ.items() if k not in ('HYD_WORLD', 'HYD_BUILD')}
    for a in json.load(open(F))['areas']: print(a['id'], end=':', flush=True); subprocess.run([sys.executable, f'{ROOT}/pipeline/bake_ground.py', 'manifest'], check=True, env={**env, 'HYD_AREA': a['id']})
    if os.path.exists(f'{ROOT}/src/build/pack.mjs'): subprocess.run(['node', f'{ROOT}/src/build/pack.mjs'], check=True, cwd=ROOT)

if __name__ == '__main__':
    if len(sys.argv) != 3 or sys.argv[1] not in ('start', 'finish'): sys.exit(__doc__)
    globals()[sys.argv[1]](sys.argv[2])
