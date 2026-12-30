"""What is known of single buildings in Nallagandla; writes readings.json and towers.json, which pipeline/section/buildings.py reads.

    data/.venv/bin/python pipeline/nallagandla/known.py

Sources. "street": photographs of Mapillary (CC BY-SA 4.0), looked at and counted, none is in the project; most are of two drives along Nallagandla Road, id0lrifv of 12 August 2018 and x5pSmQ94 of 8 March 2026. "map": OpenStreetMap.
"raster": open building heights of mid 2023. "laser": NASA ICESat-2 (laser.json, and single passes named by their day). "satellite": Sentinel-2 scenes of 7 April and 13 December 2026, 10 m to a pixel: shows where a tower stands and, by its shadow, how high it is to about 5 m.
"listing": pages of brokers and builders, named at each entry. "guess": nobody has seen it."""
import json, math
from pathlib import Path
import numpy as np
import shapely
from shapely import Point, Polygon

HERE = Path(__file__).parent
WHITE, CREAM, SAND, GREY, DARK, BLACK, BROWN = '#e2e1dc', '#d9d2c3', '#c4b7a4', '#8f9294', '#5b5d60', '#3a3b3d', '#8a6a58'
B, OUT, GONE, T = {}, {}, [], {}


def slab(cx, cz, turn, a, b):
    """Rectangle a by b metres; `turn` degrees from east to south for its side a."""
    c, s = math.cos(math.radians(turn)), math.sin(math.radians(turn))
    return [[round(cx+u*c-v*s, 1), round(cz+u*s+v*c, 1)] for u, v in ((-a/2, -b/2), (a/2, -b/2), (a/2, b/2), (-a/2, b/2))]


def cut(shell, *courts, gap=1.6):
    """Outline of a house round open courts: one ring, with a slit of `gap` metres from each court to the outside, because an outline of the project has no holes."""
    p = Polygon(shell).buffer(0)
    for c in courts:
        q = Polygon(c).buffer(0); a, b = shapely.shortest_line(q, p.exterior).coords; d = np.subtract(b, a); d /= np.hypot(*d); p = p.difference(q).difference(shapely.LineString([np.array(a)-3*d, np.array(b)+3*d]).buffer(gap/2, cap_style='flat'))
    p = max(getattr(p, 'geoms', [p]), key=lambda g: g.area).simplify(.3); return [[round(x, 1), round(z, 1)] for x, z in p.exterior.coords[:-1]]


def flats(wall=WHITE, edge=SAND, recess=DARK, loggia=None, rail='bars', win=(1.4, 1.4, .95), **o):
    """A wall of a tall block of flats, the same from the left and from the right: coloured edge, wall with windows, balconies from side to side, wall, deep dark recess with small windows."""
    P = dict(sys='punched', col=wall, win=list(win), bay=3.2); half = [(0, .06, dict(sys='panel', col=edge, d=.12)), (.06, .2, P), (.2, .34, dict(sys='balcony', col=loggia or wall, d=-1.3, veranda=dict(deep=1.3, rail=rail, col=wall))), (.34, .44, P)]
    z = [dict(u=[a, b], **q) for a, b, q in half]+[dict(u=[.44, .56], sys='punched', col=recess, win=[.8, .8, 1.3], bay=2.4, d=-2.2)]+[dict(u=[round(1-b, 2), round(1-a, 2)], **q) for a, b, q in half[::-1]]
    return dict(sys='balcony', col=wall, trim=edge, glass='grey', mirror=.16, win=list(win), bay=3.2, ac=.15, zones=z, **o)


def level(wall=WHITE, back='#b9bcbd', core=GREY):
    """White balconies from end to end on every floor, a grey shaft in the middle."""
    v = dict(sys='balcony', col=back, d=-1.4, veranda=dict(deep=1.6, rail='wall', col=wall)); e = dict(sys='panel', col=wall)
    return dict(sys='balcony', col=wall, trim='#c6c8c8', glass='grey', mirror=.2, win=[2.4, 2., .3], bay=4., zones=[dict(u=[0, .04], **e), dict(u=[.04, .46], **v), dict(u=[.46, .54], sys='punched', col=core, win=[.9, 1., 1.1], bay=2.6, d=-1.), dict(u=[.54, .96], **v), dict(u=[.96, 1], **e)])


