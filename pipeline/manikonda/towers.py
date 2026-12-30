"""Fronts of the high-rises of Manikonda whose walls somebody has photographed: Lanco Hills and the Sutherland tower.

    python pipeline/manikonda/towers.py        -> towers.json, read by pipeline/section/buildings.py

Sources, all on Wikimedia Commons, looked at and counted, nothing copied: "LANCO Hills High-rise complex", "Basements of LANCO Hills High-rise complex" and "Sutherland building across a
tank near LANCO Hills" (iMahesh, November 2019, CC BY-SA 4.0; seen from the north), "Hyderabad from Khajaguda" (CityOrdinary, April 2021, CC BY-SA 4.0) and "Khajagudahyderabad" (Iamtaptwice,
April 2022, CC BY 4.0; both from the west). Which tower is which follows from the directions: from (-1795, 3120) LH 3, 2, 16 and 17 lie at 84, 87, 91 and 94 degrees, as in the pictures.

Lanco Hills. Published: twelve towers of 36 floors and 119 m (Wikipedia, tallest buildings in Hyderabad). The map has twelve such towers (LH 2 to 10, 15 to 17); the height map gives them 97 to
128 m, 118 in the mean of the ten it sees whole. Counted on the north face of LH 6: 30 storeys above the trees, a two-storey crown of open concrete beams, three open parking decks below:
35 or 36 in all. LH 11 and 14 are lower: heights from the height map.
Sutherland tower. Counted: 20 storeys of glass with 23 upright fins across the wide face, a glass lobby two storeys high, three parking decks. Height scaled in the picture from the mapped
width of 43 m: 70 m of glass, 88 m in all. The height map says 118 m, which 25 storeys cannot fill; it is not trusted here.
Never seen: the south and east walls. guess: they repeat the north and the west ones."""
import json
from pathlib import Path

WHITE, CREAM, BEIGE, ORANGE, BLUE, NIGHT, DARK = '#e8e6df', '#e9e1cd', '#cbb795', '#dcb78c', '#24406b', '#1c2a40', '#4a4c50'
SMALL = dict(sys='punched', win=[1.0, 1.2, 1.0], bay=3.2)

def long(flank=BEIGE, wall=WHITE):
    """North wall of LH 6, left to right: blank panel, wall with windows, loggia, blue glass with a ledge every second storey, open gallery with the lifts, lit all night, and the same back again."""
    glass = dict(sys='curtain', glass='darkblue', tint=NIGHT, mirror=.25, bay=1.4, mullion='grid', cornice=dict(every=2, h=.35, deep=.2, col=BEIGE)); log = dict(sys='balcony', col=wall, d=-1.2, veranda=dict(deep=1.2, rail='bars', col=wall))
    return dict(sys='balcony', col=wall, trim=flank, glass='grey', mirror=.2, win=[1.3, 1.4, .9], bay=3.2, ac=.1, wash=.15, zones=[
        dict(u=[0, .07], sys='panel', col=flank), dict(u=[.07, .18], col=wall, **SMALL), dict(u=[.18, .29], **log), dict(u=[.29, .39], **glass),
        dict(u=[.41, .60], sys='punched', col=CREAM, win=[1.2, 2.1, .5], bay=1.6, stair=True, d=-.6), dict(u=[.63, .73], **glass), dict(u=[.73, .83], **log), dict(u=[.83, .93], col=wall, **SMALL), dict(u=[.93, 1], sys='panel', col=flank)])

def striped(wall=CREAM):
    """West wall of LH 2 and LH 17: wall with small windows, glass striped by white slab edges, dark recess, wall with pairs of small windows, a strip of blue glass from foot to top."""
    return dict(sys='balcony', col=wall, trim=WHITE, glass='grey', mirror=.2, win=[1.0, 1.2, 1.0], bay=3.2, wash=.15, zones=[
        dict(u=[0, .07], sys='panel', col=DARK, d=-.8), dict(u=[.07, .28], col=wall, **SMALL), dict(u=[.28, .46], sys='ribbon', glass='darkblue', tint=NIGHT, col='#f0efea', trim='#f0efea', spandrel=.9, mirror=.25), dict(u=[.48, .57], sys='panel', col=DARK, d=-1.5),
        dict(u=[.57, .75], col=WHITE, **SMALL), dict(u=[.77, .92], sys='curtain', glass='darkblue', tint=BLUE, mirror=.35, bay=1.5, mullion='grid'), dict(u=[.92, 1], sys='panel', col=WHITE)])

