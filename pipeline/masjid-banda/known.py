"""What is known of single buildings round Masjid Banda; writes readings.json and towers.json, which pipeline/section/buildings.py reads.

    data/.venv/bin/python pipeline/masjid-banda/known.py

Sources. "street": photographs of Mapillary and KartaView (CC BY-SA 4.0), looked at and counted, none is in the project; the number is the picture's. "map": OpenStreetMap. "laser": NASA ICESat-2 (laser.json).
"raster": open building heights of mid 2023, which end at about 100 m. "satellite": Sentinel-2 scenes of 7 April and 13 December 2026, 10 m to a pixel: shows where a tower stands, not how high it is.
"listing": pages of brokers and builders, named at each entry; their storeys are what the builder promised. "guess": nobody has seen it."""
import json, math
from pathlib import Path

HERE = Path(__file__).parent
WHITE, CREAM, SAND, GREY, DARK, BLACK, BROWN, PINK = '#e2e1dc', '#d9d2c3', '#c4b7a4', '#8f9294', '#5b5d60', '#3a3b3d', '#8a6a58', '#b98c8c'
B, OUT, GONE, T = {}, {}, [], {}


def slab(cx, cz, turn, a, b):
    """Rectangle a by b metres; `turn` degrees from east to south for its side a."""
    c, s = math.cos(math.radians(turn)), math.sin(math.radians(turn))
    return [[round(cx+u*c-v*s, 1), round(cz+u*s+v*c, 1)] for u, v in ((-a/2, -b/2), (a/2, -b/2), (a/2, b/2), (-a/2, b/2))]


def flats(wall=WHITE, edge=SAND, recess=DARK, loggia=None, rail='bars', win=(1.4, 1.4, .95), **o):
    """A wall of a tall block of flats, the same from the left and from the right: coloured edge, wall with windows, balconies from side to side, wall, deep dark recess with small windows."""
    P = dict(sys='punched', col=wall, win=list(win), bay=3.2); half = [(0, .06, dict(sys='panel', col=edge, d=.12)), (.06, .2, P), (.2, .34, dict(sys='balcony', col=loggia or wall, d=-1.3, veranda=dict(deep=1.3, rail=rail, col=wall))), (.34, .44, P)]
    z = [dict(u=[a, b], **q) for a, b, q in half]+[dict(u=[.44, .56], sys='punched', col=recess, win=[.8, .8, 1.3], bay=2.4, d=-2.2)]+[dict(u=[round(1-b, 2), round(1-a, 2)], **q) for a, b, q in half[::-1]]
    return dict(sys='balcony', col=wall, trim=edge, glass='grey', mirror=.16, win=list(win), bay=3.2, ac=.15, zones=z, **o)


def tower(i, name, lv, h, side, ev, src, **o):
    B[i] = dict(lv=lv, h=float(h), use='apartments', style='apt_tower', **({'name': name} if name else {}))
    T[i] = {**dict(h=float(h), floors=lv, ground=dict(h=4.2, face='stilt'), sides=dict(all=side), crown=dict(type='parapet', h=1.6, col=side['col']), roof=['lift', 'tank'], roofCol='#a3a19c', night=dict(lit=.34), far='storeys', detail=24,
                   evidence=ev, source=src), **o}


# ---- Candeur Lakescape: seven equal towers by the road along Gopi Cheruvu, on no map and younger than the height map ------------------------------------------
# skyscraperpage.com (buildings 192457 and following, forum of the city): 48 floors, roof slab 159.6 m, top 166.8 m, topped out in 2025, to be handed over in 2027; the places of A to G are the page's own pins and agree with
# the shadows and roofs on both satellite scenes. guess: plan of 29 by 43 m (as wide as the builder's towers in Miyapur, the gaps on the satellite scene fit), their turn, the grey paint, no crane any more.
LAKE = {'a': (-5081, -4468), 'b': (-5020, -4455), 'c': (-4981, -4438), 'd': (-4935, -4411), 'e': (-4912, -4466), 'f': (-4963, -4506), 'g': (-5007, -4526)}
for k, (x, z) in LAKE.items():
    OUT[f'lakescape_{k}'] = slab(x, z, 8, 29, 43)
    tower(f'lakescape_{k}', f'Candeur Lakescape {k.upper()}', 48, 159.6, flats('#cfd0ce', '#77797b', '#4d4f52', rail='glass', win=(1.8, 1.5, .85)), dict(h='published', floors='published', plan='guess', sides='guess'), ['skyscraperpage.com 192457', 'Sentinel-2'],
          crown=dict(type='frame', h=6.6, col='#cfd0ce'), night=dict(lit=.05))
