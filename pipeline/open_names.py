"""Real names of shops from the open place list of Overture Maps (CDLA-Permissive-2.0, Apache-2.0 and CC0-1.0, see credits/buildings.json), for fronts that nobody has named on OpenStreetMap.

A name is shown only if all of this holds: Overture is at least 70 % sure that the place exists and it is not marked as closed; it is a trade with a front or a board; the point is its own and not
the middle of a quarter where dozens of places lie one on the other; the address does not name another part of the city; and the words are those of a board, not of a search engine or of a
person. Measured against OpenStreetMap over the whole city, three in four of these points lie within 30 m of the shop, half within 16 m: the right block, not always the right door."""
from collections import Counter, defaultdict
import json
import math
import os
import re
import unicodedata

import shapely

import buildings_trades as trades
import geo

SURE = .7
FAR = 2500          # metres: an address in a quarter that lies further off than this belongs to another place
# Words in a name say more about the trade than the category does ("Spectacular Furniture Studio" is listed as a cocktail bar). The last word that fits decides: a "Juice Lite Salon" is a salon.
SAYS = [(re.compile(rf'\b(?:{w})\b', re.I), t) for w, t in (
    ('atm', 'atm'), ('bank', 'bank'), ('blood ?bank', 'lab'), ('co-? ?working(?: (?:labs|space))?', 'office'), ('finance|finserv|muthoot|manappuram', 'bank'), ('batter(?:y|ies)|electronics?|electricals?|digital', 'electronics'), ('cement|hardwares?|plywoods?|steels?|sanitary(?: ?ware)?|electrical works', 'hardware'), ('paints?', 'paint'), ('tiles|marbles?|granites?', 'tiles'),
    ('kirana|general stores?|provisions?|rice|super ?bazaar|dairy|traders', 'kirana'), ('super ?markets?|hyper ?market|mart', 'supermarket'), ('furnitures?|mattress(?:es)?|sleepwell|sofas?', 'furniture'), ('interiors?|decors?|curtains|modulars?|furnishings?', 'interior'),
    ('salon|saloon|parlou?r|barbers?|unisex|hair ?dressers?|makeovers?|(?:make-? ?up|hair|beauty|nails?|lash)(?: (?:studio|bar|art|spa|lounge))?', 'salon'), ('spa|wellness', 'spa'), ('gym|fitness|yoga|cross ?fit', 'gym'), ('tyres?|tires?', 'tyres'), ('jewell?(?:er)?s?|jewell?ery|diamonds?|gold|pearls|watch(?:es)?', 'jewellery'), ('sarees?|silks|pattu', 'saree'),
    ('tailors?|boutique|blouse|stitching', 'tailor'), ('fashions?|garments?|mens ?wear|textiles?|dresses|collections?|clothing|readymades?', 'clothes'), ('shoes?|footwear|chappal', 'shoes'), ('mobiles?|cell ?point|cellular|vodafone|airtel|jio', 'mobile'), ('computers?|laptops?|systems', 'computer'),
    ('medicals?(?:(?: and| &)? general(?: stores?)?)?|pharmacy|medplus|medicos|chemists?|drugs?', 'pharmacy'), ('dental|dentist|orthodontic', 'dental'), ('diagnostics?|labs?|scans?|pathology', 'lab'), ('optic(?:al|als|ians?)|eye ?wear|lenskart', 'optician'), ('clinics?|polyclinic|physiotherapy', 'clinic'),
    ('tiffins?|udupi|idly|dosa', 'tiffin'), ('biryani|bawarchi|mandi|kitchen|restaurant|dhaba|family restaurant', 'biryani'), ('cafe|café|coffee', 'cafe'), ('chai|tea', 'tea'), ('bakery|bakers|cakes?', 'bakery'), ('sweets?|mithai', 'sweets'), ('juices?|shakes?', 'juice'), ('ice ?creams?|gelato', 'icecream'), ('bar|pub|brewery|brewing', 'bar'), ('wines?|liquors?', 'wine'),
    ('chicken|mutton|fish|meat', 'meat'), ('fruits?|vegetables', 'fruit'), ('xerox|printers?|printing|flex', 'print'), ('photos?(?:graphy)?(?: studio)?|digital studio|studio', 'photo'), ('books?|stationery|stationers|stationary', 'books'), ('gifts?|novelt(?:y|ies)|toys', 'gifts'), ('dry ?clean(?:ers|ing)?|laundry|tumbledry', 'laundry'),
    ('automobiles?|motors|detailing(?: studio)?|bike (?:servic(?:e|ing)|point)|garage|car care|servic(?:e|ing) (?:centre|center|point)', 'garage'), ('hostel|pg', 'hostel'), ('travels?|tours', 'travel'), ('couriers?|cargo|logistics', 'courier'), ('real ?estates?|realty|propert(?:y|ies)|infra|developers|constructions?', 'estate'),
    ('tuitions?|tutorials?|coaching|academy|institute|classes|training', 'tutor'), ('play ?school|preschool|kids|(?<!driving )schools?', 'preschool'), ('pets?|aquariums?', 'pets'), ('flowers?|florists?', 'florist'), ('sports', 'sports'))]
