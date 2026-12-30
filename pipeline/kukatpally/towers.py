"""High-rises of Gajularamaram Road and the commercial blocks along National Highway 65 in Kukatpally: outlines that the maps cut into pieces or do not have, floors, heights and fronts.

    HYD_AREA=kukatpally python pipeline/kukatpally/towers.py        -> towers.json, and their rows in readings.json; read by pipeline/section/buildings.py

Bhavya's Avani: twelve towers of ground and 33 floors are planned (housiey.com); seven stand on Sentinel-2 of 13 December 2026, the eighth is a bright slab without a shadow, four are pits. Outlines by hand on that picture and on the one of
7 April (10 m a pixel, +-5 m, the lean of the roofs taken off). Height: their shadows end 86 to 93 m from the roofs' edges, on houses about 10 m high: 96 to 105 m; ground and 33 floors of 3.05 m make 104.
Bhavya's Aarna: four blocks of ground and nine, shadows of 30 to 32 m. Tulasi Vanam: outlines from OpenStreetMap, shadows of 41 to 46 m, 13 storeys. Fronts: Mapillary's drive DLy7gbpTAC5Kkz8MuBEU2j of 11 October 2025 (CC BY-SA 4.0, looked at only).
guess: the plan inside each outline, the fronts of Aarna, the crane.
Commercial blocks: seen on Mapillary's drives of 3 June and 14 July 2025 (rAKkXBgeilapbfQTq34R5P, bOIWtrTZMYfKgqlsNJEB4v, 6nMzLmJXabijH3oprcsQWB), looked at only. Heights from the open height map of 2023. The outlines of South India Shopping Mall,
the mall beside it, Ankura Hospital and MJ Heights stand on that map too (+-3 m), because OpenStreetMap's do not fit. guess: the sides that no photo shows."""
import json, math, sys
from pathlib import Path
HERE = Path(__file__).resolve().parent; ROOT = HERE.parents[1]


def plan(x, z, w, d, turn=0., notch=0.):
    """Outline round a middle: w across, d along, turned clockwise by so many degrees; `notch` cuts a light well of that depth into the middle of each long wall."""
    a, b, n = w / 2, d / 2, d * .09; P = [(-a, -b), (a, -b), (a, -n), (a - notch, -n), (a - notch, n), (a, n), (a, b), (-a, b), (-a, n), (-a + notch, n), (-a + notch, -n), (-a, -n)] if notch else [(-a, -b), (a, -b), (a, b), (-a, b)]
    c, s = math.cos(math.radians(turn)), math.sin(math.radians(turn)); return [[round(x + u * c - v * s, 1), round(z + u * s + v * c, 1)] for u, v in P]


AVANI = [(2726, -7249, 54), (2790, -7239, 54), (2853, -7230, 50), (2916, -7224, 52), (2772, -7181, 58), (2836, -7174, 54), (2905, -7135, 58)]
AARNA = [(3033, -7025, 34, 57, 93), (3136, -7024, 35, 57, 94), (3044, -6983, 34, 60, 93), (3122, -6980, 38, 74, 94)]
OUTLINES = {**{f's-avani{k + 1}': plan(x, z, 33, d, 97.5, 6) for k, (x, z, d) in enumerate(AVANI)}, 's-avani8': plan(2966, -7109, 32, 74, 97.5), **{f's-aarna{k + 1}': plan(*q, 4) for k, q in enumerate(AARNA)},
            'w331629108': [[2280, -6120], [2328, -6101], [2314, -6060], [2263, -6085]], 's-mall-east': [[2332.5, -6092], [2356, -6081], [2340.5, -6049], [2317, -6058]],
            's-ankura': [[2851, -5605], [2880, -5576], [2859, -5561], [2837.5, -5591]], 's-mj': [[2733, -5715], [2747, -5697.5], [2757.5, -5706], [2743.5, -5723.5]]}
#: What the open maps drew in these places: pieces of the same towers, small houses that stood there before
PLACES = [(2690, -7275, 2945, -7112), (2920, -7135, 3010, -7085), (2998, -7050, 3172, -6950)]
#: Outlines that those by hand replace
OLD = ['w355953221', 'w355953348', 'w913891127']
#: What models of src/landmarks draw: hall and yard of Sri Sita Ramalayam, the two petrol stations
OLD += ['w355914058', 'w355914601', 's3212x-5471', 's3231x-5468', 'w913891124', 's2905x-5481', 'v013333b89f']

