"""What was seen, measured or published of single buildings in Gachibowli. Writes readings.json and towers.json of the area; bake from `buildings` afterwards.

    python pipeline/gachibowli/known.py

Sources. "street": KartaView photos (CC BY-SA 4.0), looked at only, number of the photo beside it. "raster": Google Open Buildings 2.5D Temporal, mid 2023 (CC BY 4.0), see
mass.py for how outlines are taken from it. "laser": ICESat-2 (laser.json). "map": OpenStreetMap. "guess": nobody has seen it.
All lengths in metres, all places in metres of the map: x east, z south. Along a wall one counts from its left end as seen from outside; storeys from 0, the ground."""
import json
import math
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent))
from miyapur.highrise import at, bal, flip, wall, z

CREAM, BONE, RED, BRICK, GREY, DARK, WHITE, SAND = '#cfc2a4', '#d9d3c4', '#8d4636', '#8a4b3c', '#8f9496', '#3b3936', '#e2e2df', '#b39d7e'
B, OUT, GONE, T = {}, {}, [], {}


def quad(cx, cz, turn, pts):
    """Points given along and across a building whose long side is turned by so many degrees from east to south."""
    c, s = math.cos(math.radians(turn)), math.sin(math.radians(turn)); return [[round(cx+u*c-v*s, 1), round(cz+u*s+v*c, 1)] for u, v in pts]


def slab(cx, cz, turn, a, b): return quad(cx, cz, turn, [(-a/2, -b/2), (a/2, -b/2), (a/2, b/2), (-a/2, b/2)])


# ---- My Home Vihanga, Outer Ring Road -------------------------------------------------------------------------------------------------------------
# Published: 20 towers with 17 floors (myhomeconstructions.com). The raster shows ten blocks about 57 by 50 m round a court; one maker's outlines break them into crumbs, OpenStreetMap has none.
# street 413191442, 413191454 (May 2019): two towers side by side in the first block, a gap between them; 18 storeys of flats over a two-storey car park with green glass louvres and
# red piers; cream walls, dark downpipes, a column of balconies, a red-brown strip whose windows jump from side to side, a deep slot in the middle of each tower.
# guess: the towers of a block are mirror images, and the walls to the court and between the blocks look like the south one.
FACE = [z(0, 3.7, CREAM, (2.1, 1.2, 'w')), z(3.7, 4.3, '#5a4038'), bal(4.3, 8.4, CREAM, d=-1.2, edge=CREAM), z(8.4, 9.8, CREAM), z(9.8, 13.2, RED, (11.6, 1.3, 'w')), z(13.2, 14.6, DARK, (13.9, .7, 's'), d=-3),
        z(14.6, 18.0, CREAM, (16.4, 1.2, 'w')), z(18.0, 18.9, GREY), bal(18.9, 22.3, CREAM, d=-1.2, edge=CREAM), z(22.3, 25.5, RED, (24, 1.2, 'w'))]
LONG = FACE+[{**c, 'a': c['a']+25.5, 'b': c['b']+25.5, 'o': {**c['o'], **({'cols': [[m+25.5, w, k] for m, w, k in c['o']['cols']]} if 'cols' in c['o'] else {})}} for c in flip(25.5, FACE)]
VIHANGA = dict(sides=dict(all=dict(sys='balcony', col=CREAM, trim=SAND, glass='grey', bay=3.3, win=[1.2, 1.3, .9]), south=wall(25.5, FACE), north=wall(25.5, flip(25.5, FACE)), west=wall(51, LONG), east=wall(51, LONG)),
               podium=dict(floors=2, use='parking', face='louvre', col='#5f7468', fh=3.6), ground=dict(h=3.6, face='louvre', bare=True), balcony=dict(every=1, deep=1.2, rail='bars', col=CREAM),
               crown=dict(type='parapet', h=1.5, col=CREAM), roof=['tank', 'lift'], night=dict(lit=.38), far='storeys', detail=24,
               evidence=dict(floors='counted', h='estimated', sides='counted', shape='measured'), source=['KartaView 413191442, 413191454', 'Open Buildings 2.5D 2023'])
