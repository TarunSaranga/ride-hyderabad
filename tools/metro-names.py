"""Station names as closed outlines for src/landmarks/metro-stations/names.ts, from the open fonts Noto Sans Telugu, Noto Sans Devanagari, Noto Nastaliq Urdu and Overpass (SIL Open Font License 1.1).

    pip install fonttools brotli uharfbuzz shapely skia-pathops
    npm pack @fontsource/noto-sans-telugu @fontsource/noto-sans-devanagari @fontsource/noto-nastaliq-urdu @fontsource/overpass     (unpack each into a folder of its own)
    python tools/metro-names.py <folder with the four> <key> <Telugu> <Hindi> <English> <Urdu>

Prints the four lines `key_te`, `key_hi`, `key_en`, `key_ur`. Curves are cut into straight pieces that miss them by at most 4 thousandths of the font size."""
import glob, io, itertools, re, sys
import shapely, uharfbuzz as hb
from fontTools.pens.basePen import BasePen
from fontTools.ttLib import TTFont
from fontTools.ttLib.removeOverlaps import removeOverlaps

class Flat(BasePen):
    """Outlines as points; curves in 8 steps, thinned out afterwards."""
    def __init__(s, gs): super().__init__(gs); s.L = []
    def _moveTo(s, p): s.L.append([p])
    def _lineTo(s, p): s.L[-1].append(p)
    def _curveToOne(s, a, b, c):
        p = s.L[-1][-1]
        for i in range(1, 9): t = i / 8; u = 1 - t; s.L[-1].append(tuple(u ** 3 * p[k] + 3 * u * u * t * a[k] + 3 * u * t * t * b[k] + t ** 3 * c[k] for k in (0, 1)))
    def _qCurveToOne(s, a, c):
        p = s.L[-1][-1]
        for i in range(1, 9): t = i / 8; u = 1 - t; s.L[-1].append(tuple(u * u * p[k] + 2 * u * t * a[k] + t * t * c[k] for k in (0, 1)))
    def _closePath(s): pass
    def _endPath(s): pass

def pieces(file, text, x=0):
    """Shapes of the letters, the first one at x, in thousandths of the font size, and where the next one would begin."""
    f = TTFont(file); f.flavor = None; b = io.BytesIO(); f.save(b); font = hb.Font(hb.Face(b.getvalue())); buf = hb.Buffer(); buf.add_str(text); buf.guess_segment_properties(); hb.shape(font, buf)
    if any(g.codepoint == 0 for g in buf.glyph_infos): raise SystemExit(f'{file} has no letter for part of {text}')
    removeOverlaps(f, [f.getGlyphOrder()[g.codepoint] for g in buf.glyph_infos])      # these fonts draw a letter in strokes that lie over each other
    gs, order, k, y, P = f.getGlyphSet(), f.getGlyphOrder(), 1000 / f['head'].unitsPerEm, 0, []; x /= k
    for g, q in zip(buf.glyph_infos, buf.glyph_positions):
        pen = Flat(gs); gs[order[g.codepoint]].draw(pen); shape = shapely.Polygon()
        for l in pen.L:      # what lies inside an odd number of outlines is ink
            if len(l) > 3: shape = shape.symmetric_difference(shapely.make_valid(shapely.Polygon([((x + q.x_offset + a) * k, (y + q.y_offset + c) * k) for a, c in l])))
        P.append(shape); x += q.x_advance; y += q.y_advance
    return P, x * k

def word(file, text):
    P, x, has = [], 0, TTFont(file).getBestCmap()      # the file of a single Indian script has no full stop and no digits: they come from the Latin file of the same font
    for own, run in itertools.groupby(text, lambda c: c == ' ' or ord(c) in has or not c.isascii()):
        q, x = pieces(file if own else re.sub(r'-(telugu|devanagari)-(\d+-normal)', r'-latin-\2', file), ''.join(run), x); P += q
    G = shapely.union_all(P).simplify(4.); x0, y0, x1, y1 = G.bounds; r = lambda ring: [v for a, c in list(ring.coords)[:-1] for v in (round(a - x0), round(c - y0))]
    L = sorted((p for p in getattr(G, 'geoms', [G]) if p.area > 60), key=lambda p: p.bounds[0]); g = ','.join('[' + ','.join('[' + ','.join(map(str, r(q))) + ']' for q in (p.exterior, *p.interiors)) + ']' for p in L)
    return f'{{ w: {round(x1 - x0)}, h: {round(y1 - y0)}, b: {round(-y0)}, g: [{g}] }}'

if __name__ == '__main__':
    if len(sys.argv) != 7: raise SystemExit(__doc__)
    D, key = sys.argv[1:3]
    for lang, font, text in zip(('te', 'hi', 'en', 'ur'), ('noto-sans-telugu-telugu-600', 'noto-sans-devanagari-devanagari-600', 'overpass-latin-700', 'noto-nastaliq-urdu-arabic-700'), sys.argv[3:]):
        print(f"  {key}_{lang}: {word(glob.glob(f'{D}/**/{font}-normal.woff2', recursive=True)[0], text)},")
