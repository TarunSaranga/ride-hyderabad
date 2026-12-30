"""House fronts of a section, read from street photos by a small open picture model that runs on this computer.

    data/.venv/bin/python pipeline/section/photos.py <area>                 cuts the fronts out of the photos (fronts.json and pictures under data/raw/<area>/photos/)
    <python with torch> pipeline/section/fronts.py <area> read [part/of]    reads them, six at once (HYD_TOGETHER), about 8 s a picture on four cores; goes on where it stopped; parts can run side by side
    <python with rapidocr> pipeline/section/fronts.py <area> words [part/of] a plain text reader looks at the same pictures, as a second witness for the boards
    data/.venv/bin/python pipeline/section/fronts.py <area> boards          -> pipeline/<area>/boards_read.json: boards that a second witness has too
    data/.venv/bin/python pipeline/section/fronts.py <area> make            (after boards) -> pipeline/<area>/fronts.json, which section/buildings.py takes after readings.json
                                                                            Then look at the houses beside their photos: "struck" in fronts.json takes out by id what a photo does not show
                                                                            and "struck" in boards.json ({id: [names]}) single boards that were misread;
                                                                            "right" there ({id: {as read: as it stands}}) puts a spelling right
    data/.venv/bin/python pipeline/section/fronts.py <area> check           how often the reading agrees with what a person read (readings.json, boards.json)

Only facts leave the photos: storeys, the colour of the wall, what kind of front it is, the words on shop boards. Pictures and cut-outs stay in data/raw. The model: Qwen3-VL-4B-Instruct
(Apache 2.0; torch, torchvision and transformers are needed for it alone, not for the game or the other steps). Run `read` alone on the computer, with OMP_NUM_THREADS=4 OMP_WAIT_POLICY=PASSIVE:
beside tests or a browser it takes many times as long."""
import collections, json, math, os, re, sys, time, unicodedata
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); sys.path.insert(0, f'{ROOT}/pipeline')
AREA = sys.argv[1]; os.environ['HYD_AREA'] = AREA; D = f'{ROOT}/data/raw/{AREA}/photos'; MODEL, MOST = os.environ.get('HYD_READER', 'Qwen/Qwen3-VL-4B-Instruct'), 768; TOGETHER = int(os.environ.get('HYD_TOGETHER', 6))
KIND = {'shops': ('shop', 'mixed_shop'), 'flats': ('apartments', 'apt_balcony'), 'house': ('house', 'house'), 'villa': ('house', 'villa'), 'office': ('office', 'office_small'), 'shed': None, 'site': None, 'wall': None, 'other': None}
ASK = '''The picture is cut from a street photo in Hyderabad, India. It should show the front of one building, in the middle. Answer with JSON only, no other words:
{"seen": how much of that building's front is really visible, 0 to 100,
 "hidden_by": "nothing" or "trees" or "vehicles" or "blur" or "other",
 "storeys": number of storeys with the ground floor counted, or null if its top or its floors cannot be seen,
 "wall": the main paint colour of its wall in one or two plain words, or null,
 "glass": how much of its front above the ground floor is glass, metal or smooth panels and not a painted wall, 0 to 100, or null,
 "kind": "shops" (shops at the bottom, anything above) or "flats" (block of flats) or "house" or "villa" or "office" or "shed" or "site" (unfinished) or "wall" (only a garden wall or fence) or "other",
 "boards": [words of each shop board that can really be read, as written, at most 6, no phone numbers or addresses]}'''


def clear(p):
    """Worth a look: the drive lies where its walls lie on our outlines (fit, see photos.py), and trees, cars and blur leave most of the front."""
    return p.get('fit', 1) >= .04 and p.get('hidden', 0) < .35 and p.get('green', 0) < .4 and p.get('sharp', 9) > 1.5


def pictures():
    F = json.load(open(f'{D}/fronts.json')); return [(i, n, p) for i, L in sorted(F.items()) if i != '_' for n, p in enumerate(q for q in L if clear(q))]