def ledged(wall=CREAM, flank=None):
    """West wall of LH 3, 15 and 16: wall with small windows, blue glass between white ledges at every second storey, dark recess, wall with windows and square loggias, panels with level joints."""
    return dict(sys='balcony', col=wall, trim=WHITE, glass='grey', mirror=.2, win=[1.0, 1.2, 1.0], bay=3.2, wash=.15, zones=[
        dict(u=[0, .21], col=flank or wall, **SMALL), dict(u=[.22, .44], sys='curtain', glass='darkblue', tint=BLUE, mirror=.35, bay=1.5, mullion='none', cornice=dict(every=2, h=.5, deep=.25, col='#f0efea')), dict(u=[.46, .56], sys='panel', col=DARK, d=-1.5),
        dict(u=[.56, .72], col=WHITE, **SMALL), dict(u=[.72, .81], sys='balcony', col=WHITE, d=-1.2, veranda=dict(deep=1.2, rail='bars', col=WHITE)), dict(u=[.81, 1], sys='panel', col=flank or WHITE)])

def lanco(west, north, floors=36, h=119, **o):
    return dict(h=h, floors=floors, podium=dict(floors=3, use='parking', face='open', col='#b9b4a8', grow=2, fh=3.3), ground=dict(h=4.2, face='panel', canopy=True), sides={'north': north, 'south': north, 'west': west, 'east': west},
                crown=dict(type='frame', h=6.2, col=WHITE), roof=['helipad', 'lift', 'tank'], night=dict(lit=.42), far='storeys', detail=24, state='built', evidence=dict(h='published', floors='counted', sides='counted', col='estimated'), **o)

N, F = long(), long(ORANGE)
T = {'w374260354': ('LH 2', striped(), N), 'w374260350': ('LH 17', striped(), N), 'w374260353': ('LH 3', ledged(), N), 'w374260356': ('LH 4', ledged(), N), 'w374260355': ('LH 5', striped(), N), 'w374260363': ('LH 6', ledged(), N), 'w374260360': ('LH 7', striped(), N),
     'w374260358': ('LH 8', ledged(), N), 'w374260361': ('LH 9', ledged(), N), 'w374260357': ('LH 10', striped(), N), 'w374260352': ('LH 15', ledged(), N), 'w374260351': ('LH 16', ledged(CREAM, ORANGE), F)}
R = {i: dict(name=n, **lanco(w, k)) for i, (n, w, k) in T.items()}
LOW = long('#b9968a')
for i, n, fl, h in (('w416950508', 'LH 14', 27, 88), ('w416950676', 'LH 11', 24, 78)): R[i] = dict(name=n, **{**lanco(ledged(CREAM, '#b9968a'), LOW, fl, h), 'evidence': dict(h='estimated', floors='estimated', sides='guess', col='estimated')})
R['w356469767'] = dict(name='Sutherland Global Services', h=88, floors=25, podium=dict(floors=3, use='parking', face='open', col='#8f8b83', grow=1, fh=3.6), ground=dict(h=6.4, face='glass', recess=2.5, canopy=True),
    sides={'all': dict(sys='curtain', glass='darkblue', tint='#2b3a4c', mirror=.45, bay=1.9, floor=3.5, mullion='horizontal', spandrel=.9, fins=dict(every=1, deep=.4, w=.14, col='#d9cfb6'))}, corner='sharp', crown=dict(type='parapet', h=1.2, col='#2b3a4c'), roof=['chiller', 'mast', 'lift'],
    night=dict(lit=.35), far='storeys', state='built', evidence=dict(h='estimated', floors='counted', sides='counted', col='estimated'))

if __name__ == '__main__':
    Path(__file__).with_name('towers.json').write_text('{\n' + ',\n'.join(f'"{i}": {json.dumps(r, ensure_ascii=False)}' for i, r in R.items()) + '\n}\n'); print(len(R), 'towers')
