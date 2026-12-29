"""Ground of single places in Gachibowli, over the rules of every section."""
from section.local import *
from section import local as common

def kerb_zones():
    """street, KartaView: green and white on ISB Road (3248753 and 2079554, 2020; 10069065, 2024) and on the Gopanpally - Wipro Road (10086681, 2024); black and white on the Outer Ring Road
    (10086217, 2024). Old Bombay Road and DLF Road have the yellow and black of the rest of the city (10093577, 10087081, 2024)."""
    k = common.kerb_zones(); E = load('graph')['edges']
    along = lambda names, w: shapely.union_all([shapely.LineString(e['p']).buffer(w) for e in E if e['name'] in names and not e.get('given')])
    white = along(('Outer Ring Road',), 17.); green = along(('ISB Road', 'Gopanpally - Wipro Road'), 17.).difference(white)
    add = lambda a, b: b if a is None or a.is_empty else a.union(b)
    return {**k, 'white': add(k.get('white'), white), 'green': add(k.get('green'), green)}
