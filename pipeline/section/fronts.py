"""House fronts of a section, read from street photos by a small open picture model that runs on this computer.

    data/.venv/bin/python pipeline/section/photos.py <area>                 cuts the fronts out of the photos (fronts.json and pictures under data/raw/<area>/photos/)
    <python with torch> pipeline/section/fronts.py <area> read [part/of]    reads them, about 13 s a picture on four cores; goes on where it stopped; parts can run side by side
    data/.venv/bin/python pipeline/section/fronts.py <area> make            -> pipeline/<area>/fronts.json, which section/buildings.py takes after readings.json
    data/.venv/bin/python pipeline/section/fronts.py <area> check           how often the reading agrees with what a person read (readings.json, boards.json)

Only facts leave the photos: storeys, the colour of the wall, what kind of front it is, the words on shop boards. Pictures and cut-outs stay in data/raw. The model: Qwen3-VL-4B-Instruct
(Apache 2.0; torch, torchvision and transformers are needed for it alone, not for the game or the other steps)."""
import collections, json, os, re, statistics, sys, time
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); sys.path.insert(0, f'{ROOT}/pipeline')
AREA = sys.argv[1]; os.environ['HYD_AREA'] = AREA; D = f'{ROOT}/data/raw/{AREA}/photos'; MODEL, MOST = os.environ.get('HYD_READER', 'Qwen/Qwen3-VL-4B-Instruct'), 768
KIND = {'shops': ('shop', 'mixed_shop'), 'flats': ('apartments', 'apt_balcony'), 'house': ('house', 'house'), 'villa': ('house', 'villa'), 'office': ('office', 'office_small'), 'shed': None, 'site': None, 'wall': None, 'other': None}
ASK = '''The picture is cut from a street photo in Hyderabad, India. It should show the front of one building, in the middle. Answer with JSON only, no other words:
{"seen": how much of that building's front is really visible, 0 to 100,
 "hidden_by": "nothing" or "trees" or "vehicles" or "blur" or "other",
 "storeys": number of storeys with the ground floor counted, or null if its top or its floors cannot be seen,
 "wall": the main paint colour of its wall in one or two plain words, or null,
 "kind": "shops" (shops at the bottom, anything above) or "flats" (block of flats) or "house" or "villa" or "office" or "shed" or "site" (unfinished) or "wall" (only a garden wall or fence) or "other",
 "boards": [words of each shop board that can really be read, as written, at most 6, no phone numbers or addresses]}'''


def pictures():
    F = json.load(open(f'{D}/fronts.json')); return [(i, n, p) for i, L in sorted(F.items()) if i != '_' for n, p in enumerate(L)]


def front(p):
    """The cut-out without most of its neighbours: a metre beside the wall, and all that stands above it."""
    from PIL import Image
    im = Image.open(f"{D}/{p['file']}").convert('RGB'); m = p['px_per_m']; a, b, c = max(0, p['x_left'] - m), min(im.width, p['x_right'] + m), min(im.height, p['y_ground'] + m)
    im = im.crop((int(a), 0, int(b), int(c))) if b - a > 40 else im; im.thumbnail((MOST, MOST)); return im


def parse(t):
    """The model's words as a dict; an answer that was cut off keeps what came before the cut."""
    t = t[t.find('{'):] if '{' in t else ''
    for end in ('', ']}', '"]}', '}'):
        try: return json.loads((t[:t.rfind('}') + 1] if not end else t.rstrip().rstrip(',') + end))
        except ValueError: pass
    return None


def read(part='1/1'):
    import torch; from transformers import AutoModelForImageTextToText, AutoProcessor
    a, b = map(int, part.split('/')); out = f'{D}/answers.{a}of{b}.jsonl'; have = {json.loads(l)['file'] for f in os.listdir(D) if f.startswith('answers.') for l in open(f'{D}/{f}')}
    rank = lambda q: (q[1], q[2].get('hidden', 0) + q[2].get('green', 0)); todo = [q for k, q in enumerate(sorted(pictures(), key=rank)) if k % b == a - 1 and q[2]['file'] not in have]; only = os.environ.get('HYD_ONLY'); todo = [q for q in todo if q[0] in only.split(',') and q[1] == 0] if only else todo; print(len(todo), 'pictures to read,', len(have), 'read', flush=True)
    M = AutoModelForImageTextToText.from_pretrained(MODEL, dtype=torch.bfloat16).eval(); P = AutoProcessor.from_pretrained(MODEL); t0 = time.time()
    with open(out, 'a') as f:
        for k, (i, n, p) in enumerate(todo):
            im = front(p)
            x = P.apply_chat_template([{'role': 'user', 'content': [{'type': 'image', 'image': im}, {'type': 'text', 'text': ASK}]}], tokenize=True, add_generation_prompt=True, return_dict=True, return_tensors='pt'); c = x['input_ids'].shape[1]
            with torch.inference_mode(): o = M.generate(**x, max_new_tokens=170, do_sample=False, repetition_penalty=1.03)
            f.write(json.dumps(dict(id=i, n=n, file=p['file'], text=P.decode(o[0, c:], skip_special_tokens=True)), ensure_ascii=False) + '\n'); f.flush()
            if k % 10 == 0: print(k, round((time.time() - t0) / (k + 1), 1), 's each', flush=True)


