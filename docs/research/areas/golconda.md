# Golconda

7.9 km² south of Shaikpet and east of Manikonda: x 768 to 3328, z 4608 to 7680. 10,692 buildings, Golconda Fort with its outer wall, the royal tombs of the Qutb Shahis, Deccan Park (also where it reaches over the border to Shaikpet), Naya Qila, Chevella Road and the Musi. Made by the common steps ([NEW-AREA.md](../../NEW-AREA.md)) and the files in `pipeline/golconda/`.

Large grounds of the army lie in this section. They are built from the open map alone, plainly, and nothing was looked up about them.

## Where things come from
| What | Source |
|---|---|
| Roads, outlines, course of the walls, plans of the tombs, names | OpenStreetMap (ODbL), Overture Maps |
| Ground | Copernicus GLO-30, fitted to the borders of Manikonda and Shaikpet |
| Ground of the fort's hill | Points of NASA's ICESat-2 laser on five passes over the hill (`ground_points.csv`), between them the radar map, corrected (`hill.py`). The top is 610 m above the sea, the court before the pavilion 603 m, the Balahisar gate 532 m |
| Water of the Musi, Shah Hatim Talab and Langar Hauz | The same laser, by day |
| Heights of buildings | Open Buildings 2.5D Temporal, mid 2023 (CC BY 4.0), corrected as in HITEC City; 8 roofs by the laser |
| Fort, walls, tombs | Photos on Wikimedia Commons (looked at only; each fact with its page in `docs/research/landmarks/golconda-*.json`), street photos on Mapillary (CC BY-SA 4.0, looked at only) and the point clouds made from them, published measures |
| Deccan Park | 14 Mapillary photos of January 2017, newspapers of 2015 and 2017, satellite pictures of Sentinel-2 (2026) for what stands and grows there now |
| Lanes in the fort, Chevella Road | Mapillary, January 2017, May 2019, June and July 2020 (`edges.json`) |

No photo is in the game.

**How the ruins on the hill got their places.** One photo of 6 December 2013, taken beside the Balahisar gate, was set against ten corners of walls that the map has and that the photo shows. That gives the camera's place and direction; rays through the other ruins of the photo, cut with the ground from the laser, give their place and height (`src/landmarks/golconda-fort/summit.ts`). A second photo from Nagina Bagh gave the height of the walls on the hill.

**Traced buildings.** 858 outlines of `traced.json` stand in the height map of 2023 but on no map. Place, size and height are good to about 3 m, corners are not. 11 more were walls or monuments (`gone.py`).

## Set by hand
- **Fort** (`src/landmarks/golconda-fort`): Balahisar gate with the wall before it, the hall of the guards, arcades, armoury with three rows of nine arches, Nagina Bagh, Taramati Mosque, Rani Mahal and the other palaces, the stairs, Ramdas's prison, the mosque of Ibrahim, the Mahakali temple between its boulders, the Baradari, both rings of walls, heaps of granite.
- **Outer wall** (`golconda-wall`): 11.6 km from bastion to bastion with Fateh, Mecca, Banjara and Moti Darwaza, Petla Burj and Naya Qila. Where the map draws wall and road into each other (both are good to about 2 m) the wall stands aside: at 14 corners, by up to 2.8 m (`pipeline/golconda/wall.py`).
- **Tombs** (`golconda-tombs`): twelve tombs with their own measures, 27 small ones and mosques, the hammam, Badi Baoli cut into the ground, the tomb without a roof.
- **Deccan Park** (`deccan-park`): the wall and green fence with bougainvillea along the road, two gates, the arch with the park's name, the grassy mount. The conference hall, the pools and the toy train of 1997 to 2017 are gone on the height map of 2023, and so they are here.
- **Bapu Ghat** (`bapu-ghat`, added on 2026-12-30 with Langar Houz): the Gandhi memorial at the east border. White dome under four concrete arches, terrace with grass slopes, sunk entrance, west wing with latticed windows, railing along the road. Measured from 30 street photos of June and July 2020: 18 frames of four drives were solved together, with 2.6 pixels left over. Three outlines that machines had drawn there are gone (`ids.ts`, `readings.json`).
- **Lawns of the citadel** before and behind the Balahisar gate, before the armoury and in the court of the Taramati Mosque, with clipped cones, hedges and walks of concrete blocks, as on photos of 2012 to 2023 (`local.py`, `streets.json`).
- **Trees of the parks**: in the tomb park, the courts of the citadel and Deccan Park only those trees stand that the height map shows (`"lawns"` in `streets.json`).
- **Park ways** are paved with stone and carry no cars (`src/traffic/shut.ts`).
- **Petrol station** on Chevella Road (`src/landmarks/petrol-stations`), 8 places to visit, 12 names for the map screen, 7 street names in Telugu.

## Guesses
Fort:
- Everything inside the ruined palaces: inner walls, how high they still stand, every broken edge.
- Every single boulder. The heaps are where photos show them.
- The outside of the mortuary bath and of the Zenana Mosque, the back of all mosques, the stone rooms on the slope.
- Which of the two stacks of boulders at the temple is which way round.
- A doorway wherever a footpath of the map crosses a wall.

Outer wall:
- Heights: measured only at Fateh Darwaza (9 to 10 m to the walk) and beside the Balahisar gate (8.6 m). Naya Qila has 9 m, the old inner wall 7 m.
- Size and look of all gates but Fateh and Banjara Darwaza. Which merlons are missing.

Tombs:
- Heights of the smaller tombs, right to about a metre from photos. Which small grave is whose.
- The outside of the hammam. At Badi Baoli the 9 m from the rim to the water, the pavilion's side and the stairs.
- The graves on the platforms, and where the plaster is pale or dark. The domes are nearly black as in 2023 to 2025; they may be paler now: the restoration by the Aga Khan Trust for Culture goes on.

Deccan Park:
- The front is that of January 2017. Which of its two gates has the arch.
- The mount is a round hill, 15 m above the dry basin. The papers give 50 feet, the height map shows only where it stands.
- That the ground before the park is paved.

Bapu Ghat:
- The south side, the foot of the covered stair in the east and the places of the garden lamps. The turn of the plan is right to about 4 degrees.

Everywhere else:
- The bridge over the Musi at Langar Houz: one laser point lies on its deck. It is level from its middle on and falls to Chevella Road.
- The edges of the citadel's lawns and every single hedge and bush there.
- Fronts, floors and colours of all houses. No house of this section was read from photos.
- Numbers of huts, carts and walls by the road, and of footpaths in the lanes.
- The canopy, pumps and office of the petrol station, but for their place, height and colours.

## Still missing or out of date
- **Habshi Kaman**, the second gate block with a great arch behind the Balahisar gate, is on no open map. The offices of Akkanna and Madanna could not be placed either.
- The **moat** before the outer wall, guns on the bastions, guard rooms and stairs inside them.
- The insides of the tombs, pipes and basins of the water works, walls and stairs on the overgrown south slope.
- The inner gate and the court behind Fateh Darwaza.
- Bapu Ghat's statue of Gandhi in meditation, its wall of pictures and the stepwell: no open map or photo shows where they stand.
- Which building is the camel stable, Bhagmati's palace or Dad Mahal: the boards on the spot use other names than the map.
- Shop boards as painted: names come from open data, the rest are invented by the rule in CLAUDE.md. Photos of the lanes from 2023 or later are missing on Mapillary and KartaView.
- Blue tarpaulins and fruit carts on the south side of Chevella Road (x 2940 to 3040), the planters in its divider, seen in 2020.
