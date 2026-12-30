"""What was seen, measured or published of single buildings in Shaikpet. Writes readings.json and towers.json of the area; bake from `buildings` afterwards.

    python pipeline/shaikpet/known.py

Sources. "street": KartaView photos (CC BY-SA 4.0), looked at only, number of the drive and of the photo in it. Drives: 3302525 (November 2020, the south side of Old Bombay Highway),
4385241 (January 2022, from the flyover to the north side), 10828969 (April 2025, the same way), 10119641 (October 2024, from the flyover to the south side), 2378430 (June 2020) and
1969633 (September 2019) for Film Nagar Road, 11401545 (June 2025) for the road through OU Colony. "raster": Google Open Buildings 2.5D Temporal, mid 2023 (CC BY 4.0). It shows the
towers here 4 to 5 m west of the outlines of the map, and its heights, as the common steps correct them, are too large for towers here: 100 m for 22 storeys. "photo": height worked out from
the photos of drive 10828969, whose camera was fitted to the six towers of Aparna One. "map": OpenStreetMap. "guess": nobody has seen it.
All lengths in metres, all places in metres of the map: x east, z south. Along a wall one counts from its left end as seen from outside; storeys from 0, the ground."""
import json
import math
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent))
from miyapur.highrise import at, bal, flip, wall, z

WHITE, CREAM, STONE, GREY, DARK, BROWN = '#e4e4e0', '#dfd2b4', '#cdb49b', '#8d9193', '#4b4f52', '#6e655c'
B, OUT, GONE, T = {}, {}, [], {}
up = lambda lv, fh=3.25: round(lv*fh+1, 1)


def quad(cx, cz, turn, pts):
    """Points given along and across a building whose long side is turned by so many degrees from east to south."""
    c, s = math.cos(math.radians(turn)), math.sin(math.radians(turn)); return [[round(cx+u*c-v*s, 1), round(cz+u*s+v*c, 1)] for u, v in pts]


def g(a, b, tint, d=0, **o):
    """A strip of glass from a to b."""
    return dict(a=a, b=b, o=dict(sys='curtain', tint=tint, mullion='horizontal', bay=1.3, mirror=.25, **({'d': d} if d else {}), **o))


def put(i, lv, h=None, r=None, src=(), ev=None, **k):
    """A building with what was read of it, and with a front of its own if `r` is given."""
    B[i] = {'lv': lv, 'h': h or up(lv), **k}
    if r: T[i] = {**r, 'evidence': ev or dict(floors='counted', sides='counted', col='estimated'), 'source': [f'KartaView {s}' if s[0].isdigit() else s for s in ([src] if isinstance(src, str) else src)]}


# ---- Aparna One ------------------------------------------------------------------------------------------------------------------------------------
# Published: six towers of 26, 30 and 36 storeys, 9 acres, 462 flats (aparnaconstructions.com). Which is which: photo, the two in the north are the lowest and the two in the south the highest
# (91 and 92 m, 104 and about 110, 130 and 141 before one common scale). Outlines: raster, drawn as slabs; two makers had only crumbs of them.
# street 10828969/306 to 324, 10119641/0: white; two bays of blue-grey glass with dark grey beside them on each half of a long wall, a brown-grey shaft in the middle that stands out over the roof,
# long white balconies on the short walls, a grey ledge round the building at two thirds of the height and another above the fifth storey.
LEDGE = '#77736d'
def aparna(lv):
    half = [z(0, 3.0, WHITE), g(3.0, 4.9, '#3a5870', .35), z(4.9, 6.2, '#55585c', d=.35), g(6.2, 8.1, '#3a5870', .35), z(8.1, 10.4, WHITE, (9.2, .8, 's')), bal(10.4, 15.2, '#8b8f92', d=-1.3), z(15.2, 18.2, WHITE, (16.7, 1.4, 'w')),
            g(18.2, 20.0, '#3a5870', .35), z(20.0, 21.2, '#55585c', d=.35), g(21.2, 23.0, '#3a5870', .35), z(23.0, 25.0, WHITE), z(25.0, 28.0, BROWN, (26.6, .9, 's'), d=.5)]
    end = [z(0, 1.2, WHITE), bal(1.2, 8.8, '#8b8f92', d=-1.4), z(8.8, 10.0, WHITE), z(10.0, 12.0, BROWN), z(12.0, 13.2, WHITE), bal(13.2, 20.8, '#8b8f92', d=-1.4), z(20.8, 22.0, WHITE)]
    ledges = dict(bands=[{'from': n, 'to': n, 'col': LEDGE, 'h': .9, 'deep': .55} for n in (5, round(lv*.67))])
    S, W = wall(56, half+flip(56, half), **ledges), wall(22, end, **ledges)
    return dict(sides=dict(all=S, east=W, west=W), ground=dict(h=5, face='stilt'), balcony=dict(every=1, deep=1.3, rail='glass', col=WHITE), crown=dict(type='screen', h=3.2, col='#5d5a56'), roof=['tank', 'lift'], roofCol='#a3a19c', far='storeys', detail=24, night=dict(lit=.34))
def slab(cx, cz, a, b, turn=4.5):
    """A slab with a recess in the middle of both long sides, where the shaft and the lobby are."""
    u, v = a/2, b/2; return quad(cx, cz, turn, [(-u, -v), (-3.5, -v), (-3.5, 3-v), (3.5, 3-v), (3.5, -v), (u, -v), (u, v), (3.5, v), (3.5, v-3), (-3.5, v-3), (-3.5, v), (-u, v)])
for i, lv, p in (('s1451x3109', 26, None), ('v6fe6ce22ac', 26, None), ('aparna_nw', 30, slab(1453.5, 3159, 56, 22)), ('aparna_ne', 30, slab(1533.5, 3203, 55, 22)), ('aparna_sw', 36, slab(1449, 3204, 60, 23)), ('aparna_se', 36, slab(1501, 3251.5, 60, 24))):
    if p: OUT[i] = p
    put(i, lv, round(lv*3.1+3, 1), aparna(lv), ('10828969/306-324', 'aparnaconstructions.com/aparna-one', 'Open Buildings 2.5D 2023'), dict(floors='published', h='estimated', shape='measured', sides='counted'), use='apartments', style='apt_tower', **({'name': 'Aparna One'} if i == 'v6fe6ce22ac' else {}))