def tower(i, name, lv, h, side, ev, src, **o):
    B[i] = dict(lv=lv, h=float(h), use='apartments', style='apt_tower', **({'name': name} if name else {}))
    T[i] = {**dict(h=float(h), floors=lv, ground=dict(h=4.2, face='stilt'), sides=dict(all=side), crown=dict(type='parapet', h=1.6, col=side['col']), roof=['lift', 'tank'], roofCol='#a3a19c', night=dict(lit=.34), far='storeys', detail=24, evidence=ev, source=src), **o}


ways = lambda a, b: [f'w{k}' for k in range(a, b+1)]
OPEN = 'Open Buildings 2.5D 2023'

# ---- Aparna Sarovar Grande: nine blocks, 720 homes (listing: slideshare.net 75341960, mitsubishielectric.com): 20 floors ------------------------------------------
# street 2145931…, 4784013… (August 2018, from the north-west): white, on each side of the recess a pair of dark grey-brown strips from top to foot, an open frame over the corners of the roof. laser, 9 February 2019: 63.8 m on two of them.
def strips(wall, strip, recess, rail='bars'):
    P = dict(sys='punched', col=wall, win=[1.4, 1.4, .95], bay=3.2); V = dict(sys='balcony', col=wall, d=-1.3, veranda=dict(deep=1.3, rail=rail, col=wall)); S = dict(sys='panel', col=strip, d=.18)
    half = [(0, .13, P), (.13, .17, S), (.17, .21, P), (.21, .25, S), (.25, .39, V), (.39, .44, P)]
    z = [dict(u=[a, b], **q) for a, b, q in half]+[dict(u=[.44, .56], sys='punched', col=recess, win=[.8, .8, 1.3], bay=2.4, d=-2.2)]+[dict(u=[round(1-b, 2), round(1-a, 2)], **q) for a, b, q in half[::-1]]
    return dict(sys='balcony', col=wall, trim=strip, glass='grey', mirror=.16, win=[1.4, 1.4, .95], bay=3.2, ac=.15, zones=z)
GRANDE = strips('#dfddd7', '#6b625c', '#85817b')
for i in ways(1422235999, 1422236007): tower(i, 'Aparna Sarovar Grande', 20, 64., GRANDE, dict(h='measured', floors='published', plan='mapped', sides='counted'), ['slideshare.net 75341960', 'Mapillary id0lrifv'], crown=dict(type='frame', h=3.4, col='#dfddd7'))

# ---- Aparna Sarovar: fourteen blocks, 1,120 homes: 20 floors ------------------------------------------------------------------------------------------------------
# street 7608081…, 1142328… (August 2018, from the north-west): pinkish cream with tan strips and pale balconies. laser: 58.9, 59.6 and 59.9 m on three of them.
SAROVAR = flats('#dccbbb', '#b58f72', '#9b7d68', loggia='#d2bba7', rail='wall')
for i in ways(1422236926, 1422236939): tower(i, 'Aparna Sarovar', 20, 59.5, SAROVAR, dict(h='measured', floors='published', plan='mapped', sides='estimated'), ['squareyards.com 11435', 'Mapillary id0lrifv'], crown=dict(type='parapet', h=2.2, col='#b58f72'))

# ---- Aparna Sarovar Zenith: thirteen towers, 25 floors, 2,475 homes (listing: houssed.com 8256, gharpe.com) ----------------------------------------------------------
# raster 67 to 97 m. guess: colours, after the same builder's towers next door.
ZENITH = strips('#e3e1dc', '#a48a74', '#77736f', rail='glass')
for i in ways(1422235981, 1422235993): tower(i, 'Aparna Sarovar Zenith', 25, 80., ZENITH, dict(h='measured', floors='published', plan='mapped', sides='guess'), ['houssed.com 8256', OPEN], crown=dict(type='frame', h=4., col='#e3e1dc'))