CELLS = [(-5392.5, 290), (-5304, 319), (-5413.5, 355.5), (-5327, 382), (-5434.5, 420.5), (-5345, 443.5), (-5460.5, 505), (-5357, 541), (-5482, 573), (-5378, 605)]
for k, (x, y) in enumerate(CELLS):
    W, D, g, c, a = 27.5, 25., 2.4, 10., 14.       # half width, half depth, half the gap, half the court, depth of the arms
    west = [(-W, -D), (-g, -D), (-g, a-D), (-c, a-D), (-c, D-a), (-g, D-a), (-g, D), (-W, D)]
    for q, p in (('w', west), ('e', [(-u, v) for u, v in west][::-1])):
        i = f'vihanga{k}{q}'; OUT[i] = quad(x, y, 17.8, p); B[i] = dict(lv=20, h=62., use='apartments', style='apt_tower'); T[i] = VIHANGA
# Its shops and offices on the road: seven storeys behind upright strips of brick red and blue glass in a white frame, over open columns two storeys high; the name stands on the roof of the west end.
n = [(1, '#2f6f9c', 1.15), (0, RED, 1.75)]; s, strips = 4.6, [z(0, 4.6, WHITE)]
for j in range(28):
    glassy, col, w = n[j % 2]
    if s+w > 48.6: break
    strips.append(dict(a=s, b=s+w, o=dict(sys='curtain', tint=col, mullion='horizontal', bay=w, d=-.05)) if glassy else z(s, s+w, col)); s += w
strips.append(z(s, 50, WHITE)); STRIPED = {**wall(50, strips), 'sys': 'panel', 'glass': 'blue'}
B['w1534507421'] = dict(lv=9, h=35.5, use='office', style='it_acp_ribbon', name='My Home Vihanga'); OUT['w1534507421'] = [[-5461.2, 615.7], [-5414.5, 631.2], [-5421.5, 652.0], [-5468.2, 636.5]]
T['w1534507421'] = dict(sides=dict(all=STRIPED), ground=dict(h=8, face='stilt', col=WHITE), crown=dict(type='parapet', h=1.8, col=WHITE), roof=['chiller', 'lift'], night=dict(lit=.3),
                        signs=[dict(text='MY HOME VIHANGA', side='south', at='roof', col='#a3322c', h=2.2, lit=True, u=.08)], evidence=dict(floors='counted', sides='counted', h='measured'), source=['KartaView 413191442, 413191454'])

# ---- My Home Krishe: published four blocks with 26 floors (myhomeconstructions.com). Shapes from the raster, OpenStreetMap has only their stairwells. No picture was found: walls are a guess.
KRISHE = dict(sides=dict(all=dict(sys='balcony', col=BONE, trim='#a08a74', glass='grey', bay=3.4, win=[1.6, 1.35, .9], bands=[{'from': 9, 'to': 9, 'col': '#a08a74', 'h': .5}, {'from': 18, 'to': 18, 'col': '#a08a74', 'h': .5}])),
              ground=dict(h=4.2, face='stilt'), balcony=dict(every=1, deep=1.4, rail='bars', col=BONE), crown=dict(type='parapet', h=1.6, col=BONE), roof=['tank', 'lift'], night=dict(lit=.38), far='storeys', detail=24,
              evidence=dict(floors='published', h='estimated', shape='measured', sides='guess', col='guess'), source=['myhomeconstructions.com/my-home-krishe', 'Open Buildings 2.5D 2023'])
for i, p in (('krishe0', slab(-5712.5, 610, 17.5, 60, 25)), ('krishe1', slab(-5722, 640, 17.5, 60, 25)), ('krishe2', slab(-5646, 641.5, 107.5, 68, 31)), ('krishe3', slab(-5715.5, 684, 17.5, 72, 21))):
    OUT[i] = p; B[i] = dict(lv=27, h=87., use='apartments', style='apt_tower', **({'name': 'My Home Krishe'} if i == 'krishe2' else {})); T[i] = KRISHE

