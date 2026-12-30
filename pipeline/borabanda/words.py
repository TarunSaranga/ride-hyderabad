"""The name on the yellow boards of Borabanda's railway station as shapes for src/landmarks/borabanda-rail.
Spelling: English and Urdu as OpenStreetMap writes the station (node 1437208985); guess: Telugu and Hindi, written by sound, no picture of the board was found.
Only to be run when a word changes: python pipeline/borabanda/words.py <folder with the fonts that tools/metro-names.py names>"""
import importlib.util, json, re, sys, glob
from pathlib import Path
ROOT = Path(__file__).resolve().parents[2]; spec = importlib.util.spec_from_file_location('names', ROOT / 'tools/metro-names.py'); names = importlib.util.module_from_spec(spec); spec.loader.exec_module(names)
WORDS = {'te': ('noto-sans-telugu-telugu-600', 'బోరబండ'), 'hi': ('noto-sans-devanagari-devanagari-600', 'बोराबंडा'), 'en': ('overpass-latin-700', 'BORABANDA'), 'ur': ('noto-nastaliq-urdu-arabic-700', 'بورا بنڈا')}
if __name__ == '__main__':
    out = {k: json.loads(re.sub(r'(\w+):', r'"\1":', names.word(glob.glob(f'{sys.argv[1]}/**/{f}-normal.woff2', recursive=True)[0], w))) for k, (f, w) in WORDS.items()}
    (ROOT / 'src/landmarks/borabanda-rail/words.json').write_text(json.dumps(out, separators=(',', ':')) + '\n'); print({k: v['w'] for k, v in out.items()})
