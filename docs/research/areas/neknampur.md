# Neknampur, Ibrahim Bagh and Bairagiguda

7.7 km² west of Golconda and south of Manikonda: x -2230 to 768, z 5120 to 7680. 4,850 buildings, Gandipet Road with the bridge over the Musi, both halves of Neknampur Lake, Alkapur Township's south, Vasavi College, the two monuments of Ibrahim Bagh and the villages of Neknampur, Bairagiguda and Gandhamguda. Neighbours: Manikonda, Narsingi, Golconda. Made by the common steps ([NEW-AREA.md](../../NEW-AREA.md)) and the files in `pipeline/neknampur/`.

Grounds of the army lie on both sides of Gandipet Road. They are built from the open map alone, plainly, and nothing was looked up about them. The road shows a red wall and fences of posts there; gates and signs are left out on purpose.

## Where things come from
| What | Source |
|---|---|
| Roads, outlines, lakes, river, water towers, power lines, names | OpenStreetMap (ODbL), Overture Maps |
| Ground | Copernicus GLO-30, fitted to the neighbours' borders, with 1,291 points of NASA's ICESat-2 laser (`ground_points.csv`) |
| Level of Pedda Cheruvu and of the Musi | The same laser: the lake 43.85 m under the map's zero by day (August 2020, January 2026), the river from -54.4 at Bairagiguda to -61.6 at Golconda's border |
| Deck of the bridge over the Musi | One laser point, 3.3 m over the water |
| Heights of buildings | Open Buildings 2.5D Temporal, mid 2023 (CC BY 4.0), with 36 laser readings on roofs |
| Eleven towers built since 2023 | Outlines and shadows on Sentinel-2 (13 December 2026), `towers.py` |
| Gandipet Road: kerbs, footpaths, walls, fences, fronts, boards, petrol stations | Mapillary, 13 and 30 June 2020 (CC BY-SA 4.0, looked at only) |
| Taramati Baradari | Four of those photos solved together with their cameras; near photos on Wikimedia Commons (2017, 2020, 1924), [Wikipedia](https://en.wikipedia.org/wiki/Taramati_Baradari), [MIT Libraries](https://dome.mit.edu/handle/1721.3/36816) |
| Premamati Mosque | One photo on Wikimedia Commons solved to a pixel, [published measures](https://telangana360.com/2023/09/premamati-mosque.html), [Wikipedia](https://en.wikipedia.org/wiki/Premamati_Mosque), [MIT Libraries](https://dome.mit.edu/handle/1721.3/36760) |

No photo is in the game.

**Two rocks with walls on top.** The radar map smooths both hills and takes walls and shrubs for ground. `hill()` in `facts.py` keeps the land under a lid at the foot of the terrace walls; the walls and terraces themselves are models.

**Buildings on no map.** `pipeline/section/trace.py` drew 930 roofs that stand in the height map of 2023 but on no map (`traced.json`). 21 were walls, terraces, tanks or have gone since (`gone` in `readings.json`).

## Set by hand
- **Taramati Baradari** (`src/landmarks/taramati-baradari`): the pavilion with its double arches and pierced parapet on a base of stone, the terrace with the gallery in its northern side, the stairs, and at the road the gate, the dairy stall, the fence of white posts, the steel hoops, the restaurant and the long cream wall.
- **Premamati Mosque** (`premamati-mosque`): the granite hall with its great cornice, the front with five arches, the terrace on its row of arches.
- **Gandipet Road** (`gandipet-road`, `edges.json`): red wall, wall of cut stone, fences of posts, sheets, plastered walls and footpaths where photos show them.
- **Three petrol stations** (`src/landmarks/petrol-stations`), **twelve water towers** (`neknampur-tanks`), 43 power towers by the common step.
- **65 houses and 8 shop boards** read on photos (`readings.json`, `boards.json`), three places to visit, 13 street names in Telugu.

## Guesses
- The south side of the pavilion, its hall, three sides of the restaurant, how deep the stairs' steps are. The pavilion's place on the terrace is good to 3 m.
- The height of the mosque's terrace (to 3 m), the size of the five arches, piers and turrets of the front, its hall, everything on the south side.
- Form, paint and heights of the water towers. The one on the hill at (-299, 5708) is moved 9 m, because the map leads a lane through it.
- The Musi as level pools with small falls between them, 11 m wide. The bridge is level from end to end.
- Every front away from Gandipet Road: no open street photo exists of Alkapur Township's south, Neknampur or Gandhamguda. Huts and carts there follow `trade` in `edges.json`.
- Fronts of the eleven new towers.
- Telugu names follow the sound of the English ones.

## Still missing or out of date
- **Neknampur Lake** has open water in Pedda Cheruvu as on 7 April 2026. On 13 December 2026 it was empty and dug out. The [floating island of plants](https://www.thenewsminute.com/telangana/3500-saplings-floating-islands-help-rejuvenate-hyd-neknampur-lake-75819) of 2017 is not built, since no source says where it floats.
- The open air theatre, the banquet hall and the pool behind Taramati Baradari are plain houses.
- The great arch "ACCURATE" near (-2195, 6000), the blue and red bus shelter at (20, 6755), army gates.
- The map shows an Essar station at (-1163, 6336); photos of 2020 show a station in other colours 250 m further south-west, which is the one built.
- Everything on Gandipet Road is as of June 2020.
