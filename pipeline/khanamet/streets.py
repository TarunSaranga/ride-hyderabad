"""Street furniture and plants of Khanamet: the common rules (pipeline/section/streets.py), and what pictures from the street show of KPHB Road's flyover (KartaView, credits in
docs/research/areas/khanamet.md): big clay pots with shrubs and lamps along its median, a vegetable market under it.   HYD_AREA=khanamet data/.venv/bin/python pipeline/khanamet/streets.py"""
import json, math, os, sys
from pathlib import Path
os.environ.setdefault('HYD_AREA', 'khanamet'); sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import numpy as np
from shapely import LineString, Point
from geo import WORLD
from khanamet import rail
from section import streets
from town import PLANTS, Town, sample


def middle():
    """The line between the two halves of KPHB Road's flyover, with the height of its floor."""
    a, b = ([(p[0], p[2], p[1]) for p in d['pts']] for d in json.loads(Path(WORLD, 'decks.json').read_text()) if d['name'] == 'KPHB Road'); la, lb = LineString([p[:2] for p in a]), LineString([p[:2] for p in b])
    s = np.concatenate([[0], np.cumsum([math.dist(p[:2], q[:2]) for p, q in zip(a, a[1:])])]); pts = [((q := la.interpolate(t)), lb.interpolate(lb.project(q))) for t in np.arange(1, la.length, 3.)]
    return LineString([((q.x + r.x) / 2, (q.y + r.y) / 2) for q, r in pts]), lambda x, z: float(np.interp(la.project(Point(x, z)), s, [p[2] for p in a]))


class Khanamet(Town):
    def __init__(self, *a):
        super().__init__(*a); own = [rail.pad(-6, 84, 6, 54), rail.pad(-133, 402, -6, 7), rail.pad(-133, 402, -28, -16), rail.pad(68, 140, 0, 15), rail.pad(14, 140, -35, -24), rail.pad(48, 84, -46, -24), Point(-667, -3546).buffer(17)]; self.clear += own; self.bare += own      # HITEC City station, the island of HITEX's tusks

    def write_props(self):
        line, floor = middle(); pots = lamps = 0; rng = np.random.default_rng(3650)
        for k, s in enumerate(np.arange(2., line.length - 1, 3.1)):      # guess: one lamp in 28 m, single pots
            x, z, h = sample(line, s); y = floor(x, z) + .3
            if k % 9 == 4: self.put('lamp_twin', x, y, z, h, tint=0); lamps += 1
            else: self.lift[len(self.plants)] = y; self.plants.append((x, z, PLANTS['potcroton'][0], 0, float(rng.uniform(1.1, 1.5)), True)); pots += 1
        here = line.project(Point(434, -3650)); n = 0
        for i, kind in enumerate(['banana_table', 'fruit_cart', 'fruit_cart', 'umbrella_stand', 'fruit_cart', 'flower_stall', 'banana_table', 'fruit_cart', 'umbrella_stand', 'coconut_cart']):      # guess: which stall stands where
            x, z, h = sample(line, here + (i - 5) * 7.); n += bool(self.add(kind, x, z, h + (90 if i % 2 else -90), 1.65))
        print('  KPHB Road flyover: pots', pots, 'lamps', lamps, 'stalls under it', n, flush=True); super().write_props()


if __name__ == '__main__': streets.Town = Khanamet; streets.main()
