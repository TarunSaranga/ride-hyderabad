# Tolichowki and Film Nagar

5.6 km² between Shaikpet, Golconda and Jubilee Hills: x 2816 to 5376, z 2435 to 4608. Old Bombay Highway with the Tolichowki Flyover, Film Nagar, Paramount Hills, the south of Banjara Hills with Roads No. 12, 10 and 92, Lotus Pond, the police command centre, the Jagannath Temple and the south of KBR Park. The park's wall belongs to Jubilee Hills (`src/landmarks/kbr-park`). Made by the common steps ([NEW-AREA.md](../../NEW-AREA.md)) and the files in `pipeline/tolichowki/`.

Grounds of the army lie in the south-east. They are built from the open map alone, plainly, and nothing was looked up about them.

## Where things come from
| What | Source |
|---|---|
| Roads, outlines, ponds, names | OpenStreetMap (ODbL), Overture Maps |
| Ground | Copernicus GLO-30, fitted to the borders of Shaikpet, Golconda and Jubilee Hills. Two places by NASA's ICESat-2 laser: the hill of Hakeem Baba's dargah, up to 7.5 m higher and steeper than the radar map has it, and the hollow of the dried pond east of it (`hill()` in `facts.py`) |
| Deck of the Tolichowki Flyover | Four laser heights on the deck from two passes, between them a smooth line (`pins()`); the street below by hand (`ground()`), because the radar map saw the flyover |
| Heights of buildings | Open Buildings 2.5D Temporal, mid 2023 (CC BY 4.0), corrected as in HITEC City; the taller roofs by the laser (`laser.json`) |
| Fronts, colours, storeys, shop boards | Street photos on Mapillary (CC BY-SA 4.0), looked at only: June and July 2020 for most houses, 22 August 2025 for the south side of Old Bombay Highway, others of 2018 to 2025 |
| Street edges, carts and huts | 71 of the same photos of April and August 2025; Banjara Hills by drives of 2018 and 2019 (`edges.json`) |
| Command centre, temples, cultural centre | Each fact with its source in `docs/research/landmarks/` |

No photo is in the game.

**Traced buildings.** 1,194 outlines of `traced.json` stand in the height map of 2023 but on no map. Place, size and height are good to about 3 m, corners are not.

**Shop boards of Old Bombay Highway.** The drive of 22 August 2025 looks sideways, straight at the shops, but its places lie some 10 m too far south. It was moved until its photos met the mapped corners. 34 of the 126 boards stand at the same place in open lists of shops; the others were read from the picture alone.

## Set by hand
- **Police command centre** (`src/landmarks/command-centre`): both towers, the two storeys across the square, the hanging block, helipad, auditorium. OpenStreetMap's outline lies 17 m too far east; place and plan follow one open street photo of 2021, the height map and the ring road.
- **Jagannath Temple** (`jagannath-temple`) and **Film Nagar Temple** with the painted retaining wall and the front of the Film Nagar Cultural Center (`filmnagar-temple`).
- **Lotus Pond**: beds of leaves and flowers (`lotus-pond`) and a walk round the water, which no map has (`shape()` in `facts.py`).
- **HP petrol station** on Old Bombay Highway (`petrol-stations`).
- **118 buildings** with front, colour and storeys (`readings.json`), **126 shop boards** with their words as painted (`boards.json`).
- Five places to visit, 15 names for the map screen, 32 street names in Telugu (`streets.json`, `places.json`), written out from the English names, not checked by a reader.

## Guesses
- Command centre: the north and east sides, the ring road's height on the south side (level with the plaza), how far the lawn reaches.
- Jagannath Temple: metres of each part to about 1 m, all carving.
- Film Nagar Temple: everything away from the road. The scaffold and nets of 2020 are left out.
- The flyover's deck between and east of the two laser passes: level over the hollow, 7.3 m over the street, down with 4 %. Its length, 770 m, fits the newspapers of 2015.
- Lotus Pond: where the lotuses grow; the course of the walk, 5.5 m from the shore, 0.6 km of the 1.2 km that newspapers give, and its height over the water (0.9 to 2.3 m).
- The hill of the dargah to both sides of the laser's line.
- Which quarter an unnamed lane belongs to (its street sign).
- Fronts and colours away from the main roads.

## Still missing or out of date
- Small bridges and the gazebo at Lotus Pond: a travel report names them, no open photo shows where they stand.
- The dargah on its hill, the Hare Krishna Golden Temple on Road No. 12, the Apollo Hospitals and the Ravi Narayana Reddy Auditorium stand as plain houses with their names. No clear open photo was found.
- Four small places are steeper than 1 in 3: a footpath of 7 m at (3040, 3206) that may be steps, a corner at (2832, 3064), and two at the border of Jubilee Hills.
- The building site at the gate of Salarjung Colony is that of August 2025.
