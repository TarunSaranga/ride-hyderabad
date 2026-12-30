"""Clears the ground of a new landmark in a section that is in the game already, without baking the section again: plants and street things inside the rings of data/dossier/clear/<landmark>.json go,
and so do houses that stand in `gone` of the section's readings.json. Everything else stays as it is.

    HYD_AREA=<section> data/.venv/bin/python pipeline/section/cleared.py <landmark> [--dry]      then: pipeline/section/join.py finish <section>; before it node tools/bake-lightmap.mjs if lamps went

A later bake of the section does the same by itself (streets.py, buildings.py).
It may be run again and again: the second run takes nothing out."""
import gzip, json, os, sys
from pathlib import Path
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import numpy as np
import shapely
from shapely import Polygon
import geo, outlines, scatter_pack, town
from section.roadside_add import plants, unpack


def main(id, dry):
    out = Path(geo.WORLD, 'scatter'); want = json.loads(Path(geo.ROOT, f'data/dossier/clear/{id}.json').read_text()); area = lambda k: shapely.union_all([Polygon(r).buffer(0) for r in want.get(k, [])]); f = out / 'props.bin'; raw = f.read_bytes(); zipped = raw[:2] == b'\x1f\x8b'; flat = gzip.decompress(raw) if zipped else raw
    old = unpack(flat); assert scatter_pack.props(old) == flat, 'props.bin does not come out as it went in'; ring = area('props'); name = {v: k for k, v in town.PROPS.items()}; keep = set(want.get('keepProps', [])); shapely.prepare(ring); n = 0
    for _, _, L in old:
        for r in [r for r in L if shapely.contains_xy(ring, r[1], r[3]) and name.get(r[0]) not in keep]: L.remove(r); n += 1; print(' out:', name.get(r[0]), round(r[1], 1), round(r[3], 1))
    px, pz, high, without = plants((out / 'plants_all.bin').read_bytes()); ring = area('plants'); gone = shapely.contains_xy(ring, px, pz); print(geo.AREA, f'{n} things and {int(gone.sum())} plants out, {int((gone & (high > 2.6)).sum())} of them trees')
    f2 = Path(geo.WORLD, 'buildings/all.json'); text = f2.read_text(); no = set(json.loads(Path(geo.ROOT, f'pipeline/{geo.AREA}/readings.json').read_text()).get('gone', [])); B = json.loads(text); stay = [b for b in B if b['id'] not in no]
    assert text == (whole := lambda L: json.dumps(L, separators=(',', ':'), ensure_ascii=False))(B), 'all.json does not come out as it went in'; print('houses out:', [b['id'] for b in B if b['id'] in no])
    if dry: return
    if len(stay) < len(B): f2.write_text(whole(stay)); outlines.write()
    if n: b = scatter_pack.props([t for t in old if t[2]]); f.write_bytes(gzip.compress(b, 9, mtime=0) if zipped else b)
    if gone.any(): (out / 'plants_all.bin').write_bytes(without(gone))


if __name__ == '__main__': main(sys.argv[1], '--dry' in sys.argv)
