"""The name of HITEC City station in its four scripts, as shapes for src/landmarks/hitec-rail. Telugu, Hindi and English are spelled as on the new hall (newspaper pictures, July 2026);
guess: the Urdu, of which the picture shows only the last letters. Needs the optional packages that docs/MIYAPUR.md lists for pipeline/miyapur/signs.py; only to be run when a word changes."""
import json, sys
from pathlib import Path
ROOT = Path(__file__).resolve().parents[2]; sys.path.insert(0, str(ROOT / 'pipeline/miyapur'))
import signs
signs.FONTS['hi'] = 'data/raw/fonts/NotoSansDevanagari.ttf'
TEXT = {'te': 'హై-టెక్ సిటీ', 'hi': 'हाई-टेक सिटी', 'en': 'HI-TECH CITY', 'ur': 'ہائی ٹیک سٹی'}
if __name__ == '__main__':
    out = ROOT / 'src/landmarks/hitec-rail/words.json'; out.write_text(json.dumps({k: signs.shape(v, k) for k, v in TEXT.items()}, separators=(',', ':')) + '\n'); print(out.stat().st_size, 'bytes')
