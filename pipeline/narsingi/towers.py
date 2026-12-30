"""High-rises of Narsingi: outlines of those built since the maps were drawn, floors, heights and fronts.

    python pipeline/narsingi/towers.py        -> towers.json and readings.json, read by pipeline/section/buildings.py

Fronts: photographs of KartaView (CC BY-SA 4.0), looked at only: drive 10069929 (October 2024; Rajapushpa Provincia from the service road), drive 2080658 (February 2020; My Home Avatar, Jayabheri The Summit
still in raw concrete, NCC Urban One from afar). Floors: OpenStreetMap; roofandfloor.com (NCC Urban One: 12 towers of 20 floors over a stilt floor), rezy.in (Lansum Etania: 7 towers, ground and 19), housing.com
(Hallmark Vicinia: 2 towers of 12), housiey.com (Vasavi Atlantis: 8 towers of 40 to 45 floors, 95 % built in September 2026; Sri Aditya Vantage: 4 towers of 38 floors over 3 podium floors, 35 % built in November
2026), skyscraperpage.com (Phoenix Triton: 42 floors, 175.65 m, topped out), Wikipedia (DSR The Twins: 2 towers of 44 floors, 181.7 m, topped out). Laser: Phoenix 285's two roofs at 79.6 and 78.1 m.

Outlines set by hand stand on Sentinel-2 pictures of 13 December 2026, 10 m a pixel: good to about 8 m. guess: their plan inside that, every front that nobody photographed, and the four shells of Sri Aditya
Vantage, whose places and heights follow from their shadows (sun 45 degrees up, 154 degrees round)."""
import json, math
from pathlib import Path

CREAM, WHITE, TAUPE, BROWN, GREY = '#ece7da', '#e6e4de', '#b3a594', '#5a4439', '#c9c7c0'

def plan(x, z, w, d, turn=0., notch=0.):
    """Outline round a middle: w across, d along, turned clockwise by so many degrees; `notch` cuts a light well of that depth into the middle of each wide wall."""
    a, b, n = w / 2, d / 2, w * .11; P = [(-a, -b), (-n, -b), (-n, -b + notch), (n, -b + notch), (n, -b), (a, -b), (a, b), (n, b), (n, b - notch), (-n, b - notch), (-n, b), (-a, b)] if notch else [(-a, -b), (a, -b), (a, b), (-a, b)]
    c, s = math.cos(math.radians(turn)), math.sin(math.radians(turn)); return [[round(x + u * c - v * s, 1), round(z + u * s + v * c, 1)] for u, v in P]

ATLANTIS = [(-2681, 4639), (-2603, 4632), (-2541, 4628), (-2475, 4624), (-2410, 4622), (-2674, 4707), (-2604, 4700), (-2524, 4692)]
OUTLINES = {**{f's-atlantis{k + 1}': plan(x, z, 52, 38, -4, 7) for k, (x, z) in enumerate(ATLANTIS)}, 's-twins1': plan(-3325, 3691, 50, 31, 8), 's-twins2': plan(-3334, 3728, 50, 28, 8), 's-triton': plan(-3047, 4085, 60, 80, 9),
            **{f's-vantage{k + 1}': plan(x, 5779, 50, 32, 2, 6) for k, x in enumerate((-3735, -3658, -3580, -3505))}}
GONE = ['s-3146x4373', 's-3101x4506', 's-2603x4632', 's-2681x4639', 's-2672x4705', 's-3726x3809', 's-3727x3836', 's-3726x3940', 'v6f45caaafe', 'v4bd5006e2b', 's-3054x4655', 'v8f45b632f4', 'v58dacc9f36', 'v53dc4838e0', 'v3977a6d61a', 'v175008fbd3', 'v272d3bdb3a', 'v598894cc93', 'v0f8059eaa3']

SMALL, FLAT = dict(sys='punched', win=[1.0, 1.2, 1.0], bay=3.2), dict(sys='balcony', win=[1.6, 1.5, .9], bay=3.4, glass='grey', mirror=.2, ac=.12, wash=.15)
def built(floors, h, sides, col=WHITE, sure=('published', 'counted'), **o):
    return dict(h=h, floors=floors, ground=dict(h=4.4, face='stilt'), sides=sides if 'all' not in sides else sides, crown=dict(type='parapet', h=1.6, col=col), roof=['tank', 'lift', 'solar'], night=dict(lit=.32), far='storeys', detail=20, state='built',
                evidence=dict(h=sure[0], floors=sure[0], sides=sure[1], col='estimated' if sure[1] == 'counted' else 'guess'), **o)

