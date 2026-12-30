"""What is known of single buildings in Lingampally and BHEL Township; writes readings.json and towers.json, which pipeline/section/buildings.py reads.

    data/.venv/bin/python pipeline/lingampally/known.py

Heights: "raster" is the open building heights of mid 2023 (Open Buildings 2.5D, CC BY 4.0), "laser" NASA ICESat-2 (laser.json). Fronts were read by eye on photographs of Mapillary (CC BY-SA 4.0, looked at only); each entry names them.
`guess:` marks what nobody saw. Colours of the cuts of photos.py stand in FRONTS: {building: (floors or None, front, wall, trim)}."""
import json, sys
from pathlib import Path
HERE = Path(__file__).parent; ROOT = HERE.parents[1]; sys.path.insert(0, str(ROOT/'pipeline'/'nallagandla'))
from known import flats, level, strips      # the same three walls of tall blocks

B, OUT, GONE, T = {}, {}, [], {}
OPEN = 'Open Buildings 2.5D 2023'
def tower(i, name, lv, h, side, ev, src, **o):
    B[i] = dict(lv=lv, h=float(h), use='apartments', style='apt_tower', **({'name': name} if name else {}))
    T[i] = {**dict(h=float(h), floors=lv, ground=dict(h=4.2, face='stilt'), sides=dict(all=side), crown=dict(type='parapet', h=1.6, col=side['col']), roof=['lift', 'tank'], roofCol='#a3a19c', night=dict(lit=.34), far='storeys', detail=24, evidence=ev, source=src), **o}

# ---- Candeur Crescent: five towers of 50 floors over four basements, 166 m, the highest in this part of the city. Occupancy certificate in July 2026 (ap7am.com, 31 July 2026; housiey.com: 4B+G+50; scraperbase.com: 166 m).
# OpenStreetMap has the outlines and their names. The height map of 2023 saw them at 24 m, under construction. guess: colours and the order of balconies, no picture from the street was found.
CANDEUR = flats('#e4e3df', '#8f8578', '#5d5f62', loggia='#d7d5cf', rail='glass')
for i, n in ((1592083377, 'A'), (1592083376, 'B'), (1592083375, 'C'), (1592083373, 'D'), (1592083372, 'E')):
    tower(f'w{i}', f'Candeur Crescent Tower {n}', 51, 164., CANDEUR, dict(h='published', floors='published', plan='mapped', sides='guess'), ['ap7am.com 132659', 'housiey.com', 'scraperbase.com'], crown=dict(type='frame', h=4.2, col='#e4e3df'), ground=dict(h=6., face='glass'))
B['w1592083374'] = dict(lv=3, h=13., use='office', style='office_small', name='Candeur Crescent Club House')

# ---- Aparna Cyberscape: four blocks of 22 floors on the map; raster 67 to 78 m, laser 72.4 m on block D.
SCAPE = strips('#e3e0d8', '#9a6a4b', '#7f7a73')
for i, n in ((1395032049, 'A'), (1395032051, 'B'), (1395032050, 'C'), (1314290166, 'D')): tower(f'w{i}', f'Aparna Cyberscape {n} Block', 22, 71., SCAPE, dict(h='measured', floors='mapped', plan='mapped', sides='guess'), ['OpenStreetMap', 'ICESat-2', OPEN], crown=dict(type='frame', h=3.2, col='#e3e0d8'))