B['w253509400'] = dict(lv=2, h=16)      # Hayat Bakshi's tomb up to the roof of its upper storey, without the dome (22 m in the raster): the game asks whether its model stands high enough to replace the block
GONE += ['s1452x4528', 's1490x4555']      # the height map's shadow of the Great Mosque and of Hayat Bakshi's tomb, beside their outlines on the map: both are models (src/landmarks/qutb-tombs)
GONE += ['vf73599c810', 'v3aeb2fc0d0', 'v6ace53780c', 'vfe915827ed', 'vbed4ff6be0', 'vec9fdb3f84', 'vf5d0acc2b2']
# Its club on the main road (map: an outline without a name). street 10119641/0: grey level louvres round a glass front, the name on the grey corner.
put('v820e890b33', 5, 21, dict(sides=dict(all=dict(sys='curtain', tint='#6c8088', mullion='horizontal', bay=1.8, floor=4.1, bands=[{'from': 1, 'to': 5, 'col': '#a9adae', 'h': 1.3, 'deep': .4}], zones=[dict(u=[0, .3], sys='panel', col='#8d9193', d=.3)])), ground=dict(h=5, face='glass', canopy=True),
    crown=dict(type='parapet', h=2, col='#a9adae', wall='#a9adae'), roof=['chiller'], night=dict(lit=.4), signs=[dict(text='APARNA ONE', side='northeast', at='top', col='#b0302a', h=1.5, lit=True)]), '10119641/0', use='office', style='it_acp_ribbon', name='Club Aparna One')

# ---- Harsha Sky High -------------------------------------------------------------------------------------------------------------------------------
# Published: five towers of 22 floors with 198 flats (housing.com). The map had one half of a tower and two whole ones; the raster shows five on one plan, two rectangles pushed along each other.
# street 10828969/296 to 311: white, slim; balconies with glass rails all round the corners and white slabs that jut out by turns, one strip of dark veined stone from the foot to the roof, a white roof slab
# that stands out, HARSHA below it. photo: 64 to 75 m.
PLAN = [[1477.9, 2778.1], [1492.8, 2782.9], [1491.4, 2787.4], [1514.9, 2794.6], [1509.0, 2813.4], [1494.6, 2809.0], [1496.5, 2803.1], [1472.1, 2797.6]]
SKY = dict(sides=dict(all=dict(sys='balcony', col='#e6e6e2', trim='#c9cbc8', glass='grey', bay=3.6, win=[2.2, 2.0, .3], mirror=.2, zones=[dict(u=[.44, .56], sys='panel', col='#5a5a58', d=.12)], cornice=dict(every=3, h=.4, deep=.7, col='#e9e9e5'))),
           ground=dict(h=5, face='stilt'), balcony=dict(every=1, deep=1.7, rail='glass', col='#e6e6e2'), crown=dict(type='slope', h=2.2, col='#e6e6e2'), roof=['lift', 'solar'], far='storeys', detail=24, night=dict(lit=.3),
           signs=[dict(text='HARSHA', side='west', at='top', col='#3a3d40', h=1.5, lit=True)])
for i, dx, dz in (('w358105417', -40.7, 68), ('v9a620f25a4', -20.5, 34), ('v46710956b3', 0, 0), ('v9e482ab36e', 19.5, -36), ('harsha5', 64.5, -14.5)):
    OUT[i] = [[round(x+dx, 1), round(y+dz, 1)] for x, y in PLAN]
    put(i, 23, 75, SKY, ('10828969/296-311', 'housing.com: Sky High by Harsha Developers', 'Open Buildings 2.5D 2023'), dict(floors='published', h='estimated', shape='measured', sides='counted'), use='apartments', style='apt_tower', **({'name': 'Harsha Sky High'} if i == 'w358105417' else {}))

# ---- Sattva Magnus ---------------------------------------------------------------------------------------------------------------------------------
# Published: three towers of 19 floors, one of 24, 508 flats and one block of offices (housing.com). The 24 stand in the tower at (2390, 3530), the highest on the raster and in the photos.
# street 10828969/360, 366: white and pale grey in upright strips, patches of rust-red panels that jump from strip to strip, brown frames on the roof, the name on the roof.
def magnus(lv):
    r = '#a5583c'; one = [z(0, 2.2, WHITE), z(2.2, 5.6, WHITE, (3.9, 1.5, 'w')), bal(5.6, 9.6, '#b9bcbc', d=-1.2), z(9.6, 12.6, '#a7abac', (11.1, 1.5, 'w')), z(12.6, 16, WHITE, (14.3, 1.4, 'w')), bal(16, 20, '#b9bcbc', d=-1.2)]
    s = wall(20, one+[at(3, 8, z(2.2, 5.6, r, (3.9, 1.5, 'w'))), at(lv-8, lv-1, z(12.6, 16, r, (14.3, 1.4, 'w'))), at(lv-4, lv-1, z(2.2, 5.6, r, (3.9, 1.5, 'w'))), at(8, 11, z(12.6, 16, r, (14.3, 1.4, 'w')))])
    return dict(sides=dict(all=s), ground=dict(h=4.2, face='stilt'), balcony=dict(every=1, deep=1.2, rail='bars', col=WHITE), crown=dict(type='frame', h=2.8, col='#8a4f3a'), roof=['tank', 'lift'], far='storeys', detail=24, night=dict(lit=.36))
for i, lv in (('s2390x3530', 25), ('s2387x3437', 20), ('v1442e0f6f8', 20), ('v1187191279', 20), ('vae56c25e1d', 20)):
    put(i, lv, round(lv*3.15+1.5, 1), {**magnus(lv), **({'signs': [dict(text='SATTVA MAGNUS', side='west', at='roof', col='#2f4f7a', h=2.4, lit=True)]} if i == 'v1442e0f6f8' else {})}, ('10828969/360-366', 'housing.com: Sattva Magnus', 'Open Buildings 2.5D 2023'),
        dict(floors='published', h='estimated', sides='counted'), use='apartments', style='apt_tower', **({'name': 'Sattva Magnus'} if i == 's2390x3530' else {}))
