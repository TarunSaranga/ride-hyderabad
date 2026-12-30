"""What was seen of the buildings of Miyapur north and Bachupally road: towers, fronts, shop boards. Writes towers.json, readings.json and boards.json, read by pipeline/section/buildings.py.

    data/.venv/bin/python pipeline/bachupally/seen.py        (after a bake: boards are put on the walls of buildings/all.json)

Photographs of Mapillary (CC BY-SA 4.0), looked at only: a drive up Bachupally Road and along High Tension Line Road of 13 June 2025, drives through Mayuri Nagar of 19 July 2026, a drive by night of
24 October 2024, older ones of 2018 to 2020. Numbers in the text are photo ids. Places and shapes of what stands far from a road: the height map of mid 2023 and the satellite picture of 13 December 2026.
`guess:` marks what nobody saw. How sure each thing is stands in docs/research/areas/bachupally.md."""
import json, math, sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from miyapur import highrise as hr
from miyapur.highrise import BLACK, DARK, ROOF, WHITE, bal, at, flats, rig, wall, z

HERE = Path(__file__).parent; ROOT = HERE.parents[1]
EV = lambda h='estimated from the height map of 2023', f='estimated', s='estimated: rhythm guessed, colours seen', c='seen': dict(height=h, floors=f, sides=s, colours=c, roof='estimated')
UNSEEN = EV(s='guess', c='guess')
T, OUT, GONE, B = {}, {}, [], {}

def tower(i, name, h, lv, r, ev, p=None, **o):
    T[i] = dict(dict(name=name) if name else {}, h=h, floors=lv, **{**r, 'detail': 24, 'evidence': ev, **o})
    if p: OUT[i] = p

# ---- Towers that Miyapur drew as its horizon, with outlines measured there on aerial pictures of December 2026 ------------------------------------------------
for i, name in (('w1597432297', 'Candeur Twins'), ('w1597432298', 'Candeur Twins'), ('w1597432294', 'NYLA by Team4'), ('w1597595656', 'NYLA by Team4'), ('w1597595657', 'NYLA by Team4')):
    q = hr.BEYOND[i]; tower(i, name, q['h'], q['lv'], q['make'](dict(id=i, p=q['p'])), q['evidence'], q['p'])
GONE.append(hr.OLD)
for i, q in hr.club().items(): tower(i, q.get('name'), q['h'], q['lv'], q['make'](dict(id=i, p=q['p'], turn=q['turn'])), q['evidence'], [[round(a, 1), round(b, 1)] for a, b in q['p']])
tower('w355877826', 'SMR Vinay City', 38.1, 12, flats(dict(id=''), '#b3a188', '#7d674d'), hr.LESS)
for i, roof in (('w355877900', ('lift', 'solar', 'tank')), ('w1446745388', ('lift', 'tank')), ('w1446745389', ('lift', 'solar', 'tank'))): tower(i, "Lakshmi's Emperia", 36, 11, flats(dict(id=''), '#cfc6b7', '#6f6050', roof=roof), hr.TOLD)
tower('w355877834', 'Buddhas Virtue Heights', 33.5, 10, flats(dict(id=''), '#cfac55', '#e2dfd6'), dict(hr.TOLD, colours='yellow and white: 1210439877074760, 13 June 2025'))

# ---- Landmark Towers: nine floors round a three-cornered court; white, with red strips from the ground to the roof (9946888165360329, 960933902526070) --------
RED = '#a63a36'
def landmark(**o): r = flats(dict(id=''), '#e4e3e0', RED, roof=('lift', 'tank')); r['crown'] = dict(type='parapet', h=1.5, col='#e4e3e0'); return {**r, **o}
GONE.append('r5313641'); LT = EV(h='height map of 2023', f='counted', c='seen')
SIGN = [dict(text="NAMAHA'S", side='west', at='roof', h=1.9, col='#b3342e', lit=True, u=.16), dict(text='LANDMARK TOWERS', side='south', at='roof', h=1.7, col='#3f9ab0', lit=True, u=.22)]
tower('s-landmark-w', 'Landmark Towers', 31, 9, landmark(signs=SIGN), LT, [[-2161.9, -7634.0], [-2147.5, -7634.6], [-2146.5, -7561], [-2158.6, -7560.3]])
tower('s-landmark-n', 'Landmark Towers', 31, 9, landmark(), LT, [[-2147.3, -7631.8], [-2123.4, -7627.8], [-2110.9, -7623.7], [-2097.9, -7619.2], [-2088.6, -7613.2], [-2086.4, -7602.8], [-2099, -7602.6], [-2104, -7611.5], [-2147, -7618]])
tower('s-landmark-s', 'Landmark Towers', 31, 9, landmark(), LT, [[-2086.2, -7602.2], [-2084.9, -7594.8], [-2096.2, -7587.8], [-2109.3, -7579.8], [-2121.9, -7574.9], [-2135.2, -7567.8], [-2146.4, -7564], [-2146.6, -7577], [-2130, -7583], [-2113, -7591], [-2101, -7602]])

