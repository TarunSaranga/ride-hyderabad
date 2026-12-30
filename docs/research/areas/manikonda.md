# Manikonda and Puppalaguda

Section `manikonda`: 8 km² south of HITEC City, x -2230 to 768, z 2435 to 5120 (metres of the one map, `docs/AREAS.md`). Built on 29 December 2026 by the steps of `docs/NEW-AREA.md`.
Sources: OpenStreetMap and Overture (roads, outlines, names), Copernicus (ground), Google Open Buildings 2.5D Temporal of mid 2023 (heights and outlines that no map has, CC BY 4.0), NASA's ICESat-2 laser (public domain), photos on Wikimedia Commons. Street photos (looked at on 30 December 2026, after this section was built): Mapillary has 2,708, about 1,650 of them sharp daylight pictures of June 2020 along the main roads; KartaView has 28 sharp ones of January 2019 at the entrance of Lanco Hills. `pipeline/section/photos.py` cuts the fronts out of Mapillary's and puts each on its house; 61 houses and 63 shop boards were read from them. No street photo is in the repository.

![Three streets of Manikonda in the game, before and after the fronts were read](../../pictures/manikonda-fronts.webp)
_The same three spots in the game: left as the rules made them, right as read from the street photos. Top: the green flats and the shops opposite. Middle: Party Addiction and AS Mobile Store. Bottom: Landmark Gift Gallery and the mustard front behind it._

![Three streets of Manikonda in the game, before and after their edges were read](../../pictures/manikonda-street-edges.webp)
_The edges of the same streets: left with paved footpaths, hedges and lane lines by rule, right with bare earth, electric posts, dusty tarmac and larger shop boards, as on the street photos (`pipeline/section/edges.py`)._

![Three streets of Manikonda in the game, before and after huts, walls and parked vehicles were added](../../pictures/manikonda-roadside.webp)
_What stands beside the road: left before, right with huts under tarpaulins, walls of blue sheet iron, carts, awnings and parked vehicles in small groups (`pipeline/section/roadside.py`, `src/traffic/parked.ts`)._

## What was measured, counted, estimated
| What | Value | How known |
|---|---|---|
| Buildings | 9,446 | outlines from OpenStreetMap, Overture and 2,147 traced from the height map (`traced.json`) |
| Heights of buildings | 8,947 from the height map, 46 from the laser (`laser.py`, `laser.json`), 24 read, 3 tagged, 426 guessed | with the correction found in HITEC City. Beside the laser they come out too low: 1.5 m in the middle of 5 roofs of 8 to 15 m, 3.5 m of 9 roofs of 15 to 30 m. Too few roofs to change the correction, so houses of five storeys and more may lack one storey |
| Traced outlines | 0.49 overlap with 512 mapped houses, where the height map itself has 0.54; 0.74 for the 166 houses where the two agree | `trace.py test` |
| Fronts of 61 houses | use, kind of front and colour (`readings.json`); storeys of 16 of them | read by eye on street photos, nearly all of June 2020. Only houses that the photo surely shows: the places of the photos were corrected first (up to 11 m), and a cut counts from a `fit` of .08 on. The colour is the nearest of the paints that the game has |
| 63 shop boards on 32 houses | name, trade, floor, width and colours (`boards.json`) | the same photos, 61 boards of 2020 and 2 of 2019; only boards that can be read whole. Place good to 1 to 3 m |
| Edges of the main road (Lanco Hills Road from x -860 on, Manikonda Road to x 770) | 2.7 km of edges are bare earth without a kerb, 250 m have a footpath; no painted lines (`edges.json`) | read on 55 of 79 strips of road seen from above, made from 1,416 well placed street photos, nearly all of June 2020 (`pipeline/section/edges.py`) |
| Tarmac | as light as the earth beside it: in the middle 1.1 times, half of 178 strips here and in Yousufguda between 0.8 and 1.5. The lanes of the game had 0.6 and have 0.83 now | the same strips, middle of the road against its edge |
| Walls before empty plots along the main road | of 17 stretches without a house 7 have a wall of blue sheet iron, 7 one of cement blocks or plaster, 3 are open | counted on 18 forward views, one every 50 m, June 2020. 23 of them stand at their places (`edges.json`, good to about 5 m along the road); the other main roads follow the same shares (guess) |
| Huts and carts there | 2 to 3 on 100 m, most under blue tarpaulins, in twos and threes; 23 at their places | the same photos. Which of them still stands is not known |
| Parked vehicles there | 8 two-wheelers and 4 cars, autos and small lorries on 100 m, both sides together; the game has 17 of all kinds | the same photos, in June 2020 with many shops shut. guess: half as many again today |
| Shop boards | 0.8 to 2.0 m high, half of them above 1.3 m | measured on photos that are to scale (`photos.py cut`) |
| Electric posts | on both sides of the main road, most with several thick bundles of cable, coils hanging on them | the street photos. guess: 25 m apart on one side, 40 m on the other |
| Names of shops | 356 shops on 300 houses and 63 large boards upstairs: those read by eye (`boards.json`), the others from Overture Maps, places (30 December 2026) | names of Overture lie 10 to 18 m off (measured in Yousufguda): the street is right, the door not always |
| Trees | 21,278 of the 58,730 plants | Canopy Height Maps v2 of WRI and Meta, 1 m (CC BY 4.0, © 2016 Maxar), kept where the satellite picture still shows green |
| Bus stops | 17: 2 on OpenStreetMap, 15 only in the timetable | timetable of TGSRTC of February 2026: contains data provided by TGSRTC |
| Lanco Hills, 14 towers | twelve of 36 floors and 119 m, one of 27, one of 24 | published, outlines from OpenStreetMap; storeys and fronts from two photos (`towers.py` names them) |
| Sutherland tower | 25 storeys, 88 m, three open parking decks at its foot | counted in a photo |
| The Vue Residences | third tower 85.3 m | laser, 30 April 2026 |
| Tomb of Hussain Shah Wali | `docs/research/landmarks/hussain-shah-wali.json` | one photo and the height map |
| Rock hill of Khajaguda | `docs/research/landmarks/khajaguda-rocks.json` | edge from OpenStreetMap, boulders by rule |

## Guesses
- Footpaths of roads without a street photo follow the share of those with one; no kerb or footpath is known to have been built since 2020. Where each electric post stands, which bundles it carries and where wires cross the road.
- Fronts, colours and most shop names away from the towers and the 61 houses above follow the rules of the main area; nobody has read them from the street.
- Whether the shops of 2020 are still there. Telugu on their boards is written from the English name, except on Karur Vysya Bank.
- The lanes of Chitrapuri Colony climb straight up the slope, up to 15 in 100 (`facts.py`). There may be terraces with walls.
- Which of the published floors (18 to 36) belong to which tower of The Vue, except the third.
- The walls of the tomb below the parapet, and the direction it faces.
- Where each boulder lies, and the size of the banyan at Marri Chettu.
- Telugu spelling of names that te.wikipedia.org does not have.

## Known faults
- 27 m² of paving are steeper than 1 in 3, at six places, most of it in Chitrapuri Colony near (-273, 2632) and beside Lanco Hills Road at (-1580, 2926) and (-1651, 2862).
- The stair of the foot bridge over Lanco Hills Road ends 11 cm above the ground at (-1355, 2929).
- One lane has no partner behind the border, at (768, 2445): Shaikpet is not built yet.
- The three towers of Sukhii Ubuntu (37 floors, under construction) are on no open map and are missing.
- The Golden Temple of Puppalaguda, the Anantha Padmanabha Swamy temple and the caves have no free photo and stand as plain temples or not at all.
