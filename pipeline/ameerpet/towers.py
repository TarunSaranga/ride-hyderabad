"""Six office blocks and a mall front that everybody at Ameerpet and Begumpet knows by sight.

    python pipeline/ameerpet/towers.py        -> towers.json, and their rows in readings.json; read by pipeline/section/buildings.py

Outlines: OpenStreetMap. Heights: Open Buildings 2.5D Temporal, mid 2023. Fronts read by eye on Mapillary (CC BY-SA 4.0, looked at only):
Aditya Trade Centre 8991048140907783 (October 2024): white panels, level ribbons of dark glass, a dark slanting field with a white arch in the long western wall; ten ribbons counted above the trees.
Vasavi MPM Grand 991621101376619, 520511812279863 (2020, 2018): two floors of shops between beige columns, over them grey upright fins with thin white diagonals, a blue glass field in the south and framed blue windows of one storey.
My Home Tycoon 1410267463512948 (June 2025): white, five rows of tall windows with mouldings, a middle bay of upright strips with the name, below it a dark closed front; only 47 m of the western wall seen.
White House 1634874837176602 (June 2025): white, two high fields of bronze glass over a low white showroom. Maitrivanam 795180290325809, 1501232497199028 (2025, 2024): blue-green glass with white bands on every floor.
Swarna Jayanthi Complex 778499964519736 (July 2025, only its top over trees): cream wall, dark windows close together. guess: every side that is not named here, roofs, floors of the last three."""
import json
from pathlib import Path
HERE = Path(__file__).resolve().parent
WHITE, CREAM = '#e6e6e1', '#ddd6c2'
def tower(name, floors, h, sides, crown, source, ground, **o):
    return dict(name=name, h=h, floors=floors, ground=ground, sides=sides, crown=crown, roof=['chiller', 'lift', 'tank'], roofCol='#a3a19c', night=dict(lit=.4), far='storeys', detail=24, state='built',
                evidence=dict(h='measured', floors='estimated', sides='seen from the street on one or two sides, else guess', col='seen'), source=source, **o)