def mark(p): return f"{p['file']} {p.get('shift')}"      # the same photo cut anew after its drive was moved is another picture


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
    a, b = map(int, part.split('/')); old = [json.loads(l) for f in os.listdir(D) if f.startswith('answers.') for l in open(f'{D}/{f}')]; have = {r['cut'] for r in old}; saw = collections.Counter()
    def note(r): t = parse(r['text']) or {}; saw[r['id']] = max(saw[r['id']], t['seen'] if isinstance(t.get('seen'), (int, float)) else 0)
    for r in old: note(r)
    rank = lambda q: (q[1], q[2].get('hidden', 0) + q[2].get('green', 0)); todo = [q for k, q in enumerate(sorted(pictures(), key=rank)) if k % b == a - 1 and mark(q[2]) not in have]; print(len(todo), 'pictures to read,', len(have), 'read', flush=True)
    M = AutoModelForImageTextToText.from_pretrained(MODEL, dtype=torch.bfloat16).eval(); P = AutoProcessor.from_pretrained(MODEL); P.tokenizer.padding_side = 'left'; t0 = time.time(); k = 0
    with open(f'{D}/answers.{a}of{b}.jsonl', 'a') as f:
        while todo:      # several at once: every word of an answer goes through the whole model, which costs six pictures hardly more than one
            some = []
            while todo and len(some) < TOGETHER:
                i, n, p = todo.pop(0)
                if n and b == 1 and saw[i] < 30: continue      # its best picture showed only trees or a wall
                some.append((i, n, p))
            if not some: break
            x = P.apply_chat_template([[{'role': 'user', 'content': [{'type': 'image', 'image': front(p)}, {'type': 'text', 'text': ASK}]}] for i, n, p in some], tokenize=True, add_generation_prompt=True, return_dict=True, return_tensors='pt', processor_kwargs={'padding': True}); c = x['input_ids'].shape[1]
            with torch.inference_mode(): o = M.generate(**x, max_new_tokens=180, do_sample=False, repetition_penalty=1.03)
            for (i, n, p), y in zip(some, o): r = dict(id=i, n=n, cut=mark(p), text=P.decode(y[c:], skip_special_tokens=True)); note(r); f.write(json.dumps(r, ensure_ascii=False) + '\n')
            f.flush(); k += len(some); print(k, 'read,', round((time.time() - t0) / k, 1), 's each', flush=True)


def words(part='1/1'):
    """The lines of writing on the cut-outs with their places, by a plain text reader (RapidOCR, Apache 2.0): the second pair of eyes for the boards."""
    import numpy as np
    try: from rapidocr_onnxruntime import RapidOCR; R = RapidOCR(intra_op_num_threads=1, inter_op_num_threads=1); look = lambda im: R(im)[0] or []
    except ImportError:      # Python 3.13 has only the newer package, with the same model
        from rapidocr import RapidOCR; R = RapidOCR(params={'EngineConfig.onnxruntime.intra_op_num_threads': 1, 'EngineConfig.onnxruntime.inter_op_num_threads': 1, 'Global.log_level': 'warning'}); look = lambda im: (lambda r: zip(r.boxes, r.txts, r.scores) if r.txts else [])(R(im))
    said = {json.loads(l)['cut'] for f in os.listdir(D) if f.startswith('answers.') for l in open(f'{D}/{f}')}      # a picture that the model has not read needs no witness
    a, b = map(int, part.split('/')); have = {json.loads(l)['cut'] for f in os.listdir(D) if f.startswith('words.') for l in open(f'{D}/{f}')}; t0 = time.time(); todo = [q for k, q in enumerate(pictures()) if k % b == a - 1 and mark(q[2]) in said - have]
    from PIL import Image
    with open(f'{D}/words.{a}of{b}.jsonl', 'a') as f:
        for i, n, p in todo:
            im = Image.open(f"{D}/{p['file']}").convert('RGB'); k = min(2, 2000 / max(im.size)); r = look(np.asarray(im.resize((int(im.width * k), int(im.height * k)), Image.LANCZOS))[:, :, ::-1])
            f.write(json.dumps(dict(id=i, n=n, cut=mark(p), lines=[[round(min(q[0] for q in box) / k), round(min(q[1] for q in box) / k), round(max(q[0] for q in box) / k), round(max(q[1] for q in box) / k), t, round(float(c), 2)] for box, t, c in r]), ensure_ascii=False) + '\n'); f.flush()
    print(len(todo), 'pictures,', round(time.time() - t0), 's', flush=True)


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
            for l in open(f'{D}/{f}'): r = json.loads(l); A[r['cut']] = parse(r['text'])
    out = collections.defaultdict(list)
    for i, n, p in pictures():
        a = A.get(mark(p))
        if a and isinstance(a.get('seen'), (int, float)): out[i].append((p, a))
    return out


