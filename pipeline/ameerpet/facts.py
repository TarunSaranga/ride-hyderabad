"""What is known of the roads, the metro and the flyovers of Ameerpet, Punjagutta and Somajiguda beyond OpenStreetMap's tags; read by pipeline/section/. Sources and how sure each is:
docs/research/areas/ameerpet.md; `guess:` marks what nobody measured."""

BLUE, RED = 'Hyderabad Metro Blue Line', 'Miyapur Red Line'      # as their pieces are called next door: the game makes one line of pieces of the same name

# The stations: both ends of the box along the middle of the tracks and the height of the slab under the rails.
# S.R. Nagar, Punjagutta, Madhura Nagar: OpenStreetMap's outlines (ways 635386185, 635386187, 635428051; 137 to 139 m). Ameerpet: solved from 24 street photos of 2018 to 2025 (+-3 m along the line, +-1 m across): one box of 145 m
# with the Red Line above the north-eastern carriageway, one storey higher than the Blue Line above the south-western one. Begumpet: ends solved from the drives of April 2019, June 2020 and July 2020 (+-4 m).
# Heights: Madhura Nagar and Punjagutta from the crown of the roof, 8.6 m over the slab (NASA's laser, 2 March 2023 and 8 September 2020). Ameerpet: undersides of the girders 12.1 and 17.9 m over the road at the
# south-eastern wall, 14.9 and 21 m at the north-western one (photos of 11 and 18 July 2020, scaled by the 19.5 m between the two lines, +-.7 m); the level itself is a guess, +-1.5 m, between the laser's readings on the Blue Line. S.R. Nagar: the box hangs 9.2 m over the road at its lower end and 6.6 m at the upper one, 8.98 m under the slab. Begumpet: level with the laser on the
# viaduct 60 m behind it.
METRO = {'grade': .04, 'leave': ('Metro',), 'turn': (RED,), 'stations': [
    ((5898.9, 165.1), (6006.1, 76.35), -9.7, BLUE), ((6494.0, 210.6), (6565.6, 337.0), -17.2, BLUE), ((7826.0, 103.5), (7885.5, -27.5), -19.7, BLUE),
    ((6198.0, -462.75), (6267.2, -343.95), -5.2, RED), ((6512.6, 203.7), (6584.0, 330.0), -11., RED), ((7202.7, 989.0), (7280.2, 1104.8), -13.9, RED)],
    # Where the Blue Line passes under the Red one, 60 m south of Ameerpet's box: both within the +-.5 m of the readings, so that a train with its wires has room
    'at': {BLUE: [((6614, 392), -17.8)], RED: [((6616, 381), -10.6)]},
    # Height of the slab over the street: underside of the girder in the clouds of points of 793 drives along the two lines (Mapillary, 2016 to 2026) and 2.1 m for the girder; +-.6 m
    'over': {
        BLUE: [((5760, 208), 10.5), ((5839, 202), 10.9), ((6105, 35), 14.7), ((6144, 42), 13.7), ((6183, 52), 13.3), ((6241, 68), 11.7), ((6308, 86), 10.5), ((6356, 99), 12.3), ((6413, 118), 13.1), ((6611, 391), 11.3), ((6662, 422), 11.2),
               ((6702, 427), 12.3), ((6760, 414), 12.7), ((6838, 398), 12.3), ((6957, 386), 12.3), ((7056, 370), 11.), ((7134, 350), 10.7), ((7232, 332), 10.9), ((7270, 319), 10.5), ((7302, 296), 10.1), ((7342, 251), 11.1), ((7413, 218), 10.6), ((7472, 226), 11.5),
               ((7547, 254), 12.7), ((7603, 276), 13.5), ((7641, 286), 14.1), ((7681, 284), 14.5), ((7718, 270), 12.7), ((7760, 232), 13.5), ((7826, 103), 16.), ((7886, -27), 19.), ((7914, -123), 19.7), ((7965, -376), 13.5), ((7998, -445), 9.7), ((8014, -458), 11.1), ((8076, -508), 10.7)],
        RED: [((7513, 1491), 13.9), ((7484, 1439), 14.7), ((7416, 1316), 16.1), ((7396, 1281), 16.5), ((7335, 1178), 16.3), ((7301, 1129), 16.5), ((7177, 947), 17.1), ((7125, 887), 14.7), ((7094, 862), 15.3), ((7062, 838), 15.), ((6951, 752), 13.9), ((6919, 728), 13.8),
              ((6806, 615), 14.5), ((6754, 554), 15.1), ((6729, 524), 15.9), ((6703, 493), 14.9), ((6652, 431), 14.6), ((6466, 123), 18.1), ((6456, 106), 17.1), ((6420, 35), 16.5), ((6405, -2), 15.5), ((6360, -114), 16.7),
              ((6275, -316), 16.1), ((6180, -492), 16.5), ((6170, -510), 15.3), ((6142, -563), 13.9), ((6123, -598), 11.1), ((6106, -634), 10.3), ((6079, -687), 9.9), ((6045, -737), 10.3)]}}