# ---- The high block at the bend of Old Bombay Road (-6594, -4303), name not found. Mapillary 227967739098480, 438390496162077, 953131552135839 (11 February 2020, still with a crane): fifteen floors with white slabs as wide as the front,
# brick-red bands between the windows; raster 47 m.
BEND = dict(sys='balcony', col='#b9b7b2', trim='#dddcd8', glass='grey', mirror=.16, win=[1.6, 1.5, .8], bay=3.4, ac=.2, zones=[dict(u=[0, .08], sys='panel', col='#dddcd8'), dict(u=[.08, .3], sys='punched', col='#b5654a', win=[1.6, 1.5, .8], bay=3.4), dict(u=[.3, .48], sys='balcony', col='#c9c7c2', d=-1.3, veranda=dict(deep=1.4, rail='bars', col='#dddcd8')),
      dict(u=[.48, .7], sys='punched', col='#b5654a', win=[1.6, 1.5, .8], bay=3.4), dict(u=[.7, .92], sys='balcony', col='#c9c7c2', d=-1.3, veranda=dict(deep=1.4, rail='bars', col='#dddcd8')), dict(u=[.92, 1], sys='panel', col='#dddcd8')])
tower('w793420370', '', 15, 47., BEND, dict(h='measured', floors='counted', plan='mapped', sides='counted'), ['Mapillary rjdfha1j', OPEN])

# ---- Aparna Hill Park: raster 31 to 47 m, on the hill north of the highway. guess: colours.
HILL = flats('#e1dccf', '#b08a62', '#87817a')
for i, lv in ((960028949, 12), (597156640, 12), (960028951, 13), (960028950, 13), (960028953, 13), (958832232, 12), (958832228, 12), (960028952, 12), (960028939, 11), (960028954, 11), (626570144, 11)): tower(f'w{i}', 'Aparna Hill Park', lv, lv*3.1+3., HILL, dict(h='measured', floors='estimated', plan='mapped', sides='guess'), [OPEN])

# ---- The closed theatre at the end of the flyover: the height map has trees or the roof's edge at 39 m, a hall of that plan is about 14 m high. guess
B['w339787100'] = dict(lv=3, h=14., use='shop', style='office_small')
# ---- a round school with a court (-6759, -4869), 26 m in the height map: four floors. guess
B['w366435784'] = dict(lv=5, h=17.5, use='school', style='institute')

# ---- gone: platform roofs, foot bridges and trains that the height map and Overture take for houses; src/landmarks/lingampally-rail draws the station
GONE += ['s-6969x-4979', 's-7003x-4960', 's-7046x-4940', 's-7060x-4927', 's-7075x-4976', 's-7079x-4935', 's-7090x-4991', 'v2d2f7ec8ea', 'v0f662ce0be', 'vcd4f7d21e4', 'vda11634b0b', 'vc56db10230', 'va44cd71969', 'vb213cb7632', 'v59d1ac8b7f', 'v0d92b38c17', 'v1a068226a0', 'v6571d43c5e', 'vc183e2354f', 'vc552cbee63']

# ---- the two houses of the station, cut back to the edge of platforms 1 and 6. The northern one stands behind trees with a gate, steps and a glass door (Mapillary 191594396031376, 7 February 2021); raster 7.3 m and 9.6 m. guess: plaster and colours
OUT['w729552246'] = [[-6933.3, -4967.1], [-6931.2, -4963.3], [-6909.4, -4973.9], [-6911.7, -4978.2], [-6887.9, -4990.1], [-6895.3, -5005.2], [-6990.2, -4959.1], [-6982.3, -4944.3]]
OUT['s-7017x-5028'] = [[-7004.0, -5029.0], [-7024.4, -5018.9], [-7029.8, -5029.8], [-7009.4, -5039.9]]
B['w729552246'] = dict(name='Lingampalli Railway Station'); B['s-7017x-5028'] = dict(lv=2, h=7.3, use='office', style='office_small', name='Lingampalli Railway Station')

# ---- gone: roofs of petrol stations, src/landmarks/petrol-stations draws them
GONE += ['s-8391x-7585', 'w1082838908', 'vd22b28a76d', 's-6054x-6510', 's-6416x-5902']      # water tanks: src/landmarks/lingampally-tanks
GONE += ['w1032026208', 'w1032026209', 'w416846866', 'w1592330534', 'w339788062', 'w356156607', 'w356010201']

