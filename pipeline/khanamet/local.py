"""Ground of single places in Khanamet, over the common rules (pipeline/section/local.py)."""
from section.local import *
from shapely.ops import unary_union
from khanamet import rail

def land(land):
    """Stones only where the rails lie; beside them the railway's land is wild (picture of July 2024). The bank between the two tracks of the station is of stones too (February 2025)."""
    bed = unary_union([rail.bed(), rail.pad(-131, 400, -16.5, -5.5)]); land['scrub'] += [(g.difference(bed), t) for g, t in land['ballast']]; land['ballast'] = [(bed, {})]
    land['plaza'] += [(g, {}) for g in (rail.pad(-8, 86, 5, 56), rail.pad(-62, 140, 3, 14), rail.pad(4, 140, -35, -25.6), rail.pad(36, 96, -64, -34))]      # forecourts of HITEC City station. guess: how far they are paved