# ---- ARIA by Team4 Life Spaces: the map shows three towers of 48 floors, but they are only planned. In June 2025 a board said "Coming soon" (1186481493230929), the work was registered to begin on 1 January
# 2026 and to end in May 2031 (squareyards.com, read 29 December 2026), and on the satellite picture of 13 December 2026 the three feet are dark pits in a cleared field.
# guess: the first two floors of raw concrete in the pits and one tower crane at each.
PIT = {'w355891553': [[-2184, -7733], [-2142, -7735.5], [-2134, -7679], [-2176, -7672]], 'w355891634': [[-2118, -7679.5], [-2065, -7686.5], [-2059.5, -7650.5], [-2114.8, -7644.2]], 'w1597601307': [[-2089, -7768.6], [-2049.6, -7771], [-2042.2, -7703.6], [-2081, -7698.8]]}
for (i, p), m in zip(PIT.items(), ([-2128, -7712], [-2056, -7692], [-2094, -7735])):
    r = dict(state='construction', clad=0., sides=dict(all=dict(sys='frame', bay=5.2, col='#a7a49c')), ground=dict(h=4.2, face='stilt', bare=True), crown=dict(type='flat'), roof=[], night=dict(lit=.02), masts=[dict(at=m, top=66, jib=46)])
    tower(i, 'ARIA by Team4 (being built)', 7.6, 2, r, EV(h='guess', f='guess', s='guess', c='guess'), p); B[i] = dict(use='site', style='site_net')

# ---- The long twelve-storey blocks west of Bachupally Road at the turning to Ameenpur, cream with brown bays (2778878392300309); the height map shows them whole in 2023 -------
CREAMY = lambda: flats(dict(id=''), '#d3c4ab', '#9a7f63', roof=('lift', 'solar', 'tank'))
for i, h, lv in (('s-2966x-9392', 41.9, 13), ('s-3012x-9472', 41.6, 13), ('s-3039x-9422', 41, 13), ('s-3086x-9425', 34.3, 10)): tower(i, '', h, lv, CREAMY(), EV(h='height map of 2023'))

# In front of them a house for shops and offices, ochre with pilasters, gables and tall slots of glass; six rows of windows over a floor of round arches. Its plaster was nearly done in June 2025
# (617368660700976, 2778878392300309). Its place: two bearings on these pictures, good to about 8 m; the plot was empty in 2023. guess: how deep it is and what its back looks like.
OCHRE, PIL, TRIM = '#cfa15c', '#b98544', '#e9e4d8'
def ochre():
    glass = lambda a, b: z(a, b, '#4d6a80', sys='curtain', tint='#54758c', bay=.95, mirror=.35, d=.1)
    pane = lambda a, n: [z(a, a + 2.6 * n + 1, OCHRE, *[(a + 1.8 + 2.6 * k, 1.5, 'w') for k in range(n)], surround=TRIM)]
    front = [*pane(0, 1), z(3.6, 5.2, PIL, d=.35), glass(5.2, 7.6), z(7.6, 9.2, PIL, d=.35), *pane(9.2, 3), z(18, 18.9, PIL, d=.35), glass(18.9, 24.1), z(24.1, 25, PIL, d=.35), *pane(25, 3), z(33.8, 35.2, PIL, d=.35), glass(35.2, 37.4), z(37.4, 38.8, PIL, d=.35), z(38.8, 40, OCHRE)]
    side = [z(0, 1, PIL, d=.3), *pane(1, 4), z(12.4, 14, PIL, d=.3)]
    f = wall(40, front); s = wall(14, side)
    for q in (f, s): q.update(col=OCHRE, trim=TRIM, win=[1.5, 1.6, .9])
    return dict(sides=dict(all=s, east=f, west=f), ground=dict(h=5, face='stilt', col='#8f8d89', bare=True), crown=dict(type='parapet', h=2.4, col=PIL), roof=['lift', 'tank'], roofCol=ROOF, far='storeys', night=dict(lit=.12), pavilions=[dict(side='east', at=[2.4, 17.5, 32.3], w=8.4, h=3, col='#b3a68f')])