# ---- Aparna Sarovar Zicon: fourteen towers of a ground floor and 26 (listing: roofandfloor.com 278, aparnaconstructions.com) ------------------------------------------
# The map still calls eight of them construction; satellite of December 2026: all have finished roofs and shadows of full length. guess: colours.
ZICON = flats('#d8d6d2', '#8f7a6a', '#66686b', loggia='#c9c4bb', rail='glass')
for i in ways(1422445934, 1422445947): tower(i, 'Aparna Sarovar Zicon', 27, 85., ZICON, dict(h='estimated', floors='published', plan='mapped', sides='guess'), ['roofandfloor.com 278', 'Sentinel-2'], crown=dict(type='frame', h=4., col='#d8d6d2'))

# ---- Aparna Sarovar Towers: three towers of 56 floors to be, on no map ------------------------------------------------------------------------------------------------
# skyscraperpage.com b193326 (place of block A, floors, begun 2023, to end 2028). laser: 26 m on 26 January and 43 m on 30 April 2026; satellite: shadows of 90 to 100 m in December 2026. guess: places of B and C, plan of 32 by 42 m, 29 floors standing, cranes.
for k, x, z, lv in (('a', -7791, -2828, 30), ('b', -7801, -2783, 29), ('c', -7834, -2737, 28)):
    i = f'sarovar_towers_{k}'; h = round(4.5+(lv-1)*3.3, 1); OUT[i] = slab(x, z, 14, 32, 40)
    tower(i, f'Aparna Sarovar Towers {k.upper()}', lv, h, dict(sys='frame', col='#8d8880', trim='#7a756d', bay=5.2, floor=3.3), dict(h='estimated', floors='estimated', plan='guess', sides='guess'), ['skyscraperpage.com b193326', 'Sentinel-2'], state='construction',
          ground=dict(h=4.5, face='stilt', bare=True), roof=[], crown=dict(type='flat', h=.6, col='#8d8880'), roofCol='#8d8880', net='#3f6d58', night=dict(lit=.01), masts=[dict(at=[x+(23 if k != 'c' else -23), z-6], top=round(h+34, 1), jib=36, col='#c9a227')])
GONE += ['v69321ca153', 'vf157805703', 'v8535401463', 'vdb823b24fb', 'v9190361489', 'vffc27345c0', 'v0ec5f01b14', 'v797bdeee09', 'v124eb0fd6b', 'v59b662e47b', 'vcbf89f0386', 'v6297ec4ac1', 'vd390fa189f', 'vf6cd7cb8c4', 'vdf7a268412']      # the houses that stood there before

# ---- Aparna CyberLife: ten blocks of 15 floors (map) -----------------------------------------------------------------------------------------------------------------
# street 7643594…, 1941374… (August 2018, from the north): white, blue-grey strips beside the windows, balconies white and brown in turns; 1667621…: the long front on the road.
P, W, N = dict(sys='punched', col='#e4e3df', win=[1.4, 1.4, .95], bay=3.2), dict(sys='balcony', col='#d6d3cc', d=-1.2, veranda=dict(deep=1.4, rail='wall', col='#e9e8e4')), dict(sys='balcony', col='#7b6558', d=-1.2, veranda=dict(deep=1.4, rail='bars', col='#6d584c')); S = dict(sys='panel', col='#7d8790', d=.15)
LIFE = dict(sys='balcony', col='#e4e3df', trim='#7d8790', glass='grey', mirror=.16, win=[1.4, 1.4, .95], bay=3.2, ac=.12, zones=[dict(u=[a, b], **q) for a, b, q in ((0, .05, S), (.05, .15, P), (.15, .27, W), (.27, .31, S), (.31, .43, N), (.43, .57, P), (.57, .69, N), (.69, .73, S), (.73, .85, W), (.85, .95, P), (.95, 1, S))])
for i in ways(1422235970, 1422235978)+['w1422448592']: tower(i, 'Aparna CyberLife', 15, 47.5, LIFE, dict(h='measured', floors='mapped', plan='mapped', sides='counted'), ['OpenStreetMap', 'Mapillary id0lrifv'], crown=dict(type='frame', h=3., col='#7d8790'))