def judge(L, high=0):
    """What the cuts of one house say together: kind of front, colour of the wall. high: the floor of its highest board. Storeys stay with the height map: in Yousufguda the reader counted as a person did in 4 of 14 houses
    (hedges and cars hide the ground floor), the height map in 15 of 21 and never more than one off."""
    ok = [(p, a, a['seen'] / 100 * (1 - p.get('green', 0)) * (1 - p.get('hidden', 0) / 2)) for p, a in L if a['seen'] >= 30 and KIND.get(a.get('kind')) and a.get('hidden_by') != 'blur']
    if not ok: return None
    v, w = collections.Counter(), collections.Counter(); g = sum(q * min(100, a['glass']) for p, a, q in ok if a['kind'] in ('shops', 'office') and isinstance(a.get('glass'), (int, float))) / (sum(q for p, a, q in ok if a['kind'] in ('shops', 'office') and isinstance(a.get('glass'), (int, float))) or 1)
    for p, a, q in ok:
        v['shops' if a['kind'] in ('flats', 'house') and sum(isinstance(t, str) and not NOT.search(t) and len(squash(t)) > 3 for t in a.get('boards') or []) > 1 else a['kind']] += q      # two boards on it: there are shops, also where a hedge hides them
        if a.get('wall') and shade(a['wall']): w[a['wall'].lower()] += q * min(1, p.get('lit', 100) / 90)      # colours of dusk count less
    k = v.most_common(1)[0][0]; r = dict(zip(('use', 'style'), KIND['office' if k == 'shops' and (g >= 50 or high > 1) else k]))      # a glass front, or boards up to the second floor and higher: a commercial building
    if k == 'shops' and g >= 50: w = collections.Counter({c: n for c, n in w.items() if not re.search('red|orange|pink|purple|maroon', c)})      # on a glass front these are the colours of its boards
    if w: r['wall'] = w.most_common(1)[0][0]
    r['seen'] = max(p['date'] for p, a, q in ok)[:7]; r['cuts'] = len(ok); return r


NOT = re.compile(r'\b(?:parking|to-? ?let|for (?:sale|rent)|end of season|sale|discount|offer|go slow|side road|narrow road|ahead|one way|approved|available|chief guest|wash ?room|entrance|exit|welcome|admissions?|flats|vote|traffic|police|pollution|petrol|diesel)\b', re.I)      # road signs, notices, posters
RUDE = re.compile(r'\b(?:sex|sexy|porn|xxx|escorts?|nude|rape|cock|dick|shit|fuck)\b', re.I)      # surely misread
BRANDS = tuple((re.compile(rf'^(?:{w})\b', re.I), t) for w, t in (('exide|amaron|luminous', 'electronics'), ('honda|tvs|hero|bajaj|yamaha|suzuki', 'bikes'), ('mrf|ceat|bridgestone|jk tyre', 'tyres'), ('axis|hdfc|icici|sbi|canara|indusind|kotak', 'bank'), ('adidas|nike|puma|reebok', 'sports'), ('levi|raymond|peter england', 'clothes'), ('bata|skechers|woodland', 'shoes'), ('apollo', 'pharmacy'), ('domino|pizza|kfc|mcdonald|subway|burger', 'restaurant')))
PLAIN = ((re.compile(r'\b(?:fast foods?|food court)\b', re.I), 'tiffin'), (re.compile(r'\b(?:foods?|sweets?|snacks)\b', re.I), 'sweets'), (re.compile(r'\b(?:pan (?:shop|house|palace)|general|kirana|stores)\b', re.I), 'kirana'), (re.compile(r'\b(?:store|shop|needs?|world|emporium|enterprises|bazaa?r|novelties|corner|tent house|collection)\b', re.I), 'gifts'))      # guess: what a shop sells whose board says no more than this
squash = lambda t: re.sub('[^a-z0-9]', '', t.lower())


