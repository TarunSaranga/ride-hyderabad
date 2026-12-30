"""High-rises of the Financial District and Nanakramguda: outlines of those built since the maps were drawn, floors, heights and fronts.

    python pipeline/financial-district/towers.py        -> towers.json and readings.json, read by pipeline/section/buildings.py

Fronts marked `counted` or `estimated`: photographs of Mapillary (April 2023, April, June, July and October 2025, June and October 2026) and KartaView (drives 10835785 of April and 11401049 of June 2025), CC BY-SA 4.0,
looked at only. Floors and heights: OpenStreetMap; Wikipedia's list of tall buildings in Hyderabad (SAS iTower 37 floors, 153.95 m; Meenakshi Elan 46, 182.85 m; Myscape Yoo 59, 201.1 m; Western Marina 46, 173.6 m;
Olympus by Sumadhura 45, 153.3 m); makers' and builders' pages and listings (Amazon: 15 floors, 86 m; Prestige High Fields 33; Aparna Zenon 14 towers of 33; Pacifica Hillcrest 10 towers of 21; Western Springs
7 towers of 36 over stilts, 90 % done in November 2026; ASBL Spectra 4 towers of 39; Capital 45: 45, being built; EON 22 floors of offices, finished 2026). Laser (laser.json) where a track crosses. The rest: height map.

Outlines set by hand stand on Sentinel-2 pictures of 13 December 2026, 10 m a pixel, good to about 8 m; roofs of 120 m lie some 7 m west and 5 m south of their feet there, which is taken off. guess: their plan
inside that; every front with `sides: guess`; which floors a shell has reached (from the length of its shadow, sun 45 degrees up, 154 degrees round)."""
import json, math
from pathlib import Path

CREAM, WHITE, STONE, GREY, SILVER, BROWN, SAND = '#e9e2d0', '#e6e4de', '#8f9190', '#a7aaab', '#c3c7c9', '#6b5648', '#cbb894'

def plan(x, z, w, d, turn=0., notch=0.):
    """Outline round a middle: w across, d along, turned clockwise by so many degrees; `notch` cuts a light well of that depth into the middle of each wide wall."""
    a, b, n = w / 2, d / 2, w * .11; P = [(-a, -b), (-n, -b), (-n, -b + notch), (n, -b + notch), (n, -b), (a, -b), (a, b), (n, b), (n, b - notch), (-n, b - notch), (-n, b), (-a, b)] if notch else [(-a, -b), (a, -b), (a, b), (-a, b)]
    c, s = math.cos(math.radians(turn)), math.sin(math.radians(turn)); return [[round(x + u * c - v * s, 1), round(z + u * s + v * c, 1)] for u, v in P]

SPRINGS = [(-3497, 3072), (-3536, 3135), (-3413, 3158), (-3489, 3211), (-3364, 3208), (-3264, 3265), (-3204, 3290)]
MARINA = [(-3711, 3022), (-3594, 3029), (-3688, 3096), (-3638, 3108)]
OUTLINES = {**{f's-springs{k + 1}': plan(x, z, 46, 34, 20, 6) for k, (x, z) in enumerate(SPRINGS)}, **{f's-marina{k + 1}': plan(x, z, 44, 34, 20, 6) for k, (x, z) in enumerate(MARINA)},
            's-elan1': plan(-2927, 3197, 52, 36, 9, 6), 's-elan2': plan(-2867, 3206, 52, 36, 9, 6), 's-elan3': plan(-2910, 3260, 58, 38, 9, 6),
            's-spectra1': plan(-3837, 3365, 26, 46, -20), 's-spectra2': plan(-3817, 3418, 26, 46, -20), 's-spectra3': plan(-3790, 3360, 26, 68, -20), 's-spectra4': plan(-3741, 3366, 26, 78, -20),
            's-olympus1': plan(-3510, 2055, 50, 56, 6, 8), 's-olympus2': plan(-3598, 2040, 50, 40, 6, 8), 's-hillcrest7': plan(-4650, 3262, 26, 60, -3),
            's-itower': [[-2511, 1961], [-2465, 1972], [-2482, 2046], [-2484, 2070], [-2494, 2122], [-2556, 2104], [-2540, 2040]]}
