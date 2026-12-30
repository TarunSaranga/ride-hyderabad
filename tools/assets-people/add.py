"""Bakes only the named clips and puts them into the pack that is there: python add.py brisk [name ...]
The joints come out of people.json, so this needs the recordings (data/raw/people/mocap) but neither MakeHuman nor the baked bodies. A clip that the pack
has is replaced, a new one goes behind the others. The same numbers come out as from bake-all.sh."""
import gzip, json, os, sys
import numpy as np
import mh
P = os.path.abspath(os.path.join(os.path.dirname(__file__), '../../public/assets/people')); js = json.load(open(P + '/people.json')); A = np.frombuffer(gzip.open(f'{P}/people-anim.bin.gz').read(), '<f2').reshape(-1, 256); want = sys.argv[1:]
for s in js['skeletons']: np.save(f"{mh.CACHE}/bind_{s['name']}.npy", np.array(s['rest'], float))
import clips
for n in ('walk', 'idle', 'act'):   # these need recordings that may not be there
    f = getattr(clips.Set, n); setattr(clips.Set, n, lambda s, name, *a, _f=f, **k: _f(s, name, *a, **k) if name in want else None)
rows, r0 = [], 0
for s in js['skeletons']:
    B = clips.build(s['name']); B.c = {n: c for n, c in B.c.items() if n in want}; at = 0; out = []
    for c in s['clips'] + [dict(name=n) for n in B.c if n not in [c['name'] for c in s['clips']]]:
        if c['name'] in B.c:
            q = B.c[c['name']]; d = q['dq']; N = len(d); d = np.concatenate([d, d[:1] * np.sign((d[0, :, 0] * d[-1, :, 0]).sum(-1))[None, :, None, None]]) if q['loop'] else d; full = np.zeros((len(d), 32, 2, 4), np.float32); full[..., 0, 3] = 1; full[:, :d.shape[1]] = d; a = full.reshape(len(d), 256).astype('<f2')
            c = dict(name=c['name'], row0=0, n=N, fps=q['fps'], dur=round((N if q['loop'] else N - 1) / q['fps'], 4), speed=round(float(q['speed']), 4), loop=bool(q['loop']), **{k: v for k, v in q.items() if k not in ('dq', 'loop', 'speed', 'fps')})
        else: o = s['row0'] + c['row0']; a = A[o:o + c['n'] + (1 if c['loop'] else 0)]
        rows.append(a); out.append({**c, 'row0': at}); at += len(a)
    s.update(clips=out, row0=r0, rows=at); r0 += at
js['anim']['rows'] = r0; open(f'{P}/people-anim.bin.gz', 'wb').write(gzip.compress(np.concatenate(rows).tobytes(), 9, mtime=0)); json.dump(js, open(P + '/people.json', 'w'), separators=(',', ':')); print('rows', r0, 'kB', os.path.getsize(f'{P}/people-anim.bin.gz') // 1000)
