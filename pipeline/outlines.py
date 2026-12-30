"""footprints.bin: the houses of an area on the map screen."""
import gzip, json, struct
from pathlib import Path

import numpy as np
import geo


def write(world=None):
    world = Path(world or geo.WORLD); rings = [b['p'] for b in json.loads((world / 'buildings/all.json').read_text()) if 2 < len(b['p']) < 256]
    # HITEC City's file counts in 1/8 m, which ends 4 km from the zero point. A file that begins with 0 says how many steps a metre has: 1/4 m is good for 8 km, 1/2 m for 16.
    far = max((abs(v) for p in rings for q in p for v in q), default=0); per = next(k for k in (4, 2, 1) if far * k < 32700); buf = bytearray(struct.pack('<HHH', 0, per, len(rings)))
    for p in rings:
        q = np.round(np.asarray(p) * per); assert abs(q).max() < 32768, 'an outline lies too far out for this file'
        buf.extend(struct.pack('<B', len(p))); buf.extend(q.astype('<i2').tobytes())
    (world / 'footprints.bin').write_bytes(gzip.compress(bytes(buf), 9, mtime=0)); return len(rings)
