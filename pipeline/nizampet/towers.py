"""High-rises of Nizampet, houses whose fronts were read from street photos, outlines that no map has, and shop boards.

    HYD_AREA=nizampet python pipeline/nizampet/towers.py        -> towers.json, readings.json, boards.json; read by pipeline/section/buildings.py

Vazhraa Prathik: six blocks on 7.4 acres; A to C ready in June 2022, D to F expected in November 2027 (housing.com, gharpe.com, squareyards.com; none gives the floors). Counted on Mapillary 555278105461940 of 21 June 2020: about 15
storeys, when the blocks were bare concrete; the open height map of 2023 says 32 to 39 m, as it is often low on towers. Blocks D to F stand on Sentinel-2 of 13 December 2026, two of them still pits on 7 April (10 m a pixel, +-5 m).
Vazhraa Pushpak beside it: cream walls with olive frames, balconies in front (the same photo and 508785160255380). guess: 15 storeys and 45 m for all six blocks of Prathik, their paint, the plan inside each outline.
Two long white blocks east of it and a hall with a blue sheet roof on Nizampet Road are on no map; outlines by hand from Sentinel-2 of April and December 2026. guess: 9 storeys after a shadow of about 28 m; the height of the hall.
Fronts and boards: Mapillary's drive RPMHY1VSlULhTIsJAj6K3G of 12 April 2026 and those of February 2021 in Yellammabanda, KartaView's 2080446 of 11 February 2020 (CC BY-SA 4.0, looked at only). What a front looks like is known, its storeys come from
the height map unless they were counted."""
import json, math
from pathlib import Path
HERE = Path(__file__).resolve().parent


def plan(x, z, w, d, turn=0., notch=0.):
    """Outline round a middle: w across, d along, turned clockwise by so many degrees; `notch` cuts a light well of that depth into the middle of each long wall."""
    a, b, n = w / 2, d / 2, d * .09; P = [(-a, -b), (a, -b), (a, -n), (a - notch, -n), (a - notch, n), (a, n), (a, b), (-a, b), (-a, n), (-a + notch, n), (-a + notch, -n), (-a, -n)] if notch else [(-a, -b), (a, -b), (a, b), (-a, b)]
    c, s = math.cos(math.radians(turn)), math.sin(math.radians(turn)); return [[round(x + u * c - v * s, 1), round(z + u * s + v * c, 1)] for u, v in P]


OUTLINES = {'s-prathik-d': plan(354, -8629, 25, 56, 29, 5), 's-prathik-e': plan(401, -8608, 25, 56, 29, 5), 's-prathik-f': plan(435, -8584, 25, 52, 29, 5),
            's-white-1': [[466, -8668], [496, -8664], [499, -8604], [484, -8603], [479, -8643], [466, -8646]], 's-white-2': plan(516, -8620, 17, 76, 24, 3), 's-blue-hall': [[460, -7829], [524, -7824], [520, -7774], [457, -7779]],
            # OpenStreetMap's block of flats with two courts (relation 5314076) in five wings, because the houses of the game have no holes
            's-courts-n': [[201.5, -8037.8], [382.9, -8033.1], [382.1, -8011], [201.6, -8013]], 's-courts-w': [[203.3, -8012.8], [235.6, -8012.6], [235.3, -7993.5], [203, -7992.8]], 's-courts-m': [[279.3, -8011.4], [305.6, -8011.7], [304.9, -7991.9], [278.7, -7992.2]],
            's-courts-e': [[350.8, -8010.8], [375.7, -8010.8], [375.1, -7990.2], [350.2, -7990.4]], 's-courts-s': [[212.6, -7992.6], [371.8, -7989.9], [371, -7964.8], [212.5, -7969.7]]}
#: The map's outline that the five wings replace; small houses that stood where Prathik's blocks D to F are now
GONE = ['r5314076', 'v56708d6e0e', 'v97e13dc421', 's-340x-8820', 's-227x-8799', 's-344x-9002', 'w845714172', 'w845901080']      # the last five: roofs of three petrol stations, a water tank and a switchyard, which are models

SMALL = lambda col, w=1.0: dict(sys='punched', col=col, win=[w, 1.3, .95], bay=2.9)
STACK = lambda col, rail='bars': dict(sys='balcony', col=col, d=-1.2, veranda=dict(deep=1.2, rail=rail, col=col))
FLAT = lambda col, trim: dict(sys='balcony', col=col, trim=trim, glass='grey', mirror=.16, win=[1.5, 1.4, .9], bay=3.2, ac=.12, wash=.12)
CREAM, OLIVE, PALE, GREY = '#e6e0d2', '#8b8067', '#d9d6cf', '#83807b'
PUSHPAK = dict(FLAT(CREAM, CREAM), zones=[dict(u=[0, .06], sys='panel', col=OLIVE, d=.35), dict(u=[.07, .2], **STACK(CREAM, 'wall')), dict(u=[.2, .24], sys='panel', col=OLIVE, d=.4), dict(u=[.26, .4], **SMALL(CREAM, 1.2)), dict(u=[.42, .56], **STACK(CREAM, 'wall')), dict(u=[.56, .6], sys='panel', col=OLIVE, d=.4),
                                          dict(u=[.62, .74], **SMALL(CREAM, 1.2)), dict(u=[.76, .92], **STACK(CREAM, 'wall')), dict(u=[.94, 1], sys='panel', col=OLIVE, d=.35)])