OVERHEAD = (635386185, 635386187, 635428051)      # outlines of stations over the road are no houses: the carriageways keep their width under them


def survey():
    """NASA ICESat-2 on the viaducts and flyovers (pipeline/section/laser.py): x, z, height, weight. The highest strip on a viaduct is its parapet, .6 m over the slab (guess, as in the main area).
    Left out: -10.2 at (5753, 207), because Yousufguda's end of the line stands at 4.3 and no line falls by more than 4 in 100."""
    V = [(5822.5, 207.4, -10.1), (6950.6, 386.7, -18.9), (7515.6, 242.5, -19.45), (7914., -123.1, -19.9), (7965.4, -375.7, -27.5), (7418.8, 1321.9, -19.4)]
    # The flyover at Punjagutta on four days: the carriageway that goes on to Raj Bhavan Road is still up there, the one that comes from Greenlands Road is on its ramp (places moved to the outer sides, so that each finds its own).
    # Weight 900: no measurement. Both flyovers go on 6 to 7 m over the street between their two crossings (street photos of 2020 and 2025, 1 m of clearance more or less); without it they would dip to the street there
    return [('Hyderabad Metro', x, z, y, 2500.) for x, z, y in V] + [('Punjagutta Flyover', 7447., 1117., -27.8, 2500.), ('Punjagutta Flyover', 7436., 1083., -30.1, 2500.), *[('Punjagutta Flyover', *q, 900.) for q in ((7609., 1021., -26.4), (7540., 1041., -27.1), (7480., 1064., -27.6))], *[('Begumpet Railway Flyover', *q, 900.) for q in ((7730., 215.5, -28.2), (7763., 147.5, -29.3), (7797., 80.5, -29.9))],
        # The carriageway beside the station comes up out of the street under it (street photos of June and July 2020, +-1 m); places moved towards the station, so that only this one finds them
        *[('Begumpet Railway Flyover', *q, 900.) for q in ((7811., 122., -35.3), (7829.6, 81., -33.5), (7850.3, 35.5, -32.), (7868.9, -5.5, -31.))],
        ('Begumpet Railway Flyover', 7910.2, -163., -30., 2500.), ('Begumpet Railway Flyover', 7906.3, -204.4, -31.07, 2500.)]


# Streets under the viaducts: height of the slab by laser less its height over the street on the photos; at Madhura Nagar and Punjagutta the laser met the street itself
def ground(): return [(5822., 207., -20.8), (5950., 60., -24.1), (5961., 140., -23.), (6950., 387., -31.2), (6578.5, 341.7, -30.9), (6539., 272., -32.2), (6499.8, 202.4, -33.4), (7515., 242., -31.9), (7418., 1325., -35.9), (7241., 1047., -31.1), (7437., 1130., -35.3), (7998., -445., -38.), (8076., -508., -38.4)]


# The railway from Borabanda to Secunderabad: laser on five days between Balkampet and Begumpet (-34.4 to -34.1, stones), elsewhere .4 to 1.8 m over the bare ground, falling by no more than 1 in 95; under the flyover 7 m below its laser height.
# guess: the heights away from the laser, +-1 m
RAIL = [((7394, -767), -31.1), ((7446, -646), -32.), ((7520, -461), -33.1), ((7583, -340), -34.2), ((7760, -157), -36.6), ((7890, -87), -37.8), ((7986, -63), -38.5), ((8144, -36), -40.1), ((8292, -3), -40.6)]

LAKES = {'water 11323112': -36.7}      # laser on five days, 2022 to 2026: -36.66 to -36.80

_BANJARA = {f'banjara hills road number {k}': f'Banjara Hills Road No. {k}' for k in range(1, 15)}
_SIDD = {f'siddartha nagar road number {k}': f'Siddhartha Nagar Road No. {k}' for k in range(1, 5)}
_CROSS = {f'crossroad {k}': f'Cross Road {k}' for k in range(1, 10)}
NAMES = {**_BANJARA, **_SIDD, **_CROSS, 'ameerpet road - panjagutta main road': 'Ameerpet–Punjagutta Main Road', 'somajiguda road - panjagutta main road': 'Punjagutta–Somajiguda Main Road', 'mumbai highway': 'Mumbai Highway · NH 65',
         '16th ln': '16th Lane', 'bk guda rd': 'BK Guda Road', 'bapunagar road': 'Bapu Nagar Road', 'brahmanvadi street number 1': 'Brahmanwadi Street No. 1', 'brahmanwadi street number 1': 'Brahmanwadi Street No. 1', 'durganagar park road': 'Durga Nagar Park Road',
         'jayaprakashnagar': 'Jayaprakash Nagar', 'new science collage lane': 'New Science College Lane', 'pallaviapts road': 'Pallavi Apartments Road', 'prasant nagar colony road': 'Prashant Nagar Colony Road', 'dharamkaran road': 'Dharam Karan Road',
         'shamkaran road': 'Shyam Karan Road', 'shamkaran extn': 'Shyam Karan Road', 'shyam karan road': 'Shyam Karan Road', 'sbi colony road': 'SBI Colony Road', 'saibaba temple road': 'Sai Baba Temple Road', 'royal pavilion apartments': '', 'yousufguda main road': 'Yousufguda Main Road',
         'yousufguda  main road': 'Yousufguda Main Road', 'balkampet road': 'Balkampet Road', 'parallel rail road': 'Parallel Rail Road'}

