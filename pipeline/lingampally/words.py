"""Words in Telugu, Hindi and Urdu that are drawn as raised letters on the models of Lingampally: the station's yellow boards and the beams of BHEL's gate, as shapes for src/landmarks/lingampally-rail and bhel-gate.
Spelling: the Hindi of the station and all three lines of the gate are read on photographs of 7 February 2021 (Mapillary 3035455946682995 and 228040712423074); Telugu as OpenStreetMap writes it; guess: the Urdu.
Needs uharfbuzz, fonttools and brotli, as pipeline/miyapur/signs.py does; only to be run when a word changes. The Devanagari font is @fontsource-variable/noto-sans-devanagari from npm (OFL)."""
import json, sys
from pathlib import Path
ROOT = Path(__file__).resolve().parents[2]; sys.path.insert(0, str(ROOT/'pipeline/miyapur'))
import signs
signs.FONTS['hi'] = 'data/raw/fonts/NotoSansDevanagari.woff2'
WORDS = {'lingampally-rail': {'te': 'లింగంపల్లి', 'hi': 'लिंगमपल्ली', 'en': 'LINGAMPALLI', 'ur': 'لنگم پلی'},
         'bhel-gate': {'te': 'భారత్ హెవీ ఎలక్ట్రికల్స్ లిమిటెడ్', 'hi': 'भारत हेवी इलेक्ट्रिकल्स लिमिटेड', 'en': 'Bharat Heavy Electricals Limited', 'board': 'बीएचईएल'}}
if __name__ == '__main__':
    for d, W in WORDS.items(): out = ROOT/'src/landmarks'/d/'words.json'; out.write_text(json.dumps({k: signs.shape(v, 'hi' if k == 'board' else k) for k, v in W.items()}, separators=(',', ':'))+'\n'); print(out.name, d, out.stat().st_size, 'bytes')