tower('s-2905x-9446', '', 28.5, 7, ochre(), EV(h='estimated from two photographs', f='counted', s='read off two photographs'), [[-2889, -9431.5], [-2908.5, -9466], [-2917, -9461], [-2901, -9424.5]])

# ---- Fortune Green Homes Mayura and Krishnaja Hills side, Mayuri Nagar's large blocks --------------------------------------------------------------------------------------------
for i, h, lv in (('s-2752x-9219', 34.2, 10), ('s-2686x-9208', 29.2, 9)): tower(i, 'Fortune Green Homes Mayura', h, lv, flats(dict(id=''), '#ddd8cc', '#a49a8c', roof=('lift', 'solar', 'tank')), {**UNSEEN, 'name': 'open list of places'})
# Pinkish grey with paler bands and brown frames on the roof (1235239678181389, 1027654030000787)
def mauve(): r = flats(dict(id=''), '#b7a7a2', '#8a7772', roof=('lift', 'tank')); r['crown'] = dict(type='frame', h=2.6, col='#5e4742'); return r
for i in ('w355891415', 'w355877832'): tower(i, '', 28.3, 9, mauve(), EV(h='height map of 2023'))
# Cream towers behind the gate with its name, and grey-white end walls with brownish panels (1820946988668298, 981952971566342)
DHIVYA = {'w355915369': (32, 9), 'w355915457': (32.6, 9), 'w355916935': (32.4, 9), 's-1747x-8431': (28.7, 9), 's-1709x-8468': (31.5, 9), 's-1673x-8467': (29.8, 9), 's-1713x-8394': (29.1, 9), 's-1678x-8393': (31.2, 9), 's-1639x-8444': (29.6, 9), 's-1599x-8447': (29.5, 9), 's-1564x-8480': (31.9, 9)}
for k, (i, (h, lv)) in enumerate(DHIVYA.items()): tower(i, 'Dhivya Shree Shakthi', h, lv, flats(dict(id=''), ('#d9d1c2', '#cfcac0')[k % 2], '#a3978b', roof=('lift', 'tank', 'solar')[:2 + k % 2]), EV(h='height map of 2023'))
for i, h in (('w355877946', 31.5), ('w355891413', 31.3), ('w591726493', 31.3), ('w355877821', 29.5), ('w355877823', 28.6), ('w591726494', 28.4)): tower(i, 'ARK Towers', h, 9, flats(dict(id=''), '#ded8cb', '#a08c78', roof=('lift', 'tank')), {**UNSEEN, 'floors': 'mapped for one block'})
for i, h in (('w355663150', 46.4), ('w355662519', 45.3), ('w355663165', 45), ('w355663137', 44.9), ('w355663138', 44.8), ('w355663148', 44.3), ('w355663223', 44.1), ('w355663161', 43.2), ('w355663136', 41.7), ('w355663225', 41.3)):
    tower(i, 'Hill County', h, 13, flats(dict(id=''), '#e0d6c4', '#b08a6a', roof=('lift', 'tank')), {**UNSEEN, 'height': 'height map of 2023, one roof by laser'})

# ---- Two fronts at the crossing of Bachupally Road and High Tension Line Road ------------------------------------------------------------------------------------------------------------
def bold(c1, c2, c3):
    """Blue, white, red and orange fields with balconies (Mapillary, High Tension Line Road, 19 July 2026)."""
    W = [z(0, 3, c1), z(3, 7, '#e6e5e1', (5, 1.6, 'w')), bal(7, 11, c1, edge='#e6e5e1'), z(11, 13, c2), z(13, 17, '#e6e5e1', (15, 1.6, 'w')), z(17, 20, c1), bal(20, 24, c2, edge=c1), z(24, 28, c3, (26, 1.6, 'w')), z(28, 30, '#e6e5e1')]
    q = wall(30, W); q.update(col='#e6e5e1', win=[1.6, 1.4, .9]); return dict(sides=dict(all=q), ground=dict(h=3.4, face='stilt', bare=True), crown=dict(type='parapet', h=1.2, col='#e6e5e1'), balcony=dict(every=1, deep=1.2, rail='wall', col='#e6e5e1'), roof=['tank', 'lift'], roofCol='#a9a59c', far='storeys', night=dict(lit=.32))
