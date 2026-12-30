# Yousufguda and Krishna Nagar

3.2 km² east of HITEC City: x 2230 to 5376, z -512 to 512. 6,132 buildings, Yousufguda Main Road under the Blue Line, Yusufguda metro station, the indoor stadium, Krishnakanth Park. Made by the common steps ([NEW-AREA.md](../../NEW-AREA.md)) and the files in `pipeline/yousufguda/`.

## Where things come from
| What | Source |
|---|---|
| Roads, outlines, metro tracks, parks, names | OpenStreetMap (ODbL), Overture Maps |
| Ground | Copernicus GLO-30, fitted to HITEC City's border |
| Heights of buildings | Open Buildings 2.5D Temporal, mid 2023 (CC BY 4.0), corrected as in HITEC City; five roofs by NASA's ICESat-2 laser |
| Names of shops | Overture Maps, places (CDLA Permissive 2.0, Apache 2.0, CC0), 30 December 2026 |
| Trees | Canopy Height Maps v2 of WRI and Meta, 1 m (CC BY 4.0, © 2016 Maxar), kept where the satellite picture still shows green |
| Bus stops | OpenStreetMap, and the timetable of TGSRTC of February 2026: contains data provided by TGSRTC |
| Floors, colours, shop boards, station, stadium, temple | Street photos on KartaView (CC BY-SA 4.0): drives 2080250 and 2080478 of 11 February 2020, 2078402 and 2078398 of 7 February 2020, 5988313 of 28 August 2022. Only facts were read; no picture is in the game |
| Kind and colour of 74 more fronts, 28 more shop boards | Street photos on Mapillary (CC BY-SA 4.0) of 2018 to 2026, most of 2020, read by a program (`fronts.json`, `boards_read.json`); no picture is in the game |
| Edges of the streets | 102 pieces of road seen from above and 40 street photos (Mapillary, CC BY-SA 4.0, 2019 to 2026), `edges.json`: bare earth or grass on most of Road No. 10, a paved strip on its first 70 m; footpath with posts or a railing on Road No. 36; earth with stalls on Street No. 1 |

The laser crosses five roofs well enough to use: 14.2, 12.7, 9.4 and 5.1 m on houses in the section, 7.0 m on one just north of it. On the four the raw height map lies 1.6 to 4.7 m lower, as it does in HITEC City, where the correction comes from. Four small roofs are too few to make a correction of their own.

**742 more buildings** (12 ha of roofs beside 85 ha on the maps) stand in the height map but on no map: infill between the houses of Krishna Nagar and Yousufguda Basti, and a few larger ones. `pipeline/section/trace.py` drew their outlines (`traced.json`); 644 of them are in the game, the others were too small or stood in a lane. Place, size and height are good to a few metres, corners are not.

## Set by hand
- **34 buildings** with floors, use and the nearest wall of the building kit (`readings.json`), most of them on Yousufguda Main Road and near the station, only where the height map of 2023 still shows the same house.
- **20 shop boards** with their words as painted (`boards.json`). All other names are real where Overture knows a shop at the house (210 names on 142 houses with those of all boards), and else invented by the rule in CLAUDE.md.
- **Fronts read by a program** (`pipeline/section/fronts.py`) are no work by hand, but checked against 40 houses that were read by eye: the colour fits on 27 of 35, the kind of front on 29 of 38, and 21 of 36 boards were found, none invented. A board is in the game only if a second reader, a photo of another day or the open list of places has its words too. 84 houses that somebody has read lend their character to the houses round about.
- **Yousufguda Main Road** lies on both sides of the viaduct. OpenStreetMap has its carriageways 5 to 9 m too far east (`shape()` in `facts.py`).
- **Two houses of "90 m"** and several of "20 m" with one floor are wrong heights on OpenStreetMap; the height map has 14 to 17 m.
- **Stadium, temple and station** are models: `kvbr-stadium`, `pochamma-temple` and `metro-yusufguda` in `docs/research/landmarks/`.

## Guesses
- **Which house a name belongs to.** Names of Overture lie 10 to 18 m off, measured against boards read on photos. The street and the block are right, the door is not always.
- **Kind of tree.** The map knows place and height; the kind follows the shares of each sort of street. Inside a closed crown the number of trunks is estimated from the width a tree of that height has.
- Height of the viaduct: 13.5 to 15.2 m over the street, as at the other stations of the line.
- The east stairs of the station (+-5 m) and its north-east end wall.
- Roof colour and three sides of the stadium; the words on its board follow the building's name, the photo is too coarse to read them.
- Fronts and colours away from the main road.
- The edges of Yousufguda Main Road: most of its photos were taken through a car's side window. It has the common share, a footpath on 30 % of its length.

## Still missing or out of date
- Most photos are of 2020, those of Mapillary run from 2018 to 2026. What was built or painted since is not known.
- **The lake in Krishnakanth Park** is being made four times as large at the end of 2026, from 3 to 12 acres ([Telangana Today, 27 December 2026](https://telanganatoday.com/krishna-kanth-park-closed-for-lake-works)). The game shows the park as it was mapped before.
- The Blue Line has a gap of 2.3 km across Jubilee Hills, whose section is not built. Trains come in at one end of each piece and leave at the other.
