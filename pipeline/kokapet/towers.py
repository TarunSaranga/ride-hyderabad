"""High-rises of Kokapet: outlines of those built since the maps were drawn, floors, heights and fronts.

    python pipeline/kokapet/towers.py        -> towers.json and readings.json, read by pipeline/section/buildings.py

Places: Sentinel-2 picture of 13 December 2026, 10 m a pixel, good to about 8 m; what a high roof leans to the side there is taken off. Heights of what still grows: length of its shadow on that picture (sun 44.4 degrees
up in 152 degrees; checked on Grava Business Park, whose 156 m are published), good to about 12 m. The others: Wikipedia's list of tall buildings in Hyderabad (SAS Crown 235.3 m and 58 floors, The Trilight 202.45, 170
and 178.3 m, My Home Apas 154.95 m and 45 floors, Grava Business Park 156 m and 36, Jayabheri The Pinnacle 192.95 m planned, Jayabheri The Peak 104.95 m and 30), builders' pages and listings of housiey.com (Prestige Beverly
Hills G+35, Ramky One Odyssey G+36, Ramky One Astra G+14 and G+19, ASBL Spire G+36, Rajapushpa Pristinia G+38 and more), OpenStreetMap, laser and height map (laser.json).

Fronts marked `estimated`: photographs of Wikimedia Commons (SAS Crown 160525.jpg, SAS Crown Tower 3 and One Golden Mile.jpg, Prestige Beverly Hills Tower 1 to 3, Prestige Tranquil Towers 1 and 2, Poulami Avante and Prestige
Tranquil at Kokapet, Ramky One Odyssey, ASBL Spire Neopolis, GAR Infobahn Tower 5, DSR Valar Block A and B, Kokapet Lake 1 to 9, May 2025 to July 2026) and Mapillary (3 December 2026), looked at only. guess: every front
with `sides: guess`, the exact plan of every tower here, the name DSR Valar for the slab at the north edge."""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parents[1]))
from section.tower_kit import *

# middle x, z, across, along, turned clockwise by, light well, height of the ground
P = dict(sas1=(-4698, 4004, 72, 28, 55, 4, -11), sas2=(-4631, 4031, 62, 27, 25, 4, -12), sas3=(-4629, 4083, 76, 27, 34, 4, -12),
         beverly1=(-4796, 3947, 88, 44, 70, 8, -7), beverly2=(-4873, 4023, 62, 42, 80, 7, -7), beverly3=(-4818, 4038, 80, 44, 105, 8, -9), plot8=(-4920, 3879, 78, 44, 30, 6, -10), plot1=(-5007, 3832, 34, 42, 15, 0, -12),
         business1=(-7112, 4387, 110, 64, 0, 0, -3), business2=(-7211, 4362, 48, 110, 0, 0, 0), business3=(-7320, 4378, 34, 62, 0, 0, 2),
         grava1=(-6756, 4133, 52, 50, 0, 8, 21), grava2=(-6757, 4222, 52, 46, 0, 8, 23), grava3=(-6745, 4343, 52, 52, 0, 8, 3), grava4=(-6735, 4418, 60, 38, 0, 6, -7), grava5=(-6668, 4125, 52, 44, 0, 7, 17), grava6=(-6660, 4270, 48, 52, 0, 8, 19), grava7=(-6655, 4337, 60, 40, 0, 6, -1),
         apas1=(-5894, 3806, 42, 42, 45, 6, -20), apas2=(-5818, 3905, 42, 42, 30, 6, -21), apas3=(-5757, 3946, 50, 38, 20, 6, -20), apas4=(-5834, 3782, 46, 48, 20, 7, -20), apas5=(-5775, 3825, 44, 60, -15, 7, -20), apas6=(-5652, 3910, 62, 40, 10, 6, -20), apas7=(-5692, 3950, 36, 34, 10, 5, -20),
         north1=(-5757, 3735, 50, 58, 0, 7, -20), north2=(-5812, 3708, 40, 38, 0, 6, -21), lakeridge=(-7405, 3678, 34, 38, 0, 5, 25), valar=(-6308, 3636, 102, 32, 5, 6, -21), mgit=(-6236, 5100, 70, 30, -53, 0, -16),
         west1=(-4614, 4326, 122, 32, -24, 0, -21), west2=(-4594, 4410, 110, 38, -24, 0, -22), avante1=(-4748, 4654, 58, 34, 0, 6, -24), avante2=(-4744, 4704, 66, 38, 0, 7, -25), avante3=(-4678, 4636, 84, 18, -8, 0, -24),
         pristinia1=(-6068, 4627, 64, 56, 0, 9, -28), pristinia2=(-6162, 4700, 42, 66, -5, 7, -26), pristinia3=(-6110, 4685, 42, 52, 0, 7, -27), pristinia4=(-6048, 4722, 54, 46, 0, 7, -29), pristinia5=(-5956, 4686, 42, 58, -12, 7, -32), pristinia6=(-5985, 4722, 34, 44, 0, 5, -31),
         spire=(-5682, 4430, 166, 34, 91, 6, -27), treasor1=(-5783, 5753, 132, 30, 87, 5, -19), treasor2=(-5737, 5760, 78, 40, 75, 7, -19), twin1=(-5484, 5681, 120, 32, 4, 6, -28), twin2=(-5484, 5736, 136, 32, 4, 6, -26),
         south1=(-5185, 5855, 38, 42, 0, 6, -29), south2=(-5131, 5842, 48, 44, 0, 7, -29), south3=(-5180, 5915, 42, 58, 0, 7, -28), south4=(-5118, 5903, 44, 58, 0, 7, -29), south5=(-5066, 5796, 46, 36, -8, 6, -29),
         odyssey1=(-4180, 4330, 48, 58, -20, 8, -23), odyssey2=(-4228, 4367, 56, 42, 25, 7, -22), odyssey3=(-4153, 4410, 54, 42, 20, 7, -24), astra1=(-4106, 4302, 40, 46, -25, 6, -25), astra2=(-4069, 4372, 40, 54, 0, 7, -25), astra3=(-4036, 4338, 28, 54, 0, 0, -25),
         pinnacle=(-4490, 4091, 34, 38, 28, 0, -13), aria=(-4436, 4196, 36, 40, 28, 0, -14))