# ---- Seven blocks above the Ring Road, west side ---------------------------------------------------------------------------------------------------
# street 2483266617, 2483266729, 2483266585 (October 2024): cream, a brown ledge under the two top storeys, small gables on the bays, light arches between them, round balconies one above the other. Storeys from height.
def estate(lv, lower=CREAM, upper=None, ledge=SAND, crown='arch'):
    side = dict(sys='balcony', col=lower, trim=ledge, glass='grey', bay=3.3, win=[1.3, 1.35, .9], grille=.2, ac=.35, wash=.25, bands=[{'from': lv-2, 'to': lv-2, 'col': ledge, 'h': .55, 'deep': .4}])
    if upper: side['boxes'] = [dict(u=[0, 1], f=[lv-5, lv+1], sys='balcony', col=upper, trim=ledge, d=.02)]
    return dict(sides=dict(all=side), ground=dict(h=3.2, face='stilt'), balcony=dict(every=1, deep=1.2, rail='wall', col=lower), crown=dict(type=crown, h=2.6, col=ledge if crown == 'arch' else upper or lower), roof=['tank', 'lift'],
                night=dict(lit=.42), detail=24)
for i, lv in (('w413283575', 11), ('w413283580', 11), ('w413265716', 12), ('w413283564', 12), ('w413283560', 12), ('w413283558', 12)):
    B[i] = dict(lv=lv, use='apartments', style='apt_tower'); T[i] = {**estate(lv), 'evidence': dict(floors='estimated', sides='counted', col='estimated'), 'source': ['KartaView 2483266617, 2483266729']}
# East side: Lotus, Primrose and Daisy (map). street 588802150, 588802134 (February 2020): cream below, red-brown the upper storeys, flat top. Primrose shows five red-brown storeys and a dark recess in the middle.
for i, lv in (('w724268240', 12), ('w342030732', 14), ('w724268241', 12)):
    B[i] = dict(lv=lv, use='apartments', style='apt_tower'); T[i] = {**estate(lv, '#d2c6a6', BRICK, '#a9958a', 'parapet'), 'evidence': dict(floors='mapped', sides='counted', col='estimated'), 'source': ['KartaView 588802150, 588802134']}

# ---- Four towers on ISB Road at (-3500, -180): street 587629882 (February 2020), 12 storeys counted; white balconies and sand-coloured walls below them, white corners, a light roof over the top terrace. ------
ROAD = dict(sides=dict(all=dict(sys='balcony', col='#ddd8c9', trim='#c0a272', glass='grey', bay=3.2, win=[1.4, 1.4, .8], vary=dict(share=.25, col='#c0a272'))), ground=dict(h=3.4, face='stilt'), balcony=dict(every=1, deep=1.3, rail='wall', col='#e4e1d8'),
            crown=dict(type='frame', h=2.6, col='#e4e1d8'), roof=['tank', 'lift'], night=dict(lit=.4), detail=24, evidence=dict(floors='counted', sides='counted'), source=['KartaView 587629882'])
for i in ('w793742725', 'w793742726', 'w793742727', 'w793742728'): B[i] = dict(lv=12, h=39., use='apartments', style='apt_tower'); T[i] = ROAD
# Blocks 1 to 16 west of them (map) stand far from any road with a camera. guess: the same builder's white and cream; storeys from the raster, 11 on average.
for i in ('w416969530 w416969527 w416969512 w416969521 w416969539 w416969544 w416969515 w416982124 w416982126 w416969524 w416982120 w416969541 w416969536 w416969534 w416969518 w416969546').split():
    B[i] = dict(lv=11, h=36., use='apartments', style='apt_tower', col=1)

# ---- Offices ---------------------------------------------------------------------------------------------------------------------------------------
# DLF Cyber City (map: one outline). The raster shows three blocks and a lower link; the laser found the roof at 46.1. Published: three buildings, about 3 million square feet, curved glass (dlf.in).
# street 2578768633 (June 2025, night): level white bands, lit all over. guess: colours and storeys.
def dlf(lv, **o):
    return dict(sides=dict(all=dict(sys='ribbon', glass='bluegreen', tint='#40606c', col='#d8d7d2', floor=4.1, spandrel=1.15, mullion='vertical', bay=1.5, mirror=.32, wrap=True)), ground=dict(h=5.5, face='glass', canopy=True), corner='sharp',
                crown=dict(type='parapet', h=1.6, col='#d8d7d2'), roof=['chiller', 'lift'], night=dict(lit=.62), evidence=dict(h='measured', shape='measured', sides='estimated', floors='estimated'), source=['Open Buildings 2.5D 2023', 'ICESat-2', 'KartaView 2578768633'], **o)
