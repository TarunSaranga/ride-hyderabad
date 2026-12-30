# Nallagandla

7.9 km² north-west of Gachibowli: x -8960 to -5888, z -4096 to -1536. Nallagandla Road with Aparna Neo Mall and the towers of the Aparna estates, Gopanpally in the south, Nallagandla Lake, the western half of the University of Hyderabad. Made by the common steps ([NEW-AREA.md](../../NEW-AREA.md)) and the files in `pipeline/nallagandla/`.

## Where things come from
| What | Source |
|---|---|
| Roads, outlines, lakes, power lines, names | OpenStreetMap (ODbL), Overture Maps |
| Ground | Copernicus GLO-30, bent towards 1,553 points of NASA's ICESat-2 laser |
| Heights of buildings | Open Buildings 2.5D Temporal, mid 2023 (CC BY 4.0), corrected as in HITEC City; 31 roofs by the laser; towers by their storeys |
| Widths of roads, storeys, colours, boards, trees, pylons | Mapillary (CC BY-SA 4.0), looked at only: 439 photos of August 2018 and 227 of 8 March 2026 along Nallagandla Road. Their positions near the mall lie about 31 m too far north; places were read with the corner of the mall as the fixed point |
| Storeys of the towers | [Sarovar Towers](https://skyscraperpage.com/b193326), [Honer Aquantis](https://honerhomes.com/honer-aquantis), pages of brokers named in `known.py` (houssed.com, roofandfloor.com, gharpe.com), each held against the photos or the laser |
| Aparna Neo Mall | The outline of the map, the height map, the laser of 30 April 2026, six street photos of 8 March 2026; opening, size and shops from [Telangana Today, 27 May 2024](https://telanganatoday.com/aparna-constructions-and-estates-launches-its-first-mall-in-hyderabad). Each fact in `docs/research/landmarks/aparna-neo-mall.json` |
| Shop names, trees, bus stops | Overture's list of places; the 1 m map of crowns by Meta and WRI; TGSRTC's timetable |

## Set by hand
- **134 buildings with a front of their own** (`known.py` writes `readings.json` and `towers.json`): Aparna Sarovar, Sarovar Grande, Zenith and Zicon, CyberLife, CyberZon, Cyber Commune, Hima Sai Lake View Towers, Ramky One Galaxia and Kosmos, Honer Vivantis and Aquantis, Citizens Specialty Hospital, DMart, the School of Life Sciences with its courts.
- **Aparna Sarovar Towers** are on no map: three towers under construction, in concrete with cranes. The laser saw 26 m on 26 January and 43 m on 30 April 2026.
- **378 buildings traced from the height map** (`traced.json`): place, size and height are good to a few metres, corners are not.
- **30 shop boards** read on photos (`boards.json`) and 87 more names from open data at the place of the map.
- **Divided roads** at their true width: Nallagandla Road 9.6 m a side with a divider of 2.6 m, planted with a clipped hedge and young peepal trees; 7.4 m a side north of z -3700. Old Bombay Road 10.2 m.
- **Nallagandla Lake** has the water of 7 April 2026 (`WATER_DAY` in `facts.py`), with green marsh round it (`local.py`). Since August 2026 the lake is being dug out ([Telangana Tribune, 15 August 2026](https://www.telanganatribune.com/hydra-commissioner-launches-nallagandla-lake-restoration-as-farmers-donate-land-for-development/)) and it lies dry on the scene of 13 December 2026.
- **The two lines of lattice pylons along Nallagandla Road** are not on the map (`streets.json`, `pylons`); 25 mapped lines have their towers and wires too.

## Guesses
- 100 Feet Road and Tellapur Road: 7.2 m a side, no photo.
- Fronts and colours away from Nallagandla Road, the backs of all towers.
- Three towers north of Ramky One Galaxia and the new round building on the campus: their names were not found. One of the three could be Ramky One Orbit (three blocks of 15 floors at 17.46176, 78.30643 by a broker's page).
- Huts and carts are few beside villas and walled estates; hedge and trees beside the lanes of the University.
- Telugu names were spelled by ear and need a look by somebody who reads Telugu.

## Still missing or out of date
- **Nallagandla itself hangs on nothing yet.** Its 97 km of streets go on only to the north, into Lingampally: Nallagandla Road at (-7910, -4096), 100 Feet Road at (-8320, -4096), Nallagandla-Tellapur Road at (-8870, -4055). The two gates in the wall of the campus near (-7540, -2550) are private on the map and stay shut. The University's 19 km hang on Gachibowli. Until Lingampally is built one gets there only by `?ll=17.4668,78.3098`.
- When Lingampally is in, these places can go into `src/areas/nallagandla/places.json`: Aparna Neo Mall (w1212194479, x -7760, z -3160: set to open on 31 May 2024, with more than 80 shops and a cinema of over 1,200 seats), Citizens Specialty Hospital (n6536715097), the temple of Sri Ranganatha Swamy at Gopanpally (n6377187394).
- The University has no street photos. Its houses are plain blocks between trees, its gates are not modelled.
