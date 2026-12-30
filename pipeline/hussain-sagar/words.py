"""Letters on plaques and gates of this section as closed outlines, for the models; needs what tools/metro-names.py needs.

    python pipeline/hussain-sagar/words.py <folder with the unpacked fonts>        -> src/landmarks/tank-bund/words.json and src/landmarks/secretariat/words.json

The names on the statues are those on their plaques (street photos of 22 August 2025); for the two without a legible plaque, Mahbub Ali Khan's spelling is from the photo of its back sign and Yerrapragada's is a guess."""
import glob, importlib.util, json, sys
from pathlib import Path
import shapely
ROOT = Path(__file__).resolve().parents[2]; s = importlib.util.spec_from_file_location('names', ROOT / 'tools/metro-names.py'); N = importlib.util.module_from_spec(s); s.loader.exec_module(N)
FONT = {'te': 'noto-sans-telugu-telugu-600', 'en': 'overpass-latin-700', 'ur': 'noto-naskh-arabic-arabic-700', 'hi': 'noto-sans-devanagari-devanagari-600', 'nasta': 'noto-nastaliq-urdu-arabic-700'}
STATUES = dict(bheem='కుమరం భీమ్', rudrama='రుద్రమదేవి', mahbub='మహబూబ్ ఆలీఖాన్', radhakrishnan='సర్వేపల్లి/రాధాకృష్ణన్', reddy='సర్ సి.ఆర్. రెడ్డి', gurajada='గురజాడ అప్పారావు', raghava='బళ్ళారి రాఘవ', alluri='అల్లూరి/సీతారామరాజు', cotton='సర్ ఆర్థర్ కాటన్',
    tripuraneni='త్రిపురనేని/రామస్వామి చౌదరి', venkayya='పింగళి వెంకయ్య', veeresalingam='కందుకూరి/వీరేశలింగం', makhdoom='మఖ్దూం/మొహియుద్దీన్', suravaram='సురవరం/ప్రతాపరెడ్డి', jashuva='గుర్రం జాషువా', mutnuri='ముట్నూరి కృష్ణారావు', srisri='శ్రీ శ్రీ',
    raghupathi='రఘుపతి వెంకటరత్నం/నాయుడు', tyagayya='త్యాగయ్య', ramadasu='రామదాసు', krishnadevaraya='శ్రీకృష్ణదేవరాయలు', kshetrayya='క్షేత్రయ్య', veerabrahmendra='పోతులూరి/వీరబ్రహ్మం', brahmanaidu='బ్రహ్మనాయుడు', molla='మొల్ల', tanisha='తానీషా', siddhendra='సిద్ధేంద్రయోగి',
    vemana='వేమన', potana='పోతనామాత్యుడు', annamayya='అన్నమయ్య', yerrapragada='ఎర్రాప్రగడ', tikkana='తిక్కన సోమయాజి', nannayya='నన్నయ్య', shalivahana='శాలివాహనుడు')
GATE = dict(te='డా. బి.ఆర్. అంబేడ్కర్ తెలంగాణ రాష్ట్ర సచివాలయం', en='Dr. B.R. AMBEDKAR', en2='TELANGANA STATE SECRETARIAT', ur='ڈاکٹر بی۔آر۔ امبیڈکر', ur2='دفاتر معتمدی تلنگانہ')

PRASADS = dict(en='PRASADS', te='ప్రసాద్స్', hi='प्रसाद्स')      # on the front of the cinema, plain letters (Wikimedia Commons, Prasada Imax, Hyderabad)
# The yellow boards of the four railway stations. Telugu, English and Urdu as OpenStreetMap writes them (nodes 289582025, 289582401, 893170355, 12231561141); guess: Hindi, written by sound
RAIL = {'khairatabad-rail': dict(khairatabad=dict(te='ఖైరతాబాద్', hi='ख़ैरताबाद', en='KHAIRATABAD', ur='خیرت آباد'), necklace=dict(te='నెక్లెస్ రోడ్డు', hi='नेकलेस रोड', en='NECKLACE ROAD', ur='نکلیس روڈ')),
    'hussain-sagar-rail': dict(sanjeevaiah=dict(te='సంజీవయ్య పార్క్', hi='संजीवय्या पार्क', en='SANJEEVAIAH PARK', ur='سنجیویا پارک'), james=dict(te='జేమ్స్ స్ట్రీట్', hi='जेम्स स्ट्रीट', en='JAMES STREET', ur='جیمز اسٹریٹ'))}


def thin(w, by):
    """Fewer corners: the letters on a plaque are 15 cm high, 9 thousandths of that are 1.3 mm."""
    w['g'] = [[[round(v) for q in list(shapely.LinearRing(list(zip(l[::2], l[1::2]))).simplify(by).coords)[:-1] for v in q] for l in g] for g in w['g']]; return w


def main(fonts):
    f = {k: glob.glob(f'{fonts}/**/{v}-normal.woff2', recursive=True)[0] for k, v in FONT.items()}
    L = lambda lang, text: json.loads(N.word(f[lang], text).replace('{ w:', '{"w":').replace(', h:', ',"h":').replace(', b:', ',"b":').replace(', g:', ',"g":'))
    for name, words in (('tank-bund', {k: [thin(L('te', t), 9.) for t in v.split('/')] for k, v in STATUES.items()}), ('secretariat', {k: thin(L(k[:2], v), 5.) for k, v in GATE.items()}), ('prasads-imax', {k: thin(L(k, v), 4.) for k, v in PRASADS.items()}), *((d, {n: {k: thin(L('nasta' if k == 'ur' else k, v), 4.) for k, v in w.items()} for n, w in S.items()}) for d, S in RAIL.items())):
        p = ROOT / 'src/landmarks' / name / 'words.json'; p.parent.mkdir(exist_ok=True); p.write_text(json.dumps(words, separators=(',', ':')) + '\n'); print(p, p.stat().st_size)


if __name__ == '__main__': main(sys.argv[1])