# ---- Hallmark Altus: two towers of 52 and 47 floors to be, half built ------------------------------------------------------------------------------------
# skyscraperpage.com 193333, 193334 (places, floors, begun 2024, to end 2028); housiey.com: "50 % complete", 29 September 2026. guess: 27 and 24 floors stand, plan, cranes.
for k, x, z, lv, w in (('a', -5010, -5134, 27, 31), ('b', -4953, -5137, 24, 34)):
    i = f'altus_{k}'; h = round(4.2+(lv-1)*3.4, 1); OUT[i] = slab(x, z, 4, w, 44)
    tower(i, f'Hallmark Altus {k.upper()}', lv, h, dict(sys='frame', col='#8d8880', trim='#7a756d', bay=5.2, floor=3.4), dict(h='guess', floors='guess', plan='guess', sides='guess'), ['skyscraperpage.com 193333', 'housiey.com', 'Sentinel-2'], state='construction',
          ground=dict(h=4.2, face='stilt', bare=True), roof=[], crown=dict(type='flat', h=.6, col='#8d8880'), roofCol='#8d8880', net='#3f6d58', night=dict(lit=.01), masts=[dict(at=[x+(22 if k == 'b' else -20), z-8], top=round(14.5+h+13, 1), jib=34, col='#c9a227')])

# ---- Five equal slabs between Old Bombay Road and Gopi Cheruvu ------------------------------------------------------------------------------------------
# On no map, and the name was not found. raster: three of them, at the 100 m where it ends. satellite: five shadows in April 2026, the two southern ones new. street 516717324638217 and 1217768436523905 (April 2025), with the
# car in front as the scale: 130 to 160 m; a crane still on the southern one, pale walls with dark upright strips. guess: 45 floors, 140 m.
for k, (x, z) in enumerate(((-5606, -4030), (-5612, -3973), (-5611, -3917), (-5609, -3846), (-5616, -3783))):
    OUT[f'gopi_{k+1}'] = slab(x, z, 1, 55, 33)
    tower(f'gopi_{k+1}', '', 45, 140., flats('#d3cdc6', '#a79c94', '#6d6a69', rail='glass'), dict(h='estimated', floors='guess', plan='measured', sides='estimated'), ['Mapillary 516717324638217', 'Sentinel-2', 'Open Buildings 2.5D 2023'], crown=dict(type='frame', h=4.5, col='#d3cdc6'),
          night=dict(lit=.3 if k < 3 else .06))
# Two overhead water tanks (src/landmarks/masjid-banda-tanks)
GONE += ['v06bdc6b836', 's-5630x-5195', 'w793420287']
GONE += ['w1591812390', 's-5596x-4024', 's-5613x-3972', 's-5612x-3918', 's-5590x-3867', 's-5614x-3947', 's-5630x-4026', 'v057f155f0f', 'w416848970']

# ---- SMR Vinay Iconia ------------------------------------------------------------------------------------------------------------------------------------
# listing (roofandfloor.com 214, houssed.com): eleven towers, up to 35 floors. The tallest stood half finished in 2023 and is on no map: raster 92 m. street 219270219652243 (August 2018): white, upright brown strips.
IVORY = flats('#dfdcd3', '#8d7463', '#a08d7d')
tower('s-4990x-3449', 'SMR Vinay Iconia', 35, 113., IVORY, dict(h='estimated', floors='published', plan='measured', sides='estimated'), ['roofandfloor.com 214', 'Mapillary 219270219652243'])
tower('w355869271', 'SMR Vinay Iconia', 27, 86., IVORY, dict(h='estimated', floors='estimated', plan='mapped', sides='estimated'), ['Open Buildings 2.5D 2023'])
for i, lv in (('w355868824', 19), ('w355869055', 17), ('s-5178x-3425', 17), ('s-5220x-3435', 17), ('s-5034x-3518', 16), ('s-5140x-3475', 15), ('s-4967x-3522', 13)): B[i] = dict(lv=lv, use='apartments', style='apt_tower', col=0, name='SMR Vinay Iconia')

