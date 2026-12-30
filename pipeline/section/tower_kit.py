"""Building kit for the towers.py of a section: outlines, glass walls, offices, flats and shells as recipes of docs/TOWERS.md, and the writer of towers.json and readings.json.

    from section.tower_kit import *        # with pipeline/ on the path; see pipeline/financial-district/towers.py"""
import json, math
from pathlib import Path

CREAM, WHITE, STONE, GREY, SILVER, BROWN, SAND = '#e9e2d0', '#e6e4de', '#8f9190', '#a7aaab', '#c3c7c9', '#6b5648', '#cbb894'

def plan(x, z, w, d, turn=0., notch=0.):
    """Outline round a middle: w across, d along, turned clockwise by so many degrees; `notch` cuts a light well of that depth into the middle of each wide wall."""
    a, b, n = w / 2, d / 2, w * .11; P = [(-a, -b), (-n, -b), (-n, -b + notch), (n, -b + notch), (n, -b), (a, -b), (a, b), (n, b), (n, b - notch), (-n, b - notch), (-n, b), (-a, b)] if notch else [(-a, -b), (a, -b), (a, b), (-a, b)]
    c, s = math.cos(math.radians(turn)), math.sin(math.radians(turn)); return [[round(x + u * c - v * s, 1), round(z + u * s + v * c, 1)] for u, v in P]

GLASS = lambda glass, tint, **o: dict(dict(sys='curtain', glass=glass, tint=tint, mirror=.45, bay=1.5, mullion='vertical', spandrel=.9), **o)
def office(name, floors, h, sides, crown=None, base=None, sure=('estimated', 'guess'), use='office', style='it_glass_blue', state='built', **o):
    s = sides if any(k in sides for k in ('all', 'north', 'south', 'east', 'west')) else {'all': sides}
    return dict(name=name, h=h, floors=floors, ground=base or dict(h=7, face='glass', canopy=True), sides=s, crown=crown or dict(type='screen', h=3.6, col=SILVER), roof=['chiller', 'lift', 'tank'], night=dict(lit=.42), far='storeys', detail=24, state=state,
                evidence=dict(h=sure[0], floors=sure[0], sides=sure[1], col='estimated' if sure[1] != 'guess' else 'guess'), _use=use, _style=style, **o)
def flats(name, floors, h, col=CREAM, trim=BROWN, sure=('published', 'guess'), rail='bars', glass=None, **o):
    deep = dict(sys='balcony', col=col, d=-1.1, veranda=dict(deep=1.1, rail=rail, col=trim if rail != 'glass' else '#9fb4bb')); wall = dict(sys='punched', col=col, trim=trim, win=[1.5, 1.45, .9], bay=3.3, glass='grey', mirror=.2, ac=.1, wash=.12)
    long = dict(wall, zones=[dict(u=[.06, .2], **deep), dict(u=[.24, .3], sys='panel', col=trim), dict(u=[.4, .6], **deep), dict(u=[.7, .76], sys='panel', col=trim), dict(u=[.8, .94], **deep)])
    return dict(name=name, h=h, floors=floors, ground=dict(h=5, face='stilt'), sides={'all': long}, crown=dict(type='parapet', h=1.8, col=col), roof=['tank', 'lift', 'solar'], night=dict(lit=.32), far='storeys', detail=20, state='built',
                evidence=dict(h=sure[0], floors=sure[0], sides=sure[1], col='guess' if sure[1] == 'guess' else 'estimated'), _use='apartments', _style='apt_tower', **o)
def shell(name, h, at=None, fh=3.3, net='#4f8f6a', office_=False, **o):
    """A tower still being built: bare frame with nets, a crane beside it."""
    return dict(name=name, h=h, floors=round(h / fh), state='construction', clad=0., net=net, sides={'all': dict(sys='frame', bay=6. if not office_ else 8.4, col='#aaa79f')}, crown=dict(type='flat'), night=dict(lit=.02), far='storeys', detail=16,
                **({'masts': [dict(at=at[:2], top=at[2], jib=45)]} if at else {}), evidence=dict(h='estimated', floors='estimated', sides='guess', col='guess'), _use='site', _style='site_net', **o)
SIGN = lambda text, side, col='#ffffff', h=2.6, at='top', **o: dict(text=text, side=side, at=at, col=col, h=h, lit=True, **o)

def houses(T):
    """What buildings.py needs of each tower: takes `_use` and `_style` out of the recipes."""
    return {i: dict(name=t['name'], use=t.pop('_use'), style=t.pop('_style'), lv=t['floors'], h=t['h']) if '_use' in t else None for i, t in T.items()}

def write(folder, T, B, gone, outlines):
    """towers.json and readings.json; what was read elsewhere stays in readings.json."""
    H = Path(folder); J = lambda v: json.dumps(v, ensure_ascii=False); rows = lambda d: '{\n' + ',\n'.join(f'"{k}": {J(v)}' for k, v in d.items()) + '\n}'
    (H / 'towers.json').write_text(rows(T) + '\n'); old = json.loads((H / 'readings.json').read_text()) if (H / 'readings.json').exists() else {}
    more = {i: v for i, v in old.get('buildings', {}).items() if i not in B}
    (H / 'readings.json').write_text('{\n"_": "High-rises are written by towers.py, whose text names the sources; `gone` are blocks traced over two towers at once, and machine-drawn pieces at the feet of mapped ones.",\n' f'"gone": {J(gone)},\n"outlines": {rows(outlines)},\n"buildings": {rows({**B, **more})}' '\n}\n'); print(len(T), 'towers,', len(B), 'readings')
