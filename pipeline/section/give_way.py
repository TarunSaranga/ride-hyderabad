"""Houses that the sections next door built inside this one, up to 40 m past their border so that the last street had both its sides, know nothing of this section's lanes: here they are cut back
to the edge of the road, by the same rule as the section's own houses.   HYD_AREA=<id> python pipeline/section/give_way.py      -> buildings/all.json of the neighbours

Metro stations that a neighbour took for houses (stations.py) go as well, and what this section names under "gone" in pipeline/<id>/readings.json because a model of its own stands there (the roof of a petrol station).

`make.py publish` runs it. It may run again at any time; what is cut already stays as it is. The sections that were merged before this step existed (pull request 34) had not cut their neighbours' houses:
it was run for all of them on 30 December 2026. After a change the baked light and the block files are made anew, as `publish` does (tools/bake-lightmap.mjs, `join.py finish`)."""
import json, os, sys
from pathlib import Path
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import numpy as np
import shapely
from shapely import LineString, Polygon, box
import buildings_lib as lib
import geo
import outlines
from deck_cross import SECTION, meets, says
from section.stations import station

PUB = Path(geo.ROOT, 'public/world'); BOX = box(geo.PX0, geo.PZ0, geo.PX1, geo.PZ1)
LEAST = .1      # square metres on the road from which on a house is cut
PIECE = 100     # square metres from which on what a lane cuts off is a house of its own, as in buildings_lib.off_roads


def lanes():
    """The ground that this section's roads need, with a kerb's width beside it (`corridors` in buildings.py)."""
    E = json.loads((PUB / 'areas' / geo.AREA / 'roads.json').read_text())['edges']
    return shapely.STRtree([LineString([(q[0], q[2]) for q in e['pts']]).buffer(e['w'] / 2 + (.82 if e['cls'] in ('primary', 'trunk') else .43), quad_segs=3) for e in E if e['cls'] != 'foot' and len(e['pts']) > 1 and not e.get('tunnel') and not e.get('bridge')])


def decks(f, own, roads):
    """A flyover that goes on next door gets the cross-section that deck_more in this section's facts.py gave it here (width, footpath, median, paint, railing), so that it does not change at the border. `f`: the neighbour's folder.
    The neighbour's ground keeps the old width until it is baked again; its bake then takes the new one from here by itself (deck_cross.py)."""
    if not (f / 'decks.json').exists(): return
    L = json.loads((f / 'decks.json').read_text()); R = json.loads((f / 'roads.json').read_text()); n = 0; wider = []
    for d in L:
        o = next((o for o in own if meets(o, d)), None)
        if not o or not says(o) or all(o.get(k) == d.get(k) for k in SECTION): continue
        if o['w'] > d['w'] + .3: wider.append(d['id'])
        n += 1; d.update({k: o[k] for k in SECTION if k in o})
        for e in d.get('edges', []): R['edges'][e]['w'] = roads['edges'][o['edge']]['w']; R['edges'][e]['lanes'] = roads['edges'][o['edge']]['lanes']
    if n: (f / 'decks.json').write_text(json.dumps(L, separators=(',', ':'), ensure_ascii=False)); (f / 'roads.json').write_text(json.dumps(R, separators=(',', ':'), ensure_ascii=False)); print(f'{f.name}: {n} flyovers go on with the cross-section they have here', *([f'- where they come down there, kerbs of the old width stand in the lane (node tests/ride-edges.ts): bake {f.name} from polys and publish it:', *wider] if wider else []))


def carry(was, now, L):
    """Shops and boards name their wall by its number and their place by a share of its length. A cut changes both: each goes to the wall that the old one became; what hung where the road is now is left out."""
    out = []
    for q in L:
        A, B = np.array(was[q['side'] % len(was)], float), np.array(was[(q['side'] + 1) % len(was)], float); D = B - A; l = np.hypot(*D); D /= l or 1; best = None
        for i in range(len(now)):
            a, b = np.array(now[i], float), np.array(now[(i + 1) % len(now)], float); d = b - a; m = np.hypot(*d)
            if m < .5 or d @ D < .97 * m or abs(D[0] * (a - A)[1] - D[1] * (a - A)[0]) > .7: continue
            s, e = (a - A) @ D, (b - A) @ D; o = min(e, l) - max(s, 0)
            if o > .5 and (not best or o > best[0]): best = o, i, s, e
        if not best: continue
        _, i, s, e = best; at = lambda t: (t * l - s) / (e - s); q = dict(q, side=i)
        if 'at' in q:
            if not .02 < at(q['at']) < .98: continue
            q['at'] = round(float(at(q['at'])), 3)
        if 'from' in q:
            u, v = max(at(q['from']), .5 / (e - s)), min(at(q['to']), 1 - .5 / (e - s))
            if (v - u) * (e - s) < 2: continue
            q['from'], q['to'] = round(float(u), 3), round(float(v), 3)
        out.append(q)
    return out