DLF = {'dlf_west': (11, 47., [[-3085, -1066], [-3084, -1080], [-3079, -1090], [-3069, -1101], [-3055, -1112], [-3038, -1125], [-3025, -1131], [-3005, -1136], [-2985, -1136], [-2985, -1141], [-2957, -1141], [-2957, -1029], [-2985, -1029], [-3020, -1031],
                                [-3040, -1035], [-3057, -1041], [-3076, -1050]]), 'dlf_north': (9, 38., [[-2941, -1129], [-2859, -1133], [-2856, -1109], [-2852, -1099], [-2834, -1094], [-2834, -1062], [-2941, -1062]]),
       'dlf_south': (11, 47., [[-2951, -1033], [-2824, -1033], [-2814, -1022], [-2811, -1003], [-2817, -988], [-2817, -967], [-2833, -967], [-2838, -973], [-2863, -973], [-2868, -967], [-2887, -967], [-2887, -996], [-2944, -1010], [-2951, -1012]]),
       'dlf_link': (6, 25.5, [[-2941, -1061.5], [-2815, -1061.5], [-2808, -1052], [-2808, -1042], [-2814, -1033.5], [-2941, -1033.5]])}
for i, (lv, h, p) in DLF.items(): OUT[i] = p; B[i] = dict(lv=lv, h=h, use='office', style='it_acp_ribbon', **({'name': 'DLF Cyber City'} if i == 'dlf_north' else {})); T[i] = dlf(lv, **({'signs': [dict(text='DLF CYBER CITY', side='north', at='top', col='#ffffff', h=2.4, lit=True)]} if i == 'dlf_north' else {}))
GONE.append('w413274269')
# Beside it: street 2578768633: black glass between seven white piers from the ground to the roof. No name on the map.
B['w762299647'] = dict(lv=9, h=38., use='office', style='it_glass_dark')
T['w762299647'] = dict(sides=dict(all=dict(sys='curtain', tint='#2a3840', mirror=.3, mullion='horizontal', bay=1.5, floor=4.1, fins=dict(every=8, deep=.9, w=1.1, col='#e4e4e1'))), ground=dict(h=5.5, face='glass', canopy=True),
                       crown=dict(type='parapet', h=1.8, col='#e4e4e1', wall='#e4e4e1'), roof=['chiller', 'lift'], night=dict(lit=.35), evidence=dict(h='measured', floors='estimated', sides='counted'), source=['KartaView 2578768633'])
B['w477923815'] = dict(lv=8, h=32.2, use='office', style='it_glass_blue', name='PSR Prime Towers')      # laser
B['w413258923'] = dict(lv=9, h=33., use='office', style='it_acp_ribbon', name='SMR Vinay Symphony')      # map: nine floors. The laser's 19.6 is its lower wing
# The office on Old Bombay Road just west of the foot bridge: on no map; the raster has it (55 by 19 m, still being built in 2023). street 2483919817, 2483919769 (October 2024): green glass between dark grey metal
# piers of uneven width, two open storeys below, boards round the foot.
OUT['n3000_667'] = slab(-3000.3, -667.8, 39, 53, 18); B['n3000_667'] = dict(lv=13, h=54., use='office', style='it_glass_blue'); GONE.append('mn3000_n667')
T['n3000_667'] = dict(sides=dict(all=dict(sys='curtain', tint='#3f7a74', mirror=.3, mullion='grid', bay=1.4, floor=3.9, fins=dict(every=3, deep=.35, w=.9, col='#5d6265'), zones=[dict(u=[.3, .42], sys='panel', col='#5d6265', d=.15), dict(u=[.72, .8], sys='panel', col='#5d6265', d=.15)])),
                      ground=dict(h=7.5, face='stilt', bare=True), crown=dict(type='parapet', h=1.5, col='#5d6265', wall='#5d6265'), roof=['chiller', 'lift'], night=dict(lit=.12), evidence=dict(h='measured', shape='measured', sides='counted', floors='estimated'),
                      source=['KartaView 2483919817, 2483919769', 'Open Buildings 2.5D 2023'])