OUTLINES = {f's-{n}': plan(*v[:6]) for n, v in P.items()}
OUTLINES['s-7hills'] = [[-4080.4, 5087.1], [-4087.6, 5131.1], [-4063.3, 5135.0], [-4054.2, 5136.5], [-4049.9, 5110.1], [-4053.0, 5109.6], [-4050.6, 5095.0], [-4053.1, 5091.5]]      # the northern half of what trace.py found; the southern half is way 625487759
GONE = ['s-7094x5454', 's-4075x5138', 'w1133471634',      # the restaurant on the minar, which is a landmark; the whole building site of SAS Crown as one block
        # machine-drawn pieces of 2023, when these towers were shells
        'vd6450d8d6d', 'vd36dc0e027', 'ved3f14d145', 'v4c297fae26', 'v4aaf2784a2', 'vacba2cd30a', 'vcd9059c92d', 'va1c06ad492', 'v5a93933b94', 'va093954fef', 'vb39b0bae7c', 'vf0398db578', 'v43b1178870', 'v87b6f7faa1', 've3a4e95450', 'v2ba2cde80c',
        'vfd33f960a0', 'v2af27f1d99', 'vd1e456a96a', 'vc2490cd526', 'vbe5e9075da', 'v1fbb66a671', 'v7eb85028bd', 'v846dd15c10', 've6d3c3991c', 'v9888e2b118', 'va61e14aae1', 'v227e466e4c', 'v36ce9d0ce2', 'vfa24915582', 'v8403dc95a7', 'v03ac460573', 'v30802d5755', 'va1d6ffc38e',
        've7abf135a1', 'vdd194766ef', 'vd2b5299c60', 'v5c74a7f7c2', 'v2e28d98155', 'v0d9b75fb77', 'v9a51fa0604', 'vac7174f7d7', 'v4ef7e03a3d', 'vcb53067efb', 'v0782b80847', 'v4e39256948', 'v9e84481157', 'vf07cedc00e', 'v179bdd5fdc', 'v1c267d0ae0', 'vf1d764b725', 'v7e507bf789',
        'v905d929624', 'v65d75e9910', 'v3e6cb0c2ee', 'vbfa2c57ce1', 'vee168227cb', 'vf8efdc3065', 'v5c16d3ba16', 've86603dc98', 'vcc0f1cf783', 'v09d4f6827f', 'v25c6ec3ace', 'vb0823dcf7f', 'v1c19721f6c', 'vafd8994c7c', 'v10f9dc1c91', 've9c0373816', 'v4e0640d813', 'vf32361f889',
        'v045ad36d21', 'vc8f7235da9', 'v6064a81467', 'v4db26cd17c', 'vb76735963c', 'vc7d474805d', 'vacb03b9fb3', 'vcae8961524', 'v3ccaf9d71d', 'v0f1e1f7340', 'vfd69d451fa', 'v60f6d35f8f', 'v99d62ba67c', 'v767490d09c', 'vc3e159acb5', 'vf18101a839', 'v07030fa29a', 'vf0666a8e57', 'vb657d00fca',
        'vd20d3d9c98', 've1f633f2bb', 'v11dde3b50d', 'v2c6279905b', 'vd034a1eb4b', 'vf113d2ca5a', 'vda2c72c520', 've0a89f7679', 'v5e6f0a1b14', 'v79d77ee3e9', 'vaa1675979d', 'v561d27442a', 'v6b0413529e', 'v88f949b2d0', 'v33a0c67195', 'v20abb17838', 'vaa514f0cc5', 'v23e2e47088',
        'v63bb6f19d3', 'v4504b0f506', 'v06bb21fb64', 'vc65d635710', 'vfdc645f82f', 'v387614dcd1', 'v51979f69e3', 'v428e78fedc']