# ---- Aparna CyberZon: nineteen blocks of 9 floors, 1,530 homes (listing: gharpe.com), and Cyber Commune: eleven of 10 floors (map) ------------------------------------------
# raster 25 to 36 m; laser on Cyber Commune: 32 m. guess: colours of both.
ZON, COMMUNE = flats('#dedbd3', '#a9705a', '#8d8983'), flats('#dccfb6', '#a77f5e', '#8c7a68', rail='wall')
for i in ways(625063135, 625063148)+ways(625063150, 625063152)+ways(625063754, 625063756): tower(i, 'Aparna CyberZon', 9, 31., ZON, dict(h='measured', floors='published', plan='mapped', sides='guess'), ['gharpe.com', OPEN])
for i in ('w355721620', 'w355721623', 'w355885233', 'w355885338', 'w422903537', 'w355878488', 'w355878486', 'w355878490', 'w355885283', 'w355879321'): tower(i, 'Aparna Cyber Commune', 10, 31.5, COMMUNE, dict(h='measured', floors='mapped', plan='mapped', sides='guess'), ['OpenStreetMap', OPEN])

# ---- Hima Sai Lake View Towers: two houses round courts, 14 floors --------------------------------------------------------------------------------------------------
# street 3638441…, 7816980… (August 2018): 14 floors counted, cream with orange edges of the balconies; March 2026: painted grey, balconies white. The two outlines of the map are redrawn as a comb: spine and arms. laser: 48.3 m.
OUT['w1422235995'] = [[-7745, -3288], [-7712, -3284], [-7711, -3298], [-7726, -3299], [-7725, -3304], [-7720, -3304], [-7719, -3318], [-7724, -3319], [-7723, -3325], [-7709, -3324], [-7707, -3337], [-7739, -3339], [-7744, -3320]]
OUT['w1422235996'] = [[-7667, -3283], [-7703, -3284], [-7702, -3298], [-7687, -3296], [-7686, -3302], [-7690, -3303], [-7689, -3315], [-7685, -3316], [-7684, -3323], [-7699, -3324], [-7698, -3338], [-7665, -3333], [-7665, -3310]]
GONE += ['s-7704x-3312']
HIMA = flats('#a9abac', '#8a8d90', '#6f7275', loggia='#c9cacb', rail='wall')
for i in ('w1422235995', 'w1422235996'): tower(i, 'Hima Sai Lake View Towers', 14, 47.5, HIMA, dict(h='measured', floors='counted', plan='mapped', sides='counted'), ['Mapillary id0lrifv, x5pSmQ94'])

# ---- Honer Vivantis: ten towers of 13 floors; Honer Aquantis: six of a ground floor and 30 (listing: honerhomes.com) -------------------------------------------------------
# raster 34 to 40 m and 71 to 105 m. guess: colours. The sixth tower of Aquantis stands south of the border.
for i in ways(1421989159, 1421989168): tower(i, 'Honer Vivantis', 13, 41., flats('#dcd9d1', '#8b6f5d', '#7d7a75'), dict(h='measured', floors='published', plan='mapped', sides='guess'), ['honerhomes.com', OPEN])
AQUA = level('#e6e5e1', '#aeb6bb', '#55606a')
for i in ('w1452305101', 'w1452305103', 'w1452305104', 'w1452305105'): tower(i, 'Honer Aquantis', 31, 99., AQUA, dict(h='measured', floors='published', plan='mapped', sides='guess'), ['honerhomes.com', OPEN], crown=dict(type='frame', h=4., col='#e6e5e1'))
OUT['s-8568x-1557'] = slab(-8569, -1553, 5, 46, 32); tower('s-8568x-1557', 'Honer Aquantis', 31, 99., AQUA, dict(h='measured', floors='published', plan='measured', sides='guess'), ['honerhomes.com', OPEN], crown=dict(type='frame', h=4., col='#e6e5e1'))
GONE += ['s-8788x-1539', 'vf59a06ecf3', 'vfbdf23638e', 'v51b8046739']

