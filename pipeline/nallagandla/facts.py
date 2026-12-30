"""What is known of the roads of Nallagandla beyond the map; read by pipeline/section/roads.py. `guess:` marks what nobody measured.

Widths were read on photographs of Mapillary (CC BY-SA 4.0, looked at only) with cars and lanes as the scale: Nallagandla Road on the drives of August 2018 (id0lrifv, while the road was being widened) and 8 March 2026
(x5pSmQ94, from the south end to (-7739, -3443)). Old Bombay Road is as in Masjid Banda (pipeline/masjid-banda/facts.py). No open photograph shows 100 Feet Road or the road to Tellapur."""
from section.dual import spread

NR = 'Nallagandla Road'
DUAL = [
    dict(names=(NR,), w=9.6, lanes=3, median=2.6, where=lambda x, z: z > -3700),                       # rebuilt after 2018: hedge, young trees and twin lamps in the divider
    dict(names=(NR,), w=7.4, lanes=2, median=2.2, where=lambda x, z: z <= -3700),                      # the shops at the north end, August 2018: grass and a few trees between striped kerbs
    dict(names=('Old Bombay Road',), w=10.2, lanes=3, median=3.2),
    dict(names=('100 Feet Road',), w=7.2, lanes=2, median=2.4),                                        # guess: two lanes a side and a planted divider
    dict(names=('Nallagandla-Tellapur Road', 'Tellapur Road'), w=7.2, lanes=2, median=2.0),            # guess
]
# One road under several spellings in the map
SPELL = {'HCU main road (University of Hyderabad)': 'HCU Main Road', 'HCU Main Road (University of Hyderabad)': 'HCU Main Road', 'HCU main road': 'HCU Main Road', 'tellapur road': 'Tellapur Road', 'Cyberzon Entry road': 'CyberZon Entry Road',
         'Cyberzon Entry Road': 'CyberZon Entry Road', 'CIS road': 'CIS Road'}
# Lights on arms over both carriageways, seen on 8 March 2026 at the crossing before Aparna Neo Mall; the map has only those at the north end.
SIGNALS = [((-7792, -3121), 16, 'crossing south of Aparna Neo Mall: Mapillary drive x5pSmQ94, 8 March 2026')]


def shape(E, pos, split, c):
    for e in E:
        if not e.get('given'): e['name'] = SPELL.get(e['name'], e['name'])
    return spread(E, pos, c, DUAL)