GONE = ['w1527499440',      # the outline of a whole walled compound, not of a house
        's-2509x2032', 's-2484x2056', 's-2452x1987', 's-2460x2004', 'v7d6811a835', 's-3817x3399', 's-3765x3410', 's-3510x2059', 's-3598x2048', 's-4037x2396', 's-4056x2426', 's-3985x2460', 'vd96bf7d213',
        's-3738x2125', 's-3814x2221', 'v54bba0902f', 's-3988x1916', 's-3963x1934', 's-3929x1956', 'vd7c1078dc6', 's-4031x2001', 's-5026x1958', 's-4636x1924', 'v7d9d8c319e', 'vb5033aa442', 'vfa50ce1837', 's-4843x1515', 's-4859x1486',
        's-4145x1884', 've14cedeb83', 's-3808x1509', 's-2971x2440', 'vb2f9fb76ae', 'w1251536292', 's-4791x2764.part1', 'v3f26e16b71', 'v41563f5f64', 's-4329x1763']

GLASS = lambda glass, tint, **o: dict(dict(sys='curtain', glass=glass, tint=tint, mirror=.45, bay=1.5, mullion='vertical', spandrel=.9), **o)
def office(name, floors, h, sides, crown=None, base=None, sure=('estimated', 'guess'), use='office', style='it_glass_blue', state='built', **o):
    s = sides if any(k in sides for k in ('all', 'north', 'south', 'east', 'west')) else {'all': sides}
    return dict(name=name, h=h, floors=floors, ground=base or dict(h=7, face='glass', canopy=True), sides=s, crown=crown or dict(type='screen', h=3.6, col=SILVER), roof=['chiller', 'lift', 'tank'], night=dict(lit=.42), far='storeys', detail=24, state=state,
                evidence=dict(h=sure[0], floors=sure[0], sides=sure[1], col='estimated' if sure[1] != 'guess' else 'guess'), _use=use, _style=style, **o)
def flats(name, floors, h, col=CREAM, trim=BROWN, sure=('published', 'guess'), rail='bars', glass=None, **o):
    deep = dict(sys='balcony', col=col, d=-1.1, veranda=dict(deep=1.1, rail=rail, col=trim if rail != 'glass' else '#9fb4bb')); wall = dict(sys='punched', col=col, trim=trim, win=[1.5, 1.45, .9], bay=3.3, glass='grey', mirror=.2, ac=.1, wash=.12)
    long = dict(wall, zones=[dict(u=[.06, .2], **deep), dict(u=[.24, .3], sys='panel', col=trim), dict(u=[.4, .6], **deep), dict(u=[.7, .76], sys='panel', col=trim), dict(u=[.8, .94], **deep)])
    return dict(name=name, h=h, floors=floors, ground=dict(h=5, face='stilt'), sides={'all': long}, crown=dict(type='parapet', h=1.8, col=col), roof=['tank', 'lift', 'solar'], night=dict(lit=.32), far='storeys', detail=20, state='built',
                evidence=dict(h=sure[0], floors=sure[0], sides=sure[1], col='guess' if sure[1] == 'guess' else 'estimated'), _use='apartments', _style='apt_tower', **o)
def shell(name, h, at=None, fh=3.3, net='#4f8f6a', office_=False, **o):
    """A tower still being built: bare frame with nets, a crane beside it."""
    return dict(name=name, h=h, floors=round(h / fh), state='construction', clad=0., net=net, sides={'all': dict(sys='frame', bay=6. if not office_ else 8.4, col='#aaa79f')}, crown=dict(type='flat'), night=dict(lit=.02), far='storeys', detail=16,
                **({'masts': [dict(at=at[:2], top=at[2], jib=45)]} if at else {}), evidence=dict(h='estimated', floors='estimated', sides='guess', col='guess'), _use='site', _style='site_net', **o)
SIGN = lambda text, side, col='#ffffff', h=2.6, at='top', **o: dict(text=text, side=side, at=at, col=col, h=h, lit=True, **o)

T = {}
# ---- ICICI Bank: one long block of deep blue glass on a grey stone base; upright silver strips, big square openings with terraces, the name in red and orange high up on the east end
ICICI = GLASS('blue', '#2f64a0', zones=[dict(u=[.02, .06], sys='panel', col=SILVER, d=.4), dict(u=[.31, .34], sys='panel', col=SILVER, d=.4), dict(u=[.64, .67], sys='panel', col=SILVER, d=.4)],
              boxes=[dict(u=[0, 1], f=[0, 3], sys='punched', col=STONE, win=[2.2, 1.6, .9], bay=4.2, d=.25), dict(u=[.12, .22], f=[9, 12], d=-3., open=True, edge=SILVER), dict(u=[.44, .54], f=[6, 9], d=-3., open=True, edge=SILVER), dict(u=[.76, .86], f=[10, 13], d=-3., open=True, edge=SILVER)])