# The offices on the highway. street 10828969/372 to 380: white panels with narrow upright windows that do not stand above each other, dark blue glass over a third of the front, rust-brown cladding round the
# east part, two brown boxes with a window that stand out; two storeys of dark glass at the foot. Twelve storeys over it counted.
put('v0f01329646', 13, 56, dict(sides=dict(all=dict(sys='punched', col='#e2e3df', trim='#c4c7c4', glass='darkblue', bay=2.4, win=[.75, 2.3, .6], scatter=dict(skip=.3, share=0, cols=[WHITE]), boxes=[dict(u=[.3, .62], f=[5, 9], sys='punched', col='#6a7276', d=.03, win=[1.6, 1.4, .8]), dict(u=[.36, .6], f=[7, 9], sys='curtain', tint='#35597a', edge='#7d4432', col='#7d4432', d=.9)]),
    southwest=dict(sys='punched', col='#e2e3df', trim='#c4c7c4', glass='darkblue', bay=2.4, win=[.75, 2.3, .6], scatter=dict(skip=.3, share=0, cols=[WHITE]), zones=[dict(u=[.18, .5], sys='curtain', tint='#2f506e', mullion='grid', bay=1.6, d=.1), dict(u=[.74, 1], sys='curtain', tint='#2c4a5e', mullion='grid', bay=1.6, d=.15)],
        boxes=[dict(u=[.5, .74], f=[5, 13], sys='punched', col='#7d4432', d=.2, win=[1.4, 1.5, .8]), dict(u=[.3, .42], f=[6, 8], sys='panel', col='#7d4432', d=1.0), dict(u=[.32, .4], f=[6, 8], sys='curtain', tint='#4a7494', d=1.05), dict(u=[.5, 1], f=[4, 5], sys='curtain', tint='#26343c', d=.1)])),
    ground=dict(h=5.2, face='shops'), podium=dict(floors=1, use='retail', face='glass', col='#4b4f52', fh=4.6), crown=dict(type='slope', h=1.6, col='#7a6a5c'), roof=['chiller', 'lift'], night=dict(lit=.4), signs=[dict(text='SATTVA', side='west', at='top', col='#f1f1ee', h=1.9, lit=True)]),
    '10828969/372-380', dict(floors='counted', h='estimated', sides='counted'), use='office', style='it_acp_ribbon', name='Sattva')

# ---- Aditya Empress Towers -------------------------------------------------------------------------------------------------------------------------
# Published: 22 floors, 925 flats, 6 acres (houssed.com). The map has eight outlines, true to the metre. street 10828969/368 to 374, 2378430/58: pink-beige stone paint from head to foot; pairs of columns, a round arch and a deep
# ledge every six or seven storeys, narrow balconies with dark rails between them, open frames on the roof. photo: 78 m.
EMPRESS = dict(sides=dict(all=dict(sys='balcony', col=STONE, trim='#b89c82', glass='grey', bay=3.1, win=[1.1, 1.7, .5], surround='#d9c3ad', ac=.3, wash=.3, arch=dict(up=2, every=7, tint='#4a4640', col='#d9c3ad'), cornice=dict(every=7, h=.7, deep=.8, col='#dac5af'),
               vary=dict(share=.2, col='#bfa58c'))), ground=dict(h=4.2, face='stilt'), balcony=dict(every=1, deep=1.1, rail='bars', col='#c2a78f', fin=True), crown=dict(type='frame', h=3.6, col='#dac5af'), roof=['tank', 'lift'], roofCol='#b0a698', far='storeys', detail=24, night=dict(lit=.42))
for k in range(46, 54):
    put(f'w15374582{k}', 23, 76, EMPRESS, ('10828969/364-374', '2378430/58', 'houssed.com: Aditya Empress Towers', 'OpenStreetMap'), dict(floors='published', h='estimated', sides='counted'), use='apartments', style='apt_tower', **({'name': 'Aditya Empress Towers'} if k == 51 else {}))

# ---- Aparna Aura, and the slab of Sri Aditya beside it ----------------------------------------------------------------------------------------------
# Aura: map, 20 floors. street 1969633/101, 2378430/25: cream, brown-grey strips between the balconies, low towers on the roof.
one = [z(0, 1.2, CREAM), z(1.2, 4.4, CREAM, (2.8, 1.4, 'w')), bal(4.4, 7.8, '#b5a78c', d=-1.2, edge=CREAM), z(7.8, 9.2, '#8b7a66', (8.5, .7, 's')), z(9.2, 12.6, CREAM, (10.9, 1.4, 'w')), bal(12.6, 16, '#b5a78c', d=-1.2, edge=CREAM)]
put('w599127127', 21, 66, dict(sides=dict(all=wall(16, one)), ground=dict(h=4, face='stilt'), balcony=dict(every=1, deep=1.2, rail='wall', col=CREAM), crown=dict(type='parapet', h=2.6, col=CREAM), roof=['tank', 'lift'], far='storeys', detail=24, night=dict(lit=.4)),
    ('1969633/101', '2378430/25', 'OpenStreetMap'), dict(floors='mapped', h='estimated', sides='counted'), use='apartments', style='apt_tower')