# ---- Along the road south of Nallagandla ------------------------------------------------------------------------------------------------------------------------------
# Ramky One Galaxia: five towers of a ground floor and 13; street, March 2026: white, level balconies from end to end. Ramky One Kosmos: 15 floors (houssed.com 12629), laser 45.5 m on 30 July 2024; laser on Galaxia: 43.5 and 45.6 m. guess: colours of Kosmos.
for i in ('w1082936170', 'w1082936171', 'w1082936172', 'w1083092287'): tower(i, 'Ramky One Galaxia', 14, 45.5, level(), dict(h='measured', floors='published', plan='mapped', sides='counted'), ['houssed.com', 'Mapillary x5pSmQ94'])
for i in ('w626835193', 'w626835196', 'w626835199', 'w626835201'): tower(i, 'Ramky One Kosmos', 15, 45.5, flats('#ddd5c5', '#a4785c', '#857f78'), dict(h='measured', floors='published', plan='mapped', sides='guess'), ['houssed.com 12629', 'ICESat-2'])
# Aakriti Miro: on no map but in the raster; street, March 2026: white with long balconies, the name in letters on the roof.
for i, h in (('s-8092x-2376', 47.), ('s-8040x-2355', 47.), ('s-8021x-2384', 47.)): tower(i, 'Aakriti Miro', 15, h, level('#e9e8e5', '#a9adb0', '#7d8084'), dict(h='estimated', floors='published', plan='measured', sides='counted'), ['Mapillary x5pSmQ94', 'housing.com'])
T['s-8040x-2355']['signs'] = [dict(text='AAKRITI MIRO', side='east', at='roof', col='#c9a24a', h=2.2, lit=True)]
tower('w1036231896', 'Trishala Saffron', 10, 32.5, flats('#ded8cb', '#b8763f', '#8f8a82', rail='wall'), dict(h='measured', floors='estimated', plan='mapped', sides='guess'), ['ICESat-2, 9 February 2019', OPEN])      # the map says 8 storeys, the laser 33 m
for i in ('w1082936167', 'w1082936175'): tower(i, 'Trishala Saffron Elite', 10, 34., flats('#e0dacd', '#a8683a', '#8a857d', rail='wall'), dict(h='measured', floors='estimated', plan='mapped', sides='guess'), [OPEN])
# Three long blocks along the new road north of Galaxia, on no map; satellite: ground broken in 2023, pale roofs in 2026, shadows of about 35 m. Their name was not found. guess: storeys, front.
for k, q in enumerate(((-8345, -2715, 18, 108, 22), (-8178, -2670, 24, 116, 27), (-8078, -2618, 22, 82, 28))):
    OUT[f'north_of_galaxia_{k+1}'] = slab(*q); tower(f'north_of_galaxia_{k+1}', '', 11, 35., level('#e1dfda', '#b7b2a9', '#8b8681'), dict(h='estimated', floors='guess', plan='measured', sides='guess'), ['Sentinel-2'], night=dict(lit=.12))