# ---- Aparna Serene Park: fourteen towers of 20 floors (map, housing.com); laser 56.5, 58.9 and 62.3 m on three of them -------------------------------------------
# street 561607818 (December 2019, from Old Bombay Road): white, closely set windows, dark recesses, a slim brown edge.
SERENE = flats('#dcdad4', '#907d6e', '#77736f', win=(1.2, 1.3, 1.))
for i in ['w964281073', 'w964281074', 'w964281075', 'w964281076', 'w964281077', 'w964281078', 'w964281079', 'w964281080', 'w964281081', 'w964281082', 'w964281083', 'w964281084', 'w778828701', 'w793360326']:
    tower(i, 'Aparna Serene Park', 20, 60., SERENE, dict(h='measured', floors='mapped', sides='estimated'), ['OpenStreetMap', 'ICESat-2', 'KartaView 561607818'])
B['w778828696'] = dict(lv=3, use='office', style='institute', name='Aparna Serene Park Club House')
# Aparna Luxor Park: four towers, 21 floors (houssed.com); blocks A to D on the map. street 1154807666085555 (March 2025): dark grey walls, pale balconies from top to foot, dark cap over the roof.
LUX = dict(sys='balcony', col='#7f8286', trim='#55585c', glass='grey', mirror=.18, win=[1.4, 1.4, .95], bay=3.2, ac=.1, zones=[
    dict(u=[0, .12], sys='punched', col='#7f8286', win=[1.2, 1.3, 1.], bay=3.), dict(u=[.12, .32], sys='balcony', col='#d7d0c0', d=-1.2, veranda=dict(deep=1.4, rail='wall', col='#e3dfd4')), dict(u=[.32, .42], sys='panel', col='#d7d0c0'), dict(u=[.42, .58], sys='punched', col='#4c4f54', win=[1., 1.2, 1.], bay=2.6, d=-1.8),
    dict(u=[.58, .68], sys='panel', col='#d7d0c0'), dict(u=[.68, .88], sys='balcony', col='#d7d0c0', d=-1.2, veranda=dict(deep=1.4, rail='wall', col='#e3dfd4')), dict(u=[.88, 1], sys='punched', col='#7f8286', win=[1.2, 1.3, 1.], bay=3.)])
for i in ('w1590271445', 'w1590271446', 'w1590271447', 'w1590271448'):
    tower(i, 'Aparna Luxor Park', 21, 65., LUX, dict(h='estimated', floors='published', sides='estimated'), ['houssed.com', 'Mapillary 1154807666085555'], crown=dict(type='slope', h=1.4, col='#4c4f54'))
B['w1590271442'] = dict(lv=5, use='office', style='institute', name='Aparna Luxor Park Club House')
# The tower at the corner of Masjid Banda Road and Luxor Avenue. street 219270219652243 (August 2018, from the east), 986931990291498, 1154807666085555 (March 2025, from the north): 14 floors counted: ten with ledges at every slab, a dark
# ledge all round, four with old pink piers; grey recess in the middle, a strip of blue glass over the entrance in the north. Its name was not found.
ends = lambda c: [dict(u=[.02, .16], f=[10, 14], sys='panel', col=PINK, d=.35), dict(u=[.36, .44], f=[10, 14], sys='panel', col=PINK, d=.35), dict(u=[.56, .64], f=[10, 14], sys='panel', col=PINK, d=.35), dict(u=[.84, .98], f=[10, 14], sys='panel', col=PINK, d=.35), *c]
CORNER = {**flats('#ddd8c9', '#ddd8c9', '#54565a', rail='bars'), 'cornice': dict(every=1, h=.18, deep=.3, col='#ddd8c9'), 'bands': [{'from': 10, 'to': 11, 'col': '#4d5057', 'h': .55, 'deep': .9}]}
tower('w355869185', '', 14, 46., {**CORNER, 'boxes': ends([])}, dict(h='estimated', floors='counted', sides='counted'), ['Mapillary 219270219652243, 986931990291498, 1154807666085555'])
T['w355869185']['sides']['north'] = {**CORNER, 'boxes': ends([dict(u=[.46, .54], f=[1, 14], sys='curtain', tint='#2f4c86', mirror=.3, bay=1.3, mullion='grid', d=.3)])}
T['w355869185']['crown'] = dict(type='frame', h=2.6, col='#ddd8c9')

