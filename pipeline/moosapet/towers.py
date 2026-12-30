"""High-rises of Moosapet: outlines of those that the maps cut into pieces or do not have, floors, heights and fronts.

    python pipeline/moosapet/towers.py        -> towers.json, and their rows in readings.json; read by pipeline/section/buildings.py

Outlines set by hand stand on Sentinel-2 pictures of 7 April and 13 December 2026 (10 m a pixel) and on the open height map of mid 2023: good to about 6 m.
Floors: housiey.com (Cybercity Marina Skies: 2 towers, ground and 30 over 4 parking levels), houssed.com (Emami Swanlake: 2 towers of 16), jllhomes.co.in (Rainbow Vistas Rock Garden: 12 blocks, ground and 19), honerhomes.com
(Honer Signatis: 18 towers, ground and 25, ten of them topped out by November 2026). Heights: laser for Marina Skies (112.8 m to the crown); the three white towers south of the IDL lake by the length of their shadows on
13 December 2026 (sun 45 degrees up, 154 degrees round), 80 to 90 m, 29 or 30 floors counted on Mapillary 1331960837896594 (June 2025, CC BY-SA 4.0, looked at only); their name is not known. Fronts seen: those three, and Swanlake
on Mapillary 1765057861461353 (November 2026). guess: all other fronts, the plan inside each outline, which seven towers of Honer Signatis are the finished ones, and the shape of its four shells.
Lakeshore Mall (opened in December 2025, bizzbuzz.news): outline from the open height map of mid 2023, when it was a shell, and Sentinel-2 of December 2026, inside OpenStreetMap's building site 1212172827; the front on National Highway 65 on
Mapillary 1718885685394363, 24030379049947087 and 698666733166019 (July 2025): plain light panels, a high glass bay, its name on the wall. guess: its roofs, the sides nobody photographed. Ashoka One (OpenStreetMap 1212172826, with INOX): cream
panels and billboards on Mapillary 2634346373563185 (June 2025). guess: its glass front on the highway."""
import json, math, sys
from pathlib import Path
import shapely
HERE = Path(__file__).resolve().parent; ROOT = HERE.parents[1]

def plan(x, z, w, d, turn=0., notch=0.):
    """Outline round a middle: w across, d along, turned clockwise by so many degrees; `notch` cuts a light well of that depth into the middle of each long wall."""
    a, b, n = w / 2, d / 2, d * .09; P = [(-a, -b), (a, -b), (a, -n), (a - notch, -n), (a - notch, n), (a, n), (a, b), (-a, b), (-a, n), (-a + notch, n), (-a + notch, -n), (-a, -n)] if notch else [(-a, -b), (a, -b), (a, b), (-a, b)]
    c, s = math.cos(math.radians(turn)), math.sin(math.radians(turn)); return [[round(x + u * c - v * s, 1), round(z + u * s + v * c, 1)] for u, v in P]

SLAB, ROW = 8.7, [(3213 + 52 * k, -3807 + 8 * k) for k in range(7)]
OUTLINES = {'s-marina1': [[2564, -3109], [2622.5, -3100], [2618, -3072], [2589.5, -3076], [2583, -3037], [2626.5, -3030.5], [2622, -3001], [2561.5, -3009.5], [2557, -3034]], 's-marina2': [[2650, -3046], [2746, -3031], [2741.5, -3001], [2680, -3010], [2683, -2963], [2646, -2969]],
            's-swan1': [[3664, -4484], [3692, -4475], [3659, -4382], [3618, -4396], [3623, -4417], [3641, -4412]], 's-swan2': [[3600, -4387], [3652, -4367], [3694, -4351], [3686, -4327], [3643, -4332], [3611, -4347], [3592, -4362]],
            's-white1': plan(3111, -3256, 29, 68, 7, 3), 's-white2': plan(3021, -3168, 33, 68, 6, 3), 's-white3': plan(3030, -3265, 32, 82, 6, 3),
            **{f's-honer{k + 1}': plan(x, z, 34, 74, SLAB, 4) for k, (x, z) in enumerate(ROW)}, 's-honer-hall1': plan(3262, -3872, 50, 26, SLAB), 's-honer-hall2': plan(3383, -3854, 50, 28, SLAB),
            **{f's-honer-shell{k + 1}': plan(x, z, 30, 62, SLAB) for k, (x, z) in enumerate([(3316, -3985), (3362, -3978), (3408, -3950), (3455, -3943)])}}