WORDS = dict(white='#ecebe6', offwhite='#e9e4d8', ivory='#ece5d2', cream='#e9dcbc', beige='#dccbaa', sand='#d3bf98', tan='#c9ac7e', yellow='#efd57f', mustard='#cfa347', gold='#cfa347', ochre='#bd8a5e', orange='#dc8f4c', peach='#e9bf9f',
             salmon='#dc9683', terracotta='#b4664a', brown='#8a6650', red='#b2433a', maroon='#64383c', pink='#e6bfc4', purple='#9a7fa6', lavender='#cfc6dc', violet='#9a7fa6', blue='#7f9cbd', green='#a9bd8e', olive='#9b9660', turquoise='#8fbdb8', teal='#5f9a98', grey='#a7a9a8', gray='#a7a9a8', silver='#c5c8c9', black='#44464a')
SHIFT = dict(light=.45, pale=.55, off=.6, dark=-.4, deep=-.3, dirty=-.1)


def lab(c):
    v = [int(c[k:k + 2], 16) / 255 for k in (1, 3, 5)] if isinstance(c, str) else c; r, g, b = [q / 12.92 if q <= .04045 else ((q + .055) / 1.055) ** 2.4 for q in v]
    f = lambda t: t ** (1 / 3) if t > .008856 else 7.787 * t + 16 / 116; x, y, z = f((.4124 * r + .3576 * g + .1805 * b) / .9505), f(.2126 * r + .7152 * g + .0722 * b), f((.0193 * r + .1192 * g + .9505 * b) / 1.089)
    return 116 * y - 16, 500 * (x - y), 200 * (y - z)


def shade(words):
    """The colour that a few plain words mean, as r, g, b from 0 to 1. A wall in the sun looks paler than its paint: the words come from a model that has seen the light as well."""
    w = re.findall('[a-z]+', (words or '').lower().replace('off-white', 'offwhite').replace('off white', 'offwhite')); c = next((WORDS[q] for q in reversed(w) if q in WORDS), None)
    if not c: return None
    v = [int(c[k:k + 2], 16) / 255 for k in (1, 3, 5)]; t = next((SHIFT[q] for q in w if q in SHIFT), 0); return [q + (1 - q) * t if t > 0 else q * (1 + t) for q in v]


def paint(style, words):
    """(look, number of the palette) nearest to the colour; shop houses have a second set of strong paints (src/build/looks.ts)."""
    c = shade(words)
    if not c: return None
    S = json.load(open(f'{ROOT}/src/build/styles.json')); P = [(None, k, p['wall']) for k, p in enumerate(S[style]['palettes'])]
    if style == 'mixed_shop': P += [('shop_paint', k, w) for k, w in enumerate(re.findall(r"\['(#[0-9a-f]{6})'", open(f'{ROOT}/src/build/looks.ts').read().split('shop_paint:')[1].split('},')[0]))]
    L, a, b = lab(c); m = (a * a + b * b) ** .5; low = min(1, (30 if b > 1.5 * abs(a) else 14) / max(m, 1e-6))      # the styles have pale paints only: there the hue counts, and what a strong colour loses is held against it
    def far(look, w):
        l, u, v = lab(w); x = 1 if look else low; return ((.3 if look or m < 12 else .03) * (L - l) ** 2 + (a * x - u) ** 2 + (b * x - v) ** 2) ** .5 + (0 if look else .5 * m * (1 - low))
    return min(P, key=lambda q: far(q[0], q[2]))[:2]


