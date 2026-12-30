# Financial District and Nanakramguda

Section `financial-district`: 8.4 km² south-west of HITEC City, x -5888 to -2230, z 1280 to 3584 (metres of the one map, `docs/AREAS.md`). Built on 30 December 2026 by the steps of `docs/NEW-AREA.md`.
The office quarter with WaveRock, Amazon, ICICI Bank, Wipro and its lake, the Continental crossing, the Outer Ring Road from Gachibowli's border to Narsingi's with the road that passes below it at Nanakramguda, the solar cycle track, the old village of Nanakramguda, and 101 high-rises.

## Where things come from
| What | Source |
|---|---|
| Roads, outlines, names, cycle track | OpenStreetMap (ODbL), Overture Maps |
| Ground | Copernicus GLO-30, fitted to the four neighbours' borders; 1,739 points of NASA's ICESat-2 laser on open ground and on roads, 18 days from 2018 to 2026 |
| Heights of buildings | Open Buildings 2.5D Temporal, mid 2023 (CC BY 4.0), corrected as in HITEC City; 20 roofs by the laser; 134 buildings set by hand |
| Buildings on no map | 392 outlines traced from the height map (`traced.json`); 22 drawn by hand on Sentinel-2 pictures of 13 December 2026 (`towers.py`) |
| Fronts, signs, kerbs, medians | Mapillary (2018 to 2026) and KartaView (drives 10835785 and 11401049 of 2025), CC BY-SA 4.0; photographs on Wikimedia Commons, named one by one in `pipeline/financial-district/towers.py` and `docs/research/landmarks/waverock.json`. Looked at only: no picture is in the repository |
| Trees | crowns of Meta and WRI's canopy height map at 1 m, where the satellite picture of 2026 still shows green |
| Bus stops | timetable of TGSRTC, February 2026 |
| Floors of the high-rises | named at the top of `pipeline/financial-district/towers.py` |

## What was measured, counted, estimated
| What | Value | How known |
|---|---|---|
| Buildings | 2,420 | 2,120 heights from the height map, 20 from the laser, 134 set by hand, 8 from OpenStreetMap, 138 guessed |
| Outer Ring Road, its ramps and service roads, 26 bridge decks | levels along each of them in `facts.py` | laser where a track crosses; between them the Copernicus ground and the clearance under each bridge |
| Wipro Lake | 10.95 m above the map's zero (570.95 m above the sea) | laser, four days from 2019 to 2026: 10.86 to 11.06 m |
| WaveRock | `docs/research/landmarks/waverock.json` | heights: height map and laser; fronts: photographs. The waves of the architects' drawings were not built |
| Myscape Yoo, Meenakshi Elan, SAS iTower, Western Marina, Olympus | 201, 180, 154, up to 174, 150 m | published; outlines of those that no map has are good to about 8 m |
| Solar cycle track | `docs/research/landmarks/healthway.json` | line and 1.6 km of roofed stretches mapped |

## Guesses
- Fronts of the high-rises that no photograph shows (`"sides": "guess"` in `towers.json`), and the plan of the outlines drawn by hand.
- Which floor the shells of Western Marina, Western Springs and the new Google building have reached: from the length of their shadows on 13 December 2026.
- What stands on large company grounds without a name or a photo is an office or a plant room, not a block of flats (`grounds` in `pipeline/section/buildings.py`).
- What stands beside the main roads: 136 huts and carts (few before offices) and 8.6 km of sheet iron and block walls before empty plots, by shares in `edges.json`; none was counted here.
- Share of the office roads that have a footpath (`edges.json`); pink pavers and black fences are on the photographs, nobody counted along how much of the roads.
- Colours of the houses in the village; shop names but for those that open lists of places give; the Telugu spelling of names, which were written by sound.
- The path of the golf course under the Ring Road at z 1745: that it is one.
- The track on the dam of Wipro Lake lies 1 m above the water: no laser track crosses the dam, and the radar map blurs it with the low land behind it.

## Known faults
- The Ring Road and the cycle track end at the border to Kokapet, which is not built yet.
- Ranganadhaswamy Temple stands as an ordinary temple: no free photograph of its gateway was found. Photographs by somebody who lives nearby would help.
- Capital 45, under construction beside Myscape Isle of Sky, and the foot bridge at Phoenix Business Hub are missing: their places are not known well enough.
- The height map is of mid 2023. Houses built since then are missing, but for the high-rises.
