"""Moves single plants of the shipped world without a new bake: the ten palms before JPMorgan and five trees beside the Pearl Club.

Their terrace and the tennis court stood across two roads. The sources of the full bake (heights raster, satellite picture, building list) are not in the
repository. This changes only these plants, the ring that is kept clear for the court, and the manifest; every other plant stays as it is.
It may be run again and again: the second run writes nothing. Run it again after a merge that took these files from another branch.

    python pipeline/plants_moved.py [--dry]
"""
import hashlib
import json
import re
import struct
import sys
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parents[1]
W = ROOT / 'public/world'
CLEAR = ROOT / 'data/dossier/clear'
KINDS = re.findall(r"id: (\d+), key: '(\w+)', h: ([\d.]+)", (ROOT / 'src/core/kinds.ts').read_text(encoding='utf-8'))
KIND = {k: int(i) for i, k, _ in KINDS}
RAISE = {int(i): float(r) for i, r in re.findall(r"id: (\d+), key: '\w+', raise: ([\d.]+)", (ROOT / 'src/core/surfaces.ts').read_text(encoding='utf-8'))}

# Palms, south-east end of the row first: where they stood, where they stand now (docs/research/landmarks/knowledge-city.md, list of 30 December 2026).
PALMS = [((72.3, 411.2), (63.1, 403.9)), ((69.6, 408.9), (61.4, 402.5)), ((66.3, 406.8), (59.7, 401.1)), ((63.8, 404.7), (58.0, 399.8)), ((61.3, 402.2), (56.3, 398.4)),
         ((58.0, 400.2), (54.5, 397.0)), ((55.5, 397.7), (52.8, 395.6)), ((52.6, 395.7), (51.1, 394.2)), ((50.0, 393.1), (49.4, 392.8)), ((47.2, 391.1), (47.7, 391.5))]
# guess: these five were strewn by the green of the satellite picture and stand where the court is now; each goes to the nearest free ground.
TREES = [('prosopis', (-230.9, -600.9), (-235.0, -603.5)), ('prosopis', (-227.9, -595.9), (-235.0, -593.0)), ('fig', (-212.7, -591.9), (-206.0, -582.5)),
         ('pongamia', (-220.9, -596.9), (-211.5, -582.0)), ('prosopis', (-223.9, -599.9), (-200.0, -588.5))]
MOVES = [('bismarck', a, b) for a, b in PALMS] + TREES
COURT = [[-223.9, -628.4], [-200.1, -607], [-212.1, -593.6], [-235.9, -615]], [[-229.3, -613.6], [-198.3, -605.9], [-202.7, -588.4], [-233.7, -596.1]]