SMALL = lambda col, w=1.0: dict(sys='punched', col=col, win=[w, 1.3, .95], bay=2.9)
STACK = lambda col, rail='bars': dict(sys='balcony', col=col, d=-1.2, veranda=dict(deep=1.2, rail=rail, col=col))
FLAT = lambda col, trim: dict(sys='balcony', col=col, trim=trim, glass='grey', mirror=.16, win=[1.5, 1.4, .9], bay=3.2, ac=.12, wash=.12)
FLATTOP = lambda col: dict(type='parapet', h=1.6, col=col)


def plain(col, dark, rail='bars', third=None):
    return dict(FLAT(col, dark), zones=[dict(u=[0, .05], sys='panel', col=dark, d=.1), dict(u=[.05, .18], **SMALL(col, 1.3)), dict(u=[.2, .34], **STACK(third or col, rail)), dict(u=[.45, .55], **SMALL(dark, .8)), dict(u=[.66, .8], **STACK(third or col, rail)), dict(u=[.82, .95], **SMALL(col, 1.3)), dict(u=[.95, 1], sys='panel', col=dark, d=.1)])


T, R = {}, {}


def put(i, name, floors, h, side, crown, sure, source, **o):
    T[i] = dict(name=name, h=h, floors=floors, ground=dict(h=4.2, face='stilt'), sides=dict(all=side), crown=crown, roof=['lift', 'tank'], roofCol='#a3a19c', night=dict(lit=.32), far='storeys', detail=22, evidence=dict(h=sure[0], floors=sure[1], plan='estimated', sides=sure[2]), source=source, **o)
    R[i] = dict(use='apartments', style='apt_tower', lv=floors, h=h, name=name)


DRIVE = 'Mapillary, drive DLy7gbpTAC5Kkz8MuBEU2j'
LILAC, OCHRE, SLATE = '#96929b', '#b8a86a', '#55535b'
TULASI = dict(FLAT(LILAC, '#dcdad3'), zones=[dict(u=[0, .05], sys='panel', col=SLATE, d=.1), dict(u=[.05, .15], **SMALL(OCHRE, 1.3)), dict(u=[.16, .3], **dict(STACK(OCHRE), trim='#dcdad3')), dict(u=[.3, .34], sys='panel', col=LILAC, d=.25), dict(u=[.36, .46], **SMALL('#dcdad3', 1.6)), dict(u=[.48, .52], sys='panel', col=SLATE, d=.1), dict(u=[.54, .64], **SMALL(LILAC, 1.3)), dict(u=[.65, .79], **STACK(LILAC)), dict(u=[.8, .84], sys='panel', col='#dcdad3', d=.2), dict(u=[.84, .95], **SMALL(OCHRE, 1.3)), dict(u=[.95, 1], sys='panel', col=SLATE, d=.1)])      # lilac grey, ochre and white bands with dark flanks, 11 October 2025
for k in range(7): put(f's-avani{k + 1}', "Bhavya's Avani", 34, 104, plain('#e9e3d6', '#8a6a55', 'glass'), dict(type='frame', h=5, col='#e9e3d6'), ('estimated', 'published', 'estimated'), ['housiey.com', 'Sentinel-2', DRIVE], **({'signs': [dict(text="BHAVYA'S", side='south', at='roof', col='#b5452f', h=3., lit=True)]} if k in (0, 4) else {}))
for k in range(4): put(f's-aarna{k + 1}', "Bhavya's Aarna", 10, 31, plain('#e8e2d2', '#a07f62', 'glass'), FLATTOP('#e8e2d2'), ('estimated', 'published', 'guess'), ['housiey.com', 'Sentinel-2'])
for i, n, h in (('w626192037', 12, 38), ('w626199593', 12, 38), ('w626199594', 12, 37), ('w626199595', 13, 41), ('w626199596', 13, 42), ('w626199597', 13, 42), ('w626199598', 13, 41), ('w626199599', 13, 41)):
    put(i, "Bhavya's Tulasi Vanam", n, h, TULASI, FLATTOP(LILAC), ('estimated', 'estimated', 'seen'), ['OpenStreetMap', 'Sentinel-2', DRIVE])