tower('vbd8438469f', '', 20.6, 6, bold('#3767ad', '#a03a38', '#dc8a3c'), EV(f='counted', s='read off one photograph'))
B['vbd8438469f'] = dict(use='apartments', style='apt_balcony')

# {id: (use, style, paint, floors or None, look)}; colours are the nearest of the building kit
A, S, H = ('apartments', 'apt_balcony'), ('shop', 'mixed_shop'), ('house', 'house')
def say(kind, col, lv, ids, look=None):
    for i in ids.split(): B[i] = {**dict(use=kind[0], style=kind[1], col=col), **({'lv': lv} if lv else {}), **({'look': look} if look else {})}
say(A, 6, 5, 'w356176508 w356177756 w356192109 w356192110 w356192111 w356192112 w356192113 w356192115 w356192117 w356192118 w356192119 w356192120 w356192121 w356192122 w356192123 w356192124 w356204777 w356204780')      # Kendriya Vihar: plain white slabs
say(A, 6, 5, 'vbc053454bc w355891445 w355891461 v1d78416407 vddce7b0de3 v9af235b6ec v512a6a2502 vc3ed55d17c'); say(A, 6, 4, 'v702d59a265 v7b561fd62b v0b62904584'); say(A, 6, None, 'w355891454 w355891600 v954cb589c0 v90765988c5')
say(A, 2, 6, 'w355891571'); say(A, 2, None, 'w355876019 w355876085 w355891495 vbf4e84b995 v38722e22bd'); say(A, 3, None, 'v5168235692 vca8940197d'); say(A, 0, None, 'veb3acc8927 v5dfd0225a5'); say(A, 4, None, 'w355891741 v5bdb503e1a w355958630'); say(A, 7, None, 'vb4beb6f15e')
say(('apartments', 'apt_tower'), 2, None, 'v7a324da1fd v485ebf3203'); say(('apartments', 'apt_tower'), 1, None, 'v8d54fefaac')
say(S, 1, None, 'v415c6e4bf6 v7006aaf180 w355891727', 'shop_paint'); say(S, 0, None, 'v802c9f2730', 'shop_paint'); say(S, 4, 5, 'w355877836'); say(S, 4, None, 'v973ebf6ea5')
say(S, 3, None, 'v47832273d6 v46efc3616f v2ebae61f83 w355642130'); say(S, 6, None, 'w355877882 w355875996'); say(S, 0, None, 'w355877921 veb9f769f7f'); say(S, 7, None, 'w355877906 v3322e2c267'); say(S, 0, 2, 'v88af931873', 'shop_paint'); say(S, 1, None, 'w355916843', 'shop_paint'); say(H, 5, None, 'va1584a09e0')
B['w1446756507'] = dict(use='mall', style='office_small', look='clad', col=5, name='Sriven Mall'); B['w1597428213'] = dict(use='hospital', style='office_small', look='clad', col=0, lv=4, name='Lotus Hospital')
B['w1376727414'] = dict(use='mall', style='mall', col=1, name='D-Mart'); B['w946724653'] = dict(use='hospital', style='hospital', col=0, name='SLG Hospitals')
B['w355676685'] = B['w355676692'] = B['r5311037'] = B['r5311038'] = B['w355676691'] = dict(use='school', style='institute', col=2); B['w355696636'] = dict(use='school', style='institute', col=2); B['vcc0c420f4f'] = dict(use='school', style='institute', col=0)      # guess: colours of the college blocks
B['w1446745384'] = dict(use='apartments', style='apt_tower', col=1, name='Sky Heaven')