PHONE = re.compile(r'\b(?:vivo|iqoo|oppo|realme|oneplus|samsung|redmi|xiaomi|nokia|motorola|mobiles?)\b', re.I)
SAME = [{'atm', 'bank'}, trades.FOOD, {'clinic', 'dental', 'pharmacy', 'lab', 'optician'}, {'clothes', 'saree', 'tailor'}, {'kirana', 'supermarket', 'dairy', 'fruit'}, {'garage', 'bikes', 'cars', 'tyres'}, {'electronics', 'mobile', 'computer'}]
SEARCH = re.compile(r'^best\b|^top \d|\bnear me\b|\bservices? in\b|\b(?:dealers?|training|removal|installation|repair|consultants?|suppliers?|manufacturers?|agency|company|test|check-?up) in\b|insurance agent|\bagent ?:|\bfor (?:sale|rent)\b|home cleaning|packers|movers|escort|astrolog|call (?:us|now)|www\.|https?:|\.com\b|@|\boffice of\b|offsite|web ?services|app development|surgeon|metro station|tuition classes|\w near \w', re.I)
DOCTOR = re.compile(r'^\W*(?:dr|prof|adv|ca)\b\.?', re.I)
PRACTICE = re.compile(r'clinic|hospital|dental|centre|center|care|nursing|diagnostic|lab|pharmacy|studio|institute|associates|sons?\b|chamber', re.I)
FIRM = re.compile(r'[\s,]*(?:\(?\b(?:pvt|private|p)\b\.?\)?\s*)?\b(?:ltd|limited|llp)\b\.?.*$', re.I)
COMMON = set('sk shaik shaikh sheikh khaja mohammed mohammad mohd md syed abdul ahmed khan begum fatima ali hussain imran irfan sai krishna kumar reddy rao raju ramesh suresh mahesh naresh rajesh ganesh venkat venkata srinivas srinivasa ravi anil sunil vijay ajay sanjay santosh prasad lakshmi laxmi rani devi kiran swathi priya anjali kavitha sunitha harish praveen naveen pavan rahul rohit sharma varma verma gupta singh naidu chowdary goud yadav naik teja charan bhanu chandra sekhar shekhar murthy babu anand arjun satish mahmood saleem nagaraju'.split())       # guess: first and family names usual here
PLACES = {'hyderabad', 'secunderabad', 'telangana', 'india', 'hyd', 'ts', 'kompally'}
FLOOR = [(re.compile(r'\b(?:ground|gr) ?(?:floor|flr)\b|\bshop no\b', re.I), '0'), (re.compile(r'\bfirst floor\b|\b1 ?st (?:floor|flr)\b', re.I), '1'), (re.compile(r'\bsecond floor\b|\b2 ?nd (?:floor|flr)\b', re.I), '2'), (re.compile(r'\bthird floor\b|\b3 ?rd (?:floor|flr)\b', re.I), '3')]
UPPER = re.compile(r'\b(\d{1,2}) ?th (?:floor|flr)\b', re.I)


def fold(s): return ' '.join(re.findall(r'[a-z0-9]+', unicodedata.normalize('NFKD', s).encode('ascii', 'ignore').decode().lower()))