LOOSE = set('the new sri shri sree sai exclusive showroom store stores shop shops world house center centre services service hotel hyderabad jubilee hills yousufguda yusufguda road and of a in all city international private limited food foods palace point works bazar bazaar company group enterprises traders agencies professional photography print out legal types size sizes'.split())


def same(a, b):
    """How far two readings are of the same words, 0 to 1. One of them may be only part of a board, but then with a word that is its own: "Salon" is not Juice Salon, "Juice" may be."""
    import difflib, open_names
    near = lambda u, v: difflib.SequenceMatcher(None, u, v, autojunk=False).ratio(); r = near(squash(a), squash(b)) if squash(a) and squash(b) else 0
    own = lambda w: len(w) > 2 and w not in LOOSE and w not in open_names.PLACES and not any(q.fullmatch(w) for q, _ in open_names.SAYS)
    u, v = sorted((open_names.fold(a).split(), open_names.fold(b).split()), key=lambda t: sum(map(len, t))); loose = [w for w in u if own(w)]
    if loose and all(any(w == x or len(w) > 4 and near(w, x) > .8 for x in v) for w in u): r = max(r, .93)
    if loose and len(squash(''.join(u))) > 5 and ''.join(u) in ''.join(v): r = max(r, .93)      # the text reader drops spaces
    return r


def spelt(n):
    """Words painted in capitals, as they are written in a list; short ones and those without a vowel (TVS, MRF, HDFC) stay."""
    return ' '.join(w if not w.isupper() or len(re.sub('[^A-Z]', '', w)) < 4 and (len(n.split()) == 1 or not re.search('[AEIOUY]', w)) or not re.search('[AEIOUY]', w) else w.capitalize() for w in n.split())


def lexicon(names):
    """Puts a letter right that both readers may take for another ("Takshmi"): a word that no place in and round the section has becomes the one that several have, if it is nearly the same."""
    import difflib, open_names
    seen = collections.Counter(w for n in names for w in set(re.findall('[a-z]{5,}', n.lower()))); usual = [w for w, k in seen.items() if k > 2]
    def fix(m):
        w = m[0].lower()
        if len(w) < 6 or seen[w] or any(q.fullmatch(w) for q, _ in open_names.SAYS): return m[0]
        q = max(usual, key=lambda v: difflib.SequenceMatcher(None, w, v, autojunk=False).ratio(), default=''); return (q.capitalize() if m[0][0].isupper() else q) if difflib.SequenceMatcher(None, w, q, autojunk=False).ratio() >= .85 else m[0]
    return lambda n: re.sub('[A-Za-z]{6,}', fix, n)


def stacks(p, lines):
    """The text reader's lines on this wall, put together where they stand one below the other on one board: [(x0, y0, x1, y1, words, [lines])]."""
    out = []; m = p['px_per_m']
    for l in sorted((l for l in lines if p['x_left'] - m / 2 < (l[0] + l[2]) / 2 < p['x_right'] + m / 2), key=lambda l: l[1]):
        h = l[3] - l[1]; q = next((q for q in out if min(q[2], l[2]) - max(q[0], l[0]) > .5 * min(q[2] - q[0], l[2] - l[0]) and -h < l[1] - q[3] < .7 * h and .4 < h / (q[5][-1][3] - q[5][-1][1]) < 2.5), None)
        if q: q[:4] = min(q[0], l[0]), min(q[1], l[1]), max(q[2], l[2]), max(q[3], l[3]); q[4] += ' ' + l[4]; q[5].append(l)
        else: out.append([*l[:4], l[4], [l]])
    return out


