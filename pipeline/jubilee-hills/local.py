"""Ground of single places in Jubilee Hills; what every section shares comes from section/local.py."""
from section.local import *
from shapely import box

def land(land):
    """KBR Park is dry forest with thick undergrowth, no lawn: photos of its walkway and the infrared of the aerial map. In pieces, because the common step takes only small areas as they are drawn."""
    from geo import load_osm, way_xz
    g = next(shapely.Polygon(way_xz(e)) for e in load_osm('land') if e['id'] == 28268610); x0, z0, x1, z1 = map(int, g.bounds)
    land['scrub'] += [(q, {'natural': 'wood'}) for x in range(x0, x1, 400) for z in range(z0, z1, 400) for q in shapely.get_parts(g.intersection(box(x, z, x + 400, z + 400))) if q.area > 1]
    # Annapurna Studios stand on the slope below the road along their east side: a bank with trees there, no paving. guess: its width
    bank = shapely.Polygon([(4445, 1040), (4352, 1040), (4335, 1170), (4410, 1170)]); land['plaza'] = [(q.difference(bank) if q.intersects(bank) else q, t) for q, t in land['plaza']]
    studio = next(shapely.Polygon(way_xz(e)) for e in load_osm('land') if e['id'] == 116436664); land['grass'].append((studio.intersection(bank), {}))
