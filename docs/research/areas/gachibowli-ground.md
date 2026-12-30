# Gachibowli: roads and street

The section between HITEC City (x -2230) and x -5888, z -2435 to 1280: Old Bombay Road, ISB Road, the Outer Ring Road, the campuses of the university, IIIT and ISB. Metres of the one map (`docs/AREAS.md`).
Sources: OpenStreetMap for every line (ODbL), Copernicus DEM for the ground, KartaView and Mapillary (CC BY-SA 4.0) for what was seen on the street. In code: `pipeline/gachibowli/facts.py` (levels, one bridge), `local.py` (kerbs), `streets.json` and `places.json` (names).

## Levels
| Place | What | How known |
|---|---|---|
| (-2384, 454) | A lane goes under the Outer Ring Road; the PJR Flyover passes over both. The map has 47 m of it as a tunnel | mapped; **guess:** 2.9 m free height, slopes of 1 in 8 |
| (-2405, 478) | South foot of the PJR Flyover: a ramp between walls up to about 3.5 m, then the first span | read, KartaView 10086217/76 to 80, October 2024 |
| (-2330, -280) | The old Gachibowli Flyover comes in at the border 6 m up. **Guess:** its north ramp goes on for 25 m; its south side falls with 8.7 % for a short stretch, steeper than the real one can be | mapped, slope not measured |
| (-3808, 178) | Foot bridge over ISB Road, stairs on both sides, in a tube of teal lattice (`src/landmarks/gachibowli-street`). The west stairs stand 3.4 m further out than mapped, because the map has them on the traffic lane | read, KartaView, 2020 and 2024 |

## Street
| Where | What | How known |
|---|---|---|
| ISB Road, Gopanpally - Wipro Road | kerbs green and white | read, 2020 and 2024 |
| Outer Ring Road | kerbs white and black | read, 2024 |
| Old Bombay Road, DLF Road | kerbs yellow and black, as in the rest of the city | read, 2024 |
| ISB Road | paved footpath and railing at 6 of 7 places; at the seventh it was being dug up in June 2026 | Mapillary, 2018 to 2026 (`edges.json`) |
| Gopanpally - Wipro Road, Pullela Gopichand Road | footpath on about half of the length, else earth | Mapillary, 2019 to 2026 |
| Old Bombay Road, DLF Road | earth with parked vehicles or grass at 4 of 5 places | Mapillary, 2018 to 2026 |
| Masjid Banda Road | earth and parked vehicles, light tarmac without lines | Mapillary, 2019 and 2024, its north end only |
| Side lanes | bare earth on every one of the pieces seen from above | Mapillary |

The brown truss with round hoops over Old Bombay Road at (-3091, -679) looks like a foot bridge from afar. A sharp photo (KartaView 1175118749) shows an empty frame for banners, without floor or stairs. It is a model (`src/landmarks/gachibowli-street`).

## Names
35 streets, 21 places and 5 quarters in Telugu and English. Spellings come from OpenStreetMap and from the list of the older parts (`src/props/names_te.txt`); **guess:** the others, written out by sound.

## Not right yet
- Three spots steeper than 1 in 3 (4.7 m² in all): (-2411.8, 544.0), (-3164.9, -1051.8), (-3839.3, -1389.0).
- A step of 0.28 m on the stairs of the foot bridge at Microsoft (-4265.9, 760.9).
- Widths of the campus roads are those of their class. Trees beside Old Bombay Road follow the satellite picture, not the photos.