def boards(*_):
    """Shop boards, each only if a second witness has it too: the plain text reader on the same picture, a photo of another day, or the open list of places near by, whose spelling is then taken.
    -> pipeline/<area>/boards_read.json, in the form of boards.json."""
    import open_names, geo, buildings_trades as trades
    known = open_names.quarters(); near = []; f = f'{geo.RAW}/ov_place.json'
    for q in map(json.loads, open(f)) if os.path.exists(f) else ():
        n, no = open_names.board((q.get('names') or {}).get('primary') or '-', known)
        if n and (q.get('confidence') or 0) > .3 and q.get('operating_status') in (None, 'open'): x, z = geo.ll2xz(*q['geom']['coordinates'][1::-1]); near.append((float(x), float(z), n, q))
    right = lexicon([q[2] for q in near]); g = f'{ROOT}/pipeline/{AREA}/boards.json'; hand = json.load(open(g)) if os.path.exists(g) else {}; struck, fixed, hand = hand.get('struck', {}), hand.get('right', {}), hand.get('boards', [])
    W = {r['cut']: r['lines'] for g in sorted(os.listdir(D)) if g.startswith('words.') for r in map(json.loads, open(f'{D}/{g}'))}; out, why = [], collections.Counter()
    for i, L in sorted(answers().items()):
        got = []
        for p, a in L:
            if not KIND.get(a.get('kind')) or a['seen'] < 30: continue      # a sign on a pole or a poster on a wall, not a front
            S = stacks(p, W.get(mark(p), [])); said = []
            for t in a.get('boards') or []:
                if not isinstance(t, str) or not re.search('[A-Za-z]{3}', t): continue
                t = ' '.join(re.sub(r'[^\x20-\x7e]', ' ', unicodedata.normalize('NFKD', t).replace('\u0301', '').replace('’', "'")).split()); k = next((k for k, q in enumerate(S) if max(same(t, q[4]), *(same(t, l[4]) for l in q[5])) >= .72), None)
                if said and k is not None and said[-1][1] == k and len(t.split()) < 3 and len(said[-1][0].split()) < 3: said[-1][0] += ' ' + t      # Sri / Venkateshwara / Wines
                else: said.append([t, k])
            for t, k in said:
                n, no = open_names.board(right(spelt(t)), known)
                if not n: why[no] += 1
                else: got.append((n, p, S[k] if k is not None else None))
            X, Z = (p['edge'][0] + p['edge'][2]) / 2, (p['edge'][1] + p['edge'][3]) / 2
            for k, q in enumerate(S):      # what only the text reader saw counts if the open list has it near by
                if k in [k for _, k in said]: continue
                got += [(n[2], p, q) for n in near if math.hypot(n[0] - X, n[1] - Z) < 60 and max(same(l, n[2]) for l in (q[4], *(l[4] for l in q[5])) if len(squash(l)) > 4 or l == q[4]) >= .8][:1]
        done, used = [], []
        for n, p, box in sorted(got, key=lambda g: (-bool(g[2]), -g[1].get('px_per_m', 0))):
            if any(same(n, d) >= .7 for d in done) or box is not None and any(box is u for u in used): continue
            x0, z0, x1, z1 = p['edge']; X, Z = (x0 + x1) / 2, (z0 + z1) / 2; there = [(same(n, q[2]) - math.hypot(q[0] - X, q[1] - Z) / 600, q) for q in near if math.hypot(q[0] - X, q[1] - Z) < 60]; best = max(there, key=lambda q: q[0], default=None)
            place = best[1] if best and same(n, best[1][2]) >= .8 else None; twice = any(same(n, m) >= .75 and q['photo'] != p['photo'] and q['date'] != p['date'] for m, q, _ in got)
            if not (place or box or twice): why['nobody else read it'] += 1; continue
            if NOT.search(n): why['a road sign or a notice'] += 1; continue
            if RUDE.search(n) or any(same(n, q) >= .8 for q in struck.get(i, ())): why['misread'] += 1; continue
            t = next((v for r, v in BRANDS if r.search(n)), None) or place and open_names.trade(place[3], place[2]) or open_names.trade({}, n) or next((v for r, v in PLAIN if r.search(n)), None)
            if not t: why['no trade in the words'] += 1; continue
            read_ = squash(' '.join(str(t) for _, a in L for t in a.get('boards') or [])) + ' ' + squash(' '.join(l[4] for q, _ in L for l in W.get(mark(q), [])))
            name = place[2] if place and (same(n, place[2]) >= .9 or sum(w in read_ for w in open_names.fold(place[2]).split()) >= .6 * len(place[2].split())) else n      # the list may say more than the board does
            name = fixed.get(i, {}).get(name, name)
            if name == n and all(w in LOOSE or w in open_names.PLACES or len(w) < 3 or any(q.fullmatch(w) for q, _ in open_names.SAYS) for w in open_names.fold(n).split()): why['no name of its own'] += 1; continue
            if any(same(name, d) >= .7 for d in done): continue
            if any(same(name, b['name']) >= .7 and (b.get('id') == i or math.hypot(b['x'] - X, b['z'] - Z) < 40) for b in hand): why['a person read it'] += 1; done.append(name); used.append(box); continue
            if trades.ADVERT.search(name): why['an advertisement'] += 1; continue
            q, w, h = .5, None, None
            if box: q = min(.97, max(.03, ((box[0] + box[2]) / 2 - p['x_left']) / max(1, p['x_right'] - p['x_left']))); w = min(9, max(1.6, (box[2] - box[0]) / p['px_per_m'] * 1.2)); h = (p['y_ground'] - (box[1] + box[3]) / 2) / p['px_per_m']
            floor = 0 if h is None or h < 6 else min(6, int((h - 2.6) / 3.2)); done.append(name); used.append(box)      # guess: the board of a ground floor hangs under 6 m (many stand on a plinth), storeys are 3.2 m
            out.append(dict(id=i, x=round(x0 + (x1 - x0) * q, 2), z=round(z0 + (z1 - z0) * q, 2), name=name, trade=t, floor=floor, **({'wide': round(w, 1)} if w else {}), seen=p['date'][:7], by=[k for k, v in (('text', box), ('twice', twice), ('list', place)) if v], sure='yes'))
    note = "Read by pipeline/section/fronts.py on Mapillary's street photos (CC BY-SA 4.0, looked at only). by: who else has these words: text, a second reader on the same picture; twice, a photo of another day; list, the open list of places. Boards read by a person (boards.json) win."
    json.dump({'_': note, 'boards': out}, open(f'{ROOT}/pipeline/{AREA}/boards_read.json', 'w'), ensure_ascii=False, indent=0); print(len(out), 'boards on', len({b['id'] for b in out}), 'houses; left out', dict(why))


