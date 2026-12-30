# Lingampally and BHEL Township

11.0 km² in the west of the city: x -8960 to -5888, z -7680 to -4096. Lingampalli railway station, the Mumbai Highway (NH 65) with the BHEL Flyover, the township of Bharat Heavy Electricals behind its gate, Old Bombay Road, Nallagandla Road with its flyover, Candeur Crescent. Made by the common steps ([NEW-AREA.md](../../NEW-AREA.md)) and the files in `pipeline/lingampally/`. With it Nallagandla's own streets (111 km) and the western half of Ameenpur (81 km) can be reached by road: from the station to Aparna Neo Mall in 3.0 km, from the township's gate to the dam in Ameenpur in 3.7 km (the game's own way finder, both ways).

## Where things come from
| What | Source |
|---|---|
| Roads, outlines, lakes, tracks, platforms, names | OpenStreetMap (ODbL), Overture Maps |
| Ground, decks of the two flyovers, rails, level of a lake | Copernicus GLO-30, bent towards 1,264 points of NASA's ICESat-2 laser (`ground_points.csv`) |
| Heights of buildings | Open Buildings 2.5D Temporal, mid 2023 (CC BY 4.0), corrected as in HITEC City; 51 roofs by the laser (`laser.json`); towers by their storeys |
| Lanes, widths, kerbs, trees, walls, fronts, boards, petrol stations, water tank, power line, gate, station | Mapillary (CC BY-SA 4.0), looked at only: 8,147 photos of May 2018 to April 2026, most of them on the main roads; for 2,301 the place is sure enough to measure |
| BHEL Flyover | Opened on 5 May 2025, six lanes, 1.65 km ([Telangana Today](https://telanganatoday.com)); plan from OpenStreetMap, height by the laser, ramps from photographs of 7 April 2025 |
| Candeur Crescent | Five towers of 50 floors over four basements, occupancy certificate of July 2026 ([AP7AM](https://www.ap7am.com/en/132659)) |
| Shop names, trees, bus stops | Overture's list of places; the 1 m map of crowns by Meta and WRI; TGSRTC's timetable |

## Set by hand
- **The railway through Lingampalli station** (`src/landmarks/lingampally-rail`): eleven tracks at the height the laser saw, six platforms, roofs, portal beams over the tracks, a waiting container train, the white wall along Station Road, the low bridge over Old Bombay Road. Each fact in `docs/research/landmarks/lingampally-rail.json`.
- **The gate of BHEL Township** with its letters in Telugu, English and Hindi, the golden statue on the round island and the company's board (`bhel-gate`).
- **Three water tanks** (`lingampally-tanks`), the large blue one at Ashok Nagar after a photograph of 30 July 2025.
- **Seven petrol stations** (`petrol-stations`): canopies from the map or the height raster, price boards solved from photographs.
- **Both flyovers** follow the laser: the deck of the BHEL Flyover lies at 1.0, that of the Nallagandla Flyover at 8.4 to 11.6 in the game's heights (0 = 560 m above the sea). Their ramps are walls of earth up to where the photographs show the first span.
- **128 buildings** read (`known.py` writes `readings.json` and `towers.json`): 21 towers with a front of their own, 102 fronts read by eye on street photos where the place of the photo is sure.
- **68 shop boards** read on photos (`boards.json`), more names from open data at the place of the map.
- **1,199 buildings traced from the height map** (`traced.json`): place, size and height are good to a few metres, corners are not.
- **BHEL Road** and the avenue south of it have rows of rain trees; Nallagandla Road has a hedge and young trees in its divider, and a line of lattice pylons that is on no map (`streets.json`).
- **Street edges** (`edges.json`): footpaths are rare; most roads end in bare earth. `trade` gives Old Bombay Road and Station Road more huts and carts than the lanes, the township hardly any.
- The pond at (-6425, -5116) has the level of the laser of 2 November 2022.

## Guesses
- Fronts and balconies of Candeur Crescent and Aparna Cyberscape: no photograph from the street was found.
- Everything inside the township: hardly a photograph; houses are plain blocks in pale paint. Whether all the quarters still stand was not checked.
- How long the container train is, the roofs' width, the form of the two smaller water tanks.
- Gate, statue and board were photographed in 2018 and 2021, before the flyover was built.
- Telugu names were spelled by ear and need a look by somebody who reads Telugu.

## Still missing or out of date
- The petrol station at (-6637, -6265) shows no roof in the height raster of 2023 and is left out.
- Station building from near by, stairs and ticket halls, people on the platforms.
- The theatres (Asian Jyothi and the closed one at the end of the Nallagandla Flyover) are plain halls.
- Gopi Cheruvu reaches over the border and keeps the level that its neighbour gave it.
- Lakes that are covered with weeds on both satellite scenes are drawn green, without open water.