def quarters():
    """{name: [(x, z)]} of the quarters, villages and towns in and round the city (OpenStreetMap, by way of Overture)."""
    f, out = f'{geo.RAW}/ov_division.json', defaultdict(list)
    if os.path.exists(f):
        for l in open(f):
            p = json.loads(l); n = fold((p.get('names') or {}).get('primary') or '')
            if len(n) < 5 or p.get('subtype') in ('country', 'region', 'county') or n in PLACES: continue
            x, z = geo.ll2xz(*p['geom']['coordinates'][1::-1])
            for k in {n, n.replace(' ', '')}: out[k].append((float(x), float(z)))      # Lakdi ka Pul, Lakdikapul
    return out


def elsewhere(address, x, z, known):
    """The quarter an address names, if none of the quarters in it is near the point."""
    a = f' {fold(address)} '; found = None
    for n, at in known.items():
        if f' {n} ' not in a: continue
        if min(math.hypot(x-u, z-v) for u, v in at) < FAR: return None
        found = found or n
    return found


def board(name, known):
    """The words of a place as they would stand on its board, or (None, reason). Only what follows the name is cut off: a branch, a quarter, a legal form, a slogan."""
    n = ' '.join(re.sub('[®™©]', ' ', unicodedata.normalize('NFC', name)).split())
    if SEARCH.search(n): return None, 'words for a search engine'
    n = re.split(r'\s?[|•·]\s?|\s[-–—]\s|\s?\(', n)[0].strip(' ,.-|')
    parts = [q.strip() for q in n.split(',')]
    while len(parts) > 1 and (fold(parts[-1]) in known or set(fold(parts[-1]).split()) <= PLACES): parts.pop()
    n = ', '.join(parts); n = FIRM.sub('', n).strip(' ,.-')
    m = re.match(r'(.*\S)\s+(?:in|at)\s+(.+)$', n)
    if m and (fold(m[2]) in known or set(fold(m[2]).split()) & PLACES): n = m[1]
    w = n.split()                                             # "Levi's Jubilee Hills", but not "Coffee Sangam": what is left must still be a name
    bare = lambda l: len(l) == 1 and any(r.fullmatch(l[0]) for r, _ in SAYS)
    if len(w) > 1 and w[-1].lower() == 'branch': w.pop()
    for k in (3, 2, 1):
        if len(w) > k and fold(' '.join(w[-k:])) in known and not bare(w[:-k]): w = w[:-k]; break
    while len(w) > 1 and fold(w[-1]) in PLACES and w[-2].lower() not in ('of', 'the') and not bare(w[:-1]): w.pop()
    n = ' '.join(w).strip(' ,.-"\'')
    if len(fold(n)) < 2 and not re.search('[\u0c00-\u0c7f]', n): return None, 'no name left'
    if fold(n) in known or set(fold(n).split()) <= PLACES: return None, 'only the name of a quarter'
    if re.search('[^\u0000-\u024f\u0c00-\u0c7f\u2010-\u2027]', n): return None, 'letters the boards do not have'
    if len(n) > 40 or len(n.split()) > 6: return None, 'too long for a board'
    f = fold(n).split()
    if len(f) > 3 and max(Counter(f).values()) > 1: return None, 'words for a search engine'
    if re.search(r'\d{6,}', n): return None, 'a number'
    if re.search(r'\b(?:flyover|underpass|bus (?:stop|stand))$', n, re.I): return None, 'a place, not a shop'
    if DOCTOR.match(n) and not PRACTICE.search(n) or len(f) > 1 and set(f) <= COMMON: return None, 'only a person named'
    return n, None


def trade(p, name):
    listed, vague = trades.of_overture(p), (p.get('taxonomy') or {}).get('primary') in ('shopping', 'lodging')       # a shop of some kind: nobody knows which
    if p.get('basic_category') in trades.WHOLE: return None
    said = [(m.end(), m.end()-m.start(), t, m[0].lower()) for r, t in SAYS for m in r.finditer(name)]      # of two that end together the longer one: a nail bar is no bar
    said = [q for q in said if q[3] not in ('studio', 'labs') or len(said) == 1 and not listed]             # a studio may be anything, and labs often write software
    if not said: return None if vague else listed
    if max(said)[3] in ('school', 'schools') and not listed: return None                                   # a whole school is no shop
    said = max(said)[2]
    if said == 'garage' and PHONE.search(name): said = 'mobile'                                            # a service centre for telephones
    return listed if listed and not vague and alike(said, listed) and said not in ('tailor', 'atm', 'cafe') else said


