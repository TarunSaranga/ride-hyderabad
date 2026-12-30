"""Trees where the 1 m height map of crowns shows them (Town.crowns), for a section that is in the game already and got its trees by rule, without baking it again.

    HYD_AREA=<id> python pipeline/section/crowns_add.py [--dry]      then: python pipeline/section/join.py finish <id>

Works on public/world and needs of the raw data the open map (land lines roads), the height map of crowns and the satellite picture (make.py <id> fetch, or tools/assets-veg-chm.py). Bushes, hedges, reeds and pots
stay where they are, and so do the trees that somebody read from pictures or a landmark counts on: pipeline/<id>/planted.py says where those stand
    keep(x, z)      an old tree here stays
    closed(x, z)    and no tree of the map comes here
Every other tree goes. What grows closer than .8 m to a new trunk goes too. Run twice it plants the same trees again."""
import importlib, os, sys
from pathlib import Path
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import numpy as np
import shapely
import geo, town
from section.roadside_add import OUT, finished, inflated, unpack
import struct

LOW = 2.6      # metres: what is lower counts as a bush, and so do
BUSH = ('oleander', 'tecoma')


def read(b):
    """plants_all.bin (scatter_pack.plants) as rows of whole numbers: cell, x, z (1/8 m), y (2 cm), kind, turn, size with its mark; and what stands behind them."""
    n, x0, z0, w, h = struct.unpack_from('<I4f', b, 4); m = round(w / 32) * round(h / 32); o = 24 + 2 * m; P = [np.frombuffer(b, np.uint8, n, o + k * n).astype(int) for k in range(7)]; q = P[2] | P[3] << 8
    assert b[:4] == b'PLT3' and (x0, z0, w, h) == (geo.TX0, geo.TZ0, geo.TX1 - geo.TX0, geo.TZ1 - geo.TZ0) and b.rfind(b'LOP1') < 0, 'a list of another kind'
    return np.stack([np.repeat(np.arange(m), np.frombuffer(b, '<u2', m, 24)), P[0], P[1], np.cumsum(np.where(q & 1, -(q + 1 >> 1), q >> 1)), P[4], P[5], P[6]], 1), b[o + 7 * n:]


def write(R, tail):
    """The other way round, the tallest first in every cell."""
    m = round((geo.TX1 - geo.TX0) / 32) * round((geo.TZ1 - geo.TZ0) / 32); R = R[np.lexsort((-tall(R), R[:, 0]))]; d = np.diff(R[:, 3], prepend=0); d = np.where(d < 0, -2 * d - 1, 2 * d); assert d.max() < 65536
    return struct.pack('<4sI4f', b'PLT3', len(R), geo.TX0, geo.TZ0, geo.TX1 - geo.TX0, geo.TZ1 - geo.TZ0) + np.bincount(R[:, 0], minlength=m).astype('<u2').tobytes() + b''.join(v.astype(np.uint8).tobytes() for v in (R[:, 1], R[:, 2], d & 255, d >> 8, R[:, 4], R[:, 5], R[:, 6])) + tail


def places(R): nx = round((geo.TX1 - geo.TX0) / 32); return geo.TX0 + R[:, 0] % nx * 32 + (R[:, 1] + .5) / 8, geo.TZ0 + R[:, 0] // nx * 32 + (R[:, 2] + .5) / 8


def tall(R):
    h = np.zeros(256)
    for i, m in town.PLANTS.values(): h[i] = m
    return h[R[:, 4]] * (R[:, 6] & 127) / 25


def main():
    f = OUT / 'plants_all.bin'; raw = f.read_bytes(); R, tail = read(inflated(raw)); assert len(write(R, tail)) == len(inflated(raw)); x, z = places(R); h = tall(R); own = Path(geo.ROOT, 'pipeline', geo.AREA, 'planted.py')
    by = importlib.import_module(f'{geo.AREA}.planted') if own.exists() else None; ask = lambda what, *p: np.array([bool(by and getattr(by, what)(a, b)) for a, b in zip(*p)], bool)
    t, solid, mine = finished(unpack(inflated((OUT / 'props.bin').read_bytes())), trees=False); big = (h > LOW) & ~np.isin(R[:, 4], [town.PLANTS[n][0] for n in BUSH]); stay = ~big | mine(x, z); k = np.flatnonzero(big & ~stay); stay[k] = ask('keep', x[k], z[k])
    for i in np.flatnonzero(stay & (big | mine(x, z))): t.reserve(x[i], z[i], 1.2)
    t.crowns(); N = np.array(t.plants, float); ok = ~ask('closed', N[:, 0], N[:, 1]); old = np.flatnonzero(stay & big)
    if len(old): ok &= ~np.isin(np.arange(len(N)), shapely.STRtree(shapely.points(x[old], z[old])).query(shapely.points(N[:, :2]), predicate='dwithin', distance=4.)[0])      # a tree that was read from a picture is on the map too
    N = N[ok]; nx = round((geo.TX1 - geo.TX0) / 32); i, j = ((N[:, 0] - geo.TX0) // 32).astype(int), ((N[:, 1] - geo.TZ0) // 32).astype(int); y = [t.height(a, b) for a, b in N[:, :2]]; thin = np.random.default_rng(8367).random(len(N)) < .057
    new = np.stack([j * nx + i, ((N[:, 0] - geo.TX0 - i * 32) * 8).astype(int).clip(0, 255), ((N[:, 1] - geo.TZ0 - j * 32) * 8).astype(int).clip(0, 255), np.rint(np.array(y) * 50).astype(int), N[:, 2].astype(int), np.full(len(N), 8), np.rint(N[:, 4] * 25).clip(1, 127).astype(int) | thin << 7], 1)
    under = np.zeros(len(R), bool); under[shapely.STRtree(shapely.points(x, z)).query(shapely.points(N[:, :2]), predicate='dwithin', distance=.8)[1]] = True; gone = ~stay | under & ~big & ~mine(x, z); out = write(np.concatenate([R[~gone], new]), tail)
    print(geo.AREA, len(R), 'plants before,', int(big.sum()), 'of them trees; trees that stay:', len(old), '; trees of the map:', len(new), '; bushes under them taken out:', int((gone & ~big).sum()), ';', len(R) - int(gone.sum()) + len(new), 'plants now,', len(inflated(raw)), '->', len(out), 'bytes')
    if '--dry' not in sys.argv:
        import gzip
        f.write_bytes(gzip.compress(out, 9, mtime=0) if raw[:2] == b'\x1f\x8b' else out)


if __name__ == '__main__': main()