# ---- Hospital beside CyberLife: Citizens Specialty Hospital with the American Oncology Institute, 8 floors ---------------------------------------------------------------
# street 1941374… (August 2018) and March 2026: cream with brick-red blocks, bands of windows; raster 42 m for the northern wing, 24 m for the southern one; laser, 30 April 2026: 31 m between the two.
RIB = dict(sys='ribbon', col='#ddd3bf', trim='#ddd3bf', glass='grey', tint='#4d5f6b', mirror=.3, sill=.95, band=1.55, bay=1.6, floor=4.2); RED = dict(sys='punched', col='#94503f', win=[1.3, 1.5, .95], bay=3.2, d=.35)
HOSP = {**RIB, 'zones': [dict(u=[0, .12], **RED), dict(u=[.12, .42], **RIB), dict(u=[.42, .58], **RED), dict(u=[.58, .88], **RIB), dict(u=[.88, 1], **RED)]}
OUT['w1451079068'] = [[-7667, -3573], [-7616, -3573], [-7616, -3592], [-7616, -3615], [-7677, -3614], [-7677, -3609], [-7667, -3609]]; OUT['citizens_south'] = [[-7615.4, -3644], [-7591, -3645], [-7590, -3592], [-7615.4, -3592]]
for i, lv, h in (('w1451079068', 9, 40.), ('citizens_south', 5, 23.)):
    B[i] = dict(lv=lv, h=h, use='hospital', style='hospital', name='Citizens Specialty Hospital')
    T[i] = dict(h=h, floors=lv, sides=dict(all=HOSP), ground=dict(h=4.8, face='glass', entrance='west', canopy=True), crown=dict(type='parapet', h=1.6, col='#ddd3bf'), roof=['chiller', 'lift', 'tank'], roofCol='#a3a19c', night=dict(lit=.6),
                signs=[dict(text='CITIZENS SPECIALTY HOSPITAL', side='west', at='top', col='#b5242c', h=2., lit=True)] if lv == 9 else [], evidence=dict(h='measured', floors='mapped', plan='mapped', sides='estimated', signs='guess'), source=['OpenStreetMap', 'Mapillary id0lrifv, x5pSmQ94', OPEN])

# ---- University of Hyderabad ------------------------------------------------------------------------------------------------------------------------------------------------
# School of Life Sciences (map: a round house with courts, three storeys). raster: the ring round the inner garden 25 m, the outer one 12 to 14 m. guess: pale plaster, bands of windows.
SHELL = [[-7185, -2078], [-7170, -2084], [-7208, -2095], [-7240, -2088], [-7269, -2066], [-7281, -2047], [-7286, -2027], [-7284, -1999], [-7273, -1973], [-7251, -1962], [-7235, -1944], [-7183, -1943], [-7161, -1954], [-7144, -1971], [-7158, -1986], [-7150, -2009], [-7149, -2026], [-7131, -2033], [-7140, -2056], [-7157, -2050], [-7171, -2060], [-7189, -2067]]
MID = (-7196, -2032); ring = lambda r, c=MID, n=16: Point(c).buffer(r, quad_segs=n); sector = Polygon([MID, (-7300, -2058), (-7300, -2140), (-7100, -2140), (-7100, -1993)])
high = ring(48).difference(ring(30.5)).intersection(sector).union(Polygon([(-7152, -2026), (-7131, -2033), (-7140, -2056), (-7158, -2048)])).buffer(.1); high = max(getattr(high, 'geoms', [high]), key=lambda g: g.area)
OUT['life_high'] = [[round(x, 1), round(z, 1)] for x, z in high.simplify(.25).exterior.coords[:-1]]
low = Polygon(SHELL).buffer(0).difference(high.buffer(.15)).difference(ring(30.5)); low = max(getattr(low, 'geoms', [low]), key=lambda g: g.area)
OUT['r11965602'] = cut(low.exterior.coords, [[-7243, -1997], [-7248, -2023], [-7267, -2021], [-7260, -2050], [-7244, -2045], [-7238, -2030], [-7240, -2012], [-7235, -2001]])
CAMPUS = dict(sys='ribbon', col='#d8cdb8', trim='#b9a88c', glass='grey', tint='#55646b', mirror=.18, sill=1., band=1.5, bay=2.4, floor=4.1)
GONE += ['s-7165x-2057', 's-7177x-2090', 'w879562171', 'w879562169', 'w879562170', 'w879562168']
def campus(i, lv, h, name, ev, src, col='#d8cdb8'):
    B[i] = dict(lv=lv, h=h, use='school', style='institute', **({'name': name} if name else {}))
    T[i] = dict(h=h, floors=lv, sides=dict(all={**CAMPUS, 'col': col}), ground=dict(h=4.2, face='plain'), crown=dict(type='parapet', h=1.1, col=col), roof=['tank'], roofCol='#aaa79f', night=dict(lit=.12), evidence=ev, source=src)
