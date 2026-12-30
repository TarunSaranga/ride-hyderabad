"""What is known of single buildings of Sanathnagar and Erragadda, and the works of the industrial estates by rule. Writes readings.json, read by pipeline/section/buildings.py.

    data/.venv/bin/python pipeline/sanathnagar/seen.py        (after a bake: it looks up sizes and heights in buildings/all.json)

What was seen: KartaView drive 5333721 of 11 June 2022, Mapillary drives of 2019 to 2025 (CC BY-SA 4.0, looked at only); heights from the map of mid 2023 (Open Buildings 2.5D Temporal). `guess:` marks what nobody saw."""
import json, sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from shapely import Polygon
from section.works import works
HERE = Path(__file__).parent

# Industrial estate along Moosapet Y Junction Road and on both sides of the road to Balanagar; between that road and the branch line; Sanath Nagar Industrial Estate with the old godowns by the railway; works beside the flyovers.
GROUNDS = [Polygon(p) for p in (
    [(5376, -3584), (6780, -3584), (6760, -3300), (6560, -3060), (6330, -2870), (6200, -2690), (5880, -2690), (5880, -2960), (5560, -2960), (5560, -3040), (5376, -3110)],
    [(6330, -2870), (6600, -3125), (6960, -3095), (6960, -2940), (6860, -2940), (6860, -2690), (6390, -2690)],
    [(5376, -2560), (6680, -2560), (6680, -2300), (6830, -2300), (6830, -2480), (7060, -2330), (7060, -2170), (6790, -2170), (6790, -1995), (6100, -2105), (5660, -2135), (5500, -2050), (5376, -2210)],
    [(6790, -3400), (7000, -3400), (7170, -3240), (7170, -3140), (6960, -3190), (6790, -3270)],
    [(7010, -2960), (7430, -2820), (7430, -2740), (7200, -2760), (7010, -2800)], [(7430, -3040), (7760, -3020), (7770, -2690), (7560, -2690), (7430, -2800)])]
FLATS, HOSPITAL = ('apartments', 'apt_tower'), ('hospital', 'hospital')
B = {}
def say(kind, ids, **o):
    for i in ids.split(): B[i] = dict(use=kind[0], style=kind[1], **o)

# Lodha Casa Paradiso: white blocks of seven storeys over trees (224823819442116, 22 March 2019); the four that the open list calls Utopia belong to it
say(FLATS, 'w625034818 w625037947 w625037948 w625037949', name='Lodha Casa Paradiso', lv=7)
# The city's flats beside the bus station of Balanagar crossing: ten storeys, cream with red-brown and dark upright fields, seen from 110 and 75 m (KartaView 1515121817 and 1515121881)
say(FLATS, 'v4c761a90b0', lv=10, h=31.4, name='')
# Blocks in the grounds of the ESI hospital (outline: way 630961248); the two east of them are the hostels B and C of its medical college and stay flats: cream frames, white panels, dark windows (4971584986400014, 14 July 2025)
say(HOSPITAL, 'w630958745 w630958751')
# Low in 2023 and without the shadow of a high house on the satellite picture of 13 December 2026; the lot had given them 14 and 9 storeys
say(('industrial', 'tin_shed'), 'w356160086', h=7., col=1); say(('shed', 'tin_shed'), 'w357458947', h=5., col=1)
# Car showroom with a white ribbed front behind trees, beside D Mart (1207162336364769, 15 February 2019)
say(('office', 'it_acp_ribbon'), 'w356295924', lv=3, h=14.5)
# Red hall and tall white hall behind the wall opposite Balanagar crossing, SKY Mall: as the common step draws them

if __name__ == '__main__':
    f, g = HERE/'readings.json', HERE/'rule.json'; R = json.loads(f.read_text()); had = json.loads(g.read_text()) if g.exists() else {}
    W = works('sanathnagar', GROUNDS, had, high=17., keep=B); g.write_text('{\n' + ',\n'.join(f'"{k}": {json.dumps(v)}' for k, v in sorted(W.items())) + '\n}\n')
    R['buildings'] = {**W, **B}; f.write_text(json.dumps(R, ensure_ascii=False, indent=1) + '\n'); import collections; print(len(B), 'by eye,', len(W), 'by rule', collections.Counter(v['style'] for v in W.values()))