# street 10828969/326 to 334: white end wall with balconies round the corner, one dark strip, two windows; a deep long wall of grey balconies; SRI ADITYA on the roof. On no map, the raster has it: 75 by 20 m.
# guess: storeys, about 20 above the houses that hide its foot. Its published name may be Sri Aditya Le Grandiose (80 flats, finished 2025); no source ties that name to this place, so it is not used.
END = wall(20, [bal(0, 5.4, '#c9ccca', d=-1.6), z(5.4, 7.2, '#6d6f6e'), z(7.2, 15, WHITE, (9, 1.5, 'w'), (13.4, .8, 's')), z(15, 20, WHITE, (17.6, .8, 's'))])
put('s1957x3175', 21, 72, dict(sides=dict(all=dict(sys='balcony', col='#dddeda', trim='#8d8f8e', glass='grey', bay=4.2, win=[2.6, 2.2, .2], cornice=dict(every=6, h=.4, deep=.5, col=WHITE)), west=END, east=END), ground=dict(h=4.6, face='stilt'), balcony=dict(every=1, deep=1.6, rail='glass', col='#d5d6d2', fin=True),
    crown=dict(type='slope', h=1.8, col='#dddeda'), roof=['lift', 'solar'], far='storeys', detail=24, night=dict(lit=.3), signs=[dict(text='SRI ADITYA', side='west', at='roof', col='#e9dcc0', h=2.2, lit=True)]), ('10828969/326-334', 'Open Buildings 2.5D 2023'),
    dict(floors='estimated', h='estimated', shape='measured', sides='counted'), use='apartments', style='apt_tower', name='Sri Aditya')

# ---- The white block over Westside -----------------------------------------------------------------------------------------------------------------
# street 10828969/380 to 388, 4385241/138 to 148: a dark glass store of three storeys with a band of brown stone round its top, twelve white storeys of flats set back a little: deep white frames on the road, balconies on the west.
FLATS = [z(0, 1, WHITE), bal(1, 4.8, '#a9acab', d=-1.5), z(4.8, 6, WHITE), z(6, 7.6, '#c6c9c7', (6.8, .8, 'w'), d=-.5)]
put('s2465x3624', 15, 53, dict(sides=dict(all=wall(7.6, FLATS)), podium=dict(floors=2, use='retail', face='glass', col='#7a6656', fh=5, grow=.4), ground=dict(h=5, face='shops'), balcony=dict(every=1, deep=1.4, rail='bars', col=WHITE), crown=dict(type='parapet', h=1.8, col=WHITE), roof=['tank', 'lift'], far='storeys',
    detail=24, night=dict(lit=.3), signs=[dict(text='WESTSIDE', side='southwest', at='podium', col='#f3f2ee', h=1.6, lit=True, u=.7), dict(text='RELIANCE DIGITAL', side='southwest', at='entrance', col='#ffffff', h=1.2, lit=True, u=.35)]), ('10828969/380-388', '4385241/138-148'),
    dict(floors='counted', h='estimated', sides='counted'), use='apartments', style='apt_tower')
for i in T['s2465x3624']['sides'].values(): i['zones'] = [dict(q, u=[round((q['u'][0]+k)/6, 4), round((q['u'][1]+k)/6, 4)], **({'cols': [[c[0]+7.6*k, *c[1:]] for c in q['cols']]} if 'cols' in q else {})) for k in range(6) for q in i['zones']]
put('v11a77198a4', 3, 12.5, dict(sides=dict(all=dict(sys='curtain', tint='#7f9a9c', mullion='grid', bay=1.8, bands=[{'from': 1, 'to': 3, 'col': '#6b4a3a', 'h': .6, 'deep': .3}, {'from': 3, 'to': 3, 'col': '#23282b', 'h': 1.4, 'deep': .35}])), ground=dict(h=4.6, face='glass'), crown=dict(type='parapet', h=1.4, col='#8f8d88', wall='#8f8d88'),
    roof=['chiller'], night=dict(lit=.5), signs=[dict(text='CULT.FIT', side='southwest', at='top', col='#ffffff', h=1.2, lit=True)]), '10828969/384-385', use='shop', style='it_glass_blue')

# ---- North side of the highway, from east to west --------------------------------------------------------------------------------------------------
# street 4385241/164 to 192. Shop houses here stand wall to wall with their narrow side on the road.
def front(col, trim, sw, h0=4.2, roof=('tank',), crown=1.2, face='shops', signs=(), lit=.45, **o):
    """A house whose painted front looks to the highway (southwest on the north side); its other walls are plain."""
    side = o.pop('side', 'southwest'); return dict(sides={'all': dict(sys='punched', col=col, trim=trim, glass='grey', bay=3.4, win=[1.3, 1.2, .95], ac=.4), side: sw}, ground=dict(h=h0, face=face), crown=dict(type='parapet', h=crown, col=col), roof=list(roof), night=dict(lit=lit), **({'signs': [dict(s) for s in signs]} if signs else {}), **o)
sign = lambda t, col='#ffffff', at='top', h=1.2, side='southwest', **o: dict(text=t, side=side, at=at, col=col, h=h, lit=True, **o)
put('w265391479', 3, 13.5, front('#b3262a', '#8d9193', dict(sys='panel', col='#b9282c', trim='#8d9193', zones=[dict(u=[.05, .3], sys='curtain', tint='#4d626c', mullion='grid', bay=2.4, d=.1), dict(u=[.68, .95], sys='curtain', tint='#4d626c', mullion='grid', bay=2.4, d=.1)]), 4.4, ('chiller', 'chiller'),
    signs=[sign('RELIANCE SMART', '#f0701f', 'roof', 2.4, u=.4), sign('RELIANCE SMART', '#ffffff', 'top', 1.8, u=.5)]), '4385241/164-170', use='shop', style='mall', name='Reliance Smart')
put('w357998771', 6, 21.5, front('#d9b9a4', '#e9dccf', dict(sys='curtain', tint='#33506a', mullion='grid', bay=1.7, zones=[dict(u=[0, .06], sys='panel', col='#d9b9a4', d=.1), dict(u=[.94, 1], sys='panel', col='#d9b9a4', d=.1)], bands=[{'from': 1, 'to': 6, 'col': '#e4d3c6', 'h': .5, 'deep': .25}]), signs=[sign('SKECHERS', at='podium', h=1.6)]),
    '4385241/168-176', use='office', style='office_small')