#: What the open maps drew in these places: pieces of the same towers, sheds of the building sites.
PLACES = [(2550, -3122, 2760, -2958), (3580, -4495, 3700, -4322), (2990, -3320, 3140, -3118)]
#: Rainbow Vistas @ Rock Garden, blocks E to P
ROCK = [f'w{i}' for i in (626185054, 626185058, 626185061, 626185063, 626185066, 626185068, 626185070, 626185073, 626185075, 626185078, 626185080, 1096504868, 1096504869)]

#: Three of them again from OpenStreetMap: the open maps' outlines did not fit together there, so that a plain block of half the size stood in their place
OUTLINES |= {'w626185058': [[2726.2, -3370.0], [2724.4, -3357.2], [2718.5, -3358.0], [2714.7, -3329.6], [2709.2, -3330.3], [2705.1, -3299.7], [2728.5, -3296.6], [2730.5, -3311.3], [2737.4, -3310.4], [2741.2, -3338.5], [2744.7, -3338.1], [2748.6, -3367.0]],
             'w626185066': [[2587.6, -3305.6], [2589.6, -3321.6], [2594.7, -3321.0], [2598.1, -3348.7], [2603.1, -3348.1], [2606.5, -3376.4], [2584.9, -3379.0], [2583.2, -3364.8], [2575.6, -3365.7], [2572.5, -3339.7], [2566.8, -3340.4], [2563.0, -3308.5]],
             'w1096504868': [[2513.6, -3237.3], [2534.6, -3235.7], [2533.1, -3217.5], [2532.4, -3211.7], [2531.6, -3200.0], [2528.1, -3200.2], [2525.6, -3186.4], [2528.2, -3186.2], [2524.7, -3154.3], [2493.1, -3159.0], [2497.9, -3190.2], [2503.0, -3191.4], [2504.8, -3203.5], [2501.2, -3205.7], [2503.8, -3216.6], [2509.5, -3217.2]]}
HALVES = ['s2718x-3338', 's2577x-3350', 's2506x-3204']

SMALL = lambda col, w=1.0: dict(sys='punched', col=col, win=[w, 1.3, .95], bay=2.9)
STACK = lambda col, rail='bars': dict(sys='balcony', col=col, d=-1.2, veranda=dict(deep=1.2, rail=rail, col=col))
FLAT = lambda col, trim: dict(sys='balcony', col=col, trim=trim, glass='grey', mirror=.16, win=[1.5, 1.4, .9], bay=3.2, ac=.12, wash=.12)
def tower(floors, h, side, crown, sure, source, **o):
    return dict(h=h, floors=floors, ground=dict(h=4.2, face='stilt'), sides=dict(all=side), crown=crown, roof=['lift', 'tank'], roofCol='#a3a19c', night=dict(lit=.32), far='storeys', detail=22, evidence=dict(h=sure[0], floors=sure[1], plan='estimated', sides=sure[2]), source=source, **o)
GREY, CREAM, PALE = '#c9c8c3', '#ece4cf', '#dfcf93'
WHITE = dict(FLAT(GREY, '#a9a8a2'), zones=[dict(u=[0, .1], **SMALL(GREY)), dict(u=[.16, .3], **STACK(PALE)), dict(u=[.3, .36], sys='panel', col=PALE), dict(u=[.44, .56], **SMALL('#b9b8b2', .8)), dict(u=[.64, .7], sys='panel', col=PALE), dict(u=[.7, .84], **STACK(PALE)), dict(u=[.9, 1], **SMALL(GREY))])
SWAN = dict(FLAT(CREAM, '#8b8c90'), bay=3.0, zones=[dict(u=[0, .03], sys='panel', col='#cf6a6a', d=.25), dict(u=[.12, .2], **SMALL('#8b8c90', 1.3)), dict(u=[.2, .225], sys='panel', col='#cf6a6a', d=.25), dict(u=[.3, .4], **STACK(CREAM)), dict(u=[.47, .55], **SMALL('#8b8c90', 1.3)), dict(u=[.55, .575], sys='panel', col='#cf6a6a', d=.25), dict(u=[.65, .75], **STACK(CREAM)), dict(u=[.82, .9], **SMALL('#8b8c90', 1.3)), dict(u=[.97, 1], sys='panel', col='#cf6a6a', d=.25)])
def plain(col, dark, rail='bars'): return dict(FLAT(col, dark), zones=[dict(u=[0, .05], sys='panel', col=dark, d=.1), dict(u=[.05, .18], **SMALL(col, 1.3)), dict(u=[.2, .34], **STACK(col, rail)), dict(u=[.45, .55], **SMALL(dark, .8)), dict(u=[.66, .8], **STACK(col, rail)), dict(u=[.82, .95], **SMALL(col, 1.3)), dict(u=[.95, 1], sys='panel', col=dark, d=.1)])
FLATTOP = lambda col: dict(type='parapet', h=1.6, col=col)
T, R = {}, {}
def put(i, name, floors, h, side, crown, sure, source):
    T[i] = tower(floors, h, side, crown, sure, source, **({'name': name} if name else {})); R[i] = dict(use='apartments', style='apt_tower', lv=floors, h=h, **({'name': name} if name else {}))