PRATHIK = dict(FLAT(PALE, GREY), zones=[dict(u=[0, .05], sys='panel', col=GREY, d=.1), dict(u=[.06, .2], **SMALL(PALE, 1.3)), dict(u=[.22, .42], **STACK(PALE, 'wall')), dict(u=[.44, .54], **SMALL(GREY, .8)), dict(u=[.56, .76], **STACK(PALE, 'wall')), dict(u=[.78, .94], **SMALL(PALE, 1.3)), dict(u=[.95, 1], sys='panel', col=GREY, d=.1)])

T, R = {}, {}


def put(i, name, floors, h, side, crown, sure, source, **o):
    T[i] = dict(name=name, h=h, floors=floors, ground=dict(h=4.2, face='stilt'), sides=dict(all=side), crown=dict(type='parapet', h=1.6, col=crown), roof=['lift', 'tank'], roofCol='#a3a19c', night=dict(lit=.32), far='storeys', detail=22, evidence=dict(h=sure[0], floors=sure[1], plan='estimated', sides=sure[2]), source=source, **o)
    R[i] = dict(use='apartments', style='apt_tower', lv=floors, h=h, name=name)


PHOTO = 'Mapillary, 21 June 2020'
for i in ('s264x-8523', 's297x-8504', 's330x-8484'): put(i, 'Vazhraa Prathik', 15, 45, PRATHIK, GREY, ('estimated', 'counted', 'guess'), [PHOTO, 'housing.com'])
put('s344x-8558', 'Vazhraa Prathik', 15, 45, PRATHIK, GREY, ('estimated', 'guess', 'guess'), [PHOTO, 'housing.com'])
for i, n, h in (('s388x-8432', 9, 28.6), ('s423x-8419', 8, 26), ('s426x-8487', 9, 27.5), ('s459x-8473', 9, 28.4), ('s493x-8459', 9, 27.8)): put(i, 'Vazhraa Pushpak', n, h, PUSHPAK, OLIVE, ('measured', 'estimated', 'seen'), [PHOTO])
SITE = dict(sys='frame', bay=5., col='#aaa79f')
for i, n, h, net in (('s-prathik-d', 15, 45, .5), ('s-prathik-e', 13, 39, .2), ('s-prathik-f', 10, 30, 0.)):
    R[i] = dict(name='Vazhraa Prathik', use='site', style='site_net', lv=n, h=h)
    T[i] = dict(name='Vazhraa Prathik', h=h, floors=n, state='construction', clad=net, net='#4f8f6a', sides={'all': SITE}, crown=dict(type='flat'), night=dict(lit=.02), far='storeys', detail=16, evidence=dict(h='guess', floors='guess', sides='guess', col='guess'), source=['Sentinel-2'])
T['s-prathik-e']['masts'] = [dict(at=[418, -8600], top=58, jib=45)]
for i in ('s-white-1', 's-white-2'): R[i] = dict(use='apartments', style='apt_tower', col=1, lv=9, h=28)
for k in 'nwmes': R[f's-courts-{k}'] = dict(use='apartments', style='apt_tower', col=0, lv=9, h=30.3)
R['s-blue-hall'] = dict(use='shop', style='tin_shed', col=0, lv=1, h=9)

# ---- fronts: which paint of src/build/looks.ts comes nearest ----
paint, clad, band = (lambda c, **o: dict(use='shop', style='mixed_shop', look='shop_paint', col=c, **o)), (lambda c, **o: dict(use='shop', style='office_small', look='clad', col=c, **o)), (lambda c, **o: dict(use='shop', style='office_small', look='bands', col=c, **o))
R.update({'w865332013': clad(5), 'w355924449': paint(2), 's1280x-9721': paint(2), 'w355688085': clad(2, name='Bajrang Jewellers'), 'w355688131': paint(7), 'w847485267': paint(2, lv=6, h=19), 'w355678978': paint(2), 'w355678981': paint(6), 'w359272175': paint(3), 'w355679002': paint(3), 'w355679044': clad(5),
          'w355679091': paint(3), 'w845709418': band(1, name='Tirumala Furnitures'), 'w845709419': dict(use='hospital', style='hospital'), 'w845709424': band(1, lv=5), 'w356198360': dict(use='shop', style='tin_shed', lv=1, h=4.5), 'w853755287': dict(use='apartments', style='apt_balcony', col=3, lv=6), 's1544x-8524': paint(1),
          'w355728822': clad(5), 'w355676906': paint(2), 'w355676777': dict(use='apartments', style='apt_balcony', col=1), 'w355959730': clad(0, lv=5), 'w847478237': paint(4, lv=6), 'w847478236': paint(7), 'w355679073': paint(6), 's1437x-8976': paint(6),
          's2112x-8047': paint(1), 'w356016054': paint(4), 've5e4232c2b': paint(6), 'w356015723': paint(3)})