def whole(b, p, q, road):
    """The house b, once p, with what the lanes have left of it; None if that is no house any more."""
    for tol in (.18, .05, 0):       # tidying may not push a wall back into the lane
        n = lib.tidy(q, tol); n = n and lib.blunt(n); n = n and lib.on_grid(n)
        if not n or n.intersection(road.buffer(-.25)).area < LEAST: break
    q = n
    if not q or not q.is_valid or q.area < 15 or q.area < 30 and lib.width(q) < 2.75: return None
    q = shapely.geometry.polygon.orient(Polygon(q.exterior), 1. if p.exterior.is_ccw else -1.); was = b['p']; b = dict(b, p=[[round(float(v), 1) for v in c] for c in q.exterior.coords[:-1]])
    for k in ('shop', 'boards'):
        if b.get(k): b[k] = carry(was, b['p'], b[k])
        if k in b and not b[k]: del b[k]
    if b.get('holes'): b['holes'] = [h for h in b['holes'] if q.contains(Polygon(h))]
    if 'holes' in b and not b['holes']: del b['holes']
    return b


def main():
    f = Path(geo.ROOT, 'pipeline', geo.AREA, 'readings.json'); model = set(json.loads(f.read_text()).get('gone', [])) if f.exists() else set()
    T = lanes(); own = [json.loads((PUB / 'areas' / geo.AREA / n).read_text()) for n in ('decks.json', 'roads.json')]
    for a in geo.AREAS['areas']:
        f = (PUB if a['id'] == 'hitec' else PUB / 'areas' / a['id']) / 'buildings/all.json'
        if a['id'] == geo.AREA or not f.exists() or not box(*geo.borders(a)).intersects(BOX.buffer(80)): continue
        if a['id'] != 'hitec': decks(f.parent.parent, *own)
        L = json.loads(f.read_text()); out, cut, gone = [], 0, 0
        for b in L:
            p = Polygon(b['p'])
            if station(p) and b.get('lm') != 'metro-stations' or b['id'] in model: gone += 1; continue
            near = T.query(p, predicate='intersects') if p.intersects(BOX.buffer(-1)) or BOX.buffer(12).contains(p.representative_point()) else []
            road = shapely.union_all(T.geometries[near]) if len(near) else None
            if road is None or p.intersection(road.buffer(-.25)).area < LEAST: out.append(b); continue
            ps = sorted(lib.polys(p.difference(road)), key=lambda q: -q.area); parts = [whole(b, p, q, road) for q in ps[:1] + [q for q in ps[1:] if q.area >= PIECE]]; parts = [q for q in parts if q]
            if not parts: gone += 1; continue
            cut += 1; out += [q if k == 0 else dict(q, id=f"{b['id']}.{'bcdefghijklmnopqrstuvwxyz'[k - 1]}") for k, q in enumerate(parts)]; continue
        if (cut or gone) and a['id'] == 'hitec':       # its all.json is joined anew from these tiles by src/build/pack.mjs
            new = {b['id']: b for b in out}; old = {b['id'] for b in L}; more = {}
            for i in new:
                if i not in old: more.setdefault(i.rsplit('.', 1)[0], []).append(i)
            for t in f.parent.glob('t_*.json'):
                was = json.loads(t.read_text()); now = [q for b in was if b['id'] in new for q in (new[b['id']], *(new[i] for i in more.get(b['id'], [])))]
                if now != was: t.write_text('[' + ',\n'.join(json.dumps(b, separators=(',', ':'), ensure_ascii=False) for b in now) + ']')
        if cut or gone: f.write_text(json.dumps(out, separators=(',', ':'), ensure_ascii=False)); print(f"{a['id']}: {cut} houses cut back from the lanes, {gone} left out")
        if (cut or gone) and a['id'] != 'hitec': outlines.write(f.parent.parent)       # the map screen; HITEC City's shows the outlines of OpenStreetMap
    print('done')


if __name__ == '__main__': main()