for i in ('s-marina1', 's-marina2'): put(i, 'Marina Skies', 34, 112.8, plain('#e3dfd4', '#9c938a', 'glass'), dict(type='frame', h=4.5, col='#e3dfd4'), ('measured', 'published', 'guess'), ['housiey.com', 'NASA ICESat-2']); T[i]['ground']['face'] = 'panel'      # no stilts: their lift core would stand in the yard between the wings
for i in ('s-swan1', 's-swan2'): put(i, 'Emami Swanlake', 16, 50.5, SWAN, FLATTOP(CREAM), ('estimated', 'published', 'estimated'), ['houssed.com', 'Mapillary 1765057861461353'])
for i in ('s-white1', 's-white2', 's-white3'): put(i, None, 30, 92, WHITE, FLATTOP(PALE), ('estimated', 'counted', 'estimated'), ['Mapillary 1331960837896594', 'Sentinel-2'])
for k in range(7): put(f's-honer{k + 1}', 'Honer Signatis', 26, 82, plain('#e6e2d8', '#a5988c', 'glass'), FLATTOP('#e6e2d8'), ('estimated', 'published', 'guess'), ['honerhomes.com', 'Sentinel-2'])
for i in ROCK: put(i, None, 20, 62, plain('#e2d8c4', '#a98568'), FLATTOP('#e2d8c4'), ('estimated', 'published', 'guess'), ['jllhomes.co.in'])
for i in ('s-honer-hall1', 's-honer-hall2'): R[i] = dict(use='office', style='office_small', look='clad', col=5, lv=3, h=12)
for k, h in enumerate((46, 52, 38, 30)):
    i, (x, z) = f's-honer-shell{k + 1}', [(3316, -3985), (3362, -3978), (3408, -3950), (3455, -3943)][k]; n = round(h / 3.1); R[i] = dict(name='Honer Signatis', use='site', style='site_net', lv=n, h=h)
    T[i] = dict(name='Honer Signatis', h=h, floors=n, state='construction', clad=0., net='#4f8f6a', sides={'all': dict(sys='frame', bay=5., col='#aaa79f')}, crown=dict(type='flat'), night=dict(lit=.02), far='storeys', detail=16, **({'masts': [dict(at=[x + 24, z], top=h + 38, jib=42)]} if k in (1, 2) else {}), evidence=dict(h='guess', floors='guess', sides='guess', col='guess'))