STATION = {1480581787, 1480581788, 1349022851}      # foot bridges that belong to stations: src/landmarks/metro-stations draws them


def shape(E, pos, split, c):
    """The roads under the metro. On the street photos of 2018 to 2026 the piers stand in the divider, except where both lines run side by side at Ameerpet: there the north-eastern carriageway lies under the Red Line and the
    south-western one under the Blue Line, with a row of columns between them. OpenStreetMap's carriageways lie up to 9 m beside that. Widths from lanes counted on photos, +-.7 m."""
    import numpy as np
    import shapely
    from shapely import LineString, Point
    from section.metro import _stations, _straight, _tracks
    from section.viaduct import around, soft
    n = len(E); E[:] = [e for e in E if e.get('given') or not STATION & set(e['ways'])]; c('foot bridges left to the stations:', n - len(E))
    for e in E:
        if not e.get('given'): e['name'] = NAMES.get(' '.join((e['name'] or '').lower().split()), e['name'])
    L = {}
    for name, p in _tracks():
        for a, b, _ in _stations(METRO, name): p = _straight(p, a, b)
        L[name] = max(L.get(name, LineString(p)), LineString(p), key=lambda l: l.length)
    r, b = L[RED], L[BLUE]; at = lambda l, x, z: l.project(Point(x, z)); R = lambda x, z, *v: (at(r, x, z), *v)
    around(E, pos, c, r, [dict(names=('Punjagutta–Somajiguda Main Road', 'Punjagutta Junction', 'Ameerpet–Punjagutta Main Road', 'Sanjeeva Reddy Nagar Main Road', 'Mumbai Highway · NH 65'), on=(0, r.length), border=True, fix=True, aside=[
        R(7545, 1550, -6.4, 6.4, 10., 3), R(7340, 1186, -6.8, 6.6, 10.6, 3), R(7285, 1107, -9., 6.6, 10.6, 3), R(7200, 984, -9., 6.8, 10.6, 3), R(7140, 902, -7.4, 7.4, 10.8, 3), R(6720, 512, -7., 7., 10.4, 3), R(6660, 441, -7.4, 7.4, 10.6, 3),
        R(6600, 354, -17.6, -1.8, 12., 4), R(6580, 322, -18.4, -2.6, 12.6, 4), R(6510, 200, -18.4, -2.6, 12.6, 4), R(6470, 131, -15.4, .8, 12., 4), R(6432, 60, -11., 6., 12., 4), R(6395, -27, -8.8, 8.8, 12.6, 4), R(6110, -624, -8.8, 8.8, 12.6, 4), R(6079, -687, -10.4, 9.6, 12.6, 4),
        R(6005, -802, -10.4, 9.6, 12.6, 4)])])
    around(E, pos, c, b, [
        dict(names=('Yousufguda Main Road',), on=(at(b, 5360, 161), at(b, 5856, 194)), aside=5.2, w=7.2, lanes=2, fade=25.),
        dict(names=('Yousufguda Main Road',), on=(at(b, 6070, 37), at(b, 6418, 121)), aside=5.4, w=7.4, lanes=2, fade=25.),
        dict(names=('Ameerpet Road',), on=(at(b, 6690, 427), at(b, 7655, 287)), aside=5.6, w=7.8, lanes=2, fade=30.),
        dict(names=('Sardar Patel Road',), on=(at(b, 7992, -436), at(b, 8250, -648)), aside=7.8, w=10.8, lanes=3, fade=30., border=True)])
    # Beside Begumpet station the flyover's three carriageways lie up to 3.5 m further from the piers than on the map, and the slip road has two lanes (street photos of April 2019 to July 2020, +-1 m)
    m = np.array((7855.75, 38.)); u = np.array((59.5, -131.)) / np.hypot(59.5, 131.); out = np.array([u[1], -u[0]]); n = 0      # `out`: to the west, away from the station
    for e in E:
        if e.get('given') or not e['bridge'] or e['name'] != 'Begumpet Railway Flyover': continue
        p = shapely.get_coordinates(LineString(e['p']).segmentize(5.)); s = (p - m) @ u; t = soft((90 - np.abs(s)) / 40); v = (p - m) @ out
        if t.max() < .5: continue
        slip = e['cls'] == 'link'; by = 2.3 if slip else 3.5 if v[t > .9].mean() < 18 else 3.; e['p'] = p + out * (by * t)[:, None]; n += 1
        if slip: e.update(w=5.5, w0=5.5, lanes=2)
    c('carriageways of Begumpet flyover moved beside the station:', n)
    return E
