"""Ground of single places in Nallagandla, over the common rules (pipeline/section/local.py)."""
from section.local import *

def land(land):
    """The bed of Nallagandla Lake round the open water is marsh, green on the satellite scene of 7 April 2026, not a building plot."""
    land['scrub'] += [(w['bed'].difference(w['poly'].buffer(1)), {}) for w in load('dem')['water'] if w['name'] == 'Nallagandla Chervu']