T = {}
def crane(n, h, side=1): x, z, w, d, *_, y = P[n]; return x + side * (w / 2 + 4), z, y + h + 22
# ---- SAS Crown: dark grey and black, stacks of balconies in white frames that shift from floor to floor, blue-grey glass at the corners, upright light strips from foot to top, the name on the roof
DARK, LIGHT = '#41474e', '#c6cacc'; BOXES = dict(share=.3, deep=.8, w=.4, col='#e4e5e3'); STACK = dict(sys='balcony', col=DARK, d=-1., veranda=dict(deep=1., rail='glass', col='#6f7f8a'), crates=BOXES); CORNER = GLASS('darkblue', '#5b6f84', mirror=.5)
CROWN = dict(sys='punched', col=DARK, trim='#2e3338', win=[1.6, 2.2, .5], bay=3.4, glass='darkblue', mirror=.4, zones=[dict(u=[0, .1], **CORNER), dict(u=[.1, .125], sys='panel', col=LIGHT, d=.6), dict(u=[.14, .36], **STACK), dict(u=[.4, .425], sys='panel', col=LIGHT, d=.6), dict(u=[.44, .56], **CORNER), dict(u=[.575, .6], sys='panel', col=LIGHT, d=.6), dict(u=[.64, .86], **STACK), dict(u=[.875, .9], sys='panel', col=LIGHT, d=.6), dict(u=[.9, 1], **CORNER)])
for k in (1, 2, 3): T[f's-sas{k}'] = {**flats('SAS Crown', 58, 230., DARK, LIGHT, sure=('published', 'estimated'), rail='glass'), 'sides': {'all': CROWN}, 'ground': dict(h=9, face='glass', canopy=True), 'crown': dict(type='screen', h=5, col=LIGHT), 'podium': dict(floors=3, use='parking', face='louvre', col='#565c62', grow=2, fh=3.8), 'signs': [SIGN('SAS', q, '#ffffff', 5., 'roof') for q in ('north', 'west')]}
T['s-sas3'].update(corner='round', cornerSize=8)
# ---- One Golden Mile: grey end walls with narrow slits, blue-grey glass between them, the name in white along the top
SLITS = dict(sys='punched', col='#5b626b', trim='#4a5058', win=[2.6, .8, 1.6], bay=7., glass='darkblue', mirror=.3)
T['w1133389547'] = office('One Golden Mile', 16, 66.7, {'all': GLASS('grey', '#71808e', mirror=.5, zones=[dict(u=[0, .14], **SLITS, d=.4), dict(u=[.86, 1], **SLITS, d=.4)])}, sure=('published', 'estimated'), crown=dict(type='screen', h=4, col='#8f979d'), signs=[SIGN('ONE GOLDEN MILE', q, h=2.4) for q in ('north', 'east', 'west')])
# ---- Prestige Beverly Hills: white and cream, every floor with a balcony of dark bars between broad white piers, brown base, glass boxes on the roof
def white(name, floors, h, pier='#eeebe2', trim='#8f7a70', rail='bars', sure=('published', 'estimated'), **o):
    deep = dict(sys='balcony', col=pier, d=-1.2, veranda=dict(deep=1.2, rail=rail, col='#8a8782' if rail == 'bars' else '#9fb4bb')); t = flats(name, floors, h, pier, trim, sure=sure, rail=rail, **o)
    t['sides'] = {'all': dict(sys='punched', col=pier, trim='#c9c4b8', win=[1.3, 1.4, .9], bay=3.4, glass='grey', mirror=.2, ac=.12, wash=.1, zones=[dict(u=[.05, .27], **deep), dict(u=[.38, .62], **deep), dict(u=[.73, .95], **deep)], boxes=[dict(u=[0, 1], f=[0, 2], sys='punched', col=trim, trim=trim, win=[1.3, 1.4, .9], bay=3.4, glass='grey', d=.15)])}
    return t
