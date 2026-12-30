"""Writes boards.json: the boards of the training institutes round Aditya Enclave, for which Ameerpet is known all over the country.

BLOCKS: their fronts are boards from the first floor to the sixth (Mapillary 1553467206132873, 7 June 2026), most of them too bright or too slanted to read. The open list of places (Overture Maps, CDLA-Permissive-2.0) has the
institutes with block and flat: flat 412 is on the fourth floor. guess: the place along the wall (by the number of the flat), width and colours. SEEN: boards read on the photos themselves; guess there: the exact storey."""
import json
import re
import zlib
from pathlib import Path
HERE = Path(__file__).resolve().parent
RAW = HERE.parents[1] / 'data/raw/ameerpet/ov_place.json'
#: block: (house, its walls to the street as (from, to), the words of its address)
BLOCKS = {'Nilgiri': ('w233493254', [((6634., 132.2), (6556.5, 141.9))], r'n[ie]+l[aei]?g[ie]ri'), 'Annapurna': ('w233493253', [((6537.3, 144.3), (6520.1, 156.1)), ((6520.1, 156.1), (6573., 234.5))], r'ann?ap(?:u|oo)rn')}
PAINT = [('white', 'blue'), ('yellow', 'red'), ('white', 'red'), ('red', 'white'), ('yellow', 'black'), ('blue', 'white'), ('white', 'blue'), ('teal', 'white'), ('white', 'red'), ('green', 'white')]
#: What is no name of a business, a person's name, or a line for search engines
NO = re.compile(r'^(visualpath tech|Dr|Mr|Mrs)\b|gate no|album|^(technologies|microsoft|apec|orien|logitech.*|punjab.*|computer amc.*|aws, azure.*|mba .*|sap training|.* near .*)$', re.I)
SEEN = [  # house, wall from the left to the right as seen from the street, metres from the left, words, kind, floor, width, colours, photo
    ('w357342522', ((6607.4, 110.1), (6627.5, 108.6)), [(2.4, 'Lenovo', 'shop=computer', 0, 4.4, 'red white', '1492064458600467'), (4.6, 'Linux DevOps AWS Terraform', 'amenity=college', 2, 7, 'blue white', '1492064458600467'),
        (13.4, 'DevOps Linux Azure', 'amenity=college', 2, 5, 'blue white', '1492064458600467'), (4.2, 'Salesforce CRM Generative AI', 'amenity=college', 1, 5.4, 'yellow red', '1553467206132873'),
        (10.6, 'Capital Info Solutions', 'amenity=college', 1, 5.4, 'yellow brown', '1492064458600467'), (16.6, 'Ramdev Stationers', 'shop=stationery', 1, 6.4, 'yellow green', '1492064458600467')]),
    ('w357342355', ((6581.1, 109.2), (6591.8, 110.5)), [(4.6, 'Dell Exclusive Store', 'shop=computer', 1, 6, 'blue white', '1519011503098521')]),
    ('w357342355', ((6572.5, 120.3), (6579.7, 121.1)), [(3.6, 'Acer Mall', 'shop=computer', 0, 6.4, 'black white', '753770924107785')]),
    ('w357342355', ((6579.7, 121.1), (6581.1, 109.2)), [(3.4, 'Online IT Certifications', 'amenity=college', 2, 5.6, 'red white', '753770924107785'), (9, 'Tealogy Cafe', 'amenity=cafe', 0, 3, 'white red', '1519011503098521'), (8.6, 'Shiva Computers', 'amenity=college', 1, 4.4, 'yellow red', '753770924107785'), (3.4, 'Infocus Technologies', 'amenity=college', 3, 5, 'white black', '1519011503098521')]),
    ('w1124046739', ((6568.2, 118.4), (6569.9, 105.1)), [(4, 'SAP FICO MM Basis ABAP', 'amenity=college', 1, 6, 'teal white', '753770924107785')]),
    ('w233493254', ((6634., 132.2), (6556.5, 141.9)), [(24, 'Infologic', 'amenity=college', 1, 7.5, 'yellow red', '1553467206132873'), (14, 'Acharya', 'amenity=college', 1, 5, 'white black', '1553467206132873'), (15, 'Route Point', 'amenity=college', 5, 5, 'white black', '1553467206132873')]),
    ('w234426625', ((6709.9, 79.8), (6688.6, 83.9)), [])]
