"""Writes boards.json: the boards of the training institutes round Aditya Enclave, for which Ameerpet is known all over the country.

BLOCKS: their fronts are boards from the first floor to the sixth (Mapillary 1553467206132873, 7 June 2026), most of them too bright or too slanted to read. The open list of places (Overture Maps, CDLA-Permissive-2.0) has the
institutes with block and flat: flat 412 is on the fourth floor. guess: the place along the wall (by the number of the flat), width and colours. SEEN: boards read on the photos themselves; guess there: the exact storey. No emblems: names in plain letters."""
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
    # The main road from Punjagutta to Ameerpet, south-western side: a drive of February 2026 that looks straight at it, places from the photo's own angles (+-1.5 m)
    ('s7368x1307', ((7372.0, 1300.0), (7362.0, 1302.0)), [(5.0, 'Punjagutta Traffic Police Station', 'amenity=police', 0, 7.0, 'blue white', '946571164959006')]),
    ('w356565185', ((7356.8, 1283.1), (7342.6, 1283.5)), [(7.0, 'Y2K Restaurant', 'amenity=restaurant', 1, 7.0, 'blue white', '946571164959006')]),
    ('v56656ea0dc', ((7285.8, 1138.4), (7282.6, 1131.7)), [(1.5, 'Key Maker', 'shop=locksmith', 1, 2.4, 'brown white', '952886197146844'), (3.7, 'JS Rubber Stamps', 'shop=copyshop', 0, 2.7, 'red yellow', '952886197146844')]),
    ('w417238335', ((7273.5, 1130.6), (7268.3, 1122.9)), [(4.5, 'Delhi Wala Sweet House', 'shop=confectionery', 0, 8.4, 'white red', '4155245461355420'), (4.5, 'Delhi Wala Sweet House', 'shop=confectionery', 2, 8.4, 'maroon white', '4155245461355420')]),
    ('w339702395', ((7041.2, 850.8), (7026.2, 839.6)), [(8.4, 'Airtel', 'shop=mobile_phone', 0, 3.8, 'red white', '1950102139209589'), (12.9, 'Hotel Kinara Grand', 'tourism=hotel', 2, 11.0, 'white red', '1950102139209589'), (12.4, 'Academically', 'amenity=college', 0, 3.6, 'teal white', '1950102139209589'), (16.4, 'Black Denim', 'shop=clothes', 0, 3.8, 'brown white', '1950102139209589')]),
    ('w632024799', ((7012.1, 836.6), (7004.4, 831.4)), [(4.5, 'Shri Narsingh Cloth Emporium', 'shop=clothes', 1, 8.4, 'black white', '890021530394913')]),
    ('w116397241', ((6909.2, 766.8), (6897.0, 758.3)), [(7.9, 'Taruni', 'shop=clothes', 0, 13.4, 'brown white', '1983890545883193'), (8.0, 'Hotel Sitara', 'tourism=hotel', 2, 13.2, 'yellow red', '1983890545883193'), (8.0, 'Sitara Residency', 'tourism=hotel', 4, 13.1, 'yellow red', '1983890545883193')]),
    ('w116397239', ((6899.6, 742.5), (6876.7, 726.0)), [(16.1, 'Chandana Brothers Shopping Mall', 'shop=clothes', 1, 9.4, 'black red', '2393774441044009'), (16.3, 'CBJ Gold Diamonds Silver', 'shop=jewelry', 3, 4.9, 'maroon white', '2393774441044009')]),
    ('w116397192', ((6846.2, 702.5), (6824.8, 680.1)), [(3.6, 'Vivo', 'shop=mobile_phone', 0, 6.5, 'blue white', '841588942266218'), (9.7, 'Big C', 'shop=mobile_phone', 0, 8.4, 'blue white', '841588942266218'), (25.8, 'Go Colors', 'shop=clothes', 0, 7.2, 'black white', '950193577669456')]),
    ('s6806x649', ((6811.1, 652.3), (6811.1, 644.7)), [(5.9, 'National Watch Electronics', 'shop=watches', 0, 2.6, 'brown white', '4839077592985623'), (3, 'Almas Watch Company', 'shop=watches', 0, 2, 'white black', '4839077592985623')]),
    ('w356565059', ((6806.4, 643.6), (6801.5, 637.7)), [(5.3, 'Arabian Mandi', 'amenity=restaurant', 1, 4.1, 'white red', '1870643046901140')]),
    ('w356565059', ((6806.4, 644.0), (6801.6, 638.0)), [(5.0, 'New Kings Footwear', 'shop=shoes', 0, 4.6, 'red white', '1870643046901140')]),
    ('w356565145', ((6799.2, 633.5), (6787.4, 619.2)), [(3.8, 'MH2 Fashions', 'shop=clothes', 0, 3.6, 'black white', '1870643046901140'), (7.0, 'Ameerpet Bawarchi', 'amenity=restaurant', 1, 2.7, 'white red', '1870643046901140'), (7.4, 'Style Planet Menz Wear', 'shop=clothes', 0, 3.4, 'black white', '932764852756431'), (12.4, 'Harsh Jewellers', 'shop=jewelry', 0, 6.2, 'cream brown', '932764852756431'), (16.9, 'Swadeshi Khadi Vastralaya', 'shop=clothes', 0, 2.6, 'black white', '662612523575432')]),
    ('w356565049', ((6784.4, 616.2), (6767.4, 595.5)), [(2.6, 'Maraheb Mandi', 'amenity=restaurant', 0, 4.7, 'red white', '769774772356467'), (6.9, 'Ramraj Cotton', 'shop=clothes', 1, 6.7, 'green yellow', '769774772356467'), (13.0, 'Bata', 'shop=shoes', 0, 4.2, 'white red', '769774772356467'), (22, 'Arabian Nights', 'amenity=restaurant', 2, 5.2, 'black white', '777044944878450'), (24.6, 'Maciv', 'shop=clothes', 0, 4, 'white orange', '777044944878450'), (20.4, 'Dress Ur Kidz', 'shop=clothes', 0, 3.9, 'brown yellow', '777044944878450')]),
    ('w356565287', ((6765.1, 596.1), (6751.2, 577.8)), [(9.3, 'Tulasi Silks', 'shop=clothes', 2, 6.3, 'red yellow', '777044944878450'), (9.3, 'Hotel Sai Residency', 'tourism=hotel', 1, 6.3, 'black white', '777044944878450'), (20.3, 'Hotel Lotus Grand', 'tourism=hotel', 2, 4.8, 'black white', '1456522462481225')]),
    ('v2107af5446', ((6754.1, 574.2), (6744.8, 563.2)), [(7.0, "Khadim's", 'shop=shoes', 1, 7.8, 'red white', '1456522462481225')]),
    ('w357310764', ((6728.7, 558.1), (6698.3, 518.3)), [(6.6, 'GR2Ads', 'office=advertising_agency', 2, 9.9, 'white blue', '1319801299960122'), (8.2, 'Next Level', 'shop=clothes', 0, 5.7, 'black white', '1319801299960122'), (13.5, 'Mahi Collections', 'shop=clothes', 0, 4.7, 'orange white', '1319801299960122'), (17.9, 'Asian Footwear', 'shop=shoes', 1, 3.9, 'blue white', '1319801299960122'), (17.9, 'Jyothi Footwear', 'shop=shoes', 0, 3.9, 'white orange', '1319801299960122'), (27.4, 'KNM Smile Dental Hospital', 'amenity=dentist', 2, 5.4, 'white blue', '937807388807033'), (27.4, 'Shree Guru Datta Blouse Centre', 'shop=clothes', 0, 4.9, 'black white', '937807388807033'), (32.5, 'JK 3000', 'shop=clothes', 0, 5.1, 'red white', '937807388807033'), (36.4, 'Celebrations Square', 'amenity=events_venue', 4, 5.9, 'blue yellow', '937807388807033'), (37.7, 'Eye n Vision Opticians', 'shop=optician', 0, 5.0, 'white brown', '937807388807033'), (42.5, 'Elisa Diagnostic Centre', 'amenity=doctors', 1, 3.7, 'blue white', '937807388807033'), (47.5, 'Chai Mahlmaa', 'amenity=cafe', 0, 3.2, 'black yellow', '2369329423495485'), (47.9, 'Foreign Exchange', 'office=financial', 2, 3.7, 'yellow white', '2369329423495485')]),
    ('w417507951', ((6694.0, 512.1), (6687.0, 499.1)), [(5.9, 'Balaji Mithai Bhandar', 'shop=confectionery', 0, 7.0, 'red yellow', '2369329423495485'), (7.7, 'FB Cakes', 'shop=bakery', 1, 10.4, 'red white', '2369329423495485'), (11.1, 'Eleven', 'shop=clothes', 0, 3.3, 'black pink', '2369329423495485')]),
    ('w417507951', ((6687.0, 499.1), (6675.1, 502.4)), [(4.0, 'American Tourister', 'shop=bag', 2, 2.5, 'red white', '1948132916094757'), (7.0, 'Safari', 'shop=bag', 0, 5.0, 'black white', '1948132916094757')]),
    ('w1136400461', ((6653.7, 453.4), (6650.7, 449.7)), [(0.9, 'Charvika Studio', 'shop=photo', 1, 1.6, 'yellow brown', '1487881762958276'), (1.7, '999 Fashion', 'shop=clothes', 1, 2.9, 'maroon white', '1487881762958276')]),
    ('w1136400461', ((6650.7, 449.7), (6640.3, 451.1)), [(6.7, 'AAPC Medical Coding Academy', 'amenity=college', 2, 7.1, 'yellow purple', '869616902570921')]),
    ('w1136400460', ((6637.2, 452.8), (6633.7, 453.7)), [(1.7, 'Sri Krishna Sai Food Court', 'amenity=restaurant', 0, 3.3, 'red yellow', '869616902570921')]),
    ('w357410811', ((6607.3, 432.8), (6581.9, 375.9)), [(3.0, 'Navya Dental', 'amenity=dentist', 1, 5.5, 'black white', '1984468075468345'), (24.4, 'Trends', 'shop=clothes', 1, 14.0, 'black white', '2290254351485425'), (36.3, 'Westside', 'shop=clothes', 2, 3.6, 'black white', '2290254351485425')]),
    ('w357310697', ((6599.6, 281.8), (6616.1, 273.9)), [(8.5, 'India Bazar', 'shop=clothes', 1, 14, 'white red', '609642742184133')]),
    ('w357310697', ((6588.9, 259.5), (6599.6, 281.8)), [(17, 'India Bazar', 'shop=clothes', 1, 7, 'white red', '951010870183117')]),
    ('vab33534aec', ((6621.9, 275.2), (6632.4, 272.7)), [(6, 'Om Sai Cement Traders', 'shop=hardware', 0, 6, 'white black', '609642742184133'), (7, 'RK Boys Hostel', 'tourism=hotel', 2, 5, 'yellow red', '609642742184133')]),
    ('w356480509', ((7738, 776), (7748, 732)), [(5, 'Ishan ENT Centre', 'amenity=clinic', 0, 7, 'white blue', '971742301539026'), (13, 'Vivekananda Hospital', 'amenity=hospital', 0, 8, 'blue white', '1333606627739039'), (12, 'SEW Infrastructure Ltd', 'office=company', 4, 12, 'black white', '971742301539026')]),
    ('w356480677', ((7725, 836), (7733, 796)), [(5, 'G. Pulla Reddy Sweets', 'shop=confectionery', 0, 8, 'yellow red', '1362677648368859'), (5, 'Axis Bank', 'amenity=bank', 1, 8, 'maroon white', '1362677648368859'), (31, 'Global Tree', 'office=educational_institution', 2, 8, 'white blue', '1362677648368859')]),
    ('w1124046737', ((7516.5, 1535.4), (7502.2, 1508.3)), [(26.6, 'The Raymond Shop', 'shop=clothes', 0, 7.6, 'red white', '911283898507770')]),
    ('w356535217', ((7485.6, 1488.1), (7483.3, 1472.5)), [(8.1, 'Akson Restaurant', 'amenity=restaurant', 1, 3.6, 'brown red', '879309158235459'), (8.5, 'Manyavar', 'shop=clothes', 0, 14.0, 'black white', '879309158235459')]),
    ('w646826665', ((7447.9, 1408.0), (7438.8, 1391.0)), [(3.1, 'Shareef Ice Depot', 'shop=ice_cream', 0, 5.5, 'white black', '2521228071613215'), (18, 'The Swayamvar', 'shop=clothes', 1, 2, 'brown white', '3432118126940589')])]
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
            x, z = along(wall, d); out.append(dict(id=house, x=x, z=z, name=name, kind=k, floor=floor, wide=wide, colors=col.split(), seen='2026-06' if photo[:4] in ('1553', '1519') else '2025-08' if photo[:4] in ('1492', '7537') else '2025-07' if photo[:4] == '6096' else '2025-06' if photo[:4] in ('9717', '1333', '1362') else '2024-10' if photo[:4] == '9510' else '2026-02', photo=photo, sure='yes')); have.add(name.lower())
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
