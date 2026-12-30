# Narsingi and Manchirevula

Section `narsingi`: 6.6 km² south-west of HITEC City, x -3840 to -2230, z 3584 to 7680 (metres of the one map, `docs/AREAS.md`). Built on 30 December 2026 by the steps of `docs/NEW-AREA.md`.
The Outer Ring Road with its ramps and service roads from the Financial District to Manchirevula, the solar cycle track beside it, the bridges over the Musi, the old village of Narsingi, and the high-rises between them.

## Where things come from
| What | Source |
|---|---|
| Roads, outlines, names, cycle track | OpenStreetMap (ODbL), Overture Maps |
| Ground | Copernicus GLO-30, fitted to Manikonda's border; 1,647 points of NASA's ICESat-2 laser on open ground, on the Ring Road and on its bridges |
| Heights of buildings | Open Buildings 2.5D Temporal, mid 2023 (CC BY 4.0), corrected as in HITEC City; 19 roofs by the laser |
| Buildings on no map | 581 outlines traced from the height map (`traced.json`, 18 ha of roofs), 15 drawn by hand on Sentinel-2 pictures of 13 December 2026 (`towers.py`) |
| Fronts, signs, kerbs, hedges, the cycle track's roof | KartaView (CC BY-SA 4.0), looked at only: drives 10069929 (October 2024), 2080658 and 2079814 (February 2020). No picture is in the repository |
| Trees | crowns of Meta and WRI's canopy height map at 1 m, where the satellite picture of 2026 still shows green |
| Bus stops | timetable of TGSRTC, February 2026 |
| Floors of the high-rises | named one by one at the top of `pipeline/narsingi/towers.py` |

## What was measured, counted, estimated
| What | Value | How known |
|---|---|---|
| Buildings | 4,239 | 3,959 heights from the height map, 19 from the laser, 65 set by hand, 195 guessed |
| Outer Ring Road, service roads, ramps, flyover | levels along each of them in `facts.py` | laser where a track crosses, between them the Copernicus ground and a clearance of 5 m and more at each crossing |
| Phoenix 285, two office towers | 79.6 and 78.1 m | laser, 30 January 2024 |
| Rajapushpa Provincia (11 towers), My Home Avatar (10) | 40 and 30 floors | published; fronts and roof signs from photographs |
| NCC Urban One (12), Lansum Etania (7), Hallmark Vicinia (2), Jayabheri The Summit (3), Jayabheri Temple Tree (2) | 20, 20, 12, 31, 30 floors | published |
| DSR The Twins, Phoenix Triton, Vasavi Atlantis (8) | 181.7 m, 175.6 m, 40 to 45 floors | published; places from the satellite, good to about 8 m |
| Solar cycle track | `docs/research/landmarks/healthway.json` | line and roofed stretches mapped, look from photographs |
| Kakatiya arch and Nandi | `docs/research/landmarks/kakatiya-arch.json` | only the places are known |

## Guesses
- Height, carving and direction of the Kakatiya arch and of the Nandi: no free photo was found.
- Fronts of the high-rises that no photograph shows (marked `guess` in `towers.json`), and the plan of the 15 outlines drawn by hand.
- Sri Aditya Vantage: four shells under nets and cranes, as high as their shadows were on 13 December 2026.
- Level of the Musi: three still pools at 511, 509 and 507 m above the sea, read from the height of its banks. The river is a line on the map; its width of 9 to 14 m is from the satellite picture.
- Bare earth beside the roads without a footpath and posts with cables along them: drawn with the shares read in Manikonda and Yousufguda (`pipeline/section/edges.py`). Not along the Ring Road and its service roads, where photographs show hedges and grass (`edges.json`).
- Colours of houses in the villages, the shop names but for 82 that open lists of places give, and the Telugu spelling of names, which were written by sound.

## Known faults
- One road has no partner behind the border, at (-2230, 5122): Neknampur is not built yet. The same goes for the borders to Kokapet and the Financial District, where the Ring Road simply ends.
- 24 m² of paving are steeper than 1 in 3, at eight small places, the largest between the walls of the Ring Road at (-3226, 4110).
- A step of 1 cm at the end of the cycle track's bridge over the Musi, at (-3399, 6071).
- The rock cut beside the service road near (-3560, 6924) is plain ground, and the shrine on top of it is missing.
- A tower of 106 m by the height map at (-2407, 6076) stands without a name.
