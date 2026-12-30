"""Ground of single places in Ameenpur, over the common rules (pipeline/section/local.py)."""
import shapely
from geo import load, own
from section.local import *

def surfaces(E, ln, R):
    """The dam of Ameenpur Lake: a pale bare crest on the satellite picture of 13 December 2026. guess: stones on the side of the water, as at most old dams here."""
    F = own('facts'); dam = shapely.LineString(F.DAM); crest = dam.buffer(F.WIDE - .2, cap_style='flat'); wet = shapely.union_all([w['poly'] for w in load('level')['water']])
    return [], [('soil', crest), ('rock', dam.buffer(F.WIDE + 11, cap_style='flat').difference(shapely.union_all([crest, shapely.Polygon(F.BEHIND), wet])))]