class Ground:
    def __init__(self):
        m = self.m = json.loads((W / 'height.json').read_text())
        self.h = np.frombuffer((W / m.get('file', 'height.bin')).read_bytes(), '<i2').reshape(m['nz'], m['nx']) / 100

    def y(self, x, z):
        """Ground with its kerb or path, where the foot of a plant is."""
        m = self.m
        u, v = (x - m['x0']) / m['step'], (z - m['z0']) / m['step']
        i, j = int(u), int(v)
        a, b = u - i, v - j
        h = self.h
        i_, j_ = int(x // 256), int(z // 256)
        s = np.frombuffer((W / f'surf/t_{i_}_{j_}.bin').read_bytes(), np.uint8).reshape(1024, 1024)[int((z - j_ * 256) * 4), int((x - i_ * 256) * 4)]
        return float((h[j, i] * (1 - a) + h[j, i + 1] * a) * (1 - b) + (h[j + 1, i] * (1 - a) + h[j + 1, i + 1] * a) * b) + RAISE[int(s)]


def pack(d, g):
    """plants_all.bin: PLT3, see pipeline/scatter_pack.py. Numbers of plants change only between the cells that a plant leaves and enters."""
    n = struct.unpack_from('<I', d, 4)[0]
    x0, z0, w, h = struct.unpack_from('<4f', d, 8)
    nx, nz = round(w / 32), round(h / 32)
    o = 24 + 2 * nx * nz
    cell = np.repeat(np.arange(nx * nz), np.frombuffer(d, '<u2', nx * nz, 24))
    P = [np.frombuffer(d, np.uint8, n, o + k * n).astype(int) for k in range(7)]
    q = P[2] | P[3] << 8
    P[2] = np.cumsum(np.where(q & 1, -(q + 1 >> 1), q >> 1))                      # heights in steps of 2 cm
    x, z = x0 + (cell % nx) * 32 + (P[0] + .5) / 8, z0 + (cell // nx) * 32 + (P[1] + .5) / 8
    tall = np.zeros(256)
    for i, _, m in KINDS:
        tall[int(i)] = float(m)
    tall = tall[P[4]] * (P[6] & 127)
    moved, place = [], np.arange(n, dtype=float)
    for kind, a, b in MOVES:
        k = np.nonzero((np.hypot(x - a[0], z - a[1]) < .15) & (P[4] == KIND[kind]))[0]
        if not len(k):
            assert ((np.hypot(x - b[0], z - b[1]) < .15) & (P[4] == KIND[kind])).any(), f'{kind} {a} is in neither place'
            continue
        assert len(k) == 1, (kind, a)
        k, c = k[0], int((b[1] - z0) // 32) * nx + int((b[0] - x0) // 32)
        if c != cell[k]:                                                           # the game counts on the tallest being first in every cell
            m = np.nonzero(cell == c)[0]
            higher = m[tall[m] >= tall[k]]
            place[k] = place[higher].max() + .001 if len(higher) else place[m].min() - .001
            cell[k] = c
        P[0][k], P[1][k], P[2][k] = int((b[0] - x0) % 32 * 8), int((b[1] - z0) % 32 * 8), round(g.y(*b) * 50)
        moved.append(k)
    print('plants moved:', len(moved))
    order = np.lexsort((place, cell))
    new = np.empty(n, int)
    new[order] = np.arange(n)
    cell, P = cell[order], [p[order] for p in P]
    e = np.diff(P[2], prepend=0)
    e = np.where(e < 0, -2 * e - 1, 2 * e)
    assert e.max() < 65536
    at = d.rfind(b'LOP1')
    m = struct.unpack_from('<I', d, at + 4)[0]
    L = np.frombuffer(d, np.uint8, 4 * m, at + 8).reshape(4, m).astype(int)
    i = np.cumsum(L[0] | L[1] << 8)
    stay = ~np.isin(i, moved)                                                      # none of them reaches over a lane any more
    i, turn, how = new[i[stay]], L[2][stay], L[3][stay]
    s = np.argsort(i)
    r = np.diff(i[s], prepend=0)
    rings = d[o + 7 * n:at]
    was, now = (b''.join(struct.pack('<2f', *p) for p in c) for c in COURT)
    assert rings.count(was) + rings.count(now) == 1, 'ring of the court'
    print('no longer lopped over a lane:', int((~stay).sum()))
    return (d[:24] + np.bincount(cell, minlength=nx * nz).astype('<u2').tobytes()
            + b''.join(v.astype(np.uint8).tobytes() for v in (P[0], P[1], e & 255, e >> 8, P[4], P[5], P[6])) + rings.replace(was, now)
            + b'LOP1' + struct.pack('<I', len(r)) + b''.join(v.astype(np.uint8).tobytes() for v in (r & 255, r >> 8, turn[s], how[s])) + d[at + 8 + 4 * m:])


def main():
    g, out = Ground(), {}
    d = (W / 'scatter/plants_all.bin').read_bytes()
    out['scatter/plants_all.bin'] = pack(d, g)
    for kind, a, b in MOVES:
        f = f'scatter/plants_{int(a[0] // 256)}_{int(a[1] // 256)}.json'
        assert (a[0] // 256, a[1] // 256) == (b[0] // 256, b[1] // 256)
        R = json.loads(out.get(f) or (W / f).read_bytes())
        for r in R:
            if r[0] == KIND[kind] and abs(r[1] - a[0]) < .15 and abs(r[3] - a[1]) < .15:
                r[1:4] = [b[0], round(g.y(*b), 2), b[1]]
        out[f] = json.dumps(R, separators=(',', ':')).encode()
    text = (W / 'manifest.json').read_text()
    for f, b in out.items():
        text, k = re.subn(re.escape(f'"{f}"') + r'(:\s*)\[\d+(,\s*)"\w+"\]', lambda m: f'"{f}"{m[1]}[{len(b)}{m[2]}"{hashlib.sha1(b).hexdigest()[:12]}"]', text)
        assert k == 1, f
        if (W / f).read_bytes() == b:
            continue
        print('written:', f, len(b))
        if '--dry' not in sys.argv:
            (W / f).write_bytes(b)
    if '--dry' not in sys.argv and text != (W / 'manifest.json').read_text():
        (W / 'manifest.json').write_text(text, newline='')


if __name__ == '__main__':
    main()