#: Lakeshore Mall in three strips from west to east along the highway; the middle one, with the cinemas, stands higher (guess: that they are there)
_w, _u, _n = (4175., -4323.), (.865, .502), (.366, -.931)
def _at(u, v=0.): return [round(_w[0] + _u[0] * u + _n[0] * v, 1), round(_w[1] + _u[1] * u + _n[1] * v, 1)]
OUTLINES |= {'s-lake1': [_at(0), _at(36), _at(36, 95), _at(0, 95)], 's-lake2': [_at(36.1), _at(68), _at(68, 95), _at(36.1, 95)], 's-lake3': [_at(68.1), _at(111.4), [4288, -4283], [4343.7, -4253], [4381, -4335.5], _at(68.1, 95)]}
PALE_ACP, LINE = '#dcdcd8', '#b9b9b4'
def mall(name, floors, h, sides, sure, source, **o): return dict(name=name, h=h, floors=floors, ground=dict(h=6, face='glass', entrance='south', canopy=True), sides=sides, crown=dict(type='parapet', h=1.4, col=LINE), roof=['chiller', 'tank', 'lift'], night=dict(lit=.5), evidence=sure, source=source, **o)
BLANK = dict(sys='panel', col=PALE_ACP, trim=LINE, bay=3.2, floor=5, glass='grey')
_S = dict(h='estimated', floors='estimated', sides='estimated', col='estimated', signs="'Lak' read in July 2025, the rest behind a shop"); _Q = ['bizzbuzz.news', 'Mapillary 698666733166019']
T['s-lake1'] = mall('Lakeshore Mall', 6, 31, dict(all=BLANK), _S, _Q); T['s-lake2'] = mall('Lakeshore Mall', 8, 43, dict(all=BLANK), _S, _Q)
T['s-lake3'] = mall('Lakeshore Mall', 6, 31, dict(all=BLANK, south=dict(BLANK, boxes=[dict(u=[.16, .72], f=[1, 3], d=.3, sys='curtain', glass='darkblue', bay=1.6, mullion='grid', len=[40, 50])])), _S, _Q, signs=[dict(text='Lakeshore', side='south', at='edge', u=.74, v=.62, col='#5a4a78', h=2.6, lit=True)])
for i, lv, h in (('s-lake1', 6, 31), ('s-lake2', 8, 43), ('s-lake3', 6, 31)): R[i] = dict(use='shop', style='mall', lv=lv, h=h, name='Lakeshore Mall')
CREAMY = dict(sys='panel', col='#e2d2b2', trim='#cdbd9d', bay=4.2, floor=5, glass='grey'); _G = dict(CREAMY, zones=[dict(u=[.08, .3], sys='curtain', glass='grey', bay=1.6, mullion='grid', d=.3), dict(u=[.55, .8], sys='curtain', glass='grey', bay=1.6, mullion='grid', d=.3)])
T['w1212172826'] = mall('Ashoka One Mall', 7, 35.5, dict(all=CREAMY, north=_G, east=_G), dict(h='estimated', floors='estimated', sides='west seen, highway side guess', col='seen'), ['OpenStreetMap 1212172826', 'Mapillary 2634346373563185']); T['w1212172826']['ground']['entrance'] = 'north'
R['w1212172826'] = dict(use='shop', style='mall', lv=7, h=35.5, name='Ashoka One Mall')
PLACES.append((4176, -4412, 4380, -4256))

#: Roofs that the maps and the height raster have as houses and that src/landmarks draws: the metro stations with their stairs and walkways, the canopies of three petrol stations, the platforms of the railway station
ROOFS = ['w635386175', 'w635386176', 'w635386177', 'w635386179', 'veb9421ee68', 's4163x-4257', 's4575x-3718', 's4610x-3732', 's5032x-2796', 's3736x-4541', 's4440x-3891', 's4677x-3664', 's4925x-2681', 's4924x-2666', 'v73a4c9e821', 'vfaff2cd1a2', 'vc120544d23']
#: The temple beside Bharat Nagar's western stairs, cut back to the wall towards them
OUTLINES['w361403591'] = [[4955.1, -2909.2], [4963.8, -2914.2], [4952.8, -2938.9], [4941.8, -2932.6]]

if __name__ == '__main__':
    f = HERE / 'readings.json'; S = json.loads(f.read_text()); sys.path.insert(0, str(HERE.parent)); import buildings_lib as lib
    gone = {q['id'] for q in lib.load(set(), lambda *a: None) for c in [q['poly'].centroid] for a in PLACES if a[0] < c.x < a[2] and a[1] < c.y < a[3]} - set(OUTLINES)      # from the maps themselves, not from the last bake, which has them no more
    S['outlines'] = OUTLINES; S['buildings'] = {**{k: v for k, v in S['buildings'].items() if not k.startswith('s-')}, **R}; S['gone'] = sorted({*S['gone'], *gone, *ROOFS, *HALVES}); f.write_text(json.dumps(S, ensure_ascii=False, indent=1) + '\n')
    (HERE / 'towers.json').write_text(json.dumps(T, ensure_ascii=False, separators=(',', ':')) + '\n'); print(len(T), 'towers,', len(OUTLINES), 'outlines by hand,', len(S['gone']), 'gone')
