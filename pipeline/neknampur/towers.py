"""The high-rises of Neknampur and the east of Narsingi that were built after the height map of mid 2023, and those that it blurs into one block.

    python pipeline/neknampur/towers.py        -> towers.json and readings.json, read by pipeline/section/buildings.py

Outlines: Sentinel-2 picture of 13 December 2026, 10 m a pixel, moved by .06 of the height to the east and .04 to the north because roofs lean the other way there: good to about 8 m; Hallmark Skyrena's also from the
height map of 2023. Heights: length of the shadows on that picture (the tip lies at h * 1.021 * (-.469 x, -.883 z)), good to about 6 m. Floors of Hallmark Skyrena: housiey.com (five towers, ground and 14 over two
basements), which agrees with its shadows (47 m). guess: every front (no photo of them is open), and the plan inside the outlines. The towers beside Chinna Cheruvu carry no name on any open map."""
import json, math
from pathlib import Path

CREAM, WHITE, TAUPE, GREY = '#ece7da', '#e6e4de', '#a98e74', '#8d8f93'

def plan(x, z, w, d, turn=0., notch=0.):
    """Outline round a middle: w across, d along, turned clockwise by so many degrees; `notch` cuts light wells of that depth into both long walls."""
    a, b, n = w / 2, d / 2, d * .06; P = [(-a, -b), (a, -b), (a, -n), (a - notch, -n), (a - notch, n), (a, n), (a, b), (-a, b), (-a, n), (-a + notch, n), (-a + notch, -n), (-a, -n)] if notch else [(-a, -b), (a, -b), (a, b), (-a, b)]
    c, s = math.cos(math.radians(turn)), math.sin(math.radians(turn)); return [[round(x + u * c - v * s, 1), round(z + u * s + v * c, 1)] for u, v in P]

SKYRENA = {'s-skyrena1': plan(-2156, 6164, 27, 70, 19, 6), 's-skyrena2': plan(-2106, 6179, 27, 70, 17, 6), 's-skyrena3': plan(-2063, 6243, 27, 72, 18, 6), 's-skyrena4': plan(-2180, 6245, 25, 72, 16, 5), 's-skyrena5': plan(-2119, 6266, 25, 74, 16, 5)}
LAKE = {'s-lake1': plan(-1595, 5829, 27, 58, 3, 6), 's-lake2': plan(-1595, 5904, 27, 50, 3, 6), 's-lake3': plan(-1579, 5949, 40, 34, 3), 's-lake4': plan(-1517, 5936, 58, 32, 3), 's-lake5': plan(-1559, 5839, 24, 42, 3, 4), 's-lake6': plan(-1514, 5829, 27, 56, 3, 6)}
HALL = {'s-hall1': [[513, 5446], [574, 5446], [570, 5512], [512, 5522]], 's-hall2': [[540, 5400], [576, 5400], [574, 5442], [538, 5442]]}      # two bright flat roofs without a shadow. guess: halls of one high storey
OUTLINES = {**SKYRENA, **LAKE, **HALL}
GONE = ['s-2153x6255', 's-2064x6245', 's-2107x6180', 's-2157x6165', 's-2101x6225', 'v53e7e8a658',      # traced over two towers at once, or while they were being built
        'v88c0ef9d41', 'va945cbc1d8', 's-1450x6040', 's-1429x5946']      # houses pulled down for the towers and the hall; heaps of earth on the spit in Chinna Cheruvu, bare on the picture of 2026

FLAT = dict(sys='balcony', win=[1.6, 1.5, .9], bay=3.4, glass='grey', mirror=.2, ac=.12, wash=.15)
def built(floors, h, col, trim):
    z = lambda a, b: dict(u=[a, b], sys='balcony', col=col, d=-1.0, veranda=dict(deep=1.0, rail='bars', col=trim))
    return dict(h=h, floors=floors, ground=dict(h=4.4, face='stilt'), sides={'all': dict(FLAT, col=col, trim=trim, zones=[z(.1, .26), z(.74, .9)])}, crown=dict(type='parapet', h=1.6, col=col), roof=['tank', 'lift', 'solar'], night=dict(lit=.32), far='storeys', detail=20, state='built',
                evidence=dict(h='estimated', floors='estimated', sides='guess', col='guess'))

T = {i: dict(name='Hallmark Skyrena', **built(15, 47., CREAM, TAUPE)) for i in SKYRENA}
for i in SKYRENA: T[i]['evidence']['floors'] = 'published'
for i in LAKE: T[i] = built(14, 44., WHITE, GREY)
B = {**{i: dict(name='Hallmark Skyrena', use='apartments', style='apt_tower') for i in SKYRENA}, **{i: dict(use='apartments', style='apt_tower') for i in LAKE}, **{i: dict(use='shed', style='tin_shed', lv=1, h=8.) for i in HALL},
     's-1742x5931': dict(use='apartments', style='apt_tower', lv=14, h=44.), 's-1667x5934': dict(use='apartments', style='apt_tower', lv=14, h=44.), 's-1704x5954': dict(use='apartments', style='apt_tower', lv=14, h=44.)}      # three slabs west of Alkapur Main Road: 36 to 39 m in 2023, 44 m by their shadows in 2026

if __name__ == '__main__':
    H = Path(__file__).parent; J = lambda v: json.dumps(v, ensure_ascii=False); rows = lambda d: '{\n' + ',\n'.join(f'"{k}": {J(v)}' for k, v in d.items()) + '\n}'
    (H / 'towers.json').write_text(rows(T) + '\n'); f = H / 'readings.json'; old = json.loads(f.read_text()) if f.exists() else {}
    more = {i: v for i, v in old.get('buildings', {}).items() if i not in B and v.get('by') != 'towers.py'}; gone = [*GONE, *[g for g in old.get('gone', []) if g not in GONE]]
    f.write_text('{\n"_": "High-rises are written by towers.py, whose text names the sources; houses seen on street photos have `by`.",\n' f'"gone": {J(gone)},\n"outlines": {rows(OUTLINES)},\n"buildings": {rows({**{i: dict(v, by="towers.py") for i, v in B.items()}, **more})}\n}}\n')
    print(len(T), 'towers,', len(OUTLINES), 'outlines,', len(gone), 'gone')
