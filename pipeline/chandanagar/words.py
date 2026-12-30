"""Words in Telugu, Hindi and Urdu that are drawn as raised letters on the models of Chandanagar, as shapes for src/landmarks/chandanagar-rail.
Spelling: Telugu and English as Indian Railways and OpenStreetMap write the station's neighbours; guess: the Hindi and the Urdu spelling, no picture of the board was found.
Needs uharfbuzz, fonttools and brotli, as pipeline/miyapur/signs.py does; only to be run when a word changes. The Devanagari font is @fontsource-variable/noto-sans-devanagari from npm (OFL)."""
import json, sys
from pathlib import Path
ROOT = Path(__file__).resolve().parents[2]; sys.path.insert(0, str(ROOT/'pipeline/miyapur'))
import signs
signs.FONTS['hi'] = 'data/raw/fonts/NotoSansDevanagari.woff2'
STATION = {'te': 'చందానగర్', 'hi': 'चंदानगर', 'en': 'CHANDANAGAR', 'ur': 'چندانگر'}
if __name__ == '__main__':
    out = ROOT/'src/landmarks/chandanagar-rail/words.json'; out.write_text(json.dumps({k: signs.shape(v, k) for k, v in STATION.items()}, separators=(',', ':'))+'\n'); print(out.stat().st_size, 'bytes')