for k in (1, 2, 3): T[f's-beverly{k}'] = {**white('Prestige Beverly Hills', 36, 122.), 'crown': dict(type='screen', h=5, col='#6f94b8')}
# ---- Prestige Tranquil: white with small dark balconies in rows, two grey floors at the foot, the name on the roof
for i in ('w1271780182', 'w1271780183', 'w1271780184', 'w1271780185'): T[i] = {**white('Prestige Tranquil', 35, 107.5, '#eff0ee', '#8b8e90'), 'signs': [SIGN('PRESTIGE', q, '#33383d', 2.6, 'roof') for q in ('west', 'east')]}
# ---- Poulomi Avante: terracotta fields in white frames
CLAY = dict(sys='punched', col='#a5593f', trim='#8c4832', win=[1.5, 1.45, .9], bay=3.3, glass='grey', mirror=.2, zones=[dict(u=[0, .04], sys='panel', col='#e9e4d9', d=.5), dict(u=[.12, .3], sys='balcony', col='#e9e4d9', d=-1., veranda=dict(deep=1., rail='bars', col='#5d5a56')), dict(u=[.42, .58], sys='balcony', col='#e9e4d9', d=-1., veranda=dict(deep=1., rail='bars', col='#5d5a56')), dict(u=[.7, .88], sys='balcony', col='#e9e4d9', d=-1., veranda=dict(deep=1., rail='bars', col='#5d5a56')), dict(u=[.96, 1], sys='panel', col='#e9e4d9', d=.5)])
for k in (1, 2, 3): T[f's-avante{k}'] = {**flats('Poulomi Avante', 25, 78., '#a5593f', '#e9e4d9', sure=('estimated', 'estimated')), 'sides': {'all': CLAY}, 'crown': dict(type='parapet', h=2.4, col='#e9e4d9')}
# ---- ASBL Spire: one broad cream slab, dark balconies stacked in cream frames that jump half a bay every few floors
SPIRE = dict(sys='punched', col='#ddcfb6', trim='#c4b496', win=[1.4, 1.45, .9], bay=3.3, glass='grey', mirror=.2, zones=[dict(u=[a, a + .075], sys='balcony', col='#ddcfb6', d=-1.3, veranda=dict(deep=1.3, rail='bars', col='#6d6459'), crates=dict(share=.45, deep=.7, w=.5, col='#ece2cd')) for a in (.03, .15, .27, .39, .53, .65, .77, .89)])
T['s-spire'] = {**flats('ASBL Spire', 37, 118., '#ddcfb6', '#8a7c69', sure=('published', 'estimated')), 'sides': {'all': SPIRE}}
# ---- Ramky One Odyssey: cream-white, tall upright strips, some storeys drawn together by white bands; Ramky One Astra lower
for k in (1, 2, 3): T[f's-odyssey{k}'] = white('Ramky One Odyssey', 37, 120., '#e8e5da', '#b7b0a2'); T[f's-astra{k}'] = white('Ramky One Astra', (20, 20, 15)[k - 1], (64., 64., 49.)[k - 1], '#ece8de', '#7d776f', sure=('published', 'guess'))
# ---- The Trilight: white and teal, topped out, its upper floors still wrapped in blue screens (Kokapet Lake pictures, July 2026)
for i, f, h in (('w1300724884', 57, 200.), ('w1300724886', 47, 168.), ('w1300724885', 50, 176.)): T[i] = {**white('The Trilight', f, h, '#e4e6e4', '#4d8f8a', rail='glass'), 'veil': dict(h=16., col='#4a72a6'), 'roof': []}
# ---- My Home Apas: three towers at full height in grey concrete with white strips and grey and red screens at the top, the others still growing
for k in (1, 2, 3): T[f's-apas{k}'] = {**flats('My Home Apas', 45, 153., '#b4b2ac', '#e3e2dc', sure=('published', 'estimated')), 'veil': dict(h=12., col='#8d5049'), 'roof': []}
for k, h in ((4, 85.), (5, 90.), (6, 125.), (7, 82.)): T[f's-apas{k}'] = shell('My Home Apas', h, at=crane(f'apas{k}', h) if k in (4, 6) else None, net='#7d8289')
# ---- Grava: offices finished in glass, homes behind them still growing
GRAVA = GLASS('bluegreen', '#8fb0b8', mirror=.5, bands=[dict(**{'from': 1, 'to': 36}, col='#dfe4e4', h=.6)], zones=[dict(u=[.3, .34], sys='panel', col='#dfe4e4', d=.6), dict(u=[.66, .7], sys='panel', col='#dfe4e4', d=.6)])
for k, f in ((1, 36), (2, 35)): T[f's-business{k}'] = office('Grava Business Park', f, 156. if k == 1 else 152., GRAVA, sure=('published', 'guess'), podium=dict(floors=4, use='parking', face='louvre', col=GREY, grow=3, fh=3.8))
T['s-business3'] = shell('', 126., at=crane('business3', 126.), fh=4.2, office_=True, net='#7f8d95')
for k, h in enumerate((72., 76., 74., 70., 83., 98., 85.)): T[f's-grava{k + 1}'] = shell('My Home Grava Residences', h, at=crane(f'grava{k + 1}', h, -1 if k < 4 else 1) if k in (0, 2, 5) else None)
# ---- offices beside the Golden Mile and on the lake road
INFO = GLASS('blue', '#2f6fa8', mirror=.5, bands=[dict(**{'from': 1, 'to': 27}, col='#3d80b6', h=.5)], zones=[dict(u=[.68, .74], sys='frame', col='#8a8d8f', d=-1.2)], boxes=[dict(u=[.94, 1], f=[k, k + 1], d=-2., open=True, edge='#aeb6bb') for k in (4, 8, 12, 16, 20, 24)])      # deep blue glass, open ledges at the corners, a recess with bare floors, a dark pylon at the end
T['w1534498552'] = office('GAR Infobahn Tower 5', 27, 120., {'all': INFO, 'west': dict(INFO, zones=[dict(u=[0, .16], sys='panel', col='#4e4540', d=1.4), *INFO['zones']])}, sure=('estimated', 'estimated'), signs=[SIGN('GAR INFOBAHN', q, h=3., u=.85, v=.93) for q in ('north', 'east')])
for i, f, h in (('w689203494', 14, 61.), ('w689203497', 11, 46.), ('w689203495', 11, 46.)): T[i] = office('GAR Laxmi Infobahn', f, h, GLASS('bluegreen', '#5f8f98', bands=[dict(**{'from': 1, 'to': f}, col='#dfe2e2', h=.7)]), sure=('estimated', 'guess'), signs=[SIGN('GAR LAXMI INFOBAHN', 'north', h=2.)] if i == 'w689203494' else [])
AVENUE = GLASS('blue', '#6f93a8', mirror=.45, bands=[dict(**{'from': 1, 'to': 29}, col='#e2e4e2', h=.7)], zones=[dict(u=[.22, .26], sys='panel', col='#d8dad6', d=.6), dict(u=[.74, .78], sys='panel', col='#d8dad6', d=.6)])
for k in (1, 2): T[f's-west{k}'] = office('Rajapushpa West Avenue', 28, 114., AVENUE, sure=('published', 'guess'), podium=dict(floors=3, use='parking', face='louvre', col=GREY, grow=1, fh=3.8), signs=[SIGN('RAJAPUSHPA', 'east', h=2.6)])
T['s-plot1'] = office('', 19, 82., GLASS('blue', '#5a86ab', bands=[dict(**{'from': 1, 'to': 19}, col='#dfe2e2', h=.5)]))
# ---- bare frames
T['s-plot8'] = shell('', 104., net='#d6d9d4'); T['s-pinnacle'] = shell('Jayabheri The Pinnacle', 150., at=crane('pinnacle', 150.), net='#3f8f86'); T['s-aria'] = shell('Fairmount Aria', 108., at=crane('aria', 108.), fh=4.1, office_=True, net='#7f8d95')
T['s-north1'] = shell('', 105., at=crane('north1', 105.)); T['s-north2'] = shell('', 98.); T['s-lakeridge'] = shell('Sattva Lakeridge', 110., at=crane('lakeridge', 110.)); T['s-mgit'] = shell('', 58., net='#9a9a94')
# ---- flats
for k, h in enumerate((125., 125., 125., 125., 74., 125.)): T[f's-pristinia{k + 1}'] = {**flats('Rajapushpa Pristinia', round((h - 5) / 3.1), h, '#e9e5da', '#8b7c6c', sure=('published', 'estimated')), 'veil': dict(h=10., col='#4f8f6a'), 'roof': []}
for k in (1, 2): T[f's-treasor{k}'] = white('Hallmark Treasor', 30, 95., '#eceae3', '#a58f7a', sure=('published', 'guess')); T[f's-twin{k}'] = white('', 33, 107., '#e9e6dd', '#9a8f80', sure=('estimated', 'guess'))
for k, h in enumerate((86., 88., 80., 80., 70.)): T[f's-south{k + 1}'] = flats('', round(h / 3.1), h, '#e6e2d8', '#7c8791', sure=('estimated', 'guess'))
VALAR = dict(sys='punched', col='#bfae98', trim='#a8967f', win=[1.4, 1.5, .8], bay=3.3, glass='grey', mirror=.2, zones=[dict(u=[a, a + .13], sys='balcony', col='#cdbfab', d=-1.2, veranda=dict(deep=1.2, rail='bars', col='#8a7a68')) for a in (.04, .22, .43, .62, .81)])
T['s-valar'] = {**flats('DSR Valar', 38, 122., '#bfae98', '#8a7a68', sure=('estimated', 'estimated')), 'sides': {'all': VALAR}, 'veil': dict(h=9., col='#4f8f6a'), 'roof': []}
T['w1534498543'] = white('Cybercity Westbrook', 36, 112., '#e2ddd0', '#a39a8a', sure=('estimated', 'estimated'))
for i in ('w1233634441', 'w1233634442', 'w1233634443', 'w1233634444'): T[i] = flats('My Home Tarkshya', 32, 104., '#ece8dc', '#a0765a', sure=('published', 'guess'))
for i in ('w626663674', 'w626663675', 'w626663676', 'w626663677', 'w626663678', 'w626663679', 'w626663680', 'w626663681', 'w626663682', 'w626663683'): T[i] = flats('Rajapushpa Atria', 15, 49., '#e8dfca', '#96705a', sure=('published', 'guess'))
for i in ('w1131475586', 'w1131475587', 'w1131475589'): T[i] = flats('Rajapushpa Regalia', 19, 61., '#e6dcc6', '#8d6a52', sure=('published', 'guess'))
T['w1234909360'] = white('Jayabheri The Peak', 30, 103., '#ebe8df', '#6e675f', rail='glass'); T['w625487759'], T['s-7hills'] = (flats('7 Hills Apartments', 30, 96., '#e7dfcd', '#9b7f66', sure=('estimated', 'guess')) for _ in range(2)); T['w356264343'] = flats('7 Hills Apartments', 26, 84., '#e7dfcd', '#9b7f66', sure=('estimated', 'guess'))

B = houses(T)
for i, q in {'w1243103669': dict(use='industrial', style='tin_shed', lv=1, h=12.)}.items(): B[i] = q      # a hall of 185 x 90 m with a white roof, without a shadow of any length
# Sheds and halls that the map gives no use, looked at one by one on the satellite picture of 13 December 2026; guess: use of each, and that the three white roofs by the southern border are flats of about 18 m (their shadows)
B.update({'v7b0112660c': dict(use='industrial', style='tin_shed', lv=1, h=9.), 'v7e5a4e5115': dict(use='office', style='site_net', lv=4, h=14.4), 'v652c3ab9e2': dict(use='apartments', style='apt_balcony', lv=5, h=18.), 'va39cc62931': dict(use='apartments', style='apt_balcony', lv=5, h=18.), 'v0c07592dc5': dict(use='apartments', style='apt_balcony', lv=5, h=18.)})

if __name__ == '__main__': write(Path(__file__).parent, T, B, GONE, OUTLINES)