R['s-avani8'] = dict(name="Bhavya's Avani", use='site', style='site_net', lv=3, h=9.6)
T['s-avani8'] = dict(name="Bhavya's Avani", h=9.6, floors=3, state='construction', clad=0., net='#4f8f6a', sides={'all': dict(sys='frame', bay=5., col='#aaa79f')}, crown=dict(type='flat'), night=dict(lit=.02), far='storeys', detail=16, masts=[dict(at=[2966, -7086], top=62, jib=45)], evidence=dict(h='estimated', floors='guess', sides='guess', col='guess'), source=['Sentinel-2'])

# ---- the highway ----
SIGN = lambda text, u, v, h=1.4, col='#ffffff', side='south', lit=True: dict(text=text, side=side, at='edge', u=u, v=v, h=h, col=col, lit=lit)
GLASS = lambda kind, tint, mirror=.3, **o: dict(sys='curtain', glass=kind, tint=tint, bay=1.5, mullion='grid', mirror=mirror, **o)
PANEL = lambda col, trim, bay=3.2, floor=3.6: dict(sys='panel', col=col, trim=trim, bay=bay, floor=floor, glass='grey')
OFFICE = lambda col, trim='#8d8d89': dict(sys='punched', col=col, trim=trim, win=[1.5, 1.4, .9], bay=3.4, glass='grey', ac=.2)


def block(i, name, floors, h, sides, signs=(), side='south', col=0, crown='#b9b9b4', face='shops', seen='estimated', **o):
    """A house of shops and offices on the highway: `sides` with 'all' for the walls to the neighbours and the front under `side`."""
    T[i] = dict(name=name, h=h, floors=floors, ground=dict(h=4.4, face=face, bare=True), sides=sides, crown=dict(type='parapet', h=1.2, col=crown), roof=['tank', 'lift', 'chiller'], night=dict(lit=.45), signs=list(signs), evidence=dict(h='measured', floors='counted', sides=seen, col='seen', signs='read'), source=['Mapillary, drives of June and July 2025', 'OpenStreetMap'], **o)
    R[i] = dict(use='shop', style='office_small', look='clad', col=col, lv=floors, h=h, name=name)


CREAM, GREYP, WHITE = '#e6dcc4', '#8f9294', '#e6e5e0'
BRICK = dict(PANEL('#b4705e', '#9c5b4b', 1.2, 1.2))
block('w331629108', 'South India Shopping Mall', 6, 25, dict(all=PANEL('#b7a79a', '#a29286'), west=BRICK, south=dict(BRICK, boxes=[dict(u=[0, .34], f=[0, 2], d=.25, sys='panel', col='#3a3536', trim='#2a2627'), dict(u=[.0, .05], f=[0, 2], d=.45, sys='panel', col='#c32b35', trim='#c32b35'), dict(u=[.06, .32], f=[1, 2], d=.35, sys='curtain', glass='grey', tint='#5d6468', bay=1.6, mullion='vertical'),
                                                                                                                                    dict(u=[.38, .86], f=[4, 5], d=.4, sys='panel', col='#eeebe2', trim='#eeebe2')])),
      [SIGN('SOUTH INDIA', .62, .755, 1.9, '#2c7a5b'), SIGN('shopping mall', .62, .675, 1.1, '#c0395f'), SIGN('SOUTH INDIA', .47, .4, 1.1, '#4a3a34'), SIGN('JEWELLERS', .47, .35, .7, '#4a3a34'), SIGN("McDonald's", .19, .17, .8)], face='glass')