put('w357998314', 6, 21.5, front('#3d454f', '#23282d', dict(sys='curtain', tint='#27384a', mullion='grid', bay=1.5, zones=[dict(u=[.7, 1], sys='louvre', col='#767c80', d=.1)]), signs=[sign('ADIDAS', at='podium', h=1.6, u=.3), sign('REEBOK', at='podium', h=1.2, u=.75)]), '4385241/172-176', use='shop', style='it_glass_dark')
put('w357998356', 3, 11, front('#e2dfd8', '#b2262b', dict(sys='ribbon', glass='grey', col='#e4e2dc', trim='#b2262b', floor=3.3, spandrel=1.4, bay=2.2, zones=[dict(u=[.88, 1], sys='panel', col='#b2262b', d=.2)])), '4385241/174-178', use='shop', style='mixed_shop')
put('w357998413', 4, style='brick_bare', col=1, use='shop')      # 4385241/176: bare concrete
put('w357998761', 5, style='mixed_shop', look='shop_paint', col=4, use='shop')
put('w357998504', 5, 17.5, front('#a8a4a0', '#c22a3e', dict(sys='curtain', tint='#7c9296', mullion='grid', bay=2.0, bands=[{'from': 4, 'to': 5, 'col': '#d0445a', 'h': 1.6, 'deep': .2}, {'from': 1, 'to': 1, 'col': '#a8232b', 'h': 1.2, 'deep': .3}]), signs=[sign('RAYMOND', at='podium', h=1.3)]), '4385241/178-186', use='shop', style='mixed_shop')
put('w357998246', 4, 14.8, front('#dfc488', '#a8522e', dict(sys='punched', col='#e0c78e', trim='#a8522e', glass='darkblue', bay=3.6, win=[2.2, 2.2, .5], surround='#b06a3c', arch=dict(up=1, every=1, tint='#2c4a80', col='#b06a3c')), signs=[sign('GRAVITY', '#33434a', h=1.0)]), '4385241/178-188', use='shop', style='mixed_shop')
put('w357998689', 4, 14.9, front('#a9b496', '#d9dccb', dict(sys='punched', col='#a9b496', trim='#dfe2d3', glass='grey', bay=3.0, win=[1.4, 1.4, .8], zones=[dict(u=[0, .42], sys='panel', col='#dfdfda', d=.15, slash=[dict(foot=[.45, .55], top=[.1, .9], tint='#9a5a3e')])])), '4385241/186-192', use='shop', style='mixed_shop')
put('w357998547', 4, 14.5, front('#2f7fb8', '#1e4f7c', dict(sys='punched', col='#3a8cc4', trim='#e7e9e8', glass='grey', bay=2.6, win=[1.5, 1.8, .6], bands=[{'from': 2, 'to': 2, 'col': '#23282b', 'h': 1.2, 'deep': .4}])), '4385241/186-194', use='shop', style='mixed_shop')
put('w357998229', 5, 17.5, front('#c9ccca', '#c5281f', dict(sys='curtain', tint='#82979a', mullion='vertical', bay=1.8, bands=[{'from': 3, 'to': 3, 'col': '#cf3a24', 'h': 1.5, 'deep': .3}, {'from': 4, 'to': 5, 'col': '#1f2326', 'h': 1.7, 'deep': .25}]), signs=[sign('METRO DENTISTRY', '#e8e4da', h=1.1)]), '4385241/190-198', use='shop', style='mixed_shop')
BIG = lambda n: front('#a3a7a8', '#c9cccb', dict(sys='ribbon', glass='clear', tint='#7f979b', col='#b5b9b9', trim='#8f9495', floor=3.9, spandrel=.9, mullion='vertical', bay=1.7, mirror=.3, wrap=True, bands=[{'from': 1, 'to': 6, 'col': '#a9adad', 'h': .8, 'deep': .5}]), 4.8, ('lift', 'chiller'), 2.4, 'glass', signs=n)
put('w357998660', 6, 24, BIG([sign('SAMSUNG', at='podium', h=1.3)]), '4385241/194-204', use='shop', style='it_acp_ribbon')
put('w357998505', 6, 24, BIG([sign('VIJAY SALES', at='podium', h=1.3)]), '4385241/196-206', use='shop', style='it_acp_ribbon')
put('w357998718', 5, 17.9, front('#27375a', '#c5263a', dict(sys='curtain', tint='#26395c', mullion='grid', bay=1.7, zones=[dict(u=[.9, 1], sys='panel', col='#c5263a', d=.2)])), '4385241/198-206', use='shop', style='mixed_shop')
put('w357998570', 5, 17.7, use='shop', style='mixed_shop', col=4)      # 4385241/202: cream with round balconies, brown-red strips, a gym's upright sign
for i, r in {'w357998477': dict(lv=5, style='mixed_shop', col=0), 'vea26099d37': dict(lv=1, h=4.6, style='mixed_shop', look='shop_paint', col=0), 'w358030990': dict(lv=6, h=20.5, use='school', style='institute', col=2),      # 10828969/360: cream school with blue glass, six storeys
             's2123x3418': dict(lv=2, h=8.6, style='it_glass_dark', col=1, name='Charma Chamber'), 'w358030723': dict(lv=3, style='mixed_shop', look='shop_paint', col=3),
             'w358030740': dict(lv=4, style='mixed_shop', look='bands', col=1), 'w358030820': dict(lv=4, style='mixed_shop', look='bands', col=3),      # 2378430/53: signal red round a yellow arch; navy with white bands
             'w357998311': dict(lv=1, h=4.7), 'w358105047': dict(lv=5, h=18, use='office', style='office_small', look='clad', col=1), 'w358104415': dict(lv=3, h=11.5, use='shop', style='office_small', look='clad', col=5),      # 10828969/344: grey cladding and brown glass; white, a round blue sign
             'w358104385': dict(lv=2, h=8.4, use='shop', style='it_glass_blue', col=1), 'v603da81ba9': dict(lv=2, h=8.4, use='shop', style='office_small', look='clad', col=5), 's1881x3254': dict(lv=6, use='apartments', style='apt_balcony', col=0),
             's1261x2683': dict(lv=5, h=19, use='office', style='office_small', look='stone_bays', col=1), 'w358105109': dict(lv=5, h=19, use='office', style='office_small', look='stone_bays', col=1)}.items(): B[i] = {'use': 'shop', **r}