# Beside Old Bombay Road at IIIT's corner stands a long bent building that no map has. street 1175118961 (November 2020): eight storeys, level bands of reddish brick and white window strips. raster 31 to 35 m.
B['mn3613_n1276'] = dict(lv=8, h=31., use='office', style='it_acp_ribbon')
T['mn3613_n1276'] = dict(sides=dict(all=dict(sys='ribbon', glass='grey', col='#b98a7c', trim='#dedbd4', floor=3.6, spandrel=1.6, mullion='vertical', bay=1.8, mirror=.15, bands=[{'from': 1, 'to': 8, 'col': '#dedbd4', 'h': .35, 'deep': .25}])), ground=dict(h=4.5, face='panel'),
                         crown=dict(type='parapet', h=1.4, col='#b98a7c'), roof=['tank', 'chiller'], night=dict(lit=.4), evidence=dict(floors='counted', h='measured', shape='measured', col='estimated'), source=['KartaView 1175118961', 'Open Buildings 2.5D 2023'])
# TCS Synergy Park, Infosys, Microsoft and Wipro: behind trees and walls, nobody has a picture that may be used. Heights are measured, fronts are the plain office of their size: guess.
for i, s in (('r5317901', 'it_beige'), ('r5317900', 'it_beige'), ('w416982282', 'it_acp_ribbon'), ('r5320991', 'it_beige'), ('r6168700', 'it_beige'), ('r10240877', 'office_small'),
             ('w413247885', 'it_glass_blue'), ('r6200849', 'it_beige'), ('w413247891', 'it_acp_ribbon'), ('w122805522', 'it_acp_ribbon'), ('w413239270', 'it_beige'), ('w413239273', 'it_beige'), ('w413239266', 'office_small'), ('w342026282', 'office_small'), ('w356237983', 'office_small'),
             ('w543748700', 'it_glass_blue'), ('w543748701', 'it_glass_blue'), ('w543748703', 'it_glass_blue'), ('w1344037686', 'it_acp_ribbon'), ('r11884438', 'it_acp_ribbon'), ('w356238001', 'it_acp_ribbon'), ('w356237965', 'it_beige'), ('w356238566', 'office_small'), ('w416878291', 'office_small')): B[i] = dict(use='office', style=s)
B['w543748702'] = dict(use='office', style='it_glass_blue', name='Microsoft Building 3')
B['w360302599'] = dict(lv=11, h=33., use='industrial', style='it_acp_ribbon', name='Infosys Parking')      # laser 32.4; the map says 14 levels of cars
T['w360302599'] = dict(sides=dict(all=dict(sys='louvre', col='#b9bab6', bands=[{'from': 1, 'to': 11, 'col': '#d5d5d0', 'h': 1.0}])), ground=dict(h=3.2, face='louvre', bare=True), crown=dict(type='parapet', h=1.2, col='#d5d5d0'), roof=[], night=dict(lit=.3), evidence=dict(h='measured', sides='guess'), source=['ICESat-2', 'OpenStreetMap'])
# Q City (map: ten floors). street 2483289401 (October 2024): blue glass in a white grid, two storeys to a field, white slab that stands out over the roof.
for i in ('w205616195',):
    B[i] = dict(lv=10, use='office', style='it_glass_blue', name='Q City')
    T[i] = dict(sides=dict(all=dict(sys='curtain', tint='#33629b', mirror=.3, mullion='grid', bay=1.5, floor=4.0, fins=dict(every=4, deep=.25, w=.7, col='#dcdcd8'), bands=[{'from': 2, 'to': 10, 'col': '#dcdcd8', 'h': .7, 'deep': .25}])), ground=dict(h=5, face='glass', canopy=True),
                crown=dict(type='slope', h=1.6, col='#dcdcd8'), roof=['chiller', 'lift'], night=dict(lit=.45), signs=[dict(text='Q CITY', side='south', at='top', col='#ffffff', h=2.2, lit=True)], evidence=dict(floors='mapped', sides='counted'), source=['KartaView 2483289401', 'OpenStreetMap'])