campus('r11965602', 3, 12.8, 'School of Life Sciences', dict(h='measured', floors='mapped', plan='mapped', sides='guess'), ['OpenStreetMap', OPEN]); campus('life_high', 6, 25., 'School of Life Sciences', dict(h='measured', floors='estimated', plan='measured', sides='guess'), [OPEN])
# A second round house, 165 m across, built after the middle of 2023. map: its outer line; satellite of December 2026: an outer ring, a court all round, an inner ring of 86 m with a garden of 40 m. Its name was not found. guess: storeys, front.
NEW = (-6417, -2104); SHELL2 = [[-6476, -2051], [-6470, -2056], [-6458, -2046], [-6465, -2037], [-6450, -2028], [-6428, -2023], [-6406, -2022], [-6393, -2026], [-6375, -2035], [-6365, -2044], [-6358, -2050], [-6349, -2061], [-6343, -2076], [-6338, -2096], [-6338, -2115], [-6349, -2115], [-6352, -2130], [-6345, -2133], [-6351, -2147], [-6360, -2157], [-6367, -2152], [-6376, -2159],
      [-6387, -2166], [-6399, -2170], [-6394, -2177], [-6391, -2192], [-6414, -2196], [-6432, -2195], [-6449, -2190], [-6455, -2188], [-6460, -2198], [-6475, -2190], [-6486, -2182], [-6479, -2173], [-6489, -2165], [-6500, -2147], [-6508, -2131], [-6510, -2118], [-6493, -2115], [-6486, -2115], [-6488, -2097], [-6483, -2077], [-6491, -2074], [-6485, -2061]]
OUT['w1511551523'] = cut(SHELL2, list(ring(53, NEW, 12).exterior.coords), gap=6.); OUT['round_inner'] = cut(list(ring(43, NEW, 12).exterior.coords), list(ring(20, NEW, 8).exterior.coords), gap=4.)
for i in ('w1511551523', 'round_inner'): campus(i, 3, 13., '', dict(h='guess', floors='guess', plan='measured', sides='guess'), ['OpenStreetMap', 'Sentinel-2'], '#dedad0')
for i, n in (('w356005315', 'College for Integrated Studies'), ('w355996029', 'Centre for Nanotechnology'), ('w360243933', 'Kendriya Vidyalaya')): B[i] = dict(use='school', style='institute', name=n)

# ---- Along Nallagandla Road ---------------------------------------------------------------------------------------------------------------------------------------------------
# street, March 2026: a cream box with level green lines, the name in Telugu and English in green.
B['w1082936184'] = dict(lv=3, h=15.5, use='shop', style='office_small', name='DMart')
T['w1082936184'] = dict(h=15.5, floors=3, sides=dict(all=dict(sys='panel', col='#e3dcc6', trim='#3f7d3a', bay=6., bands=[{'from': k, 'to': k+1, 'col': '#3f7d3a', 'h': .5, 'deep': .12} for k in range(3)])), ground=dict(h=5., face='glass', entrance='east', canopy=True), crown=dict(type='parapet', h=1.4, col='#e3dcc6'), roof=['chiller'], roofCol='#b1aea6',
      night=dict(lit=.2), signs=[dict(text='DMart', side='east', at='top', col='#1f7a34', h=2.6, lit=True)], evidence=dict(floors='estimated', h='measured', sides='counted', signs='read'), source=['Mapillary x5pSmQ94', OPEN])


def main():
    row = lambda d: '{\n'+',\n'.join(f'{json.dumps(k)}: {json.dumps(v, ensure_ascii=False)}' for k, v in d.items())+'\n}'
    (HERE/'readings.json').write_text(f'{{"_": "Made by pipeline/nallagandla/known.py, where the sources stand. Do not edit here.",\n"buildings": {row(B)},\n"outlines": {row(OUT)},\n"gone": {json.dumps(GONE)}}}\n')
    (HERE/'towers.json').write_text(row(T)+'\n'); print(f'  {len(B)} buildings read, {len(OUT)} outlines set, {len(GONE)} taken away, {len(T)} with a front of their own')


if __name__ == '__main__': main()
