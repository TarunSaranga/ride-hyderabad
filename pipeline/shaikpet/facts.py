"""What is known of Shaikpet's roads beyond OpenStreetMap. Ways are OpenStreetMap's numbers; `guess:` marks what nobody has measured."""
from shapely import LineString

# A lane runs along the border itself (z 2435). West of x 2230 HITEC City has its ground beside it, 1 to 1.5 m lower than the open elevation model; east of it nobody has built
# yet, and the lane jumped by that step within 7 m. guess: it falls evenly from HITEC City's last height to the corner of Road No. 79. Its western end climbs HITEC City's slope, 13 in 100.
LANE, STEP, DOWN = 348677327, (2229.4, 30.47), .026
WAYS = {LANE: dict(grade=.13)}

def known(E):
    """Heights of roads that were set: (edge, metres along it, height, weight)."""
    out = []
    for i, e in enumerate(E):
        if LANE not in e['ways'] or e.get('given'): continue
        l = LineString(e['p'])
        for k in range(int(l.length // 3) + 1):
            x = l.interpolate(k * 3).x
            if x > STEP[0]: out.append((i, k * 3., STEP[1] - (x - STEP[0]) * DOWN, 60.))
    return out
