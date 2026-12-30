"""What is known of Golconda's ground and roads; read by pipeline/section/roads.py and level.py. Ways are OpenStreetMap's numbers, points are metres on the map, heights the game's (metres above sea less 560)."""
from geo import *
from golconda.hill import ground

# Water by day in the laser points of NASA's ICESat-2 (pipeline/section/laser.py): the Musi lies at -64.8 to -65.4 on three days along 1.5 km, Shah Hatim Talab at -40.1 to -40.3.
MUSI = -65.2
LAKES = {'Musa River': MUSI, 'water 238222327': MUSI, 'water 642471507': MUSI, 'Shah Hatim Talab': -40.2, 'Langar Hauz': -51.8, 'water 147232592': -51.9, 'water 7772881': -46.2}

# Badi Baoli, the stepwell of the royal tombs (way 933350846, 18.2 by 17.4 m): src/landmarks/golconda-tombs/small.ts draws its walls and its water
PITS = [[(1391.9, 4764.3), (1410.1, 4764.3), (1410.1, 4781.7), (1391.9, 4781.7)]]