# Rajapushpa Provincia: long walls of cream balcony stacks between brown strips that run from the ground to the roof; end walls taupe with small windows
STACK, STRIP = dict(sys='balcony', col=CREAM, d=-1.1, veranda=dict(deep=1.1, rail='bars', col=CREAM)), dict(sys='punched', col=BROWN, win=[1.0, 1.4, .9], bay=2.4, d=.05)
LONG = dict(FLAT, col=CREAM, trim=BROWN, zones=[dict(u=[.04, .15], **STACK), dict(u=[.17, .23], **STRIP), dict(u=[.25, .36], **STACK), dict(u=[.37, .43], **STRIP), dict(u=[.57, .63], **STRIP), dict(u=[.64, .75], **STACK), dict(u=[.77, .83], **STRIP), dict(u=[.85, .96], **STACK)])
END = dict(sys='punched', col=TAUPE, trim=CREAM, win=[1.1, 1.3, .95], bay=3.6, glass='grey', zones=[dict(u=[.38, .62], sys='balcony', col=CREAM, d=-.9, veranda=dict(deep=.9, rail='bars', col=CREAM))])
PROVINCIA = {'east': LONG, 'west': LONG, 'north': END, 'south': END}
# My Home Avatar: an even grid of white walls and windows, brown strips at the corners and brown blocks a few storeys high scattered over them
BLOCK = dict(sys='punched', col=TAUPE, win=[1.2, 1.3, .95], bay=3.0, d=.04)
AVATAR = {'all': dict(FLAT, col=CREAM, trim=TAUPE, bay=3.0, zones=[dict(u=[0, .06], sys='punched', col=TAUPE, win=[.9, 1.2, 1.], bay=2.6), dict(u=[.46, .54], sys='punched', col=TAUPE, win=[.9, 1.2, 1.], bay=2.6), dict(u=[.94, 1], sys='punched', col=TAUPE, win=[.9, 1.2, 1.], bay=2.6)],
                      boxes=[dict(u=[.08, .2], f=[24, 28], **BLOCK), dict(u=[.3, .42], f=[9, 14], **BLOCK), dict(u=[.58, .7], f=[19, 23], **BLOCK), dict(u=[.78, .9], f=[4, 9], **BLOCK)])}
PLAIN = lambda col, trim, **o: {'all': dict(FLAT, col=col, trim=trim, zones=[dict(u=[.12, .28], sys='balcony', col=col, d=-1.0, veranda=dict(deep=1.0, rail='bars', col=trim)), dict(u=[.72, .88], sys='balcony', col=col, d=-1.0, veranda=dict(deep=1.0, rail='bars', col=trim)), dict(u=[.46, .54], sys='panel', col=trim)], **o)}
GLASS = lambda tint, **o: {'all': dict(sys='curtain', glass='blue', tint=tint, mirror=.45, bay=1.5, floor=4.0, mullion='vertical', spandrel=.9, **o)}