def own_storeys():
    """Storeys of the bake without any reading from the street, if it was kept (photos/storeys.json: {id: storeys}, for the check only)."""
    f = f'{ROOT}/data/raw/{AREA}/photos/storeys.json'; return json.load(open(f)) if os.path.exists(f) else {}


def make(*_):
    f = f'{ROOT}/pipeline/{AREA}/boards_read.json'; high = collections.Counter(); out = {}
    for b in json.load(open(f))['boards'] if os.path.exists(f) else (): high[b['id']] = max(high[b['id']], b['floor'])
    g = f'{ROOT}/pipeline/{AREA}/fronts.json'; struck = json.load(open(g)).get('struck', []) if os.path.exists(g) else []
    for i, L in answers().items():
        r = judge(L, high[i])
        if not r or i in struck: continue
        c = paint(r['style'], r.get('wall')); r.update({'col': c[1]} if c else {}, **({'look': c[0]} if c and c[0] else {})); out[i] = r
    note = "Read by pipeline/section/fronts.py on Mapillary's street photos (CC BY-SA 4.0, looked at only). wall: colour in the reader's words, col and look the nearest paint of the building kit; seen: month of the newest photo; cuts: photos that showed the house. What a person read (readings.json) wins. struck: houses that a person took out, because their photos show something else; add ids by hand, they stay."
    json.dump({'_': note, **({'struck': struck} if struck else {}), 'buildings': out}, open(g, 'w'), ensure_ascii=False, indent=0); print(len(out), 'houses read;', sum('col' in r for r in out.values()), 'with a colour;', dict(collections.Counter(r['style'] for r in out.values())))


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


if __name__ == '__main__': {'read': read, 'words': words, 'make': make, 'boards': boards, 'check': check}[sys.argv[2]](*sys.argv[3:])
