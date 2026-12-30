"""Names on the yellow boards of the three railway stations and words on the houses of Sanat Nagar station, as shapes for src/landmarks/sanathnagar-rail.
Spelling: English as OpenStreetMap writes the stations (nodes 5186129525, 2528193014, 343319245), Telugu of the hospital and Urdu of Fateh Nagar too; guess: the other Telugu, Hindi and Urdu lines, no picture of a board was found.
TEA STALL, CREW BOOKING LOBBY and TOILETS stand on the houses (KartaView 564590786, 564590806).
Only to be run when a word changes: python pipeline/sanathnagar/words.py <folder with the fonts that tools/metro-names.py names>"""
import importlib.util, json, re, sys, glob
from pathlib import Path
ROOT = Path(__file__).resolve().parents[2]; spec = importlib.util.spec_from_file_location('names', ROOT / 'tools/metro-names.py'); names = importlib.util.module_from_spec(spec); spec.loader.exec_module(names)
FONT = {'te': 'noto-sans-telugu-telugu-600', 'hi': 'noto-sans-devanagari-devanagari-600', 'en': 'overpass-latin-700', 'ur': 'noto-nastaliq-urdu-arabic-700'}
WORDS = {'sanat': dict(te='సనత్ నగర్', hi='सनत नगर', en='SANAT NAGAR', ur='صنعت نگر'), 'fateh': dict(te='ఫతే నగర్', hi='फतेह नगर', en='FATEH NAGAR', ur='فتح نگر'),
         'nature': dict(te='ప్రకృతి చికిత్సాలయం', hi='प्राकृतिक चिकित्सालय', en='NATURE CURE HOSPITAL', ur='نیچر کیور ہسپتال'), 'signs': dict(en='TEA STALL'), 'crew': dict(en='CREW BOOKING LOBBY'), 'toilets': dict(en='TOILETS')}
if __name__ == '__main__':
    out = {n: {k: json.loads(re.sub(r'(\w+):', r'"\1":', names.word(glob.glob(f'{sys.argv[1]}/**/{FONT[k]}-normal.woff2', recursive=True)[0], w))) for k, w in W.items()} for n, W in WORDS.items()}
    (ROOT / 'src/landmarks/sanathnagar-rail/words.json').write_text(json.dumps(out, separators=(',', ':')) + '\n'); print({n: {k: v['w'] for k, v in W.items()} for n, W in out.items()})
