"""What was seen of the buildings of Balanagar and IDPL: factories, towers, fronts, shop boards. Writes towers.json, readings.json and boards.json, read by pipeline/section/buildings.py.

    data/.venv/bin/python pipeline/balanagar/seen.py        (after a bake: it looks up sizes and heights in buildings/all.json, and puts the boards on its walls)

Photographs, looked at only (CC BY-SA 4.0): KartaView drives 5333721 (11 June 2022), 1389378 (April 2019), 2059962 and 2059966 (December 2019), 11710170 (September 2026); Mapillary drives of February 2021, June and
November 2026. Numbers in the text are photo ids. What stands far from a road: the height map of mid 2023 and the satellite pictures of Sentinel-2 of 7 April and 13 December 2026.
`guess:` marks what nobody saw. How sure each thing is stands in docs/research/areas/balanagar.md."""
import json, sys, zlib
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import numpy as np
import shapely
from shapely import Point, Polygon
from miyapur import highrise as hr
from miyapur.highrise import flats

HERE = Path(__file__).parent; ROOT = HERE.parents[1]; BAKED = ROOT/'data/build/world/areas/balanagar/buildings/all.json'
EV = lambda h='estimated from the height map of 2023', f='estimated', s='estimated: rhythm guessed, colours seen', c='seen': dict(height=h, floors=f, sides=s, colours=c, roof='estimated')
UNSEEN = EV(s='guess', c='guess')
T, OUT, GONE, B, BY_RULE = {}, {}, [], {}, {}

def tower(i, name, h, lv, r, ev, p=None, **o):
    T[i] = dict(dict(name=name) if name else {}, h=h, floors=lv, **{**r, 'detail': 24, 'evidence': ev, **o})
    if p: OUT[i] = [[round(float(a), 1), round(float(b), 1)] for a, b in p]