# ---- My Home Mangala: eleven towers of 15 floors (houssed.com); laser 50.6 m on one ------------------------------------------------------------------------------
# street 2578823465 and 2578823497 (June 2025, from the south): white, a shaft of brick-red screens between pale orange panels, white balconies at the corners.
def mangala(k): return dict(sys='balcony', col='#e1ddd2', trim='#c9a58f', glass='grey', mirror=.15, win=[1.1, 1.2, 1.], bay=3.4, ac=.12, zones=[
    dict(u=[0, .16], sys='balcony', col='#e1ddd2', d=-1.2, veranda=dict(deep=1.3, rail='wall', col='#e1ddd2')), dict(u=[.16, .28], sys='punched', col='#e1ddd2', win=[1.1, 1.2, 1.], bay=3.4), dict(u=[.28, .33], sys='panel', col='#d2a878'), dict(u=[.33, .39], sys='louvre', col='#9b6a60', d=-.4),
    dict(u=[.39, .44], sys='panel', col='#d2a878'), dict(u=[.44, .56], sys='punched', col='#c9c4b6', win=[.9, 1., 1.2], bay=2.6, d=-1.6), dict(u=[.56, .61], sys='panel', col='#d2a878'), dict(u=[.61, .67], sys='louvre', col='#9b6a60', d=-.4), dict(u=[.67, .72], sys='panel', col='#d2a878'),
    dict(u=[.72, .84], sys='punched', col='#e1ddd2', win=[1.1, 1.2, 1.], bay=3.4), dict(u=[.84, 1], sys='balcony', col='#e1ddd2', d=-1.2, veranda=dict(deep=1.3, rail='wall', col='#e1ddd2'))])
for k in range(695, 706): tower(f'w1527256{k}', 'My Home Mangala', 15, 48.5, mangala(k), dict(h='measured', floors='published', sides='counted'), ['houssed.com', 'ICESat-2', 'KartaView 2578823465, 2578823497'])

# ---- Along Masjid Banda Road -------------------------------------------------------------------------------------------------------------------------------
# Vamsiram Jyothi Granules: sixteen floors (houssed.com). street 3968356780061470 (October 2024, from the east): smooth grey-blue glass in squares, a white fin on the long side; raster 46 and 53 m, too low as for all towers.
GLASS = dict(sys='curtain', glass='grey', tint='#51626e', mirror=.42, mullion='grid', bay=1.5, floor=3.9)
for i, s in (('w1585518675', 'north'), ('w1585518673', 'north')):
    B[i] = dict(lv=16, h=64., use='office', style='it_glass_blue', name='Vamsiram Jyothi Granules')
    T[i] = dict(h=64., floors=16, sides=dict(all=GLASS, north={**GLASS, 'zones': [dict(u=[.44, .47], sys='panel', col='#dcdcd8', d=.7)]}), ground=dict(h=5.5, face='glass', entrance=s, canopy=True), corner='sharp', crown=dict(type='parapet', h=1.6, col='#51626e'), roof=['chiller', 'lift'], roofCol='#a3a19c',
                night=dict(lit=.4), signs=[dict(text='GRANULES', side='north', at='top', col='#ffffff', h=2., lit=True)] if i == 'w1585518675' else [], evidence=dict(floors='published', h='estimated', sides='estimated', signs='guess'), source=['houssed.com', 'Mapillary 3968356780061470'])
# street 3968356780061470: white block of flats with level balconies from end to end, about 15 floors counted, a letter W on the roof; on no map.
tower('s-3648x-2840', '', 15, 49., dict(sys='balcony', col='#e4e4e1', trim='#c6c8c8', glass='grey', mirror=.2, win=[2.4, 2., .3], bay=4., zones=[dict(u=[0, .04], sys='panel', col='#e4e4e1'), dict(u=[.04, .47], sys='balcony', col='#b9bcbd', d=-1.4, veranda=dict(deep=1.6, rail='wall', col='#e8e8e5')),
      dict(u=[.47, .53], sys='panel', col='#8c9093', d=-1.), dict(u=[.53, .96], sys='balcony', col='#b9bcbd', d=-1.4, veranda=dict(deep=1.6, rail='wall', col='#e8e8e5')), dict(u=[.96, 1], sys='panel', col='#e4e4e1')]),
      dict(h='estimated', floors='estimated', plan='measured', sides='counted'), ['Mapillary 3968356780061470'], signs=[dict(text='W', side='east', at='top', col='#e9d8a6', h=3., lit=True)])
