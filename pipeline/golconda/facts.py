"""What is known of Golconda's ground and roads; read by pipeline/section/roads.py and level.py. Ways are OpenStreetMap's numbers, points are metres on the map, heights the game's (metres above sea less 560)."""
from geo import *
from golconda.hill import ground

# Water by day in the laser points of NASA's ICESat-2 (pipeline/section/laser.py): the Musi lies at -64.8 to -65.4 on three days along 1.5 km, Shah Hatim Talab at -40.1 to -40.3.
MUSI = -65.2
LAKES = {'Musa River': MUSI, 'water 238222327': MUSI, 'water 642471507': MUSI, 'Shah Hatim Talab': -40.2, 'Langar Hauz': -51.8, 'water 147232592': -51.9, 'water 7772881': -46.2}

# Badi Baoli, the stepwell of the royal tombs (way 933350846, 18.2 by 17.4 m): src/landmarks/golconda-tombs/small.ts draws its walls and its water
PITS = [[(1391.9, 4764.3), (1410.1, 4764.3), (1410.1, 4781.7), (1391.9, 4781.7)]]

# Ways among the royal tombs and in Deccan Park: hand-dressed stone (AKTC's brief of 2018), for walkers. OpenStreetMap has them as service roads, some with their paving. guess: 3.2 m wide, and that all are of stone
PATHS = (253509641, 253509642, 253509643, 352232632, 352232699, 352232714, 352232741, 352232822, 352232842, 352233042, 352234305, 352234925, 352235130, 352235156, 352235663, 352235741, 352235907, 352236185, 352236266, 352236287,
         352236367, 352236399, 352236422, 362660004, 362702742, 825626769, 825626770, 825626771, 831673901, 1161999095, 1161999096, 1161999097, 1161999098, 1161999099)
WAYS = {i: dict(surf='paving_stones', w=3.2) for i in PATHS}
