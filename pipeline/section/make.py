"""Builds a section of the map from an empty machine, in one command a step (docs/NEW-AREA.md).

    data/.venv/bin/python pipeline/section/make.py <id> fetch      raw map data into data/raw/<id>, about a minute
    data/.venv/bin/python pipeline/section/make.py <id> bake       ground, buildings, street furniture, plants and map into data/build/world, about three minutes; then the checks at the border
    data/.venv/bin/python pipeline/section/make.py <id> publish    copies that into public/world and makes what hangs on it: crowd, sounds, the distant view, baked light, lists of files; about four minutes. `publish same` leaves the distant view alone: enough as long as no area was added
    ... bake from <step>                                          goes on with that step: dem graph level polys paint mesh tables buildings streets maps check

Logs: .run/section/<id>/<step>.txt. Before the first step: pipeline/section/join.py start <id>."""
import gzip, json, os, shutil, subprocess, sys, time
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); os.chdir(ROOT); PY = sys.executable; NEXT, BUILD = 'data/build/world', 'data/build'

def run(area, jobs, aside=False):
    """Runs the jobs {name: command} at the same time; ends the script when one fails."""
    env = {**{k: v for k, v in os.environ.items() if k not in ('HYD_WORLD', 'HYD_BUILD')}, 'HYD_AREA': area, **({'HYD_WORLD': NEXT} if aside else {})}; D = f'.run/section/{area}'; os.makedirs(D, exist_ok=True); t = time.time(); P = {}
    for name, cmd in jobs.items(): P[name] = subprocess.Popen(cmd, env=env, stdout=open(f'{D}/{name}.txt', 'w'), stderr=subprocess.STDOUT)
    bad = []
    for name, p in P.items():
        code = p.wait(); tail = [l for l in open(f'{D}/{name}.txt').read().strip().split('\n') if l.strip()][-1:] or ['']; print(f"{'ok    ' if not code else 'FAILED'} {name:10s} {time.time() - t:5.0f} s  {tail[0][:150]}", flush=True); bad += [name] if code else []
    if bad: sys.exit(f"see {', '.join(f'{D}/{n}.txt' for n in bad)}")

def fetch(a):
    osm = ['node', 'tools/fetch-osm.mjs', f'--area={a}']; run(a, {'osm': [*osm, 'roads', 'buildings', 'land', 'lines', 'nodes', 'routes'], 'overture': [PY, 'tools/fetch-overture.py', 'building', f'--area={a}'], 'places': [PY, 'tools/fetch-overture.py', 'place', f'--area={a}'], 'quarters': [PY, 'tools/fetch-overture.py', 'division', f'--area={a}'],
         'dem': [PY, 'pipeline/terrain_fetch.py'], 'satellite': [PY, 'pipeline/terrain_sat.py']})
    run(a, {'heights': [PY, 'pipeline/buildings_fetch_heights.py'], 'crowns': [PY, 'tools/assets-veg-chm.py', 'v2'], 'buses': [PY, 'tools/fetch-tgsrtc.py', f'--area={a}']})

STEPS = {k: [PY, f'pipeline/{f}'] for k, f in dict(dem='terrain_dem.py', graph='roads_graph.py', level='roads_profile.py', polys='ground_polys.py', paint='ground_paint.py', mesh='ground_mesh.py', tables='bake_ground.py', buildings='buildings.py', streets='streets.py', maps='maps.py', check='section/check.py').items()}
STEPS['tables'].append('tables')
def bake(a, *more):
    first = more[1] if len(more) == 2 and more[0] == 'from' else 'dem'
    if first not in STEPS: sys.exit(f"steps: {' '.join(STEPS)}")
    for k in list(STEPS)[list(STEPS).index(first):]:      # the section's own script, where it has one, instead of the common one
        cmd = STEPS[k]
        if k in ('buildings', 'streets', 'maps'): cmd = [PY, next(f for f in (f'pipeline/{a}/{k}.py', f'pipeline/section/{k}.py') if os.path.exists(f))]
        run(a, {k: cmd}, aside=True)
    print(open(f'.run/section/{a}/check.txt').read())

def publish(a, *more):
    src, dst = f'{NEXT}/areas/{a}', f'public/world/areas/{a}'; sys.path.insert(0, 'pipeline'); os.environ['HYD_AREA'] = a; from geo import tiles
    shutil.copytree(src, dst, dirs_exist_ok=True, ignore=shutil.ignore_patterns('manifest.json', '.*'))
    for k in ('ground', 'paint', 'surf'):
        for i, j in tiles():      # new tiles are kept compressed (the game unpacks them). Those that HITEC City's and Kondapur's own scripts read stay plain
            f = f'public/world/{k}/t_{i}_{j}.bin'; old = open(f, 'rb').read(2) if os.path.exists(f) else b'\x1f\x8b'; b = open(f'{NEXT}/{k}/t_{i}_{j}.bin', 'rb').read(); open(f, 'wb').write(gzip.compress(b, 9, mtime=0) if old == b'\x1f\x8b' else b)
    print('copied to', dst, flush=True); run(a, {'give way': [PY, 'pipeline/section/give_way.py']}); run(a, {'crowd': ['node', 'src/people/bake/places.mjs'], 'sounds': [PY, 'tools/assets-audio/places.py']}); more == ('same',) or distant(a); run(a, {'light': ['node', 'tools/bake-lightmap.mjs']}); run(a, {'finish': [PY, 'pipeline/section/join.py', 'finish', a]})

def distant(a):
    """The country round the map moves when the map grows: the game does not start with one that was made for other areas."""
    if not os.path.exists('data/raw/dem_cop30.npz'): shutil.copyfile(f'data/raw/{a}/dem_cop30.npz', 'data/raw/dem_cop30.npz')      # the same two blocks for every section
    run(a, {f'ring-{k}': [PY, 'src/ground/bake/ring_fetch.py', k] for k in ('osm', 'overture', 'heights')}); run(a, {'far': [PY, 'src/ground/bake/far_bake.py']})

if __name__ == '__main__':
    A = sys.argv[1:]
    if len(A) < 2 or A[1] not in ('fetch', 'bake', 'publish', 'distant'): sys.exit(__doc__)
    if not any(a['id'] == A[0] for a in json.load(open('src/core/areas.json'))['areas']): sys.exit(f'first: python pipeline/section/join.py start {A[0]}')
    globals()[A[1]](A[0], *A[2:])