# ---- A2A Homeland: twelve blocks with ground floor and 16 storeys in two rows, begun after the height map of 2023, on no map. The rows, their gaps and the white of the walls show on the satellite pictures of
# April and December 2026; the number of blocks and storeys is the builder's (housiey.com, read 30 December 2026), four blocks were handed over from April 2026 on. guess: where one block ends and the
# next begins (each row shows three pairs), 44 by 27 m each, and the fronts.
def homeland(k): r = flats(dict(id=''), ('#e3e1dc', '#d9d6cf')[k % 2], ('#8d8f94', '#a98f74')[k // 6], roof=('lift', 'tank', 'solar')); r['crown'] = dict(type='parapet', h=1.6, col='#c9c7c1'); return r
for row, (a, b) in enumerate((((6490, -4604), (6565, -4896)), ((6583, -4598), (6626, -4893)))):
    a, b = np.array(a, float), np.array(b, float); L = np.hypot(*(b-a)); u = (b-a)/L; n = np.array([-u[1], u[0]]); s = (L-6*44-3*2.4)/2      # two gaps between the pairs, 2.4 m inside a pair
    for i in range(6):
        t = i*44+(i//2)*s+(i-i//2)*2.4+22; c = a+u*t; k = row*6+i
        tower(f's-homeland-{k+1}', 'A2A Homeland', 54.6, 17, homeland(k), EV(h='from the number of storeys', f="the builder's", s='guess', c='white on the satellite picture, the rest a guess'), [c+u*22+n*13.5, c-u*22+n*13.5, c-u*22-n*13.5, c+u*22-n*13.5])
SHEDS = 'v70eea9b0bb v684ed92c49 v0d7845d0f0 vb1b607050a v9cd572bb93 v414e4ff33d v06f2805d42 v361aea0bbb v47e73ef8b0 v86ab868983 v3c278245ab v331bf8dd17'.split()      # what stood on the site in 2023 is gone

# ---- A2A Life Spaces and A2A Central beside the turning to the IDPL estate. The mall: bands of light and dark grey with square white windows, a plain white corner to the south (1515123273, 1515123321); its shops from
# the open list of places.
tower('s6908x-4909', 'A2A Life Spaces', 36.7, 11, flats(dict(id=''), '#d8d2c6', '#8a7a69', roof=('lift', 'tank', 'solar')), {**UNSEEN, 'height': 'height map of 2023', 'name': 'open list of places'})
def stripes():
    q = dict(sys='ribbon', glass='dark', bay=3.4, spandrel=2.7, col='#92949a', trim='#4a4c54', bands=[dict(every=1, h=.7, col='#54565e')])
    return dict(sides=dict(all=q), ground=dict(h=5.4, face='shops', col='#d9d8d4'), crown=dict(type='parapet', h=1.8, col='#5b5d65'), roof=['lift', 'plant', 'tank'], night=dict(lit=.3))
tower('s6969x-4893', 'A2A Central', 30.2, 7, dict(stripes(), signs=[dict(text='A2A CENTRAL', side='east', at='roof', h=2., col='#c9302c', lit=True, u=.5), dict(text='MIRAJ CINEMAS', side='south', at='roof', h=1.8, col='#d8d9dc', lit=True, u=.5)]), EV(h='height map of 2023', f='counted', s='read off two photographs'))

# ---- Bhagyaradhi, four floors of shops at the IDPL crossing: panes of blue glass between white piers, maroon bands above and below, a glazed stair in the middle, boards of the restaurant between the floors
# (1515124297, 1515124329; 397582830 and 397580158 of April 2019). Beside it Bajaj Electronics: two tall bands of glass in a white front (1515124249).
def blue(): return dict(sides=dict(all=dict(sys='punched', bay=2.6, win=[2.1, 2.1, .7], col='#e6e4e0', trim='#8f2f45', tint='#2a6a9c', mirror=.4, cornice=dict(every=3, h=.5, deep=.35, col='#8f2f45'), zones=[dict(sys='curtain', u=[.45, .54], d=.6, tint='#1f5480', mirror=.4, col='#8f2f45', len=[25, 80])])),
    ground=dict(h=4., face='shops', col='#8f2f45'), crown=dict(type='parapet', h=1.2, col='#8f2f45'), roof=['tank', 'lift'], night=dict(lit=.4))
tower('w355953208', 'Bhagyaradhi', 13.8, 4, dict(blue(), signs=[dict(text='AISHWARYA METRO', side='east', at='top', h=1.1, col='#e9f0f4', lit=True, u=.24), dict(text='BANQUET HALL', side='east', at='top', h=1.1, col='#e9f0f4', lit=True, u=.76)]), EV(s='seen'))
tower('w355953700', 'Bajaj Electronics', 13.9, 4, dict(sides=dict(all=dict(sys='ribbon', glass='dark', bay=3.2, spandrel=1.1, col='#e8e8e6', trim='#b9bcbd')), ground=dict(h=4., face='shops', col='#e8e8e6'), crown=dict(type='parapet', h=1.2, col='#8a2c2c'), roof=['tank', 'lift'],
    night=dict(lit=.5), signs=[dict(text='BAJAJ ELECTRONICS', side='east', at='podium', h=1., col='#c22f2b', lit=True)]), EV(s='seen'))

# ---- Other high houses. guess: their fronts, for no photograph shows them near by
for i, name, h, lv, col, strip in (('s6798x-5972', 'Starlite Pavilion', 26.9, 8, '#ddd3c2', '#a3795a'), ('s6736x-5967', 'Ramky Truspace Aspire', 24.2, 7, '#e2ddd2', '#7f8a94'), ('w1136615348', '', 28.4, 8, '#d9cfbd', '#8f7a66'),
        ('s6931x-5652', '', 28.9, 8, '#d5d0c5', '#9a6a52'), ('w1136615352', 'Ridge Towers', 27.6, 8, '#e0d9cb', '#9c8468'), ('w1136615358', 'Ridge Towers', 26., 8, '#e0d9cb', '#9c8468')):
    tower(i, name, h, lv, flats(dict(id=''), col, strip, roof=('lift', 'tank')), {**UNSEEN, 'height': 'height map of 2023', 'name': 'open list of places; which house bears it is a guess'})

# What a model of its own stands for: water tanks, petrol stations, roadside temples, a foot bridge (src/landmarks/idpl-*, petrol-stations)
GONE += 'vc34d27b680 vd01ebc7bd2 s7049x-4830 s5953x-3675 s6973x-4003 s7251x-4093 w355953349 w355954513 w355916757 vb9c926f8f9 w355954066'.split()

# {id: (use, style, paint, floors or None, look)}; colours are the nearest of the building kit
A, S, H, HALL, WORK, SCHOOL = ('apartments', 'apt_balcony'), ('shop', 'mixed_shop'), ('house', 'house'), ('industrial', 'tin_shed'), ('office', 'office_small'), ('school', 'institute')
def say(kind, col, lv, ids, look=None, **o):
    for i in ids.split(): B[i] = {**dict(use=kind[0], style=kind[1], col=col), **({'lv': lv} if lv else {}), **({'look': look} if look else {}), **o}

# Praga Tools, the works of HMT behind the sign at (7003, -4791): in 2023 most halls were floors without a roof; three have a new one, blue on the satellite picture of December 2026. The great hall kept its northern bay.
GONE += 'w356180542 w356180684 w356180770 w356180603 w356180881 w356180589 w356180655 w356180549 w356180551'.split()
OUT['w356180595'] = [[6786.5, -4748], [6880, -4737], [6876, -4706], [6783, -4718]]; say(HALL, 1, None, 'w356180595', h=12.6); say(HALL, 0, None, 'w356180907 w356180606 w356180732', h=8.5)
# IDPL, the medicine works of 1967 that stopped in 2003 (newsmeter.in, read 30 December 2026): long concrete slabs in a wood, pale and stained; NIPER's institute uses the southern ones
say(('office', 'institute'), 2, 3, 'w356247666 w356247219 w356247151'); say(('office', 'institute'), 2, 2, 'w356247845 w356180888'); say(('office', 'institute'), 1, 1, 'w356180616 w356180596 w356180627 w356180687 w356247617 w361505860 w361505846 w361505831 w361505790')

# ---- Fronts along the road from the IDPL crossing to Jagadgirigutta (1432794 of April 2019, 2059962 of December 2019). Sri Chaitanya's college was white and brown, and lime green by December.
say(SCHOOL, 3, 5, 'w355953269', name='Sri Chaitanya Junior Kalasala'); say(S, 6, 2, 'v2aa5a1005b vbf5f94613d', 'shop_paint', h=8.); say(HALL, 1, 1, 'w356217498 w356217495')
say(S, 4, 5, 'w355954269 w355953931', 'shop_paint'); say(S, 1, 4, 'w355954114', 'shop_paint'); say(S, 7, 4, 'w355953462', 'shop_paint'); say(S, 1, 5, 'w355953441', 'shop_paint')
# ---- The main road through Chintal, west side from the south (5333721 of June 2022, 1389378 of April 2019): a row of narrow houses of four and five floors, grey, turquoise, cream with columns, then blue and red ones;
# east side Haritha Hospital, orange yellow. guess: which of the mapped houses is which, to one house up or down
say(S, 3, 4, 'w355953685', 'shop_paint'); say(S, 2, 5, 'w355954048', 'shop_paint'); say(S, 6, 5, 'w355953397 w356251565', 'shop_paint'); say(S, 1, 5, 'w355953367 w356251629', 'shop_paint'); say(S, 7, 4, 'w356251575', 'shop_paint'); say(S, 4, 5, 'w356251671', 'shop_paint')
say(('hospital', 'mixed_shop'), 7, 3, 'w356156218', 'shop_paint', name='Haritha Hospital')

# ---- Works by rule: inside the grounds of the factories, and wherever a roof is large and low, the maps give no use and the common step makes flats of it. Halls are one floor under sheet iron; what is higher is an
# office block; small ones are workshops with shutters. guess: which is which; roofs that look blue or red on the satellite picture get walls of that colour.
IDPL = Polygon([(5376, -4460), (6190, -4460), (6190, -3585), (5376, -3585)])
GROUNDS = [IDPL, Polygon([(6340, -4352), (6960, -4352), (6900, -3990), (6340, -3990)]), Polygon([(6549, -3985), (6835, -3985), (6800, -3560), (6549, -3560)]), Polygon([(6600, -4860), (7005, -4800), (6935, -4400), (6600, -4400)]),
           Polygon([(6823, -4121), (7430, -4121), (7430, -3727), (6810, -3727)]), Polygon([(6240, -4020), (6620, -3990), (6560, -3560), (6110, -3560)]), Polygon([(5900, -5260), (6500, -5160), (6500, -4850), (6000, -4850)]),
           Polygon([(5700, -6150), (6700, -6030), (6700, -5790), (5700, -5790)]), Polygon([(6120, -5790), (6640, -5790), (6640, -5550), (6230, -5550)])]

def tints():
    """Paint of a hall by the colour of its roof on Sentinel-2, 13 December 2026: 0 blue, 2 red brown, 1 grey."""
    import os; os.environ['HYD_AREA'] = 'balanagar'
    from geo import STEP, TX0, TZ0
    f = ROOT/'data/raw/balanagar/sat/s2_2026-12-13.npz'; s = np.load(f); r, g, b = (s[k].astype(float) for k in ('B04', 'B03', 'B02')); m = [float(np.median(q)) for q in (r, g, b)]
    def f(p):
        x0, y0, x1, y1 = p.buffer(-4 if p.area > 600 else 0).bounds or p.bounds; i, j = np.mgrid[int((y0-TZ0)/STEP):int((y1-TZ0)/STEP)+1, int((x0-TX0)/STEP):int((x1-TX0)/STEP)+1]
        i, j = i.clip(0, r.shape[0]-1), j.clip(0, r.shape[1]-1); R, V = float(r[i, j].mean()/m[0]), float(b[i, j].mean()/m[2]); return 0 if V > 1.13*R else 2 if R > 1.35*V else 1
    return f


def rule():
    paint = tints(); had = json.loads((HERE/'rule.json').read_text()) if (HERE/'rule.json').exists() else {}
    for b in json.loads(BAKED.read_text()):
        i, p = b['id'].split('.part')[0], Polygon(b['p']); c = p.representative_point(); a = p.area
        if i in had: BY_RULE[i] = had[i]; continue      # once decided it stays, or the second bake would undo what the first one read
        if i in B or i in T or b['style'] not in ('apt_balcony', 'apt_tower', 'house', 'mixed_shop', 'villa') or b.get('name') or b['use'] in ('school', 'hospital', 'mall', 'temple'): continue
        h, lv, inside = b['h'], b['lv'] or 1, any(g.contains(c) for g in GROUNDS); old = IDPL.contains(c); guess = b.get('src') == 'guess'
        if inside:
            if guess and h > 8: h = 6.; lv = 1      # the lot gave it storeys; the height map saw nothing so high
            if old: v = dict(use='office', style='institute', col=1+zlib.crc32(i.encode())%2, lv=min(lv, 3)) if h > 6.4 and a > 90 else dict(use='industrial', style='tin_shed', col=1)
            elif a > 330 and h < 9.6 or a > 1400 and h < 15 or a <= 330 and h < 5.6: v = dict(use='industrial', style='tin_shed', col=paint(p), **(dict(h=round(h, 1)) if h > 9 or guess else {}))
            elif a > 330 or h > 11: v = dict(use='office', style='office_small', col=zlib.crc32(i.encode())%5)
            else: v = dict(use='shop', style='mixed_shop', col=zlib.crc32(i.encode())%6)
        elif a > 1100 and h < 10.5: v = dict(use='industrial', style='tin_shed', col=paint(p), **(dict(h=round(h, 1)) if h > 9 else {}))
        elif a > 1700 and h < 17: v = dict(use='office', style='office_small', col=zlib.crc32(i.encode())%5)
        else: continue
        BY_RULE[i] = v
    (HERE/'rule.json').write_text('{\n' + ',\n'.join(f'"{k}": {json.dumps(v)}' for k, v in sorted(BY_RULE.items())) + '\n}\n')


# x, z near the board; name, Telugu, kind, floor, width, ground and letters, month of the photograph
BOARDS = [
    (7148, -5622, 'Life Style Point', 'లైఫ్ స్టైల్ పాయింట్', 'shop=clothes', 0, 9, 'white red', '2022-06'), (7154, -5640, 'Airtel', 'ఎయిర్\u200cటెల్', 'shop=mobile_phone', 0, 7, 'red white', '2022-06'), (7156, -5648, 'Titan World', 'టైటాన్ వరల్డ్', 'shop=jewelry', 0, 7, 'black white', '2022-06'),
    (7157, -5655, 'Shoe World', 'షూ వరల్డ్', 'shop=shoes', 0, 7, 'black white', '2019-04'), (7158, -5662, 'Kelvin Shoes', 'కెల్విన్ షూస్', 'shop=shoes', 0, 6, 'white red', '2019-04'), (7172, -5712, 'Sri Ram Plywood & Hardware', 'శ్రీ రామ్ ప్లైవుడ్ & హార్డ్\u200cవేర్', 'shop=hardware', 0, 8, 'white red', '2019-04'),
    (7175, -5718, 'Studio 11 Salon & Spa', 'స్టూడియో 11 సెలూన్ & స్పా', 'shop=hairdresser', 1, 7, 'maroon white', '2022-06'), (7176, -5722, 'King Mens Saloon', 'కింగ్ మెన్స్ సెలూన్', 'shop=hairdresser', 0, 5, 'black white', '2022-06'),
    (7180, -5734, 'Indian Enterprises', 'ఇండియన్ ఎంటర్\u200cప్రైజెస్', 'shop=stationery', 0, 8, 'white green', '2022-06'), (7183, -5742, 'SK Fashions', 'ఎస్\u200cకే ఫ్యాషన్స్', 'shop=clothes', 0, 6, 'white red', '2022-06'), (7186, -5750, 'Refresh', 'రిఫ్రెష్', 'amenity=cafe', 0, 7, 'white blue', '2022-06'),
    (7188, -5757, 'Ganesh Jewellers', 'గణేష్ జ్యువెలర్స్', 'shop=jewelry', 0, 7, 'maroon yellow', '2022-06'), (7190, -5764, 'Safari', 'సఫారీ', 'shop=bag', 0, 4, 'blue white', '2022-06'), (7192, -5771, "Khadim's Foot Wear", 'ఖాదిమ్స్ ఫుట్ వేర్', 'shop=shoes', 0, 7, 'yellow red', '2019-04'),
    (7196, -5786, 'Juice Point', 'జ్యూస్ పాయింట్', 'amenity=cafe', 0, 5, 'green white', '2019-04'), (7199, -5796, 'Paragon', 'పారగాన్', 'shop=shoes', 0, 7, 'red white', '2019-04'), (7198, -5806, 'Axis Bank', 'యాక్సిస్ బ్యాంక్', 'amenity=bank', 0, 8, 'maroon white', '2019-04'),
    (7245, -5842, 'Haritha Hospital', 'హరిత హాస్పిటల్', 'amenity=hospital', 0, 12, 'white blue', '2019-04'), (7329, -6128, 'Xiaomi', 'షావోమీ', 'shop=mobile_phone', 0, 8, 'orange white', '2021-02'), (7326, -6115, 'Exide', 'ఎక్సైడ్', 'shop=car_parts', 0, 5, 'red white', '2021-02'),
    (7324, -6107, 'Virgo Mica', 'విర్గో మైకా', 'shop=hardware', 0, 8, 'red white', '2021-02'), (7309, -6051, 'Cafe Bahaar', 'కెఫే బహార్', 'amenity=restaurant', 1, 10, 'black yellow', '2021-02'), (7307, -6041, 'Value Mart', 'వాల్యూ మార్ట్', 'shop=supermarket', 0, 9, 'white red', '2021-02'),
    (7300, -6008, 'Kaka Hotel', 'కాకా హోటల్', 'amenity=restaurant', 0, 6, 'white blue', '2021-02'), (7291, -5975, 'Jio', 'జియో', 'shop=mobile_phone', 0, 5, 'blue white', '2021-02'), (7287, -5963, 'Aishwarya Restaurant & Bar', 'ఐశ్వర్య రెస్టారెంట్ & బార్', 'amenity=restaurant', 1, 11, 'black white', '2021-02'),
    (7283, -5949, 'Bull Jeans', 'బుల్ జీన్స్', 'shop=clothes', 0, 7, 'blue white', '2021-02'), (7341, -6183, 'Hunter', 'హంటర్', 'shop=shoes', 0, 7, 'blue white', '2021-02'), (7339, -6166, 'VIP Furniture', 'వీఐపీ ఫర్నిచర్', 'shop=furniture', 0, 8, 'orange white', '2021-02'),
    (6850, -5583, 'Sri Chaitanya Junior Kalasala', 'శ్రీ చైతన్య జూనియర్ కళాశాల', 'amenity=college', 3, 12, 'yellow red', '2019-04'), (6868, -5579, 'JV Car Decors', 'జేవీ కార్ డెకార్స్', 'shop=car_parts', 1, 7, 'red white', '2019-04'),
    (6876, -5578, 'KGN Auto Electrical & Battery Works', 'కేజీఎన్ ఆటో ఎలక్ట్రికల్ & బ్యాటరీ వర్క్స్', 'shop=car_repair', 1, 8, 'green yellow', '2019-04'), (6884, -5577, 'Amaron', 'అమరాన్', 'shop=car_parts', 0, 6, 'green white', '2019-04'),
    (6918, -5568, 'KGN Anwar', 'కేజీఎన్ అన్వర్', 'shop=car_repair', 0, 8, 'green white', '2019-04'), (6927, -5566, 'S.A Auto Electrical Works', 'ఎస్\u200cఏ ఆటో ఎలక్ట్రికల్ వర్క్స్', 'shop=car_repair', 0, 8, 'white green', '2019-04'), (6920, -5563, 'CEAT Shoppe', 'సియట్ షాప్', 'shop=tyres', 0, 8, 'blue white', '2019-12'),
    (6700, -5601, 'Apollo Pharmacy', 'అపోలో ఫార్మసీ', 'amenity=pharmacy', 0, 8, 'teal white', '2019-12'), (8112, -6084, 'MedPlus', 'మెడ్\u200cప్లస్', 'amenity=pharmacy', 0, 8, 'red white', '2026-09'), (8095, -5939, "Kwality Wall's", 'క్వాలిటీ వాల్స్', 'shop=ice_cream', 0, 6, 'red white', '2026-09'),
]


def boards():
    """Each board on the nearest wall of a house within 28 m that takes shops."""
    R = [(b, Polygon(b['p'])) for b in json.loads(BAKED.read_text()) if b['style'] not in ('temple', 'apt_tower')]; out = []
    for x, y, name, te, kind, floor, wide, col, seen in BOARDS:
        q = Point(x, y); near = sorted((g.distance(q), b['id'], g) for b, g in R if g.distance(q) < 28 and g.area > 40)
        if not near: print('no house for', name); continue
        p = shapely.ops.nearest_points(near[0][2].exterior, q)[0]; out.append(dict(id=near[0][1], x=round(p.x, 1), z=round(p.y, 1), name=name, te=te, kind=kind, floor=floor, wide=wide, colors=col.split(), seen=seen, sure='yes'))
    return out


if __name__ == '__main__':
    import shapely.ops
    if not BAKED.exists(): sys.exit('bake the section first')
    J = lambda v: json.dumps(v, ensure_ascii=False); rows = lambda d: '{\n' + ',\n'.join(f'"{k}": {J(v)}' for k, v in d.items()) + '\n}'
    rule(); more = json.loads((HERE/'more.json').read_text()) if (HERE/'more.json').exists() else {}
    GONE += [i for i in SHEDS if i not in GONE]
    (HERE/'towers.json').write_text(rows(T) + '\n')
    (HERE/'readings.json').write_text('{\n"_": "Written by seen.py, whose text names the photographs and says what is a guess.",\n' f'"gone": {J(GONE + more.get("gone", []))},\n"outlines": {rows({**OUT, **more.get("outlines", {})})},\n"buildings": {rows({**BY_RULE, **B, **more.get("buildings", {})})}' '\n}\n')
    b = boards(); (HERE/'boards.json').write_text('{\n "_": "Written by seen.py. Read by eye on street photographs (CC BY-SA 4.0, looked at only); places good to 5 to 15 m, on the nearest house. Telugu written by sound. guess: shops change.",\n "boards": [\n  ' + ',\n  '.join(map(J, b)) + '\n ]\n}\n')
    from collections import Counter
    print(len(T), 'towers,', len(B), 'fronts,', len(BY_RULE), 'by rule', dict(Counter(v['style'] for v in BY_RULE.values())), len(b), 'boards')
