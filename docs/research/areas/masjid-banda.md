# Masjid Banda and the north of the University

8.1 km² north-west of Kondapur: x -5888 to -3070, z -5300 to -2435. Old Bombay Road along the University of Hyderabad, Masjid Banda Road with its shops, Gopi Cheruvu, the railway between Chandanagar and Hafeezpet. Made by the common steps ([NEW-AREA.md](../../NEW-AREA.md)) and the files in `pipeline/masjid-banda/`.

## Where things come from
| What | Source |
|---|---|
| Roads, outlines, lakes, tracks, power lines, names | OpenStreetMap (ODbL), Overture Maps |
| Ground | Copernicus GLO-30, bent towards 1,603 points of NASA's ICESat-2 laser (before: half of them within 1.1 m; after: within 0.4 m) |
| Heights of buildings | Open Buildings 2.5D Temporal, mid 2023 (CC BY 4.0), corrected as in HITEC City; 38 roofs by the laser |
| Widths of roads, kerbs, floors, colours, trees, power towers | About 2,000 street photos: Mapillary (August 2018, February 2020, October 2024, March to June 2025) and KartaView (December 2019, October 2024, June 2025), both CC BY-SA 4.0. Only facts were read; no picture is in the game |
| Shop names, trees, bus stops | Overture's list of places; the 1 m map of crowns by Meta and WRI (24,969 trees that the satellite still saw green in December 2026); TGSRTC's timetable (11 stops) |
| Edges of the streets | 24 street photos on Mapillary along Old Bombay Road and Masjid Banda Road (`edges.json`): bare earth, hardly any footpath; Masjid Banda Road without painted lines |
| Towers younger than the maps | Sentinel-2 scenes of 7 April and 13 December 2026; [skyscraperpage.com](https://skyscraperpage.com/b192457); pages of brokers, named in `known.py` |

## Set by hand
- **14 towers that no map has.** Candeur Lakescape: seven towers of 48 floors and 160 m by the lake road, topped out in 2025. Hallmark Altus: two shells in concrete with cranes, half of 52 and 47 floors. Five slabs of about 45 floors between Old Bombay Road and Gopi Cheruvu; their name was not found.
- **37 more towers with fronts of their own**: Aparna Serene Park (14), My Home Mangala (11), Aparna Luxor Park (4), SMR Vinay Iconia (2), Vamsiram Jyothi Granules (2), Prime Legend, three without a known name (`known.py`).
- **943 buildings traced from the height map** (26 ha of roofs beside 125 ha on the maps; `traced.json`): place, size and height are good to a few metres, corners are not.
- **Divided roads** at their true width. OpenStreetMap draws the two sides too close; `pipeline/section/dual.py` moves them apart: Old Bombay Road 10.2 m a side with a planted divider of 3.2 m, Masjid Banda Road 7.8 to 8.4 m, Gouthami Enclave Road 7.6 m, Masjid Banda Main Road 7 m.
- **The power line along Old Bombay Road** is on no map: 14 lattice towers placed by photos, on the campus side. Four mapped lines have their towers and wires too.
- **The railway** begins and ends at the height of the rails next door and passes over the Vaishali Nagar underpass.

## Guesses
- Plan, turn and colour of Candeur Lakescape and Hallmark Altus, and how high the shells of Altus stand (27 and 24 floors; a broker's page says "50 %" in September 2026).
- Floors of the five slabs by Gopi Cheruvu: 45, scaled in two photos to 130 to 160 m.
- Underpass: 3.6 m of headroom, 6.4 m wide, slopes of 9 %. It was being widened in autumn 2026.
- Spring Valley Road: no picture, so width and divider follow the others.
- The backs of all towers, and the fronts away from the main roads.
- Telugu names were spelled by ear and need a look by somebody who reads Telugu.

## Still missing or out of date
- The University has no street photos: its buildings are plain two- and three-storey houses between trees, and its gates are not modelled.
- 145 shop names are real (Overture's open list of places; some may sit one door off), the others are invented by the rule in CLAUDE.md. Fronts have not been read from photos by `section/fronts.py` yet.
- Old Bombay Road is 10 m a side here and 7.4 m in Gachibowli's part; the change lies at the border at (-4835, -2437).
- Raghava Halo (three towers of 52 floors, 5 % built in July 2026) is left out.