def level(address):
    m = UPPER.search(address)
    return m[1] if m else next((v for r, v in FLOOR if r.search(address)), None)


def one(a, b):
    """Zero 40, Zero40 Brewing; Chef's Bakers, Chef Bakers"""
    a, b = sorted((''.join(w.rstrip('s') for w in fold(n).split()) for n in (a, b)), key=len); return len(a) > 4 and b.startswith(a)


def alike(a, b): return a == b or any(a in s and b in s for s in SAME)


def crowds():
    """The points on which more than two places of the open list lie: the middle of a quarter or of a street, not the places."""
    f = f'{geo.RAW}/ov_place.json'
    return {q for q, n in Counter(tuple(round(v, 5) for v in json.loads(l)['geom']['coordinates']) for l in open(f)).items() if n > 2} if os.path.exists(f) else set()


def places(named=(), why=None):
    """More of what bake_buildings.named_places() gives: [dict(id, x, z, trade, name, te, level, w, open)], without what `named` has already. `why` learns what became of each."""
    f, why = f'{geo.RAW}/ov_place.json', {} if why is None else why
    if not os.path.exists(f): return []
    P, known, out = [json.loads(l) for l in open(f)], quarters(), []
    XZ = [tuple(float(v) for v in geo.ll2xz(*p['geom']['coordinates'][1::-1])) for p in P]; pin = lambda p: re.sub(r'\s', '', (p.get('addresses') or [{}])[0].get('postcode') or ''); tree = shapely.STRtree(shapely.points(XZ))
    def foreign(p, x, z):
        """Is its postcode one that nobody round it has?"""
        return bool(pin(p)) and sum(pin(P[i]) == pin(p) for i in tree.query(shapely.Point(x, z), predicate='dwithin', distance=700)) < 3
    spot = lambda p: tuple(round(v, 5) for v in p['geom']['coordinates'])
    crowd = Counter(map(spot, P))
    for p in sorted(P, key=lambda p: (-(p.get('confidence') or 0), p['id'])):
        i, n, a = 'ov:'+p['id'], (p.get('names') or {}).get('primary') or '', ' '.join(filter(None, ((p.get('addresses') or [{}])[0].get(k) for k in ('freeform', 'locality'))))
        x, z = (float(v) for v in geo.ll2xz(*p['geom']['coordinates'][1::-1]))
        if not (geo.PX0 < x < geo.PX1 and geo.PZ0 < z < geo.PZ1): continue
        if (p.get('confidence') or 0) < SURE: why[i] = 'open list: not sure enough'; continue
        if p.get('operating_status') not in (None, 'open'): why[i] = 'open list: closed'; continue
        if crowd[spot(p)] > 2: why[i] = 'open list: one point for many places'; continue
        off = elsewhere(n, x, z, known) or elsewhere(a, x, z, known) or foreign(p, x, z) and 'postcode'
        if off: why[i] = 'open list: its address is elsewhere ('+off+')'; continue
        n, no = board(n, known)
        if not n: why[i] = 'open list: '+no; continue
        if trades.MERGED.search(n) or trades.ADVERT.search(n) or trades.TYPO_WORDS.search(n): why[i] = 'open list: name not fit for a board'; continue
        t = trade(p, n)
        if not t: why[i] = 'open list: not a shop'; continue
        w = trades.words(n)
        twin = next((q for q in [*named, *out] if math.hypot(x-q['x'], z-q['z']) < (200 if w == q['w'] else 90) and (w <= q['w'] or q['w'] <= w or one(n, q['name'])) and alike(t, q['trade'])), None)      # these points are off by up to 60 m
        if twin: why[i] = f"open list: there already ({twin['name']})"; continue
        l = level(a); out.append(dict(id=i, x=x, z=z, trade=t, name=n, te=None, level=l, w=w, open=True, **({'wide': 3.2} if l and l != '0' else {})))      # guess: a business upstairs hangs out a board of this width
    return out