CREAMY = dict(PANEL('#e4d6bb', '#cdbb98', 4.2, 4.6), zones=[dict(u=[.12, .3], sys='panel', col='#7b5a78', trim='#d9c79c', d=.15), dict(u=[.42, .6], sys='panel', col='#5b6f86', trim='#d9c79c', d=.15), dict(u=[.72, .9], sys='panel', col='#7b5a78', trim='#d9c79c', d=.15)])
block('s-mall-east', '', 5, 22, dict(all=PANEL('#d8cbb2', '#c4b594'), south=CREAMY), crown='#cdbb98'); T['s-mall-east']['evidence']['signs'] = 'its Telugu board could not be read'
block('w769177464', 'ATC Banquets & Restaurant', 5, 17, dict(all=OFFICE(WHITE), south=dict(GLASS('bluegreen', '#7ea3ad'), zones=[dict(u=[0, .16], sys='panel', col='#a89678', trim='#8c7b60', d=.4)], boxes=[dict(u=[.16, 1], f=[0, 2], d=.2, sys='panel', col='#6f7174', trim='#55585a')])), [SIGN('ATC', .42, .93, 1.3), SIGN('BANQUETS', .72, .93, .6)])
block('vde247279c4', 'Malabar Gold & Diamonds', 4, 16.4, dict(all=OFFICE('#c9c6bd'), south=dict(PANEL('#7a6250', '#a58a6a', .8, .8))), [SIGN('MALABAR', .5, .42, 1.5, '#f2ece0')], face='glass')
block('v139ad99c78', 'A Square', 4, 16.5, dict(all=OFFICE('#b9bab8'), south=dict(GLASS('bluegreen', '#3f8796'), zones=[dict(u=[0, .28], sys='panel', col='#4b5157', trim='#3b4045', bay=.7, d=.9)], boxes=[dict(u=[.36, .96], f=[1, 3], d=.4, sys='panel', col='#bf2d3c', trim='#a82634')])), [SIGN('MedPlus', .66, .62, 1.3), SIGN('Diagnostics', .66, .5, .8), SIGN('A SQUARE', .14, .86, .7)])
ARCH = dict(sys='balcony', col=WHITE, trim='#c97a55', glass='grey', win=[1.8, 1.5, .8], bay=4.2, bands=[{'from': 1, 'to': 6, 'col': '#c97a55', 'h': .18}], zones=[dict(u=[.1, .48], sys='balcony', col=WHITE, d=-1.1, veranda=dict(deep=1.1, rail='wall', col=WHITE)), dict(u=[.54, .92], sys='balcony', col=WHITE, d=-1.1, veranda=dict(deep=1.1, rail='wall', col=WHITE))])
block('w343654452', 'Bankers Chamber', 6, 19.4, dict(all=OFFICE(WHITE), south=ARCH), [SIGN('BANKERS CHAMBER', .5, .9, .9, '#2b5fa0')], crown=WHITE)
FLATS = dict(sys='balcony', col='#ead9b0', trim='#7fa08a', glass='grey', win=[1.5, 1.4, .8], bay=3.4, zones=[dict(u=[0, .34], sys='balcony', col='#dfb3a4', veranda=dict(deep=1.1, rail='wall', col='#dfb3a4')), dict(u=[.34, .42], sys='panel', col='#9fb98f', trim='#9fb98f', d=.3), dict(u=[.42, .8], sys='balcony', col='#ead9b0', veranda=dict(deep=1.1, rail='wall', col='#ead9b0'))])
block('w343654451', '', 6, 19.4, dict(all=OFFICE('#e3cf9f'), south=FLATS), crown='#e3cf9f')
STRIP = dict(sys='punched', col='#d9cbb0', trim='#8f9294', win=[1.7, 1.5, .9], bay=3., glass='grey', zones=[dict(u=[k, k + .045], sys='panel', col=c, trim=c, d=.35) for k, c in ((.02, GREYP), (.2, '#b1683f'), (.38, GREYP), (.57, '#b1683f'), (.76, GREYP), (.95, GREYP))])
block('w769177687', 'Adarsha Enclave', 6, 18.8, dict(all=OFFICE('#d9cbb0'), south=STRIP), [SIGN('ADARSHA ENCLAVE', .3, .95, .75, '#e8e6e0')], crown=GREYP)
block('v16d9c733d7', 'CMR', 4, 16.5, dict(all=PANEL('#d8cbb0', '#c4b594'), south=dict(PANEL('#e2d5b8', '#cbbb97', 3.6, 4), zones=[dict(u=[.3, .7], sys='panel', col='#f0ebe0', trim='#b69a5c', d=.35)])), [SIGN('CMR', .5, .72, 1.8, '#c8452f')], crown='#cbbb97', face='glass')
block('w343654450', '', 5, 16.5, dict(all=OFFICE('#a9abab'), south=dict(PANEL('#a7a9a9', '#868989', 1.6, 1.2), zones=[dict(u=[.7, 1], sys='curtain', glass='grey', tint='#33393d', bay=1.4, mullion='grid', d=-.2)], boxes=[dict(u=[.02, .68], f=[2, 3], d=.3, sys='panel', col='#23302e', trim='#23302e')])), [SIGN('PRATHISTA PROPERTIES', .34, .66, .6, '#dff0f2'), SIGN('ALLADI CLOUD TRAINING', .34, .48, .62, '#f2c230')], crown='#868989')
block('w331633616', '', 6, 19.7, dict(all=OFFICE('#c3c5c4'), south=dict(PANEL('#dfe0dd', '#b7b9b7', 1.6, 1.2), zones=[dict(u=[0, .12], sys='panel', col='#6b6e70', trim='#55585a', d=.5), dict(u=[.88, 1], sys='panel', col='#6b6e70', trim='#55585a', d=.5)], boxes=[dict(u=[.12, .88], f=[4, 6], d=.15, sys='curtain', glass='bluegreen', tint='#2f8ba0', bay=1.4, mullion='grid'), dict(u=[.12, .88], f=[1, 1.4], d=.5, sys='panel', col='#e39a2d', trim='#e39a2d')])), [SIGN('Franklinn', .5, .6, 1.2, '#2b3f63')], crown='#6b6e70')
block('w343607661', 'Highway Grand', 5, 18.8, dict(all=OFFICE('#cfcfca'), south=dict(GLASS('darkblue', '#4c93bd', .42), zones=[dict(u=[.16, .19], sys='panel', col='#c08a5c', trim='#c08a5c', d=.2), dict(u=[.33, .42], sys='panel', col='#c08a5c', trim='#c08a5c', d=.2), dict(u=[.56, .75], sys='panel', col='#d9d8d2', trim='#b9b8b2', d=.3), dict(u=[.75, .775], sys='panel', col='#c43a35', trim='#c43a35', d=.6), dict(u=[.975, 1], sys='panel', col='#c43a35', trim='#c43a35', d=.6)],
      boxes=[dict(u=[0, .56], f=[1, 2], d=.35, sys='panel', col='#6f7274', trim='#585b5d'), dict(u=[.57, .77], f=[0, 1.5], d=1.2, sys='panel', col='#8f3a33', trim='#6f2c27'), dict(u=[.775, .975], f=[1, 2], d=.5, sys='panel', col='#c43a35', trim='#a8322d')])), [SIGN('RESTAURANT & BAR', .34, .32, .9, '#d8412f'), SIGN('SANTOSH DHABA', .67, .2, .85, '#f4e6c8'), SIGN('HIGHWAY GRAND', .875, .33, .75)])