T = {}
for i in ('w1271779600', 'w1271779601', 'w1271779602', 'w1271779603', 'w1271779604', 'w1271779605', 'w1271779606', 'w1271779607', 'w1271779608', 'w1271779609', 'w1450135852'): T[i] = dict(name='Rajapushpa Provincia', **built(40, 120, PROVINCIA, CREAM))
T['w1271779606']['signs'] = [dict(text='RAJAPUSHPA PROVINCIA', side='south', at='roof', col='#7a2230', h=3.2, lit=True)]      # on the roof of the tower that ends the row to the south
for i in ('w975084192', 'w975084193', 'w975084194', 'w975084195', 'w975084196', 'w975084197', 'w975084198', 'w975084199', 'w975084200', 'w356284246'): T[i] = dict(name='My Home Avatar', **built(30, 95, AVATAR, CREAM))
T['w356284246']['signs'] = [dict(text='MY HOME AVATAR', side=s, at='roof', col='#c3272b', h=3.6, lit=True) for s in ('north', 'west')]
for i in ('w1234928444', 'w1234928445', 'w1234928446'): T[i] = dict(name='Jayabheri The Summit', **built(31, 105, PLAIN('#dad7ce', '#a49c90'), sure=('published', 'guess')))
for i in ('w1136684554', 'w1234909359'): T[i] = dict(name='Jayabheri Temple Tree', **built(30, 105, PLAIN('#e2ddd0', '#b7a58c'), sure=('published', 'guess')))
for k in range(8): T[f's-atlantis{k + 1}'] = dict(name='Vasavi Atlantis', **built(42, 132, PLAIN('#e9e6de', '#8d8f93'), sure=('estimated', 'guess')))
for i, n in (('s-twins1', 'DSR The Twins'), ('s-twins2', 'DSR The Twins')): T[i] = dict(name=n, **{**built(44, 181.7, GLASS('#7f97a6', cornice=dict(every=1, h=.5, deep=1.2, col='#e8e6e0')), sure=('published', 'guess')), 'ground': dict(h=7, face='glass', canopy=True), 'roof': ['lift', 'mast']})
T['s-triton'] = dict(name='Phoenix Triton', **{**built(42, 175.6, GLASS('#5f7f95'), sure=('published', 'guess')), 'ground': dict(h=8, face='glass', canopy=True), 'podium': dict(floors=4, use='parking', face='louvre', col='#9a9c9c', grow=2, fh=3.6), 'roof': ['chiller', 'lift', 'mast']})
for i, n, h, t in (('w1300732258', 'Phoenix 285 T1', 79.6, '#8aa0a8'), ('w1300732259', 'Phoenix 285 T2', 78.1, '#6f8c9c')): T[i] = dict(name=n, **{**built(20, h, GLASS(t), sure=('laser', 'guess')), 'ground': dict(h=7, face='glass', canopy=True), 'roof': ['chiller', 'lift', 'tank']})
for k, h in enumerate((42, 92, 92, 84)):
    x = (-3735, -3658, -3580, -3505)[k]; T[f's-vantage{k + 1}'] = dict(name='Sri Aditya Vantage', h=h, floors=round(h / 3.2), state='construction', clad=0., net='#4f8f6a', sides={'all': dict(sys='frame', bay=5., col='#aaa79f')}, crown=dict(type='flat'), night=dict(lit=.02), far='storeys', detail=16,
        **({'masts': [dict(at=[x + 30, 5779], top=round(-38 + h + 26), jib=42)]} if k in (1, 3) else {}), evidence=dict(h='estimated', floors='estimated', sides='guess', col='guess'))
NCC = ['s-3595x5086', 's-3543x5085', 's-3565x5145', 's-3610x5146', 's-3634x5222', 's-3584x5223', 's-3606x5303', 's-3657x5320', 's-3647x5423', 's-3651x5482', 's-3687x5542', 's-3635x5543']
ETANIA = ['s-3426x3836', 's-3378x3868', 's-3458x3891', 's-3363x3908', 's-3452x3933', 's-3368x3962', 's-3420x3977', 's-3395x4011']
for i in NCC: T[i] = dict(name='NCC Urban One', **built(21, 66, PLAIN('#e6e0d2', '#8f7763'), sure=('published', 'guess'))); T[i]['evidence']['col'] = 'estimated'      # cream walls with upright brown strips: drive 10069929, picture 254
for i in ETANIA: T[i] = dict(name='Lansum Etania', **built(20, 62, PLAIN('#e6dfd0', '#a98e74'), sure=('published', 'guess')))

B = {i: dict(name=t['name'], use='office' if t['name'].startswith('Phoenix') else 'site' if t.get('state') == 'construction' else 'apartments', style='it_glass_blue' if t['name'].startswith('Phoenix') else 'site_net' if t.get('state') == 'construction' else 'apt_tower', lv=t['floors'], h=t['h']) for i, t in T.items()}
for i, n in (('w1234957416', 'Hallmark Vicinia'), ('w1234957417', 'Hallmark Vicinia')): B[i] = dict(name=n, use='apartments', style='apt_tower', lv=13, h=42.)

if __name__ == '__main__':
    H = Path(__file__).parent; J = lambda v: json.dumps(v, ensure_ascii=False); rows = lambda d: '{\n' + ',\n'.join(f'"{k}": {J(v)}' for k, v in d.items()) + '\n}'
    (H / 'towers.json').write_text(rows(T) + '\n'); old = json.loads((H / 'readings.json').read_text()) if (H / 'readings.json').exists() else {}
    more = {i: v for i, v in old.get('buildings', {}).items() if i not in B and v.get('by') != 'towers.py'}      # what was read elsewhere stays
    (H / 'readings.json').write_text('{\n"_": "High-rises are written by towers.py, whose text names the sources; `gone` are blocks traced over two towers at once, and machine-drawn pieces at their feet.",\n' f'"gone": {J(GONE)},\n"outlines": {rows(OUTLINES)},\n"buildings": {rows({**B, **more})}' '\n}\n'); print(len(T), 'towers')