def sign(text, side, **o): return dict(text=text, side=side, lit=True, **o)
RIBBON = dict(sys='ribbon', col=WHITE, trim='#d2d2cc', glass='grey', mirror=.2, bay=3., spandrel=2.3)
FINS = dict(sys='panel', col='#8d949a', trim='#b9bfc3', bay=1.2, fins=dict(every=1, deep=.22, w=.14, col='#a9b0b5'), lattice=dict(w=.09, floors=5, col='#e4e7e8'))
PANE = lambda u, f: dict(u=u, f=f, d=.3, sys='curtain', glass='blue', tint='#2f6aa8', mirror=.4, bay=1.5, mullion='vertical', edge='#eceeee')
STUCCO = dict(sys='punched', col='#eeeeea', trim='#dcdcd6', win=[1.1, 1.9, .8], bay=2.3, glass='grey')
BLUE = dict(sys='curtain', glass='bluegreen', tint='#5c93a0', mirror=.4, bay=1.8, mullion='horizontal', spandrel=.9, bands=[dict(col='#eceeec', h=.55, deep=.12)])
HOUSE = dict(sys='punched', col='#e9e9e5', trim='#d5d5cf', win=[1.6, 1.4, .9], bay=3.2, glass='grey')
T = {
    'w31548357': tower('Aditya Trade Centre', 14, 50.7, dict(all=RIBBON, west=dict(RIBBON, zones=[dict(u=[.36, .62], sys='curtain', glass='darkblue', tint='#23303c', mirror=.45, bay=1.6, mullion='grid', d=.2), dict(u=[.47, .5], sys='panel', col='#f1f1ee', d=.5), dict(u=[.58, .61], sys='panel', col='#f1f1ee', d=.5)])),
                       dict(type='parapet', h=1.8, col=WHITE), ['OpenStreetMap 31548357', 'Mapillary 8991048140907783'], dict(h=5, face='glass', entrance='north', canopy=True), signs=[sign('ADITYA TRADE CENTRE', 'north', at='top', col='#27313a', h=1.7)]),
    'w357410811': tower('Vasavi MPM Grand', 12, 45.8, dict(all=FINS, east=dict(FINS, zones=[dict(u=[.03, .3], sys='curtain', glass='blue', tint='#2f6aa8', mirror=.4, bay=1.5, mullion='grid', d=.15)], boxes=[PANE([.36, .56], [4, 5]), PANE([.66, .92], [3, 4]), PANE([.44, .7], [7, 8]), PANE([.74, .94], [9, 10])]),
                                                           south=dict(FINS, boxes=[PANE([.2, .5], [5, 6]), PANE([.55, .85], [8, 9])])),
                        dict(type='parapet', h=1.5, col='#8d949a'), ['OpenStreetMap 357410811', 'Mapillary 991621101376619', 'Mapillary 520511812279863'], dict(h=5.4, face='shops', entrance='east', canopy=True), podium=dict(floors=2, use='retail', face='glass', col='#cdbd9d', grow=0)),
    'w75364517': tower('My Home Tycoon', 8, 31.8, dict(all=STUCCO, west=dict(STUCCO, zones=[dict(u=[.4, .56], sys='panel', col='#f4f4f1', trim='#cfcfc9', bay=.8, d=.5)], boxes=[dict(u=[0, 1], f=[0, 3], sys='panel', col='#54585c', trim='#474b4f', bay=2.4, d=.35)])),
                       dict(type='parapet', h=1.4, col='#eeeeea'), ['OpenStreetMap 75364517', 'Mapillary 1410267463512948'], dict(h=5, face='glass', entrance='west', canopy=True), signs=[sign('MY HOME TYCOON', 'west', at='edge', u=.48, v=.5, col='#8c2f2a', h=.95)]),
    'w75364518': tower('White House', 10, 41.2, dict(all=HOUSE, west=dict(sys='panel', col='#ecece8', trim='#d8d8d2', bay=2.6, zones=[dict(u=[.12, .4], sys='curtain', glass='bronze', tint='#4b3b33', mirror=.4, bay=1.7, mullion='grid', d=-.3), dict(u=[.58, .88], sys='curtain', glass='bronze', tint='#4b3b33', mirror=.4, bay=1.7, mullion='grid', d=-.3)],
                                                                            boxes=[dict(u=[0, 1], f=[1, 2], sys='panel', col='#f3f3f0', trim='#dcdcd8', bay=3, d=1.2)])),
                       dict(type='parapet', h=1.4, col='#e9e9e5'), ['OpenStreetMap 75364518', 'Mapillary 1634874837176602'], dict(h=4.6, face='glass', entrance='west')),
    'r5381973': tower('Maitrivanam', 10, 37.3, dict(all=BLUE), dict(type='parapet', h=1.2, col='#eceeec'), ['OpenStreetMap relation 5381973', 'Mapillary 795180290325809', 'Mapillary 1501232497199028'], dict(h=4.4, face='shops', entrance='south'), signs=[sign('MAITRIVANAM', 'south', at='top', col='#f4f4f0', h=1.5)]),
    'w41712706': tower('Swarna Jayanthi Complex', 8, 34.7, dict(all=dict(sys='punched', col=CREAM, trim='#c9c2ae', win=[1.9, 1.9, .8], bay=2.6, glass='darkblue', mirror=.25)), dict(type='parapet', h=1.4, col=CREAM), ['OpenStreetMap 41712706', 'Mapillary 778499964519736'], dict(h=4.4, face='glass', entrance='south')),
}
#: The mapped height of 50 of the film studio beside Ameerpet's crossing can only be feet: the photos from the crossing (804232383798298, 220448469557613) show nothing over its trees.
R = {i: dict(name=t['name'], use='office', style='it_glass_blue' if i == 'r5381973' else 'it_acp_ribbon', lv=t['floors'], h=t['h']) for i, t in T.items()} | {'w680121141': dict(lv=4, h=15.2)}

if __name__ == '__main__':
    f = HERE / 'readings.json'; S = json.loads(f.read_text()); S['buildings'].update(R); f.write_text(json.dumps(S, ensure_ascii=False, indent=1) + '\n')
    (HERE / 'towers.json').write_text(json.dumps(T, ensure_ascii=False, separators=(',', ':')) + '\n'); print(len(T), 'towers')