LATTICE = PANEL('#a9a59e', '#8b8781', .6, .6)
block('w331631204', 'J.C. Brothers', 4, 17.5, dict(all=OFFICE('#cfccc4'), south=dict(LATTICE, zones=[dict(u=[0, .1], sys='panel', col='#ece9e1', trim='#d9d5cb', d=.35)], boxes=[dict(u=[.3, .94], f=[2, 4], d=.35, sys='panel', col='#6b3a34', trim='#c9a46a'), dict(u=[.34, .9], f=[2.1, 3.9], d=.45, sys='panel', col='#a8685a', trim='#a8685a'), dict(u=[.16, 1], f=[1, 1.9], d=.4, sys='panel', col='#77564a', trim='#5f443a'), dict(u=[.38, .86], f=[1.2, 1.8], d=.55, sys='panel', col='#c9302c', trim='#c9302c')])), [SIGN('J.C.Brothers', .62, .37, .95)], face='glass')
YELLOW = dict(sys='punched', col='#e2b34e', trim='#c08f35', win=[1.7, 1.4, .9], bay=3.6, glass='grey', ac=.35)
block('w343607667', '', 6, 23.5, dict(all=YELLOW, south=dict(YELLOW, zones=[dict(u=[.47, .6], sys='curtain', glass='grey', tint='#6a7a86', bay=1.2, mullion='grid', d=.8)], boxes=[dict(u=[.02, .45], f=[1, 1.5], d=.4, sys='panel', col='#2b4f8f', trim='#2b4f8f'), dict(u=[.62, .98], f=[1, 1.5], d=.4, sys='panel', col='#20323f', trim='#20323f')]), east=dict(YELLOW, boxes=[dict(u=[.05, .75], f=[2, 2.45], d=.4, sys='panel', col='#6d2338', trim='#6d2338'), dict(u=[.05, .8], f=[1, 1.5], d=.4, sys='panel', col='#efeee9', trim='#efeee9')])),
      [SIGN('YES BANK', .24, .245, .8), SIGN("Domino's", .8, .245, .8), SIGN('SATYABHAMA', .4, .405, .8, '#ecd9b0', 'east'), SIGN('ibaco', .5, .245, 1., '#c9302c', 'east')], crown='#c08f35')