# Works of the industrial estate along Coca Cola Road and other large flat roofs: long, plain, white, grey or blue on Sentinel-2 of 13 December 2026, companies by name in the map of places. Halls are one floor under sheet iron, laboratories and offices
# have windows. guess: which is which, and all fronts, for no street photograph shows them
hall = lambda col, ids: say(('industrial', 'tin_shed'), col, 1, ids)
hall(1, 'w355654811 w355610737 w355610875 w355611399 w355611247 w355611411 w355610740 w355610897 w355611138 s-3662x-9433 s-3654x-9466 w355611486 w355610920 w355636355 s-3185x-9332 v1aa928f61e w355636352 s-3607x-9836 s-3637x-9729 v16303b1cf9 w355611526 w355635079 v14fdefe1e4 w355654741 s-3627x-9800 v00300012c7 w355891500'); hall(0, 'w355611366')
work = ('office', 'office_small'); say(work, 1, None, 'w355611270 w355610993 w355610727 w355611064 w359150998 w355636309'); say(work, 4, None, 'w355654815 w355635543 w355611114 w355610868')
# The depots and the works for bus bodies: six bays of sheds side by side on the satellite picture, cream blocks of two floors with flat roofs behind the wall on Mapillary 192581145930344 and 377295910259840, 4 September 2018
hall(1, 'v82cccb2670 v0cff1eb211 v8bdd94ac7b v737ac5b8c2 ve9c35368e0 vd77ada45b3 v62f432fed6 v970a4fecf2'); say(('office', 'institute'), 2, 2, 's-2402x-8237 s-2422x-8341 ve31d67f905 s-2372x-8204 vb3730975fc'); say(('office', 'institute'), 0, 3, 'vb74ffd38ea v980165c92c'); say(work, 1, None, 'v6d97bab73a')
# GRIET's campus: the blocks inside the college's outline on the map (way 1043474630) are lecture halls and hostels, no flats. guess: the colour, for no street photograph shows them
say(('school', 'institute'), 2, None, 's-1732x-9138 s-1940x-9147 s-1591x-9328 s-1978x-9181 s-1831x-9136 s-1938x-9127 s-1718x-9129 s-1758x-9129 s-1868x-9149 s-1977x-9044 s-2033x-9051 s-1965x-9142 w355676687 w355676836 w355676723 w355676924 w355676940 w355676858 v3d416cf8f3 v7d2d3b4449 vaebeff1f2d v26ff6c8c4d v2f1222d649 v10ed1fffa7 v14f5fe7391 v796a4d94dd v47e74aa7fb vc122057951 v2d14b5b96c vf4150ef2e7')
# What models in src/landmarks stand for: canopies, temple with its shed, water tanks
GONE += 'v2682abe69d w355726363 vc118c79c4c v489c33a916 s-3846x-8701 v0863358225 vf5c3a70d87 vb71afd49c5 s-3359x-8117 s-2700x-10236 v96108dd449'.split()