def short(n):
    """The words of a board: without the line for search engines behind it and without the name of the place."""
    n = re.split(r'\s*[|:✅(]\s*|\s+[-–]\s+|-(?=[A-Z][a-z]+ (?:Trai|Lap|Mac))', n)[0]; n = re.sub(r"\b(in |at )?(Ameerpet|Hyderabad|Hyd)\b|\b(Pvt\.?|Private|PrivateLimited|Limited|Ltd\.?|Institute In)\b", '', n, flags=re.I); n = re.sub(r'\s+', ' ', n).strip(' ,.-'); return n.split('-')[0].strip().replace('Ssit', 'SSIT') if len(n) > 26 or n.startswith('Ssit') else n
def kind(n):
    for w, k in (('comput|laptop|electronics|epson|hp world|vishal|peripher|lenovo', 'shop=computer'), ('mobile', 'shop=mobile_phone'), ('jewel', 'shop=jewelry'), ('travel', 'shop=travel_agency'), ('restaurant', 'amenity=restaurant'), ('tattoo', 'shop=tattoo'), ('interior|developer|estate|infra', 'office=estate_agent'), ('digitals|album|print', 'shop=copyshop')):
        if re.search(w, n, re.I): return k
    return 'amenity=college'
def upstairs(address):
    """(floor, flat) from 'Flat 412, 4th Floor'; None without either."""
    f = re.search(r'\b([1-6])\s*(?:st|nd|rd|th)[ ,]*fl', address, re.I); q = re.search(r'\b([1-6])(\d\d)\b(?!\d)', re.sub(r'5000\d\d|7-1-\d+\S*|pillar\S* no\S*\s*\w?\d+', '', address, flags=re.I)); g = re.search(r'ground|\bGF\b', address, re.I)
    return (int(q[1]), int(q[2])) if q and (not f or f[1] == q[1]) else (int(f[1]), 50) if f else (0, 0) if g else None
def along(w, d):
    (a, b), (c, e) = w; n = ((c - a) ** 2 + (e - b) ** 2) ** .5; t = min(max(d / n, .02), .98); return round(a + (c - a) * t, 1), round(b + (e - b) * t, 1)
def main():
    out, have, pair = [], set(), set()
    for house, wall, L in SEEN:
        for d, name, k, floor, wide, col, photo in L:
            x, z = along(wall, d); out.append(dict(id=house, x=x, z=z, name=name, kind=k, floor=floor, wide=wide, colors=col.split(), seen='2026-06' if photo[:4] in ('1553', '1519') else '2025-08', photo=photo, sure='yes')); have.add(name.lower())
    other = '|'.join(w for _, _, w in BLOCKS.values()); P = [json.loads(q) for q in RAW.read_text().splitlines() if q.strip()]
    for block, (house, walls, words) in BLOCKS.items():
        L = {}
        for p in sorted(P, key=lambda p: -(p['confidence'] or 0)):
            a, n = (p['addresses'] or [{}])[0].get('freeform') or '', short((p['names'] or {}).get('primary') or ''); u = upstairs(a); w = ' '.join(n.lower().split()[:2])
            m = re.search(other, a, re.I)      # the block that the address names first
            if not m or not re.fullmatch(words, m[0], re.I) or not re.search(r'enclave|encalve|block|bloack', a, re.I) or not u or u[0] < 1 or (p['confidence'] or 0) < .5 or not 3 < len(n) < 34 or NO.search(n) or n.lower() in have or w in pair: continue
            have.add(n.lower()); pair.add(w); L.setdefault(u[0], []).append((u[1], n))
        size = [((w[1][0] - w[0][0]) ** 2 + (w[1][1] - w[0][1]) ** 2) ** .5 for w in walls]
        for floor, names in sorted(L.items()):
            names.sort(); total = sum(size)
            for i, (_, n) in enumerate(names):
                d = (i + .5) * total / len(names); w = 0 if d < size[0] else 1; x, z = along(walls[w], d - w * size[0]); q = zlib.crc32(n.encode()); out.append(dict(id=house, x=x, z=z, name=n, kind=kind(n), floor=floor, wide=round(min(9, max(5, total / len(names) * .8, 2.2 + len(n) * .22)), 1), colors=list(PAINT[q % len(PAINT)]), source='Overture Maps, address', sure='yes'))
        print(block, {k: len(v) for k, v in sorted(L.items())}, [n for v in L.values() for _, n in v])
    (HERE / 'boards.json').write_text(json.dumps({'_': 'Written by enclave.py, which says where every board comes from. `photo`: number of the Mapillary photo (CC BY-SA 4.0, looked at only) on which it was read; `source`: from the open list of places.', 'boards': out}, ensure_ascii=False, indent=0) + '\n'); print(len(out), 'boards')
if __name__ == '__main__': main()