# street 799469630695487 (August 2018): blue glass between slanting white piers, yellow panels, a bank on the ground floor.
B['v8e0c0c7328'] = dict(lv=6, h=22., use='office', style='office_small')
T['v8e0c0c7328'] = dict(h=22., floors=6, sides=dict(all=dict(sys='punched', col='#dcd9d1', trim='#c4b06a', glass='grey', bay=3.4, win=[1.6, 1.4, .9]), south=dict(sys='curtain', tint='#2f5f7c', mirror=.32, mullion='grid', bay=1.5, floor=3.5, zones=[dict(u=[0, .05], sys='panel', col='#e2e1dc', d=.3), dict(u=[.48, .53], sys='panel', col='#e2e1dc', d=.3),
      dict(u=[.95, 1], sys='panel', col='#e2e1dc', d=.3)], boxes=[dict(u=[.28, .48], f=[1, 4], sys='panel', col='#d59f22', d=.15), dict(u=[.75, .95], f=[1, 4], sys='panel', col='#d59f22', d=.15)])), ground=dict(h=4.4, face='shops'), crown=dict(type='parapet', h=1.8, col='#e2e1dc'), roof=['tank'], night=dict(lit=.35),
      signs=[dict(text='SBI', side='south', at='podium', col='#ffffff', h=1.2, lit=True)], evidence=dict(floors='counted', sides='counted', h='measured'), source=['Mapillary 799469630695487'])
B['w687728089'] = dict(lv=10, h=33., use='apartments', style='apt_tower', name='Prime Legend')      # street: its name stands on the roof
T['w687728089'] = dict(h=33., floors=10, sides=dict(all=flats('#e0dcd0', '#b79f86', '#8b8780')), ground=dict(h=4., face='stilt'), crown=dict(type='parapet', h=1.4, col='#e0dcd0'), roof=['lift', 'tank'], night=dict(lit=.38), signs=[dict(text='PRIME LEGEND', side='south', at='roof', col='#c23a2e', h=1.8, lit=True)],
      evidence=dict(h='measured', floors='estimated', sides='guess', signs='read'), source=['Mapillary, October 2024'])

# ---- Storeys that the map tags against its own heights, and what a name says ----------------------------------------------------------------------------------
for i, r in {'w596476020': dict(lv=9), 'w596492995': dict(lv=10), 'w596732239': dict(lv=6, h=19.), 'w1462243745': dict(lv=1, h=10.8, use='industrial', style='tin_shed'), 'w356548478': dict(use='apartments', style='apt_balcony'), 'w355911191': dict(use='apartments', style='apt_balcony'),
             'w356203851': dict(use='apartments', style='apt_balcony'), 'w416919479': dict(use='apartments', style='apt_balcony'), 'w416919492': dict(use='apartments', style='apt_balcony'), 'w355911145': dict(lv=5)}.items(): B[i] = r
for i in ('w1341466047', 'w1341466048', 'w1341466049', 's-3996x-4612', 's-3988x-4642'): B[i] = dict(use='apartments', style='apt_tower', col=1, name='Indis Viva City')      # raster 50 m: 15 floors; jllhomes.co.in says ten
# University of Hyderabad: low institute buildings between trees; the hostels too are plain two and three storeys (map, raster).
for i, n in (('r19741171', 'NRS Hostel'), ('r19714268', 'NX Hostel'), ('w355868367', 'Hostel I'), ('w355868489', 'Hostel II'), ('w1442521745', 'Golden Jubilee Guest House'), ('r19696225', 'CDLTR'), ('w396893559', 'Lecture Halls'), ('w355869128', 'SBIRD Library')): B[i] = dict(use='school', style='institute', name=n)


def main():
    row = lambda d: '{\n'+',\n'.join(f'{json.dumps(k)}: {json.dumps(v, ensure_ascii=False)}' for k, v in d.items())+'\n}'
    (HERE/'readings.json').write_text(f'{{"_": "Made by pipeline/masjid-banda/known.py, where the sources stand. Do not edit here.",\n"buildings": {row(B)},\n"outlines": {row(OUT)},\n"gone": {json.dumps(GONE)}}}\n')
    (HERE/'towers.json').write_text(row(T)+'\n'); print(f'  {len(B)} buildings read, {len(OUT)} outlines set, {len(GONE)} taken away, {len(T)} with a front of their own')


if __name__ == '__main__': main()