# Shop boards: rough place, the words on it, Telugu (read where marked, else written by sound), kind, floor, metres wide, ground and letters, month
BOARDS = [
    (-2166, -7516, 'HDFC Bank', 'హెచ్‌డీఎఫ్‌సీ బ్యాంక్', 'amenity=bank', 0, 9, 'blue white', '2025-06'), (-2135, -7533, 'Apollo Pharmacy', 'అపోలో ఫార్మసీ', 'amenity=pharmacy', 0, 5, 'teal white', '2025-06'),
    (-2222, -7575, 'Vijetha Supermarket', 'విజేత సూపర్ మార్కెట్', 'shop=supermarket', 0, 14, 'green white', '2018-09'), (-2221, -7562, 'Hotel Millennium Grand', 'హోటల్ మిలీనియం గ్రాండ్', 'tourism=hotel', 1, 10, 'black gold', '2018-09'),
    (-2220, -7528, 'Lotus Hospital', 'లోటస్ హాస్పిటల్', 'amenity=hospital', 2, 8, 'grey white', '2025-06'), (-2219, -7518, 'Max Fashion', 'మ్యాక్స్ ఫ్యాషన్', 'shop=clothes', 0, 8, 'blue white', '2025-06'),
    (-2229, -7432, 'Naturals', 'నేచురల్స్', 'shop=hairdresser', 1, 5, 'purple white', '2025-06'), (-1932, -7672, 'MedPlus', 'మెడ్‌ప్లస్', 'amenity=pharmacy', 0, 7, 'red white', '2025-06'),
    (-2003, -7640, 'Dry Fruits', 'డ్రై ఫ్రూట్స్', 'shop=convenience', 0, 6, 'red white', '2025-06'), (-1861, -7680, 'KPN Fresh', 'కేపీఎన్ ఫ్రెష్', 'shop=greengrocer', 0, 8, 'green white', '2026-07'),
    (-2200, -7948, 'Ratnadeep Supermarket', 'రత్నదీప్ సూపర్ మార్కెట్', 'shop=supermarket', 0, 12, 'red white', '2025-06'), (-980, -7890, 'Allurian Sweets', 'అల్లూరియన్ స్వీట్స్', 'shop=confectionery', 0, 6, 'maroon gold', '2026-07'),
    (-1108, -8496, 'Core Grills', 'కోర్ గ్రిల్స్', 'amenity=restaurant', 0, 6, 'black orange', '2026-07'), (-1213, -8566, "Anantha's Food Court", 'అనంతాస్ ఫుడ్ కోర్ట్', 'amenity=restaurant', 1, 8, 'red white', '2026-07'),
    (-1009, -8210, 'Intellitots Preschool', 'ఇంటెల్లిటాట్స్ ప్రీస్కూల్', 'amenity=school', 0, 6, 'yellow blue', '2026-07'), (-539, -7602, 'Dental Clinic', 'డెంటల్ క్లినిక్', 'amenity=dentist', 0, 5, 'pink white', '2026-07'),
    (-541, -7604, 'MK Design Place', 'ఎంకే డిజైన్ ప్లేస్', 'shop=tailor', 1, 5, 'black white', '2026-07'), (-570, -7624, 'Andhra Home', 'ఆంధ్ర హోమ్', 'amenity=restaurant', 0, 6, 'yellow red', '2026-07'),
    (-1095, -7679, 'Nayan Marketing Plywood', 'నయన్ మార్కెటింగ్ ప్లైవుడ్', 'shop=hardware', 0, 7, 'white blue', '2026-07'), (-2806, -9350, 'Ambha Bhavani Hotel', 'అంబా భవానీ హోటల్', 'amenity=restaurant', 0, 8, 'yellow red', '2018-09'),
    (-2850, -9268, 'Rocks Tiles', 'రాక్స్ టైల్స్', 'shop=hardware', 1, 14, 'black white', '2025-06'), (-2378, -8364, 'NEXA Service', 'నెక్సా సర్వీస్', 'shop=car_repair', 0, 12, 'black white', '2025-06'), (-2821, -8833, 'Car Wash', 'కార్ వాష్', 'shop=car_repair', 0, 5, 'white red', '2025-06')]


def boards():
    """Each board on the nearest wall of a house within 28 m that takes shops."""
    import shapely
    f = ROOT/'data/build/world/areas/bachupally/buildings/all.json'
    if not f.exists(): return None
    R = [(b, shapely.Polygon(b['p'])) for b in json.loads(f.read_text()) if b['style'] not in ('temple', 'apt_tower')]; out = []
    for x, y, name, te, kind, floor, wide, col, seen in BOARDS:
        q = shapely.Point(x, y); near = sorted((g.distance(q), b['id'], g) for b, g in R if g.distance(q) < 28 and g.area > 40)
        if not near: print('no house for', name); continue
        p = shapely.ops.nearest_points(near[0][2].exterior, q)[0]; out.append(dict(id=near[0][1], x=round(p.x, 1), z=round(p.y, 1), name=name, te=te, kind=kind, floor=floor, wide=wide, colors=col.split(), seen=seen, sure='yes'))
    return out


if __name__ == '__main__':
    import shapely.ops
    J = lambda v: json.dumps(v, ensure_ascii=False); rows = lambda d: '{\n' + ',\n'.join(f'"{k}": {J(v)}' for k, v in d.items()) + '\n}'
    more = json.loads((HERE/'more.json').read_text()) if (HERE/'more.json').exists() else {}
    (HERE/'towers.json').write_text(rows(T) + '\n')
    (HERE/'readings.json').write_text('{\n"_": "Written by seen.py, whose text names the photographs and says what is a guess.",\n' f'"gone": {J(GONE + more.get("gone", []))},\n"outlines": {rows({**OUT, **more.get("outlines", {})})},\n"buildings": {rows({**B, **more.get("buildings", {})})}' '\n}\n')
    b = boards()
    if b is not None: (HERE/'boards.json').write_text('{\n "_": "Written by seen.py. Read by eye on street photographs of Mapillary (CC BY-SA 4.0, looked at only); places good to 5 to 15 m, on the nearest house. Telugu: seen on MedPlus and Vijetha, otherwise written by sound. guess: shops change.",\n "boards": [\n  ' + ',\n  '.join(map(J, b)) + '\n ]\n}\n')
    print(len(T), 'towers,', len(B), 'fronts,', len(b or []), 'boards')