TEAL = GLASS('green', '#8fb9b4', .4, vary=dict(share=.12, col='#3f78b5'))
block('s-ankura', 'Ankura Hospital', 6, 20.5, dict(all=OFFICE('#d6d5cf'), west=dict(TEAL, boxes=[dict(u=[.34, .8], f=[4, 5], d=.4, sys='panel', col='#f2f1ee', trim='#f2f1ee')])), [SIGN('ankura hospital', .5, .755, 1.3, '#6a4a9a', 'west'), SIGN('9M', .74, .755, 1.6, '#d06a9a', 'west')], side='west'); R['s-ankura'].update(use='hospital')
block('s-mj', 'MJ Heights', 5, 19, dict(all=OFFICE('#cfd0cc'), west=GLASS('darkblue', '#3f7ba6', .4)), [SIGN('FURNITURE', .27, .5, 1.2, '#e8b23a', 'west'), SIGN('FUSION', .27, .42, 1.2, '#e8b23a', 'west'), SIGN('FURNITURE', .75, .55, 1.2, '#d83a35', 'west'), SIGN('NEXT', .75, .47, 1.2, '#d83a35', 'west')], side='west')
DARK = dict(sys='ribbon', col='#5d6163', trim='#4b4f51', glass='grey', win=[2., 2., .8], bay=1.8, floor=3.4, mullion='vertical', spandrel=1.3)
block('w355953111', 'Anu Furniture', 6, 20.1, dict(all=OFFICE('#8f9190'), west=dict(DARK, zones=[dict(u=[.965, 1], sys='panel', col='#d9562a', trim='#d9562a', d=.6), dict(u=[0, .035], sys='panel', col='#d9562a', trim='#d9562a', d=.6)], boxes=[dict(u=[.3, .66], f=[0, 2], d=.7, sys='panel', col='#dd6f2b', trim='#dd6f2b')])), [SIGN('ANU FURNITURE', .48, .3, .7, '#f4efe4', 'west')], side='west', crown='#5d6163')

if __name__ == '__main__':
    f = HERE / 'readings.json'; S = json.loads(f.read_text()) if f.exists() else {'_': [], 'buildings': {}, 'outlines': {}, 'gone': []}; sys.path.insert(0, str(HERE.parent)); import buildings_lib as lib
    gone = {q['id'] for q in lib.load(set(), lambda *a: None) for c in [q['poly'].centroid] for a in PLACES if a[0] < c.x < a[2] and a[1] < c.y < a[3]} - set(OUTLINES)      # from the maps themselves, not from the last bake, which has them no more
    S['outlines'] = {**S.get('outlines', {}), **OUTLINES}; S['buildings'] = {**{k: v for k, v in S['buildings'].items() if not k.startswith('s-')}, **R}; S['gone'] = sorted({*S['gone'], *gone, *OLD}); f.write_text(json.dumps(S, ensure_ascii=False, indent=1) + '\n')
    (HERE / 'towers.json').write_text(json.dumps(T, ensure_ascii=False, separators=(',', ':')) + '\n'); print(len(T), 'towers,', len(OUTLINES), 'outlines by hand,', len(S['gone']), 'gone')
