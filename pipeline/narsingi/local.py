"""Ground of single places in Narsingi, over the rules of every section. Photographs: KartaView drives 10069929 (October 2024), 2080658 and 2079814 (February 2020), looked at only."""
from section.local import *
from section import local as common
from narsingi.facts import ORR_SERVICE

RING = ('Outer Ring Road', ORR_SERVICE, 'Narsingi - Nanakramguda Service Road')

def _along(more):
    return shapely.union_all([shapely.LineString(e['p']).buffer(e['w'] / 2 + more) for e in load('graph')['edges'] if not e.get('given') and (e['name'] in RING or e['cls'] == 'link')])

def kerb_zones():
    """Black and white along the Ring Road, its ramps and its service roads, on every photograph; the rest of the section keeps the yellow and black of the city's own roads."""
    k = common.kerb_zones(); w = k.get('white'); a = _along(9.); return {**k, 'white': a if w is None or w.is_empty else a.union(w)}

def footpaths():
    """No footpath beside any of them: a clipped hedge or grass stands right behind the kerb (110 photographs along 5 km of the service road)."""
    return [(_along(3.), 0)]
