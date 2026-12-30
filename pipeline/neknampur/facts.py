"""What is known of the ground, the water and the roads of Neknampur, Ibrahim Bagh and Bairagiguda; read by pipeline/section/roads.py, level.py and terrain_dem.py. Ways are OpenStreetMap's numbers,
points are metres on the map, heights the game's (metres above sea less 560). `guess:` marks what nobody measured. Sources: docs/research/areas/neknampur.md."""
from geo import *
import shapely
from shapely import LineString

# Pedda Cheruvu, the larger half of Neknampur Lake. Laser by day (NASA ICESat-2, ground_points.csv): -43.85 on 7 August 2020 and -43.80 on 26 January 2026; -40.9 only after the rains of 2018, when it was full.
# On 13 December 2026 the lake is empty and dug out, with lorry tracks across its bed; on 7 April 2026 it had open water in its southern half, which is what stands here.
LAKES = {'Pedda Cheruvu': -43.85}
WATER_DAY = {'Pedda Cheruvu': '2026-04-07'}

# The Musi, on OpenStreetMap's line: a channel of some 10 m between reeds and water hyacinth (satellite pictures of April and December 2026). Lowest laser points beside the line, 2018 to 2026:
# -54.4 at x -2190, -54.5 at -1915, -55.1 below the bridge at -1789, -56.1 at -820, -56.5 at -615, -57.2 at -505, -59.4 at -371, -60.2 from -110 to 225. guess: level pools between them, with the falls where the points jump
MUSI, MUSI_W = (27935408, 152700200), 5.5
POOLS = [(-2196., -1990., -54.4), (-1980., -1806., -54.6), (-1772., -1450., -55.1), (-1438., -1120., -55.5), (-1108., -830., -55.9), (-818., -600., -56.4), (-588., -440., -57.2), (-428., -300., -59.3), (-288., 240., -60.2), (252., 520., -60.9), (532., 745., -61.6)]

MAIN = 'Gandipet Road'
SPELL = {'Alkapur Main road': 'Alkapur Main Road', 'Road no 25': 'Road No. 25', 'Gandhamguda road': 'Gandhamguda Road', 'Bairagiguda road': 'Bairagiguda Road', 'Caterpillar road': 'Caterpillar Road', 'Bay Hills road': 'Bay Hills Road', 'Hallmark Skyrena road': 'Hallmark Skyrena Road',
         'Go green colony road': 'Go Green Colony Road', 'Road No 1': 'Road No. 1', 'Road Number 1': 'Road No. 1', 'Road Number 24': 'Road No. 24', 'Road Number 30': 'Road No. 30', 'Ibrahim Bagh road': 'Ibrahim Bagh Road', 'Ibrahimbagh Road': 'Ibrahim Bagh Road'}


# Two lanes with an edge line and a strip of sand on each side of a divider, which is paved with red blocks and carries the lamps (street photos of June 2020). The map has the middles of the carriageways 9.4 to 9.7 m apart.
# guess: 7.9 m a side as in Narsingi, 1.8 m for the divider
TWIN = [dict(names=(MAIN,), w=7.9, lanes=2, median=1.8)]


def shape(E, pos, split, c):
    for e in E:
        if e.get('given'): continue
        e['name'] = SPELL.get(e['name'], e['name'])
        if e['cls'] == 'primary' and not e['name']: e['name'] = MAIN      # Narsingi's part of the same road has this name on the map
    from section.dual import spread
    return spread(E, pos, c, TWIN)


def water():
    """The river, which OpenStreetMap has as a line only; called by terrain_dem.py."""
    L = [LineString(way_xz(e)) for e in load_osm('land') if e['id'] in MUSI]; out = []; here = shapely.box(PX0, PZ0, PX1, PZ1).buffer(40)
    for a, b, y in POOLS:
        g = shapely.union_all([l.buffer(MUSI_W) for l in L]).intersection(shapely.box(a, PZ0, b, PZ1)).intersection(here); g = max(getattr(g, 'geoms', [g]), key=lambda v: v.area).simplify(.3); out.append(dict(name='Musi River', y=y, raw=y, bank=y, poly=g, bed=g, firm=True))
    return out


# The two rocks with the monuments. Radar maps smooth such hills and hold the walls and the shrubs for ground, so each gets a lid: the ground outside the terraces, whose walls the landmarks draw.
# Taramati Baradari: the terrace lies at -30.6 (street photos of June 2020 solved together: src/landmarks/taramati-baradari), the gallery in its northern side stands on about -35.6.
# Premamati Mosque: radar and one photo of March 2026 (Wikimedia Commons, looked at only) agree best with a terrace at -30.6 whose arcade stands on -35.3. guess: both to 3 m
TARA, PREMA = (-513.4, 6848.0, 4.3), (-341.2, 6464.6, 4.6)      # middle and turn of the terraces, 44.5 and 43.6 m square


def _sides(X, Z, at):
    """Metres east and south of the middle of a terrace, along its own sides."""
    a = np.radians(at[2]); c, s = np.cos(a), np.sin(a); x, z = X - at[0], Z - at[1]; return x * c + z * s, z * c - x * s


def hill(X, Z, bare, raw):
    """The common step's smooth sheet cuts both hills off: near them the radar map stands, without the walls and without 3.5 m of shrubs where they cover the slope."""
    from scipy.ndimage import gaussian_filter
    out = bare.copy(); r = gaussian_filter(raw, .7); fade = lambda d, a, b: (lambda t: t * t * (3 - 2 * t))(np.clip((b - d) / (b - a), 0, 1))
    u, v = _sides(X, Z, TARA); lid = -34.1 - 1.7 * np.clip((-v - 17) / 5, 0, 1)      # lowest before the gallery in its northern side
    out += np.maximum(np.minimum(r, lid) - bare, 0) * fade(np.hypot(X - TARA[0], Z - TARA[1]), 62., 120.)
    u, v = _sides(X, Z, PREMA); t = np.maximum(np.clip((u + 17) / 20, 0, 1) * np.clip((v + 23) / 12, 0, 1), np.clip((v - 18) / 9, 0, 1)); lid = -35.3 + 4.2 * t      # low at its north and west side, where the arcade shows; the hill goes on behind it
    d = np.hypot(X - PREMA[0], Z - PREMA[1]); w = fade(d, 75., 150.); return out + (np.minimum(np.maximum(np.minimum(r - 3.5, lid), np.minimum(bare, lid)), 0) - out) * w


# The bridge over the Musi (way 431916196): one laser point on its deck, -51.75, 3.3 m over the water. guess: level from end to end
DECK, BRIDGE = -51.75, 431916196


def known(E):
    """Heights of the lane at both its ends: (edge, metres along it, height, weight)."""
    out = []
    for i, e in enumerate(E):
        if e.get('given') or e['bridge'] or e['tunnel'] or e['cls'] == 'foot': continue
        s = cum(e['p']); out += [(i, float(s[k]), DECK, 60.) for q in ((-1800.2, 6718.3), (-1788.8, 6669.6)) for k in np.flatnonzero(np.hypot(*(np.asarray(e['p']) - q).T) < 7)]
    return out


def pins(E, e, p):
    """The deck itself: (sample, share of the way to the next one, height, weight)."""
    return [(k, 0., DECK, 2500.) for k in range(len(p) - 1)] if BRIDGE in e['ways'] else []