T['w860328529'] = office('ICICI Bank Towers', 16, 84.6, {'all': ICICI, 'east': GLASS('blue', '#2f64a0', zones=[dict(u=[.44, .56], sys='panel', col=SILVER, d=.4)], boxes=[dict(u=[0, 1], f=[0, 3], sys='punched', col=STONE, win=[2.2, 1.6, .9], bay=4.2, d=.25)])},
                         crown=dict(type='screen', h=5, col=SILVER), base=dict(h=8, face='panel', col=STONE, canopy=True), sure=('estimated', 'estimated'), signs=[SIGN('ICICI Bank', 'east', '#e8621f', 4.5, u=.25), SIGN('ICICI Bank', 'south', '#e8621f', 4., u=.9)])
# ---- Sheraton: a slab in brick red with small windows, its western part golden, two tall grey pylons with glass between them at the east end
RED = dict(sys='punched', col='#8e4a3a', trim='#7b3e31', win=[1.5, 1.7, .8], bay=3.4, glass='darkblue', mirror=.3)
T['w342252954'] = office('Sheraton Hyderabad', 12, 59.8, {'all': RED, 'east': dict(RED, zones=[dict(u=[0, .16], sys='panel', col=GREY, d=1.2), dict(u=[.16, .84], **GLASS('darkblue', '#33475a')), dict(u=[.84, 1], sys='panel', col=GREY, d=1.2)])}, use='hotel', style='hotel',
                         crown=dict(type='parapet', h=2.4, col='#8e4a3a'), base=dict(h=8, face='glass', canopy=True), sure=('counted', 'estimated'), signs=[SIGN('SHERATON', 'north', h=2.6, u=.82), SIGN('SHERATON', 'south', h=2.6, u=.18)])
T['w342252796'] = office('Sheraton Hyderabad', 12, 60.9, dict(RED, col='#b9924e', trim='#a07d40'), use='hotel', style='hotel', crown=dict(type='parapet', h=2.4, col='#b9924e'), base=dict(h=8, face='glass'), sure=('counted', 'estimated'))
# ---- offices along Road No. 1 and Road No. 2
T['w625519246'] = office('Kapil Towers', 20, 76.6, {'all': GLASS('darkblue', '#33485c', zones=[dict(u=[0, .12], sys='panel', col=GREY), dict(u=[.42, .58], sys='balcony', col=CREAM, d=-.9, veranda=dict(deep=.9, rail='wall', col=CREAM)), dict(u=[.88, 1], sys='panel', col=GREY)])}, sure=('published', 'estimated'),
                         podium=dict(floors=3, use='parking', face='louvre', col=GREY, grow=0, fh=3.6), signs=[SIGN('KAPIL TOWERS', 'west', h=2.4)])