# Phoenix Centaurus (map: 23 floors, 90 m; the raster agrees). street 2480366009, 2480366041, 2480366089 (October 2024, night): six open parking storeys with level slabs, glass above with uplit piers at the corner, the name in blue light on a curved hood.
B['w1235249271'] = dict(lv=23, h=90., use='office', style='it_glass_blue', name='Phoenix Centaurus')
T['w1235249271'] = dict(sides=dict(all=dict(sys='curtain', glass='bluegreen', tint='#3d5f6c', mirror=.34, mullion='vertical', bay=1.5, floor=3.9, fins=dict(every=6, deep=.6, w=.8, col='#cfcdc6'))), podium=dict(floors=6, use='parking', face='open', col='#c9c7c0', fh=3.3),
                        ground=dict(h=5.5, face='glass', canopy=True), crown=dict(type='screen', h=4, col='#cfcdc6'), roof=['chiller', 'lift'], night=dict(lit=.5, crownLight='#ffdca8'), signs=[dict(text='CENTAURUS', side='south', at='podium', col='#7fd4ff', h=2.4, lit=True)],
                        evidence=dict(h='mapped', floors='mapped', podium='counted', sides='estimated'), source=['OpenStreetMap', 'KartaView 2480366009, 2480366089'])
# Sports Tower of the 2007 World Military Games, since 2020 the hospital TIMS. Published: 14 floors over two cellars (skyscrapercenter.com, building 38436). guess: plain painted front with bands of windows.
B['w342258073'] = dict(lv=14, h=52., use='hospital', style='hospital', name='TIMS Gachibowli')
T['w342258073'] = dict(sides=dict(all=dict(sys='punched', col='#dcd8cc', trim='#9fa6a8', glass='grey', bay=3.2, win=[1.7, 1.5, .9], ac=.4, bands=[{'from': 1, 'to': 14, 'col': '#b9beb9', 'h': .4, 'deep': .3}])), ground=dict(h=4.5, face='glass', canopy=True),
                       crown=dict(type='parapet', h=1.6, col='#dcd8cc'), roof=['tank', 'lift'], night=dict(lit=.5), evidence=dict(floors='published', h='estimated', sides='guess'), source=['skyscrapercenter.com/building/38436'])
B['w1534488280'] = dict(lv=28, h=88., use='apartments', style='apt_tower', name='Trendset Onyx')
B['w342258075'] = dict(use='hotel', style='hotel', name='Ellaa Hotel')

# ---- Houses along the streets, read off street photos -----------------------------------------------------------------------------------------------
B['w1395179528'] = dict(lv=6, use='hotel', style='hotel', name='Clarion Hotel', col=0)      # 2483291641: six storeys of white balconies from end to end, thin steel roof over the terrace
T['w1395179528'] = dict(sides=dict(all=dict(sys='punched', col='#e6e4de', trim='#c9c6bd', glass='grey', bay=3.6, win=[1.8, 2.0, .2])), balcony=dict(every=1, deep=1.1, rail='wall', col='#e6e4de'), ground=dict(h=4.2, face='glass', canopy=True), crown=dict(type='frame', h=3, col='#77797a'), roof=['tank'],
                        night=dict(lit=.4), evidence=dict(floors='counted', sides='counted'), source=['KartaView 2483291641, 2623729392'])
T['w1395179528']['sides']['north'] = dict(sys='balcony', veranda=dict(deep=1.1, rail='wall', col='#e6e4de'), col='#e6e4de')
B['w1395179529'] = dict(lv=4, use='hospital', style='it_glass_blue', name='Pi Health Hospital')      # 2623729385: green-blue glass front
B['ve080b4cdfb'] = dict(lv=7, use='office', style='office_small')      # 2483289929: seven storeys, pale yellow, grey bands, a blue glass bay on the road
T['ve080b4cdfb'] = dict(sides=dict(all=dict(sys='punched', col='#d8cd9f', trim='#8e8f90', glass='blue', bay=3.6, win=[1.5, 1.0, 1.0], bands=[{'from': 1, 'to': 7, 'col': '#8e8f90', 'h': .6, 'deep': .06}]), north=dict(sys='curtain', tint='#3b7390', mullion='grid', bay=1.5)), ground=dict(h=3.8, face='glass'),
                        crown=dict(type='parapet', h=1.2, col='#d8cd9f'), roof=['tank'], evidence=dict(floors='counted', sides='counted'), source=['KartaView 2483289929'])