# ---- South side of the highway, from east to west --------------------------------------------------------------------------------------------------
# street 3302525/140 to 222 (November 2020); 10828969 and 10119641 where something is newer.
S = lambda col, trim, ne, *a, **o: front(col, trim, ne, *a, side='northeast', **o)
ns = lambda t, col='#ffffff', at='top', h=1.2, **o: sign(t, col, at, h, 'northeast', **o)
put('w357971062', 5, 17.3, S('#d9742a', '#e9e4dc', dict(sys='panel', col='#e07a28', trim='#f0efe9', zones=[dict(u=[.12, .88], sys='curtain', tint='#4b5a60', mullion='grid', bay=2, d=.05)], bands=[{'from': 1, 'to': 5, 'col': '#e07a28', 'h': 1.3, 'deep': .2}]), signs=[ns('PAI INTERNATIONAL', h=1.5)]), '3302525/140-143', use='shop', style='mixed_shop')
put('w357971067', 6, 20.2, S('#dcdcd8', '#33373a', dict(sys='ribbon', glass='darkblue', col='#e0e0dc', trim='#33373a', floor=3.2, spandrel=1.3, bay=2.4, bands=[{'from': 1, 'to': 2, 'col': '#1b3f8f', 'h': 1.4, 'deep': .3}]), signs=[ns('SAMSUNG', at='podium', h=1.4)]), '3302525/141-144', use='shop', style='mixed_shop')
put('w357971051', 3, 10.8, S('#a9b4b8', '#c9d0d2', dict(sys='curtain', tint='#2f5f8f', mullion='grid', bay=1.6)), '3302525/143-145', use='shop', style='it_glass_blue')
put('w357602104', 6, 20.5, S('#e2e2de', '#2b2f33', dict(sys='curtain', tint='#4a5b63', mullion='grid', bay=2.2, frame=dict(w=1.1, deep=.5, col='#34383b'), bands=[{'from': 1, 'to': 6, 'col': '#e6e6e2', 'h': 1.1, 'deep': .15}])), '3302525/146-150', use='office', style='office_small')
put('w357602335', 3, 11, S('#9a9d9d', '#c9ccca', dict(sys='ribbon', glass='grey', col='#a3a6a6', trim='#d5d6d3', floor=3.3, spandrel=1.5, bay=3)), '3302525/148-152', use='shop', style='mixed_shop')
B['w357602314'] = dict(lv=1, h=4.4, use='shop', style='mixed_shop', look='shop_paint', col=7)      # tea stalls under trees
put('w357446466', 5, 17.5, S('#8f9ea6', '#b9c4c8', dict(sys='curtain', tint='#2f5d86', mullion='grid', bay=1.5, mirror=.32), 4.4, face='glass', signs=[ns('S CHAMBERS', h=1.4)]), '3302525/151-154', use='office', style='it_glass_blue')
put('w357446764', 3, 11, S('#e2dcd2', '#b3262a', dict(sys='ribbon', glass='grey', col='#e6e1d8', trim='#b3262a', floor=3.3, spandrel=1.5, bay=2.8, bands=[{'from': 1, 'to': 3, 'col': '#b5282c', 'h': .9, 'deep': .2}])), '3302525/153-156', use='shop', style='mixed_shop')
B['w357446407'] = dict(lv=2, h=8, use='shop', style='mixed_shop', look='shop_paint', col=2)      # 3302525/154: a timber yard's shed; two storeys on the raster of 2023
put('s2598x3789', 4, 15.5, S('#8f9ea6', '#c9502c', dict(sys='curtain', tint='#2f6a94', mullion='grid', bay=1.7, bands=[{'from': 1, 'to': 1, 'col': '#c9502c', 'h': 1.3, 'deep': .3}, {'from': 4, 'to': 4, 'col': '#c9502c', 'h': .9, 'deep': .3}]), 4.6, ('chiller', 'tank'), signs=[ns('ELITE CELEBRATIONS', '#f4e6c8', h=1.3)]), '3302525/155-158', use='shop', style='it_glass_blue')
put('w357446454', 5, 17.3, S('#e0e0dc', '#2b2f33', dict(sys='curtain', tint='#26343d', mullion='grid', bay=1.8, zones=[dict(u=[0, .12], sys='panel', col='#e4e4e0', d=.3), dict(u=[.88, 1], sys='panel', col='#e4e4e0', d=.3)])), '3302525/157-159', use='shop', style='it_glass_dark')
put('vcfd6bb91f5', 4, 14, S('#cdb996', '#a48c68', dict(sys='punched', col='#cfbc9a', trim='#b8a07a', glass='grey', bay=4, win=[1, 1.4, .9]), face='panel', signs=[ns('DARUSSALAM BANK', '#2f5a3a', h=1.1)]), '3302525/158-160', use='office', style='office_small')
for i, r in {'w357446446': dict(lv=3, look='bands', col=1), 'w357446746': dict(lv=4, look='shop_paint', col=1), 'w357446438': dict(lv=3, look='bands', col=5), 'w357446144': dict(lv=4, look='shop_paint', col=0), 'w357446236': dict(lv=2, look='shop_paint', col=2),
             's2510x3730': dict(lv=2, col=2), 'v3662fb23a0': dict(lv=1, h=6, style='tin_shed', col=1)}.items(): B[i] = {'use': 'shop', 'style': 'mixed_shop', **r}      # 3302525/159 to 164