def answers():
    """{house: [(cut, answer)]}, the best cut first; only where a house could be seen."""
    A = {}
    for f in sorted(os.listdir(D)):
        if f.startswith('answers.'):
            for l in open(f'{D}/{f}'): r = json.loads(l); A[r['file']] = parse(r['text'])
    out = collections.defaultdict(list)
    for i, n, p in pictures():
        a = A.get(p['file'])
        if a and isinstance(a.get('seen'), (int, float)): out[i].append((p, a))
    return out


def judge(L):
    """What the cuts of one house say together: kind of front, colour of the wall. Storeys stay with the height map: in Yousufguda the reader counted as a person did in 4 of 14 houses
    (hedges and cars hide the ground floor), the height map in 15 of 21 and never more than one off."""
    ok = [(p, a, a['seen'] / 100 * (1 - p.get('green', 0)) * (1 - p.get('hidden', 0) / 2)) for p, a in L if a['seen'] >= 30 and KIND.get(a.get('kind')) and a.get('hidden_by') != 'blur']
    if not ok: return None
    v, w = collections.Counter(), collections.Counter()
    for p, a, q in ok:
        v[a['kind']] += q
        if a.get('wall') and shade(a['wall']): w[a['wall'].lower()] += q * min(1, p.get('lit', 100) / 90)      # colours of dusk count less
    r = dict(zip(('use', 'style'), KIND[v.most_common(1)[0][0]]))
    if w: r['wall'] = w.most_common(1)[0][0]
    r['seen'] = max(p['date'] for p, a, q in ok)[:7]; r['cuts'] = len(ok); return r


def own_storeys():
    """Storeys of the bake without any reading from the street, if it was kept (photos/storeys.json: {id: storeys}, for the check only)."""
    f = f'{ROOT}/data/raw/{AREA}/photos/storeys.json'; return json.load(open(f)) if os.path.exists(f) else {}


def make(*_):
    out = {}
    for i, L in answers().items():
        r = judge(L)
        if not r: continue
        c = paint(r['style'], r.get('wall')); r.update({'col': c[1]} if c else {}, **({'look': c[0]} if c and c[0] else {})); out[i] = r
    note = "Read by pipeline/section/fronts.py on Mapillary's street photos (CC BY-SA 4.0, looked at only). wall: colour in the reader's words, col and look the nearest paint of the building kit; seen: month of the newest photo; cuts: photos that showed the house. What a person read (readings.json) wins."
    json.dump({'_': note, 'buildings': out}, open(f'{ROOT}/pipeline/{AREA}/fronts.json', 'w'), ensure_ascii=False, indent=0); print(len(out), 'houses read;', sum('col' in r for r in out.values()), 'with a colour;', dict(collections.Counter(r['style'] for r in out.values())))


def check(*_):
    R = json.load(open(f'{ROOT}/pipeline/{AREA}/readings.json'))['buildings']; own = own_storeys(); m, c, st, col = (collections.Counter() for _ in range(4)); S = json.load(open(f'{ROOT}/src/build/styles.json'))
    looks = open(f'{ROOT}/src/build/looks.ts').read(); wall = lambda r: re.findall(r"\['(#[0-9a-f]{6})'", looks.split(r['look'] + ':')[1].split('},\n')[0])[r['col']] if r.get('look') else S[r['style']]['palettes'][r['col']]['wall']
    for i, L in answers().items():
        if i not in R: continue
        a, b = R[i], judge(L) or {}; q = [a_.get('storeys') for _, a_ in L]; far = None
        if 'col' in a and b.get('wall'): u, v = lab(wall(a)), lab(shade(b['wall'])); far = round(((u[1] - v[1]) ** 2 + (u[2] - v[2]) ** 2) ** .5); col[far < 20] += 1
        print(i, '| person', a.get('lv'), a.get('style'), wall(a) if 'col' in a else '', '| height map', own.get(i), '| photos', q, b.get('style'), b.get('wall'), far)
        if a.get('lv') and own.get(i): m[own[i] - a['lv']] += 1
        if a.get('lv') and L[0][1].get('storeys'): c[int(L[0][1]['storeys']) - a['lv']] += 1
        if b.get('style'): st[b['style'] == a.get('style')] += 1
    print('storeys by the height map less those counted by a person:', sorted(m.items())); print('storeys by the reader less the person\'s:', sorted(c.items())); print('same kind of front:', dict(st)); print('hue within 20 of the person\'s:', dict(col))


if __name__ == '__main__': {'read': read, 'make': make, 'check': check}[sys.argv[2]](*sys.argv[3:])