# ---- fronts along the roads, read by eye on the cuts of photos.py (Mapillary, August 2018 to April 2026), only where the place of the photo is sure (fit .06 or more): use, kind of front, nearest paint of the kit; floors only where all could be
# counted. guess: a house photographed years ago looks today as it did then
FRONTS = {
    "w355970166": {'use': 'shop', 'style': 'mixed_shop', 'col': 0},
    "vb401ec6c8c": {'use': 'shop', 'style': 'mixed_shop', 'col': 1},
    "w356195475": {'use': 'shop', 'style': 'mixed_shop', 'col': 3},
    "w356009989": {'use': 'shop', 'style': 'mixed_shop', 'col': 3},
    "w356165400": {'use': 'shop', 'style': 'mixed_shop', 'col': 3},
    "w356009970": {'use': 'shop', 'style': 'mixed_shop', 'look': 'shop_paint', 'col': 5},
    "w356170156": {'use': 'shop', 'style': 'mixed_shop', 'col': 3},
    "w356170074": {'use': 'shop', 'style': 'mixed_shop', 'col': 3},
    "w416957542": {'use': 'shop', 'style': 'mixed_shop', 'col': 3},
    "w355869423": {'use': 'shop', 'style': 'mixed_shop', 'col': 6, 'lv': 3},
    "w991653095": {'use': 'school', 'style': 'institute', 'name': 'Krishnaveni Talent School'},
    "w776430340": {'use': 'house', 'style': 'house', 'col': 2},
    "w356009160": {'use': 'shop', 'style': 'office_small', 'look': 'clad', 'col': 5},
    "w355866862": {'use': 'shop', 'style': 'mixed_shop', 'col': 3},
    "w355867004": {'use': 'shop', 'style': 'mixed_shop', 'col': 0},
    "w355866944": {'use': 'shop', 'style': 'mixed_shop', 'col': 2},
    "w355866816": {'use': 'apartments', 'style': 'apt_balcony', 'col': 0},
    "w355866803": {'use': 'apartments', 'style': 'apt_balcony', 'col': 0},
    "w355866851": {'use': 'shop', 'style': 'mixed_shop', 'col': 2},
    "w355866783": {'use': 'shop', 'style': 'mixed_shop', 'col': 2, 'lv': 3},
    "w355866991": {'use': 'shop', 'style': 'mixed_shop', 'col': 3},
    "w355866941": {'use': 'shop', 'style': 'mixed_shop', 'col': 2, 'lv': 3},
    "w356156053": {'use': 'shop', 'style': 'mixed_shop', 'col': 5},
    "w356156161": {'use': 'apartments', 'style': 'apt_balcony', 'col': 1},
    "w355909523": {'use': 'shop', 'style': 'mixed_shop', 'look': 'shop_paint', 'col': 0},
    "w355909228": {'use': 'shop', 'style': 'mixed_shop', 'col': 1},
    "w356152863": {'use': 'house', 'style': 'house', 'col': 1},
    "w355865958": {'use': 'house', 'style': 'house', 'col': 1},
    "w355865723": {'use': 'apartments', 'style': 'apt_balcony', 'col': 2},
    "w355721828": {'use': 'shop', 'style': 'mixed_shop', 'col': 3, 'lv': 3},
    "w355723159": {'use': 'shop', 'style': 'mixed_shop', 'col': 2, 'lv': 3},
    "w355878983": {'use': 'shop', 'style': 'mixed_shop', 'col': 4, 'lv': 2},
    "v3294965ff9": {'use': 'shop', 'style': 'mixed_shop', 'col': 3},
    "w355890913": {'use': 'shop', 'style': 'mixed_shop', 'col': 4, 'lv': 2},
    "v9597f41e1a": {'use': 'shop', 'style': 'mixed_shop', 'look': 'shop_paint', 'col': 2, 'lv': 3},
    "w356192668": {'use': 'shop', 'style': 'mixed_shop', 'col': 6},
    "w355868339": {'use': 'shop', 'style': 'mixed_shop', 'col': 0, 'lv': 3},
    "w355868243": {'use': 'school', 'style': 'office_small', 'look': 'clad', 'col': 5, 'lv': 3, 'name': 'My Techno School'},
    "w355914461": {'use': 'shop', 'style': 'office_small', 'look': 'clad', 'col': 0, 'lv': 2},
    "w355918503": {'use': 'shop', 'style': 'mixed_shop', 'col': 3},
    "w339695333": {'use': 'house', 'style': 'house', 'col': 6, 'lv': 2},
    "w339695326": {'use': 'house', 'style': 'house', 'col': 2, 'lv': 2},
    "w339752149": {'use': 'apartments', 'style': 'apt_balcony', 'col': 2, 'lv': 3},
    "w339752151": {'use': 'apartments', 'style': 'apt_balcony', 'col': 2, 'lv': 3},
    "w339752157": {'use': 'apartments', 'style': 'apt_balcony', 'col': 2, 'lv': 3},
    "w356010010": {'use': 'shop', 'style': 'mixed_shop', 'col': 3},
    "w355951616": {'use': 'shop', 'style': 'mixed_shop', 'col': 4, 'lv': 3},
    "w356192673": {'use': 'shop', 'style': 'mixed_shop', 'col': 0},
    "w355970396": {'use': 'shop', 'style': 'mixed_shop', 'col': 0},
    "w356196419": {'use': 'shop', 'style': 'mixed_shop', 'col': 3},
    "w359473262": {'use': 'shop', 'style': 'mixed_shop', 'col': 0},
    "s-7068x-5966": {'use': 'shop', 'style': 'mixed_shop', 'col': 3},
    "w356221154": {'use': 'shop', 'style': 'mixed_shop', 'col': 3},
    "w356009979": {'use': 'shop', 'style': 'mixed_shop', 'col': 4},
    "w356165398": {'use': 'shop', 'style': 'mixed_shop', 'col': 1, 'lv': 2},
    "w356165410": {'use': 'shop', 'style': 'mixed_shop', 'look': 'shop_paint', 'col': 2},
    "w416902443": {'use': 'apartments', 'style': 'apt_balcony', 'col': 1},
    "w356217380": {'use': 'shop', 'style': 'mixed_shop', 'look': 'shop_paint', 'col': 4, 'lv': 3},
    "w359473234": {'use': 'shop', 'style': 'mixed_shop', 'look': 'shop_paint', 'col': 1},
    "w356156538": {'use': 'apartments', 'style': 'apt_balcony', 'col': 0, 'lv': 4},
    "w356009961": {'use': 'shop', 'style': 'mixed_shop', 'col': 4, 'lv': 2},
    "w355970087": {'use': 'apartments', 'style': 'apt_balcony', 'col': 6, 'lv': 4},
    "w356156998": {'use': 'shop', 'style': 'mixed_shop', 'col': 2},
    "s-6837x-5798": {'use': 'shop', 'style': 'mixed_shop', 'col': 4, 'lv': 5},
    "w355970379": {'use': 'apartments', 'style': 'apt_balcony', 'col': 4, 'lv': 3},
    "w356155948": {'use': 'shop', 'style': 'mixed_shop', 'col': 2},
    "w356156370": {'use': 'shop', 'style': 'mixed_shop', 'col': 6},
    "w356156041": {'use': 'shop', 'style': 'mixed_shop', 'col': 3},
    "w356156834": {'use': 'shop', 'style': 'mixed_shop', 'col': 7},
    "w356156551": {'use': 'shop', 'style': 'mixed_shop', 'col': 2},
    "w356156660": {'use': 'shop', 'style': 'mixed_shop', 'col': 4},
    "w356156206": {'use': 'shop', 'style': 'mixed_shop', 'col': 1, 'lv': 3},
    "w359473236": {'use': 'shop', 'style': 'mixed_shop', 'col': 2},
    "w356009985": {'use': 'shop', 'style': 'mixed_shop', 'col': 3},
    "w355951427": {'use': 'shop', 'style': 'mixed_shop', 'col': 2},
    "w355951486": {'use': 'shop', 'style': 'mixed_shop', 'col': 3},
    "w356009987": {'use': 'shop', 'style': 'mixed_shop', 'look': 'shop_paint', 'col': 2},
    "w355951556": {'use': 'shop', 'style': 'mixed_shop', 'col': 0, 'lv': 3},
    "w355951559": {'use': 'shop', 'style': 'mixed_shop', 'look': 'shop_paint', 'col': 1},
    "w355951465": {'use': 'shop', 'style': 'mixed_shop', 'col': 3, 'lv': 3},
    "w355951568": {'use': 'shop', 'style': 'mixed_shop', 'col': 2, 'lv': 3},
    "w355951459": {'use': 'shop', 'style': 'mixed_shop', 'col': 0, 'lv': 3},
    "w355951330": {'use': 'shop', 'style': 'mixed_shop', 'col': 2, 'lv': 3},
    "r5313935": {'use': 'apartments', 'style': 'apt_balcony', 'col': 2, 'lv': 6},
    "s-6878x-6152": {'use': 'shop', 'style': 'mixed_shop', 'look': 'shop_paint', 'col': 7, 'lv': 3},
    "w359473224": {'use': 'shop', 'style': 'mixed_shop', 'col': 0, 'lv': 3},
    "w355970341": {'use': 'shop', 'style': 'mixed_shop', 'col': 3},
    "w356195035": {'use': 'shop', 'style': 'mixed_shop', 'look': 'shop_paint', 'col': 1, 'lv': 2},
    "w356165403": {'use': 'shop', 'style': 'mixed_shop', 'col': 3, 'lv': 2},
    "v0e91d0ea40": {'use': 'shop', 'style': 'mixed_shop', 'col': 7, 'lv': 2},
    "w356195043": {'use': 'shop', 'style': 'mixed_shop', 'col': 7, 'lv': 2},
    "w356010008": {'use': 'shop', 'style': 'mixed_shop', 'look': 'shop_paint', 'col': 1},
    "w355970047": {'use': 'shop', 'style': 'mixed_shop', 'look': 'shop_paint', 'col': 1},
    "w355951692": {'use': 'shop', 'style': 'mixed_shop', 'col': 4, 'lv': 2},
    "w355951375": {'use': 'shop', 'style': 'mixed_shop', 'col': 4},
    "w355889066": {'use': 'shop', 'style': 'mixed_shop', 'look': 'shop_paint', 'col': 2, 'lv': 4},
    "w355888436": {'use': 'shop', 'style': 'mixed_shop', 'col': 6, 'lv': 2},
    "w355888292": {'use': 'shop', 'style': 'mixed_shop', 'look': 'shop_paint', 'col': 1, 'lv': 3},
    "w355889865": {'use': 'shop', 'style': 'mixed_shop', 'col': 4},
    "w355951491": {'use': 'shop', 'style': 'mixed_shop', 'col': 3, 'lv': 3},
    "w355889708": {'use': 'shop', 'style': 'office_small', 'look': 'clad', 'col': 7, 'lv': 4},
    "w355951525": {'use': 'shop', 'style': 'mixed_shop', 'col': 4}}


def main():
    row = lambda d: '{\n'+',\n'.join(f'{json.dumps(k)}: {json.dumps(v, ensure_ascii=False)}' for k, v in d.items())+'\n}'
    for i, r in FRONTS.items(): B[i] = {**B.get(i, {}), **r}
    (HERE/'readings.json').write_text(f'{{"_": "Made by pipeline/lingampally/known.py, where the sources stand. Do not edit here.",\n"buildings": {row(B)},\n"outlines": {row(OUT)},\n"gone": {json.dumps(GONE)}}}\n')
    (HERE/'towers.json').write_text(row(T)+'\n'); print(f'  {len(B)} buildings read, {len(OUT)} outlines set, {len(GONE)} taken away, {len(T)} with a front of their own')


if __name__ == '__main__': main()