FRAMES = dict(sys='ribbon', col='#b9bab7', trim='#8d908f', glass='darkblue', mirror=.35, spandrel=1.4, bay=8., frame=dict(w=1.6, deep=.5, col='#c9cac6'), zones=[dict(u=[.3, .36], sys='panel', col='#8d908f', d=.5), dict(u=[.66, .72], sys='panel', col='#8d908f', d=.5)])
T['w342032577'] = office('Meenakshi Technova', 10, 45.9, FRAMES, style='it_acp_ribbon', sure=('published', 'estimated'), signs=[SIGN('MEENAKSHI TECHNOVA', 'south', h=2.)])
T['w342031390'] = office('', 11, 45.6, FRAMES, style='it_acp_ribbon', sure=('laser', 'estimated'), signs=[SIGN('CAPGEMINI', 'south', '#1b6fb0', 2.2)])
T['s-4608x1687'] = office('Rajapushpa Summit', 13, 52.3, GLASS('blue', '#5f86a0', bands=[dict(**{'from': 1, 'to': 13}, col=WHITE, h=.7)]), signs=[SIGN('RAJAPUSHPA SUMMIT', 'west', h=2.)]); T['s-4652x1716'] = office('Rajapushpa Atria', 11, 43.2, GLASS('bluegreen', '#5b8a90', bands=[dict(**{'from': 1, 'to': 11}, col=WHITE, h=.7)]))
# ---- BSR Tech Park and its neighbours on the ISB road: teal glass behind level blades in light grey frames, the west corner notched with white bands
TEAL = GLASS('green', '#2f9a94', mirror=.5, fins=dict(dir='h', n=1, deep=.7, col=SILVER, w=.12), frame=dict(w=2.2, deep=1.0, col='#c9cbc8'), zones=[dict(u=[.48, .52], sys='panel', col='#c9cbc8', d=.9)], boxes=[dict(u=[0, 1], f=[0, 3], sys='punched', col='#cfcac0', win=[2.6, 1.8, .8], bay=4.2, d=.3)])
NOTCH = dict(TEAL, zones=[dict(u=[0, .2], sys='ribbon', col=WHITE, glass='darkblue', spandrel=1.5, bay=6., d=-1.6), dict(u=[.56, .6], sys='panel', col='#c9cbc8', d=.9)])
T['w1235251873'] = office('BSR Tech Park', 22, 115.7, {'all': TEAL, 'west': NOTCH}, sure=('published', 'counted'), base=dict(h=8, face='panel', col='#cfcac0', canopy=True), signs=[SIGN('firstsource', 'north', h=3., u=.88, v=.82), SIGN('MassMutual', 'north', h=2.6, u=.12, v=.86)])
T['w1235251875'] = office('BSR Tech Park 2', 21, 106.9, {'all': TEAL, 'west': NOTCH}, sure=('published', 'estimated'), base=dict(h=8, face='panel', col='#cfcac0', canopy=True))
BLUE = GLASS('darkblue', '#3c5a78', mirror=.5, bands=[dict(**{'from': 1, 'to': 40}, col='#b9c4cc', h=.55)], zones=[dict(u=[.0, .16], sys='ribbon', col='#dfe2e2', glass='darkblue', spandrel=1.6, bay=5., d=.3)])
T['w1235251874'] = office('Vamsiram SD Tech Park', 25, 101.3, BLUE, sure=('estimated', 'counted'), base=dict(h=9, face='glass', recess=3, canopy=True))      # 24 rows of glass over the entrance storeys (Mapillary 1844889842959739); the map says 32 floors
T['w1133394530'] = office('Sohini Tech Park', 18, 97.3, GLASS('blue', '#4f7ea6', bands=[dict(**{'from': 1, 'to': 18}, col='#dfe2e2', h=.6)]), sure=('published', 'estimated'), signs=[SIGN('OnePlus', 'east', '#e2231a', 2.8, u=.7), SIGN('SOHINI TECH PARK', 'north', h=2.2)])
T['w1222803959'] = office('Vamsiram Jyothi Tech Park', 23, 118.5, GLASS('blue', '#5b87a8', zones=[dict(u=[.3, .34], sys='panel', col=SILVER, d=.6), dict(u=[.66, .7], sys='panel', col=SILVER, d=.6)]), sure=('published', 'guess'))
T['w1222803958'] = office('Kapil Kavuri Hub', 12, 50.8, GLASS('bluegreen', '#5a8791', zones=[dict(u=[0, .14], sys='panel', col='#d6d3c8'), dict(u=[.86, 1], sys='panel', col='#d6d3c8')]), sure=('published', 'guess'), signs=[SIGN('KAPIL KAVURI HUB', 'east', h=2.2)])
WHITEGRID = dict(sys='ribbon', col='#eceae4', trim='#8f9290', glass='darkblue', mirror=.3, spandrel=1.9, bay=9.); T['w626328379'] = office('Golf Edge', 30, 100.5, {'all': WHITEGRID, 'west': dict(WHITEGRID, col='#8f9290'), 'east': dict(WHITEGRID, col='#8f9290')}, use='apartments', style='apt_tower', crown=dict(type='screen', h=5, col='#8f9290'), sure=('published', 'estimated')); T['w1235238469'] = dict(T['w626328379'], h=100.5)
T['s-3812x1557'] = office('Fairfield by Marriott', 33, 116.7, {'all': dict(sys='punched', col='#e4dfd2', trim='#9c8f7a', win=[1.8, 1.6, .8], bay=3.6, glass='grey', mirror=.3, zones=[dict(u=[.42, .58], sys='panel', col='#9c8f7a')])}, use='hotel', style='hotel', crown=dict(type='parapet', h=3, col='#e4dfd2'), signs=[SIGN('FAIRFIELD', 'south', '#2c5fa8', 3.)])
# ---- Sattva Knowledge Capital: sand-coloured walls with small square windows, teal glass, upright strips in dark red, a slatted brown screen round the corner of the third tower, the name on the roof
SMALL = dict(sys='punched', col=SAND, trim='#a8946f', win=[1.3, 1.3, 1.2], bay=3., glass='darkblue', mirror=.3)
SATTVA = GLASS('green', '#4f8f90', zones=[dict(u=[0, .26], **SMALL, d=.4), dict(u=[.26, .29], sys='panel', col='#6e2f2c', d=.8), dict(u=[.6, .63], sys='panel', col='#6e2f2c', d=.8), dict(u=[.74, 1], **SMALL, d=.4)], boxes=[dict(u=[0, 1], f=[0, 3], sys='louvre', col=SAND, d=.5)])
CURVE = GLASS('green', '#4f8f90', zones=[dict(u=[0, .34], sys='louvre', col='#7d6148', d=.9), dict(u=[.34, .52], sys='panel', col='#e2ddd0', mosaic=dict(cell=3., cols=['#e2ddd0', '#cfc7b6', '#b9ae98']), d=.5), dict(u=[.8, 1], **SMALL, d=.4)])
T['w342034210'] = office('Sattva Knowledge Capital 1', 12, 50.5, SATTVA, style='it_acp_ribbon', sure=('laser', 'estimated')); T['w1153101611'] = office('Sattva Knowledge Capital 2', 24, 104., SATTVA, style='it_beige', sure=('estimated', 'estimated'), signs=[SIGN('SATTVA', 'east', '#d8232a', 3.6, 'roof')])
T['w1153101610'] = office('Sattva Knowledge Capital 3', 24, 102., {'all': SATTVA, 'north': CURVE, 'west': CURVE}, style='it_acp_ribbon', sure=('estimated', 'estimated'))
T['w1247721916'] = shell('Google', 34., at=(-4120, 2330, 62.), fh=4.2, office_=True, net='#7f8d95')      # planned: 23 floors, a ring of glass round gardens; the shadow of 13 December 2026 is some 35 m long
# ---- Amazon: white and light grey panels, tall windows of dark blue glass two storeys high, base of glass and grey stone, three floors of services below twelve of offices
AMAZON = dict(sys='punched', col='#dcdcd6', trim='#b4b6b3', win=[2.5, 3.5, .3], bay=4.2, glass='darkblue', mirror=.4, zones=[dict(u=[.3, .36], sys='panel', col='#b4b6b3', d=.5), dict(u=[.7, .76], sys='panel', col='#b4b6b3', d=.5)], boxes=[dict(u=[0, 1], f=[0, 3], **GLASS('darkblue', '#4d6172'), d=-.6), dict(u=[.44, .62], f=[4, 13], **GLASS('darkblue', '#3f566c'), d=.7)])
T['w859667865'] = office('Amazon Hyderabad Campus', 15, 86., AMAZON, sure=('published', 'estimated'), base=dict(h=8, face='panel', col=STONE, canopy=True), style='it_acp_ribbon')
# ---- beside the Ring Road
T['w1212211122'] = office('One West', 24, 119.2, GLASS('blue', '#3f6f9f', zones=[dict(u=[.0, .07], sys='panel', col='#c9d2d8', d=.5), dict(u=[.93, 1], sys='panel', col='#c9d2d8', d=.5)]), sure=('published', 'estimated'), podium=dict(floors=4, use='parking', face='louvre', col=GREY, grow=1, fh=3.8), signs=[SIGN('ADP', 'east', '#d0271d', 5.), SIGN('ADP', 'south', '#d0271d', 5.)])
T['w1212211112'] = office('Vasavi GP Trends', 21, 88., dict(sys='ribbon', col='#e9e7e0', trim='#7a5c48', glass='darkblue', spandrel=1.5, bay=7., mirror=.35, zones=[dict(u=[.2, .26], sys='panel', col='#7a5c48', d=.4), dict(u=[.74, .8], sys='panel', col='#7a5c48', d=.4)]), style='it_acp_ribbon', sure=('estimated', 'estimated'), signs=[SIGN('GP TRENDS', 'east', '#b3261e', 2.6)])
T['w1212211120'] = office('Apollo Hospitals', 10, 47.9, dict(sys='ribbon', col='#e7e5de', trim='#2f8f8a', glass='bluegreen', spandrel=1.5, bay=6., mirror=.35), use='hospital', style='hospital', sure=('published', 'guess'), signs=[SIGN('Apollo Hospitals', 'east', '#1b7f7a', 2.6)])
T['w1212211121'] = office('Harsha Icon', 13, 53.7, GLASS('blue', '#5d83a3', frame=dict(w=1.6, deep=.6, col=WHITE)), sure=('estimated', 'guess'), signs=[SIGN('HARSHA ICON', 'east', h=1.8)]); T['w1212211111'] = office('', 13, 53.8, GLASS('blue', '#4d7aa2', frame=dict(w=1.8, deep=.7, col=WHITE)), sure=('estimated', 'estimated'))
T['w416846669'] = office('Star Hospitals', 11, 47.1, GLASS('blue', '#3f6fa3', zones=[dict(u=[0, .18], sys='punched', col='#d9cfb8', win=[1.6, 1.5, .9], bay=3.4, d=.4), dict(u=[.82, 1], sys='punched', col='#d9cfb8', win=[1.6, 1.5, .9], bay=3.4, d=.4)]), use='hospital', style='hospital', sure=('laser', 'estimated'), signs=[SIGN('STAR HOSPITALS', 'east', '#d32f2f', 2.6, 'roof'), SIGN('STAR HOSPITALS', 'north', '#d32f2f', 2.6, 'roof')])
T['w895409702'] = office('Elegans Emperia', 13, 55.3, GLASS('green', '#3f8f92', mirror=.55), sure=('laser', 'estimated'), corner='round', cornerSize=9, crown=dict(type='frame', h=5, col='#e2d8bf')); T['s-2978x1945'] = office('Mahaveer Gateway', 13, 54., GLASS('bluegreen', '#47808f', mirror=.5, bands=[dict(**{'from': 1, 'to': 13}, col='#dfe2e2', h=.5)]), sure=('estimated', 'estimated'), corner='round', cornerSize=6, base=dict(h=8, face='shops'))
T['w1534518465'] = office('', 21, 78., GLASS('blue', '#5684ab', mirror=.5), sure=('estimated', 'estimated'), corner='round', cornerSize=8); T['s-3139x1851'] = office('', 11, 47.2, GLASS('blue', '#6189a4', frame=dict(w=1.4, deep=.5, col=GREY)))
T['s-itower'] = office('SAS iTower', 37, 154., GLASS('blue', '#4a7598', mirror=.5, cornice=dict(every=9, h=1.2, deep=.8, col=SILVER)), sure=('published', 'guess'), podium=dict(floors=5, use='parking', face='louvre', col=GREY, grow=0, fh=3.8), crown=dict(type='screen', h=5, col=SILVER))
# ---- hospitals and offices round the Continental crossing
T['w625488923'] = office('Continental Hospitals', 15, 69.6, dict(sys='ribbon', col='#e8e5db', trim='#8a7a66', glass='bluegreen', spandrel=1.5, bay=5.6, mirror=.35, zones=[dict(u=[.42, .58], **GLASS('bluegreen', '#4f8793'), d=.5)]), use='hospital', style='hospital', sure=('estimated', 'guess'), signs=[SIGN('CONTINENTAL HOSPITALS', 'north', '#1f5fa8', 2.6), SIGN('CONTINENTAL HOSPITALS', 'east', '#1f5fa8', 2.6)])
T['s-4686x2232'] = office('', 26, 112.4, GLASS('blue', '#54809f', zones=[dict(u=[.3, .35], sys='panel', col=SILVER, d=.5), dict(u=[.65, .7], sys='panel', col=SILVER, d=.5)]))
T['w1450218820'] = office('', 26, 112.4, GLASS('darkblue', '#456583', bands=[dict(**{'from': 1, 'to': 26}, col='#c9d0d4', h=.55)])); T['w1450218821'] = office('', 18, 77.3, GLASS('darkblue', '#456583', bands=[dict(**{'from': 1, 'to': 18}, col='#c9d0d4', h=.55)]), sure=('laser', 'guess'))
for i, f, h, c in (('s-4321x1811', 28, 123.4, '#4e7d9c'), ('vf5539f18d1', 26, 113.3, '#5b8a90'), ('s-4268x1749', 23, 98.4, '#4e7d9c')): T[i] = office('', f, h, GLASS('blue', c, fins=dict(every=3, deep=.4, col=SILVER)))
for i, h in (('s-4704x2570', 97.5), ('s-4640x2402', 92.7)): T[i] = office('Prestige SkyTech', 22, h, GLASS('blue', '#5b86a6', mirror=.5, cornice=dict(every=1, h=.4, deep=.5, col='#e2e4e2')), sure=('estimated', 'guess'))
T['s-3888x3028'] = office('Kalyani Tech Park', 22, 96.3, GLASS('bluegreen', '#4f8492', bands=[dict(**{'from': 1, 'to': 22}, col='#dfe2e2', h=.6)])); T['r17826513'] = office('Phoenix 285 T6', 18, 67.2, GLASS('blue', '#6f8c9c'), sure=('published', 'guess')); T['s-3400x3490'] = office('EON', 22, 90., GLASS('blue', '#5c87a4', bands=[dict(**{'from': 1, 'to': 22}, col='#e2e4e2', h=.6)]), sure=('published', 'guess'))
T['s-4791x2764'] = office('NorthStar District 1', 14, 54.1, dict(sys='ribbon', col='#dcd9cf', trim='#6d7376', glass='darkblue', spandrel=1.4, bay=8., mirror=.35), style='it_acp_ribbon'); T['s-5312x1838'] = office('Selenium', 10, 45.1, GLASS('blue', '#4f7ca3', zones=[dict(u=[0, .1], sys='panel', col=GREY), dict(u=[.9, 1], sys='panel', col=GREY)]), signs=[SIGN('KFINTECH', 'east', h=2.2)])
T['w342243558'] = office('Cognizant', 9, 39.2, dict(sys='ribbon', col='#d8d5cb', trim='#6f7577', glass='darkblue', spandrel=1.4, bay=7., mirror=.35), style='it_acp_ribbon', sure=('estimated', 'guess'), signs=[SIGN('COGNIZANT', 'east', '#1b4fa0', 2.4)])
T['w356238628'] = office('Wipro', 11, 51.1, dict(sys='ribbon', col='#d9d6cc', trim='#7a7f80', glass='blue', spandrel=1.4, bay=7., mirror=.35), style='it_acp_ribbon', signs=[SIGN('WIPRO', 'south', '#2f3f8f', 2.6)])
# ---- flats
for i in ('w1249557149', 'w1249557150', 'w1249557151', 'w1249557152', 'w1249557153', 'w1249557154', 'w1249557156', 'w1204139329', 'w1204139330', 's-4480x2422'): T[i] = flats('Prestige High Fields', 33, 105., '#e4dccb', '#8a6f58', sure=('published', 'estimated'))
MANTRI = lambda n, f, h: flats(n, f, h, '#e6dcc3', '#d9cf96', sure=('estimated', 'estimated'))      # cream walls, pale yellow panels below the windows, stacks of small balconies: Mapillary 435436842441732, November 2019
T['s-4484x1618'] = MANTRI('', 30, 99.); T['s-4581x1584'] = MANTRI('Mantri Cosmos', 29, 95.6); T['w342033189'] = MANTRI('', 24, 79.9)
T['w1133473145'] = flats('Sumadhura Acropolis', 32, 105., '#e7e3d8', '#8d6f5c', sure=('published', 'guess'))
for k in (1, 2): T[f's-olympus{k}'] = flats('Olympus by Sumadhura', 45, 150., '#e9e6de', '#77736c', rail='glass')
T['w1498580056'] = flats('Myscape Yoo', 59, 201., '#d9d6cd', '#4c4f52', rail='glass'); T['w1251536288'] = flats('', 27, 90.4, '#e6e1d4', '#8a7a68', sure=('estimated', 'guess'))
for k in (1, 2, 3): T[f's-elan{k}'] = flats('Meenakshi Elan', 46, 180., '#e2ded4', '#6f6a62', rail='glass')
for k in range(7): T[f's-springs{k + 1}'] = flats('Western Springs', 37, 124., '#e8e2d4', '#94795f')
for k, h in enumerate((110., 110., 45., 30.)): x, z = MARINA[k]; T[f's-marina{k + 1}'] = shell('Western Marina', h, at=(x + 27, z, -5 + h + 24) if k in (0, 2) else None)
for k in range(4): T[f's-spectra{k + 1}'] = flats('ASBL Spectra', 40, 132., '#e6e4de', '#7b8288', rail='glass')
T['s-4999x2713'] = office('Capital 45', 45, 160., GLASS('blue', '#5d87a5'), state='construction', clad=.55, net='#4f8f6a')      # guess: how far it is; 94 m high in 2023, 45 floors planned
for i in ('s-2584x3351', 's-2571x3401', 's-2569x3448', 's-2579x3527', 's-2410x3352', 's-2442x3401'): T[i] = flats('Aparna Zenon', 33, 107., '#e9e3d6', '#9a8068')
for i in ('s-4733x3333', 's-4777x3376', 's-4729x3411', 's-4674x3414', 's-hillcrest7'): T[i] = flats('Pacifica Hillcrest', 21, 67., '#e6dfd0', '#a88c70')
for i, n in (('s-4182x2544', 1), ('s-4213x2602', 2), ('s-4249x2662', 3)): T[i] = flats('Rajapushpa Eterna', 13, 42., '#e6e0d2', '#9b8a74', sure=('estimated', 'guess'))
T['w1234973007'] = flats('', 30, 96.6, '#e4e0d6', '#7f8a92', sure=('estimated', 'guess'))