put('w357446816', 5, 17.8, S('#7a4334', '#d9c4a8', dict(sys='curtain', tint='#4a4a48', mullion='grid', bay=2.1, bands=[{'from': 1, 'to': 5, 'col': '#7f4636', 'h': 1.3, 'deep': .25}])), '3302525/161-163', use='shop', style='mixed_shop')
B['w357446813'] = dict(h=6.5, use='shop', style='tin_shed', col=1, name='Archean')      # 3302525/166: open grey shed full of marble slabs, a blue band with the name
# Two long rows of shops with four storeys of flats above, one behind the other along the highway. street 10828969/376 to 380, 2378430/68, 73: pale grey-pink, a round arch over each shop, open galleries, red-brown parapet on the west row.
ROW = lambda col, trim: dict(sides=dict(all=dict(sys='punched', col=col, trim=trim, glass='grey', bay=3.6, win=[1.5, 1.5, .85], ac=.4, wash=.2, cornice=dict(every=1, h=.25, deep=.35, col=trim)),
           northeast=dict(sys='balcony', col=col, trim=trim, glass='grey', bay=3.8, win=[2.0, 1.9, .4], arch=dict(up=1, every=5, tint='#4a4f50', col=trim), zones=[dict(u=[a, a+.09], sys='punched', col=col, d=.5, win=[1.4, 1.6, .8]) for a in (0, .3, .61, .91)])),
           ground=dict(h=4.6, face='shops'), balcony=dict(every=1, deep=1.3, rail='wall', col=col), crown=dict(type='parapet', h=1.4, col=trim), roof=['tank', 'tank', 'solar'], night=dict(lit=.4), detail=24)
put('r5330176', 6, 21, ROW('#cfcac3', '#a8a39c'), ('10828969/376-380', '2378430/68'), use='apartments', style='mixed_shop')
# The Passport Office's house. street 2378430/58, 3302525/184 to 188, 1969633/143: dark blue glass in a white frame, white wing-like roof, a red corner for the burger shop.
put('w357446770', 6, 26.6, S('#dfe1df', '#2b3a4a', dict(sys='curtain', tint='#1f3d5c', mullion='grid', bay=1.6, mirror=.34, frame=dict(w=1.6, deep=.7, col='#e4e6e4')), 5, ('chiller', 'lift', 'chiller'), 2.2, 'glass', signs=[ns('SILICON CHIP', '#e9ecec', h=1.5, u=.4), ns('CULT.FIT', at='entrance', h=1.2, u=.8)]), ('3302525/184-188', '2378430/58'),
    use='office', style='it_glass_dark', name='Hyderabad Passport Office')
B['w332096276'] = dict(lv=1, h=7, use='shop', style='tin_shed', col=1)      # 3302525/190: shutters, a low shop
put('s2006x3439', 6, 26, S('#c4c8c6', '#e4e6e3', dict(sys='curtain', tint='#2c5f86', mullion='grid', bay=1.6, mirror=.3, zones=[dict(u=[.2, .24], sys='panel', col='#e6e8e6', d=.3), dict(u=[.5, .54], sys='panel', col='#e6e8e6', d=.3), dict(u=[.84, .88], sys='panel', col='#e6e8e6', d=.3)]), 5, ('chiller', 'lift'), 1.8, 'glass',
    signs=[ns('KOHLER', at='podium', h=1.2, u=.36)]), ('3302525/192-196', '10828969/360'), use='office', style='it_glass_blue')
put('w357138446', 6, 24, ROW('#d9d7d1', '#8f9291'), ('3302525/196-198', '10119641/24'), use='apartments', style='mixed_shop')
put('v6b072bd993', 2, 15.3, S('#55595c', '#6d7174', dict(sys='panel', col='#5b5f62', trim='#45494c', zones=[dict(u=[.12, .3], sys='curtain', tint='#33424a', mullion='grid', bay=2, d=-.4), dict(u=[.52, .7], sys='curtain', tint='#33424a', mullion='grid', bay=2, d=-.4)]), 5.5, ('chiller', 'chiller'), .8, 'panel',
    signs=[ns('JAGUAR', '#e9ecec', h=1.2, u=.2), ns('LAND ROVER', '#e9ecec', h=1.2, u=.75)], site=dict(kind='rail', col='#8d9193', flags=5)), ('3302525/200-203', '2378430/40', '10119641/20'), use='shop', style='it_acp_ribbon', name='Pride Motors')
put('w357138568', 7, 23.9, S('#dccf9f', '#7c4538', dict(sys='punched', col='#dfd2a4', trim='#8a4f40', glass='grey', bay=3.2, win=[1.3, 1.3, .9], ac=.4, zones=[dict(u=[.1, .22], sys='punched', col='#7c4538', d=.2, win=[.9, 1.2, .9]), dict(u=[.4, .52], sys='punched', col='#7c4538', d=.2, win=[.9, 1.2, .9]), dict(u=[.78, .9], sys='punched', col='#7c4538', d=.2, win=[.9, 1.2, .9])]), 3.2, face='stilt'),
    ('3302525/205-207', '10119641/12-16'), use='apartments', style='apt_balcony')
B['w357138708'] = dict(lv=2, h=9.6, use='shop', style='institute', col=2, name='President Garden')      # 3302525/207: white function hall with arches
# The big store: dark clothes shops on the east half, the supermarket's grey panels with its name in Telugu on the west half (3302525/209 to 214, 10119641/8, 1969633/230).
put('s1716x3234', 6, 27, S('#84888a', '#5d6163', dict(sys='panel', col='#a5a8a7', trim='#7b7f81', zones=[dict(u=[0, .48], sys='curtain', tint='#3a5a70', mullion='grid', bay=1.8, d=.3, bands=[{'from': 1, 'to': 6, 'col': '#5d6163', 'h': .9, 'deep': .3}]), dict(u=[.52, .97], sys='panel', col='#b3b6b4', d=.1)]), 5, ('chiller', 'chiller', 'lift'), 1.5,
    signs=[ns('TRENDS', at='podium', h=1.6, u=.24), ns('డీమార్ట్', '#2f6a3c', 'top', 3.2, u=.74, v=.7)]), ('3302525/209-214', '10119641/8', '1969633/230'), use='shop', style='mall', name='DMart')
