# Khanamet, Izzat Nagar and KPHB 9th Phase

Built with the common steps ([NEW-AREA.md](../../NEW-AREA.md)), December 2026. What is known of this section stands in `pipeline/khanamet/`; landmarks: [HITEC City station and the railway](../landmarks/hitec-rail.md), [HITEX](../landmarks/hitex.md), Nexus Hyderabad Mall (`../landmarks/nexus-hyderabad.json`).

Build it again: `make.py khanamet bake`, then `rail.py`, then `make.py khanamet publish`. `rail.py` reads the finished ground and writes the tracks into the model:
`HYD_AREA=khanamet HYD_WORLD=$PWD/data/build/world data/.venv/bin/python pipeline/khanamet/rail.py`

## Roads
| What | Known | Source |
|---|---|---|
| Underpass at HITEC City station | Four lanes, 410 m long, 20.6 m wide, service roads of 9 m and 11 m, opened 5 April 2021 | <https://newsmeter.in/hyderabad/ktr-inaugurates-four-lane-hi-tech-city-road-under-bridge-676458>, <https://www.thehansindia.com/telangana/hi-tec-city-to-kukatpally-traffic-hurdles-set-to-ease-631471> |
| Kaithalapur bridge over the railway | Four lanes, 675.5 m long, 16.6 m wide, opened 21 June 2022 | <https://www.thenewsminute.com/amp/story/telangana/hyderabad-gets-another-new-flyover-ktr-inaugurates-kaithalapur-road-over-bridge-165140> |
| KPHB Road's flyover over the station | Two lanes each way, a raised median with pots and lamps, yellow and black walls | KartaView pictures (CC BY-SA 4.0) |

The step of 2.2 m that the trial showed at (152, -3732) was the station's underpass: the map has it, the ground model did not. Its level is now in `facts.py`.

The "quarry" at (320, -2560) is a pond (OpenStreetMap way 1199771915) at the foot of a hill of rubble. It stays as measured.
- 30 December 2026: where KPHB Road's flyover comes down in the south, two tiles of ground (0_-12, 1_-12) were baked again with its full width of 9 m; the road narrows over 20 m now, ten shrubs left the lane and a dustbin moved to the divider.

## Heights
- NASA's ICESat-2 measured 43 roofs (`laser.py`, `laser.json`), 38 of them on buildings that the bake draws. The others come from the open height map of 2023 and from OpenStreetMap's floors.
- The Lodha tower w571261620 is 102.4 m by the laser and 132 m by OpenStreetMap's floors. The laser passed while it was being built, so the map's floors are used.
- Towers checked against pictures and against what the builders say: Kohinoor (7 towers), Indis One City (5 towers of 32 floors).

## Houses that no map has
OpenStreetMap and Overture lack many newer buildings, above all in the crowded quarter north of the railway. `pipeline/section/trace.py` found 812 blocks in the height map of 2023; `tidy.py` leaves out 169 of them (where a better known building stands, the rims of large buildings, tents on HITEX's yard, blocks that lie on roads) and cuts large closed blocks north of the railway into houses. That gives 797 outlines, 19 hectares of roofs, in `traced.json`. Place and height are good to a few metres. guess: where one house ends and the next begins.

Order: bake once without `traced.json`, `trace.py`, `tidy.py`, then `bake from buildings`.

## Names
23 places and 35 roads in English and Telugu (`places.json`, `streets.json`). The English names are OpenStreetMap's. guess: the Telugu is the English name written by its sound, with the usual words for road, colony and hospital; only the station's name was read off its own boards. Somebody who reads Telugu should look through them.

## Fronts, trees and stops
| What | Source |
|---|---|
| 304 real names of shops on 219 houses | Overture Maps, places (CDLA Permissive 2.0, Apache 2.0, CC0) of December 2026; 31 boards on 24 houses from street photos |
| Kind of front of 98 houses, colour of 97 | Street photos on Mapillary (CC BY-SA 4.0), 2018 to 2026, most of July 2020, read by a program (`fronts.json`, `boards_read.json`; `pipeline/section/fronts.py`). Looked at for facts only. 36 of the readings were compared with the photos by eye |
| 51,700 trees | Canopy Height Maps v2 of WRI and Meta, 1 m (CC BY 4.0, © 2016 Maxar), kept where a satellite picture of April 2026 still shows green |
| 11 bus stops | OpenStreetMap, and the timetable of TGSRTC of February 2026: contains data provided by TGSRTC |
| Edges of the streets | 95 pieces of road (3.5 km) seen from above, put together from the same street photos (`edges.json`). Bare earth nearly everywhere; a painted kerb with grass behind it on Hitex Road |

guess: which house a name of Overture belongs to (its points lie 10 to 18 m off), the kind of each tree, and the fronts of all houses that no photo shows: they take after the read houses round about.

## Guesses
Every one is marked `# guess:` in the scripts. The important ones:
- Free height in the station's underpass (5.5 m) and in the two old subways (3.6 m); two boxes with walls of 0.9 m.
- Rails: no steeper than 1 in 100 between the laser's passes.
- Free height of 6.5 m under road bridges over the electrified line.
- Which stall, pot and lamp stands where on the forecourts.

## Not built
- HICC and the Novotel, Kohinoor, Lodha Bellezza, Yashoda Hospital and Indis One City are ordinary houses with the right size, not models of their own.