B['v8ae85c50a5'] = dict(lv=7, use='shop', style='mixed_shop')      # 2483289705, 2483289737: Kritunga: three storeys of maroon panels and glass, slim windows above, two white storeys on top
T['v8ae85c50a5'] = dict(sides=dict(all=dict(sys='punched', col='#7a3b3a', trim='#e0ddd6', glass='grey', bay=3.0, win=[1.1, 2.1, .6], boxes=[dict(u=[0, 1], f=[5, 8], sys='punched', col='#dedbd2', d=.03), dict(u=[.08, .92], f=[1, 2], sys='curtain', tint='#6f9a96', d=.02)])), ground=dict(h=4.2, face='shops'),
                        crown=dict(type='parapet', h=1.2, col='#dedbd2'), roof=['tank', 'chiller'], signs=[dict(text='KRITUNGA', side='north', at='podium', col='#e8d9b0', h=1.4, lit=True)], evidence=dict(floors='counted', sides='counted'), source=['KartaView 2483289705, 2483289737'])
for i, r in {'va58b556527': dict(lv=6, style='office_small', col=1), 'mn5665_1257': dict(lv=7, use='hotel', style='hotel', name='Grand Continent'), 'w626343238': dict(lv=7, use='apartments', style='apt_balcony', col=2), 'w626343234': dict(lv=7, use='hotel', style='hotel'),
             'w413783571': dict(lv=7, use='apartments', style='apt_balcony'), 'w523278287': dict(lv=5, use='apartments', style='apt_balcony', col=1), 'w346764867': dict(lv=6, use='apartments', style='apt_balcony'), 'w356510672': dict(lv=5, use='shop', style='mixed_shop')}.items(): B[i] = r

# ---- IIIT Hyderabad and ISB: storeys on the map; street 4 (Commons, IIIT Hyderabad Nilgiri.jpg): white, dark windows with sun shades, a porch on round columns ----------------------------------------------
for i, lv in (('r21844460', 3), ('w1578295757', 6), ('r6163041', 3), ('w1578309129', 3), ('w1578309123', 6)): B[i] = dict(lv=lv, use='school', style='institute')
for i, lv in (('w639403217', 5), ('r6163141', 4), ('r21817230', 4), ('w1578317854', 6), ('w1378100099', 6)): B[i] = dict(lv=lv, use='apartments', style='apt_balcony', col=0)
B['w1573262936'] = dict(lv=5, style='site_net')
B['r4853123'] = dict(h=12.5, use='school', style='institute', name='Indian School of Business')      # laser 10.4 for its main roof

# Plots drawn as buildings: nothing stood there in mid 2023, and nobody has seen anything since.
GONE += ['w1180138146', 'v9f78ef9b21']
GONE += ['ve9e13cac0d', 'v6785c7d607', 'v53ecd0a031', 've4e1abf5da']      # pieces of the four foot bridges of the indoor stadium, taken for houses; the model has the bridges

GONE += ['s-2288x-1304', 's-5777x714']      # traced from the height map (section/trace.py) over towers that OpenStreetMap has with a better outline


def add_mass():
    """What the height map shows and no map has (mass.py); an outline set by hand wins."""
    from shapely import Polygon
    hand = [Polygon(p) for p in OUT.values()]
    for i, p in json.loads((HERE/'mass.json').read_text())['outlines'].items():
        q = Polygon(p)
        if i not in GONE and i not in OUT and not any(q.intersection(o).area > .25*min(q.area, o.area) for o in hand): OUT[i] = p; hand.append(q)


def main():
    n = len(OUT); add_mass()
    row = lambda d: '{\n'+',\n'.join(f'{json.dumps(k)}: {json.dumps(v, ensure_ascii=False)}' for k, v in d.items())+'\n}'
    note = 'Made by pipeline/gachibowli/known.py, where the sources stand. Do not edit here.'
    (HERE/'readings.json').write_text(f'{{"_": {json.dumps(note)},\n"buildings": {row(B)},\n"outlines": {row(OUT)},\n"gone": {json.dumps(GONE)}}}\n')
    (HERE/'towers.json').write_text(row(T)+'\n')
    print(f'  {len(B)} buildings read, {n} outlines set, {len(OUT)-n} from the height map, {len(T)} with a front of their own')


if __name__ == '__main__': main()
