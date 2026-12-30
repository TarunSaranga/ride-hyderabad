"""What is known of the roads of Balanagar and IDPL beyond the map; read by pipeline/section/. Ways are OpenStreetMap's numbers. `guess:` marks what nobody measured.

Widths, dividers and lamps were read on open street photographs (CC BY-SA 4.0, looked at only) with cars, lanes and people as the scale: KartaView drive 5333721 up the main road of 11 June 2022, drives 1389378 of
April 2019 and 11710170 of September 2026; Mapillary drives of March 2020 to November 2026. Sources and how sure each is: docs/research/areas/balanagar.md."""
from section.dual import spread

MAIN, BALANAGAR, WEST = 'Jeedimetla Main Road', 'Balanagar Road', 'Jagadgirigutta Road'

DUAL = [
    # Three marked lanes a side with a line at both edges; since 2022 the divider is a long planter between concrete walls
    dict(names=(MAIN,), w=10.6, lanes=3, median=2.7),
    dict(names=(BALANAGAR,), w=10.8, lanes=3, median=2.6),
    dict(names=(WEST,), w=7.2, lanes=2, median=1.9),
]
# Bushes in the photos stand 0.6 to 1.6 m over the wall, in every kind of green, with pink bougainvillea between them; the hedge on Balanagar Road is clipped
PLANTERS = {
    MAIN: dict(kind='planter_yb', bushes=[('oleander', .5, .85), ('oleander', .45, .8), ('tecoma', .4, .7), ('bougpink', .7, 1.1), ('bougwhite', .6, .9), ('lantana', .8, 1.2)], step=1.5, lamp=29,
        bare=lambda x, z: z < -5560),      # north of the crossing, between the shops of Chintal, the same wall stands empty (KartaView 1515124329 to 1515124553)
    BALANAGAR: dict(kind='planter_black', hedge=1.05, step=1.05, lamp=31),
    WEST: dict(kind='planter_grey', bushes=[('oleander', .3, .5), ('duranta', .9, 1.3), ('tecoma', .25, .45), ('bougpink', .4, .7)], step=2.4, lamp=30),      # young plants with gaps
}

# The same road under two names on the map, as next door in Moosapet; the road from the IDPL crossing to Jagadgirigutta has none there. Names of a gate or a house, and words nobody would put on a sign, go.
SPELL = {'Balanagar - Moosapet Y Junction Road': BALANAGAR, 'Moosapet Y Junction - Balanagar Road': BALANAGAR, 'IDPL Colony': 'IDPL Colony Road', 'Idpl Colony': 'IDPL Colony Road', 'Balaji': ''}

# Lamps on masts at the crossing of the main road with the road to Jagadgirigutta (KartaView 5333721, 11 June 2022). The masts with one arm elsewhere on the main road carry cameras.
SIGNALS = [((7148, -5535), 34, 'IDPL crossing, KartaView drive 5333721, 11 June 2022')]


def shape(E, pos, split, c):
    for e in E:
        if e.get('given'): continue
        e['name'] = SPELL.get(e['name'], e['name'])
        if not e['name'] and e['cls'] == 'tertiary' and e['oneway']: e['name'] = WEST
    return spread(E, pos, c, DUAL)
