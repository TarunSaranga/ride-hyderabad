# Borabanda and Moti Nagar

6.0 km² north-east of HITEC City: x 2230 to 5376, z -2435 to -512. 17,978 buildings, Borabanda railway station on the line to Secunderabad, Erragadda metro station with 800 m of the Red Line, four power lines, 220 kV Erragadda Sub Station, the slopes of Rajeev Nagar and Karmika Nagar. Made by the common steps ([NEW-AREA.md](../../NEW-AREA.md)) and the files in `pipeline/borabanda/`.

## Where things come from
| What | Source |
|---|---|
| Roads, outlines, railway, metro tracks, power lines, parks, names | OpenStreetMap (ODbL), Overture Maps |
| Ground | Copernicus GLO-30, fitted to the borders of HITEC City and Yousufguda, checked with NASA's ICESat-2 laser (358 points) |
| Heights of buildings | Open Buildings 2.5D Temporal, mid 2023 (CC BY 4.0), corrected as in HITEC City; 14 roofs by the laser, 8 of them used |
| Height of the rails | ICESat-2 on the stones of the track, four passes from 2021 to 2023 |
| Both stations, towers, water tower, shop boards, colours | Street photos on Mapillary (CC BY-SA 4.0), August 2018 to July 2025. Only facts were read; no picture is in the game |

**1,633 more buildings** stand in the height map but on no map; `pipeline/section/trace.py` drew their outlines (`traced.json`), 1,599 of them are in the game. Place, size and height are good to about 3 m, corners are not.

## Set by hand
- **The railway** (`RAIL` in `facts.py`): it lies in a cutting that the ground data does not see. The rails go through the heights that the laser measured, with 1.1 % at the steepest, and join Khanamet's tracks 170 m west of the border. The path at the end of the platforms crosses at the height of the rails; Goods Shed Road goes under them.
- **Erragadda metro station**, **Borabanda railway station**, **29 towers of the power lines**, **two switchyards** and **three water towers** are models: `metro-erragadda`, `borabanda-rail`, `borabanda-power` and `borabanda-tanks` in `docs/research/landmarks/`, each with its sources, guesses and unknowns.
- **Ten shop boards** with their words as painted and **eleven house fronts** in the nearest colour of the building kit (`boards.json`, `readings.json`), on Moti Nagar Main Road, Sriram Nagar Road and beside Erragadda station. Nearly all were photographed in January and February 2019; only houses that still stand in the height map of 2023 have them.
- **Street signs and map names in Telugu** (`streets.json`, `places.json`): only Erragadda is written on OpenStreetMap, the others follow the English name and need a look by somebody who reads Telugu. Two misspelt roads were set right (Allapur, Siddhartha Nagar).
- 30 December 2026: where the Moosapet Flyover and Madhapur–Borabanda Road come down, two tiles of ground (20_-10, 8_-6) were baked again with the flyover's full width of 14.3 m, and 56 shrubs that stood in its lanes or under it were taken out.

## Guesses
- Height of the metro viaduct: 15 m over the street, as at the stations of the Blue Line.
- Form and colour of the roofs at Borabanda station, and the free height of 3 m under the railway.
- Everything inside the switchyards but their outline; two of the three water towers have the form of the third.
- Which part of town an unnamed lane belongs to.
- Fronts and colours of all other houses, and nearly all shop names, until the common steps for real names and fronts arrive.

## Still missing or out of date
- **No open photo shows** the railway station's building, Hill Top Lake Park, or the lanes of Rajeev Nagar and Karmika Nagar. Photos by somebody who lives there would help most.
- **PJR statue** in the middle of Moti Nagar X Roads (concrete, https://www.openstreetmap.org/node/8107894705): the open photos of the crossing do not show it, so it is left out.
- The Red Line ends 100 m past the section's border at both ends until Moosapet and Sanathnagar are built. Its trains come in at one end and leave at the other. The piece has the same line name as Miyapur's, so the game joins them when the gap closes; the entry in `LINES` (`src/traffic/places.ts`) and the blocks of wires (`CUTS`) must then be joined by hand.
- Ground against its own height table: a few places at walls and at the shore of Sunnam Cheruvu are up to 39 cm off, as in the sections before.
