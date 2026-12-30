# Kokapet and Gandipet

Section `kokapet`: 9.2 km² west of Narsingi and south of the Financial District, x -7424 to -3840, z 3584 to 6144 (metres of the one map, `docs/AREAS.md`). Built on 30 December 2026 by the steps of `docs/NEW-AREA.md`.
The Outer Ring Road from Narsingi to the Financial District with the circle at Kokapet, the towers of Neopolis and the Golden Mile, the old village, Shankarpalli Road with the colleges CBIT and MGIT and Ocean Park, Kokapet Lake, the east shore of Osman Sagar, and 93 high-rises, many of them still building.

## Where things come from
| What | Source |
|---|---|
| Roads, outlines, names, cycle track | OpenStreetMap (ODbL), Overture Maps |
| Ground | Copernicus GLO-30, fitted to the two neighbours' borders; 3,800 points of NASA's ICESat-2 laser on open ground, water and roads, 2018 to 2026 |
| Heights of buildings | Open Buildings 2.5D Temporal, mid 2023 (CC BY 4.0), corrected as in HITEC City; 50 roofs by the laser; 100 buildings set by hand |
| Buildings on no map | 552 outlines traced from the height map (`traced.json`); 60 drawn by hand on the Sentinel-2 picture of 13 December 2026 (`towers.py`) |
| Fronts, signs, kerbs, median, power line | Mapillary (drive btNREg8rCaLVJvyZ6epBwu of 3 December 2026 along Shankarpalli Road), CC BY-SA 4.0; photographs on Wikimedia Commons, named one by one in `pipeline/kokapet/towers.py`. Looked at only: no picture is in the repository |
| Trees | crowns of Meta and WRI's canopy height map at 1 m, where the satellite picture of 2026 still shows green |
| Bus stops | timetable of TGSRTC, February 2026 |
| Floors of the high-rises | named at the top of `pipeline/kokapet/towers.py` |

## What was measured, counted, estimated
| What | Value | How known |
|---|---|---|
| Buildings | 4,800 | 4,446 heights from the height map, 50 from the laser, 100 set by hand, 7 from OpenStreetMap, 196 guessed |
| SAS Crown, The Trilight, Jayabheri The Pinnacle, My Home Apas, Grava Business Park | 235, 170 to 202, 193, 155, 156 m | published |
| Towers still building | 74 to 162 m | length of the shadow on 13 December 2026, sun 44.4 degrees up; tested on Grava Business Park; good to about 12 m |
| Outer Ring Road, its two openings, ramps and service roads | levels along them in `facts.py` | laser where a track crosses; between them the Copernicus ground and the clearance below |
| Kokapet Lake | 23.6 m below the map's zero (536.4 m above the sea) | laser, April 2024 and April 2025 |
| Osman Sagar | 15.4 m below the map's zero | full level 1,790 ft less one metre; the laser saw 14.2 to 19.4 m on six days |
| The Minar (Jewel of Nizam) | `docs/research/landmarks/jewel-of-nizam.json` | outlines and height mapped, parts measured on a photograph |
| Ocean Park's entrance | `docs/research/landmarks/ocean-park.json` | two photographs of 3 December 2026 |
| Solar cycle track | `docs/research/landmarks/healthway.json` | line and 1.1 km of roofed stretches mapped |

## Guesses
- Fronts of the high-rises that no photograph shows (`"sides": "guess"` in `towers.json`), the plan of every outline drawn by hand, and how far the shells of December 2026 have been clad.
- The name DSR Valar for the slab at the north edge near (-6308, 3636); two towers of the Golden Mile (plots 1 and 8) stand without a name.
- What stands beside the main roads: 89 huts and carts and 9 km of sheet iron and block walls before empty plots, by shares in `edges.json`; none was counted here.
- The hedge in the divider of Shankarpalli Road goes on beyond the drive of December 2026, and the 19 pylons north of the road stand evenly between those on the photographs.
- Three long white roofs by the southern border near (-4480, 6040) are flats of about 18 m: their shadows say so, no map or photograph does.
- Roofs, pumps and price boards of the two petrol stations, `src/landmarks/petrol-stations/stations.ts`.
- Colours of the houses in the village; shop names but for those that open lists of places give; the Telugu spelling of names, which were written by sound.

## Known faults
- The new streets west of Grava were laid on earth heaped up since 2021. Most laser passes are older and show the old slope, up to 6 m lower or higher; only three points of January 2026 could be used there.
- North of z 3584 and west of x -5888, and beyond the southern and western borders, nothing is built yet: roads simply end there.
- The two streets that pass below the Ring Road have 4.9 m of free height under a deck drawn 1.7 m thick; the real ones were not measured.
- A mapped footpath up the rocks near (-6610, 3870) is steeper than 1 in 3 in a few places.
- Two white temple towers stand before the minar on the photograph; their place is not known, so they are missing.
- The arches of the two villa gates beside MGIT are missing: seen on one photograph only.
- The height map is of mid 2023. Houses built since then are missing, but for the high-rises.
