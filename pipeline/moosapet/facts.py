"""What is known of the roads, the railway and the metro of Moosapet and Kukatpally south beyond OpenStreetMap's tags; read by pipeline/section/. Ways are OpenStreetMap's numbers. Sources and how sure each is:
docs/research/areas/moosapet.md; `guess:` marks what nobody measured."""

# The four stations from north-west to south-east: the ends of their boxes, from OpenStreetMap's outlines (ways 635386175, 635386176, 635386177, 635386179), and the height of the slab under the rails.
METRO = {'name': 'Miyapur Red Line', 'stations': [((2999.98, -5271.57), (3080.18, -5156.25), None), ((4083.94, -4335.55), (4198.68, -4258.4), None), ((4525.38, -3828.66), (4602.92, -3712.41), None), ((4969.28, -2941.96), (5026.54, -2814.25), None)]}
OVERHEAD = (635386175, 635386176, 635386177, 635386179)      # their outlines over the road are no houses: the carriageways keep their width under them

# Water levels, NASA ICESat-2, game metres: IDL Lake (the map's IDPL Tank) on 4 December 2022, Kamuni Cheruvu on 4 February and 6 December 2021, the pond at (4342, -4853) on 3 March 2024.
# IDL Lake was drained in September 2026 to take 6 m of silt out of it, Kamuni Cheruvu is being cleaned: both lie dry on the satellite picture of 13 December 2026. They are drawn as they were in April 2026,
# full to the mapped shore, with the beds of water hyacinth that the picture of 7 April shows (src/landmarks/moosapet-lakes).
LAKES = {'IDPL Tank': -7.6, 'Kamuni Cheruvu': -4.8, 'water 144266182': -13.5}
KEEP = ('IDPL Tank', 'Kamuni Cheruvu')