B = {i: dict(name=t['name'], use=t.pop('_use'), style=t.pop('_style'), lv=t['floors'], h=t['h']) if '_use' in t else None for i, t in T.items()}
B['w1235238469'] = dict(B['w626328379']); T['w1235238469'].pop('_use', 0); T['w1235238469'].pop('_style', 0)
for i, q in {      # lower blocks that photographs or signs name
    'w386897463': dict(name='WaveRock Tower 1', use='office', style='it_glass_blue', lv=13, h=54.2), 'w1222714453': dict(name='WaveRock Tower 2.2', use='office', style='it_glass_blue', lv=12, h=53.3), 'w630847222': dict(name='WaveRock Tower 2.3', use='office', style='it_glass_blue', lv=12, h=52.),
    's-3898x2246': dict(name='WaveRock Tower 2.1', use='office', style='it_glass_blue', lv=19, h=86.5), 'w139444430': dict(name='Honeywell', use='office', style='it_acp_ribbon', lv=6, h=28., col='#e6e5df'), 'w342033505': dict(name='Virtusa', use='office', style='it_acp_ribbon', lv=8, h=35.1, col='#a9acad'),
    'w859667864': dict(name='Amazon Hyderabad Campus', use='office', style='it_glass_blue', lv=5, h=22.), 'w342034943': dict(name='Cyient', use='office', style='it_acp_ribbon', lv=6, h=27., col='#e9e8e3'), 'w342034942': dict(name='Cyient', use='office', style='it_acp_ribbon', lv=6, h=23.3, col='#e9e8e3'), 'w342034944': dict(name='Cyient', use='office', style='it_acp_ribbon', lv=6, h=28., col='#e9e8e3'),
    'r6162856': dict(name='Hitachi', use='office', style='it_acp_ribbon', lv=6, h=28.), 's-4953x2187': dict(name='Varun Motors', use='showroom', style='it_glass_blue', lv=6, h=29.), 'w871110254': dict(name='ValueMomentum', use='office', style='it_glass_blue', lv=10, h=44.),
    'w342250600': dict(name='CA Technologies', use='office', style='it_beige', lv=10, h=44.7), 'w342250690': dict(name='', use='office', style='it_beige', lv=7, h=29.), 'w342250611': dict(name='', use='office', style='it_beige', lv=8, h=33.5), 'w342252538': dict(name='Franklin Templeton', use='office', style='it_beige', lv=6, h=26.),
    'w342031874': dict(name='Capgemini', use='office', style='it_beige', lv=6, h=26.), 'w342031875': dict(name='Capgemini', use='office', style='it_beige', lv=6, h=28.), 'w342031973': dict(name='Capgemini', use='office', style='it_beige', lv=6, h=28.),
    's-5506x1694': dict(use='office', style='it_glass_blue', lv=11, h=47.8), 's-5454x1856': dict(use='office', style='it_glass_blue', lv=11, h=47.8), 's-4949x2844': dict(use='office', style='it_glass_blue', lv=11, h=47.8), 's-5009x2819': dict(use='office', style='it_glass_blue', lv=15, h=65.5), 's-4158x2762': dict(use='office', style='it_glass_blue', lv=12, h=48.9),
    's-4180x2796': dict(use='office', style='it_glass_blue', lv=9, h=40.1), 'v606072b741': dict(use='office', style='it_glass_blue', lv=13, h=57.1), 's-2419x2102': dict(use='office', style='it_acp_ribbon', lv=9, h=40.2), 's-4346x1604': dict(use='office', style='it_glass_blue', lv=17, h=70.8)}.items(): B[i] = q

if __name__ == '__main__':
    H = Path(__file__).parent; J = lambda v: json.dumps(v, ensure_ascii=False); rows = lambda d: '{\n' + ',\n'.join(f'"{k}": {J(v)}' for k, v in d.items()) + '\n}'
    (H / 'towers.json').write_text(rows(T) + '\n'); old = json.loads((H / 'readings.json').read_text()) if (H / 'readings.json').exists() else {}
    more = {i: v for i, v in old.get('buildings', {}).items() if i not in B}      # what was read elsewhere stays
    (H / 'readings.json').write_text('{\n"_": "High-rises are written by towers.py, whose text names the sources; `gone` are blocks traced over two towers at once, and machine-drawn pieces at the feet of mapped ones.",\n' f'"gone": {J(GONE)},\n"outlines": {rows(OUTLINES)},\n"buildings": {rows({**B, **more})}' '\n}\n'); print(len(T), 'towers,', len(B), 'readings')