put('w357138532', 4, 14.4, use='shop', style='mixed_shop', col=6)      # 3302525/214: pale pink-grey, three eating places
# R.P. Business Park: scaffolded in 2020; 10828969/334 to 336 and 10119641/4 (2024, 2025): low and long, dark grey ribs over a glass front, the name in white letters along the roof.
put('s1649x3176', 5, 19, S('#5a5e61', '#3f4346', dict(sys='curtain', tint='#3c5c68', mullion='grid', bay=1.7, mirror=.3), 4.6, ('chiller', 'chiller'), 3.4, signs=[ns('R.P. BUSINESS PARK', '#eceeee', h=1.9)]), ('10828969/334-336', '10119641/4'), use='office', style='it_glass_dark', name='R.P. Business Park')
put('s1620x3133', 3, 11.5, S('#e0e1de', '#8d9193', dict(sys='ribbon', glass='grey', col='#e2e3e0', trim='#8d9193', floor=3.4, spandrel=1.4, bay=2.4)), ('10828969/328-332',), use='shop', style='office_small')
put('v545949def9', 5, 19.8, S('#d9d3bf', '#2f7f8f', dict(sys='curtain', tint='#2f8fa0', mullion='grid', bay=1.6, mirror=.3, zones=[dict(u=[.86, 1], sys='panel', col='#e4e2da', d=.3)]), 4.4), ('10119641/0', '1969633/245'), use='office', style='it_glass_blue')
B['v34769a8346'] = dict(lv=2, h=8.2, use='shop', style='office_small', look='clad', col=5, name='Hyundai')      # 3302525/218: white showroom
for i, r in {'w357138644': dict(lv=4, use='apartments', style='apt_balcony', col=6), 'w357138690': dict(lv=5, use='apartments', style='apt_balcony', col=0), 'w357138515': dict(lv=2, style='office_small', look='clad', col=5), 'w357138425': dict(lv=4, style='mixed_shop', look='shop_paint', col=2),
             's1184x2737': dict(lv=5, h=20, use='office', style='office_small', look='clad', col=3), 'w357118577': dict(lv=5, use='apartments', style='apt_balcony', col=6)}.items(): B[i] = {'use': 'shop', **r}      # 1969633/245 to 265; 10828969/306: brown stone and glass beside the first bend

# ---- Film Nagar Road and the lanes ------------------------------------------------------------------------------------------------------------------
# street 2378430/0, 1969633/77: the government's three-storey flats, painted in broad strips of turquoise, orange, blue and yellow (2020; plain orange in 2019).
PAINT = ['#2f9f94', '#d9692c', '#2f66b0', '#dcb43a', '#4f9f4f', '#d9692c']
HOUSING = dict(sides=dict(all=dict(sys='punched', col='#3f77b8', trim='#e2dcd0', glass='grey', bay=3.2, win=[1.2, 1.2, .95], ac=.15, wash=.5, zones=[dict(u=[k/6, (k+1)/6], sys='punched', col=c, bay=3.0, win=[1.2, 1.2, .95], d=.02+.1*(k % 2)) for k, c in enumerate(PAINT)])), ground=dict(h=3.1, face='panel', bare=True),
               crown=dict(type='parapet', h=.9, col='#c9c4b8'), roof=['tank', 'tank'], night=dict(lit=.5))
for i in ('w358182304', 'w358182239', 'w358182343'): put(i, 4, 13, HOUSING, '2378430/0', use='apartments', style='apt_balcony')
put('w358104474', 5, 21, dict(sides=dict(all=dict(sys='punched', col='#cfc4ae', trim='#8d9193', glass='grey', bay=3.6, win=[1.6, 1.4, .9]), south=dict(sys='curtain', tint='#4b5c64', mullion='grid', bay=2, bands=[{'from': 1, 'to': 5, 'col': '#e0b08c', 'h': .9, 'deep': .3}])), ground=dict(h=4.4, face='panel'), crown=dict(type='parapet', h=1.4, col='#e0b08c'),
    roof=['tank', 'chiller']), '1969633/71', use='office', style='office_small')
put('w358128104', 4, 16, dict(sides=dict(all=dict(sys='curtain', tint='#2f73a4', mullion='grid', bay=1.7, mirror=.3, bands=[{'from': 4, 'to': 4, 'col': '#d5d7d6', 'h': 1.2, 'deep': .4}])), ground=dict(h=4.6, face='glass'), crown=dict(type='slope', h=1.4, col='#d5d7d6'), roof=['chiller'], night=dict(lit=.4),
    signs=[dict(text='APURUPA', side='west', at='top', col='#3a3d40', h=1.3, lit=True)]), '1969633/35', use='office', style='it_glass_blue')
B['w358030761'] = dict(lv=3, use='house', style='villa', col=0); B['w358030881'] = dict(lv=3, use='shop', style='mixed_shop', col=2)      # 2378430/25: sea-green house; 1969633/101: yellow with red tiles
B['w358181884'] = dict(lv=2, use='shop', style='mixed_shop', look='shop_paint', col=7)      # 1969633/53: orange, steel balconies
# street 11401545/78 to 92 (June 2025): a long bare concrete frame with eight floors behind Aparna One, tower crane beside it. The raster of 2023 shows it with three arms.
put('s1336x3090', 9, 33, dict(sides=dict(all=dict(sys='frame', col='#8f877c', trim='#7a7268', bay=5.5)), state='construction', clad=.12, net='#4c7a5a', ground=dict(h=4, face='stilt', bare=True), crown=dict(type='flat', h=.6, col='#8f877c'), roof=[], night=dict(lit=.03)), '11401545/78-92', dict(floors='counted', h='estimated', sides='counted'), use='apartments', style='site_net')


def main():
    row = lambda d: '{\n'+',\n'.join(f'{json.dumps(k)}: {json.dumps(v, ensure_ascii=False)}' for k, v in d.items())+'\n}'
    note = 'Made by pipeline/shaikpet/known.py, where the sources stand. Do not edit here.'
    (HERE/'readings.json').write_text(f'{{"_": {json.dumps(note)},\n"buildings": {row(B)},\n"outlines": {row(OUT)},\n"gone": {json.dumps(GONE)}}}\n')
    (HERE/'towers.json').write_text(row(T)+'\n')
    print(f'  {len(B)} buildings read, {len(OUT)} outlines set, {len(T)} with a front of their own')


if __name__ == '__main__': main()