# ---- boards ----
def board(i, x, z, name, kind, te, colors, seen, floor=0, wide=5.): return dict(id=i, x=x, z=z, name=name, te=te, kind=kind, floor=floor, wide=wide, colors=colors, seen=seen, sure='yes')


BOARDS = [board('w865332013', 1431, -9366, 'Gismat', 'amenity=restaurant', 'గిస్మత్', ['black', 'yellow'], '2026-04', 1, 6), board('w865332013', 1433, -9356, 'Jaguar Gym', 'leisure=fitness_centre', 'జాగ్వార్ జిమ్', ['black', 'red'], '2026-04', 3, 7), board('w865332013', 1430, -9374, 'Green Trends', 'shop=hairdresser', 'గ్రీన్ ట్రెండ్స్', ['green', 'white'], '2026-04', 2, 6),
          board('s1280x-9721', 1272, -9722, 'ICICI Bank', 'amenity=bank', 'ఐసిఐసిఐ బ్యాంక్', ['maroon', 'white'], '2026-04'), board('w355924449', 1273, -9738, 'Orient Mobile World', 'shop=mobile_phone', 'ఓరియంట్ మొబైల్ వరల్డ్', ['red', 'white'], '2026-04'),
          board('w355688085', 1427, -8892, 'Bajrang Jewellers', 'shop=jewelry', 'బజరంగ్ జ్యువెలర్స్', ['beige', 'maroon'], '2026-04', 1, 8), board('w355678978', 1424, -8641, 'Cera', 'shop=bathroom_furnishing', 'సెరా', ['white', 'red'], '2026-04', 0, 5),
          board('w355678981', 1424, -8608, 'MK Dental', 'amenity=dentist', 'ఎంకే డెంటల్', ['blue', 'white'], '2026-04', 1, 5), board('w845709418', 1534, -8495, 'Tirumala Furnitures', 'shop=furniture', 'తిరుమల ఫర్నిచర్స్', ['red', 'white'], '2026-04', 1, 14), board('w845709418', 1534, -8490, 'Kurlon Home', 'shop=furniture', 'కుర్లాన్ హోమ్', ['red', 'white'], '2026-04', 3, 10),
          board('s1544x-8524', 1538, -8524, 'Titan', 'shop=watches', 'టైటాన్', ['white', 'black'], '2026-04'), board('w847478236', 1488, -8551, 'Mana Bazar', 'shop=supermarket', 'మన బజార్', ['teal', 'white'], '2026-04', 1, 8), board('w847478237', 1462, -8549, 'Trends Footwear', 'shop=shoes', 'ట్రెండ్స్ ఫుట్‌వేర్', ['black', 'white'], '2026-04', 0, 8),
          board('s1437x-8976', 1430, -8976, 'Pro Kidz', 'shop=clothes', 'ప్రో కిడ్జ్', ['black', 'white'], '2026-04', 1, 5), board('s-22x-8535', -30, -8536, 'Vijetha Supermarket', 'shop=supermarket', 'విజేత సూపర్ మార్కెట్', ['green', 'white'], '2020-02', 0, 9), board('v62a2897552', 176, -7986, 'CMR', 'shop=clothes', 'సీఎంఆర్', ['maroon', 'yellow'], '2020-02', 1, 8),
          board('s2112x-8047', 2116, -8041, 'Jai Bhavani Kirana & General Store', 'shop=convenience', 'జై భవాని కిరాణా & జనరల్ స్టోర్', ['yellow', 'red'], '2021-02', 0, 6), board('w356016054', 2541, -8011, 'Mateswari Electricals', 'shop=electrical', 'మాతేశ్వరి ఎలక్ట్రికల్స్', ['red', 'white'], '2021-02'),
          board('ve5e4232c2b', 2502, -8090, 'New Popular Chicken & Mutton', 'shop=butcher', 'న్యూ పాపులర్ చికెన్ & మటన్', ['red', 'yellow'], '2021-02')]

if __name__ == '__main__':
    f = HERE / 'readings.json'; S = json.loads(f.read_text()) if f.exists() else {}; note = ['Written by pipeline/nizampet/towers.py, which says where each of them comes from; `gone` may be added to by hand.']
    f.write_text(json.dumps({'_': note, 'buildings': R, 'outlines': OUTLINES, 'gone': sorted({*S.get('gone', []), *GONE})}, ensure_ascii=False, indent=1) + '\n')
    (HERE / 'towers.json').write_text(json.dumps(T, ensure_ascii=False, separators=(',', ':')) + '\n')
    (HERE / 'boards.json').write_text(json.dumps({'_': "Written by pipeline/nizampet/towers.py. Read by eye on street photos of Mapillary and KartaView (CC BY-SA 4.0, looked at only), each put on its house by pipeline/section/photos.py. x, z: the front, good to 3 to 8 m. Only boards whose name could be read. Telugu written from the English name. guess: shops change; those of 2020 and 2021 may have gone.", 'boards': BOARDS}, ensure_ascii=False, indent=1) + '\n')
    print(len(T), 'towers,', len(R), 'houses read,', len(OUTLINES), 'outlines by hand,', len(BOARDS), 'boards')
