"""The name on the yellow boards of Bharat Nagar's railway station (MMTS) as shapes for src/landmarks/moosapet-rail.
Spelling: as on the boards of the metro station of the same name beside it, read from photos; guess: that the railway writes it the same way.
Only to be run when a word changes: python pipeline/moosapet/words.py <folder with the fonts that tools/metro-names.py names>"""
import importlib.util, json, re, sys, glob
from pathlib import Path
ROOT = Path(__file__).resolve().parents[2]; spec = importlib.util.spec_from_file_location('names', ROOT / 'tools/metro-names.py'); names = importlib.util.module_from_spec(spec); spec.loader.exec_module(names)
WORDS = {'te': ('noto-sans-telugu-telugu-600', 'భరత్ నగర్'), 'hi': ('noto-sans-devanagari-devanagari-600', 'भरत नगर'), 'en': ('overpass-latin-700', 'BHARAT NAGAR'), 'ur': ('noto-nastaliq-urdu-arabic-700', 'بھرت نگر')}
if __name__ == '__main__':
    out = {k: json.loads(re.sub(r'(\w+):', r'"\1":', names.word(glob.glob(f'{sys.argv[1]}/**/{f}-normal.woff2', recursive=True)[0], w))) for k, (f, w) in WORDS.items()}
    (ROOT / 'src/landmarks/moosapet-rail/words.json').write_text(json.dumps(out, separators=(',', ':')) + '\n'); print({k: v['w'] for k, v in out.items()})
