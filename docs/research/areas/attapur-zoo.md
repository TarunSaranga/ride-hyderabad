# Mir Alam Tank, the zoo and Bahadurpura

12.5 km² south of Attapur and Tappachabutra: x 3328 to 8192, z 8704 to 11264. Upperpally with its marble yards and the P. V. Narasimha Rao Expressway in the west, Hyderguda and Hassan Nagar in the middle, Mir Alam Tank and Nehru Zoological Park, and Zoo Park Road with Bahadurpura in the east. Made by the common steps ([NEW-AREA.md](../../NEW-AREA.md)) and the files in `pipeline/attapur-zoo/`.

The National Police Academy lies on the southern border. It is built from the open map alone, plainly, and nothing was looked up about it.

## Where things come from
| What | Source |
|---|---|
| Roads, outlines, water, names | OpenStreetMap (ODbL), Overture Maps |
| Ground | Copernicus GLO-30, fitted to the borders of Langar Houz and Tappachabutra; 1,353 ground points of NASA's ICESat-2 (`ground_points.csv`), 1,746 more between dense houses (`low_points.csv`); the street below the expressway by hand (`STREET` in `pipeline/section/expressway.py`) |
| Heights of buildings | Open Buildings 2.5D Temporal, mid 2023 (CC BY 4.0), corrected as in HITEC City; 41 roofs by ICESat-2 (`laser.json`) |
| 3,250 houses that no map has | Traced from the same height map (`traced.json`): place, size and height good to about 3 m, corners not |
| Fronts, colours, storeys, shop boards | Mapillary (CC BY-SA 4.0), looked at only: Inner Ring Road 13 June 2020 and 27 January 2025, Zoo Park Road 10 January 2016 and 13 August 2017, the tank's shore 30 April 2023 |
| Street edges, walls, carts | 88 views of those drives and of KartaView 2378430, 2063622, 2093202 and 2093206 (2019 and 2020), counted (`edges.json`) |
| Level of the lakes | The lasers: Mir Alam Tank -41.5 to -41.9, Singos Tank -56.5 |
| Water plants, the bank of the bridge works | Sentinel-2 of 13 December 2026 (`mats.json`, made by `tank.py`; `BANK` in facts.py) |

No photo is in the game.

## The expressway from pier 162 to pier 264
Plates 159 to 264 were read by a program on six drives of June 2020, 5 to 12 times each; 238 was not read and stands evenly between its neighbours, like 162 to 164. Places along the road are good to 4 m. The laser gives the deck at eight places and the street beside it at five; between them the deck keeps 8.7 to 10.8 m over the street. The ramps of Upperpally and of the Rajendranagar crossing have one laser point each at most, the rest of their slopes is a guess.

## Set by hand
- **The fisheries building** (`src/landmarks/nfdb-fish`), a fish of steel on four storeys beside the expressway: [nfdb-fish.json](../landmarks/nfdb-fish.json).
- **Mir Alam's dam** (`mir-alam-dam`), 1806: 21 arches, each with the place and the bulge that the map's shoreline has: [mir-alam-dam.json](../landmarks/mir-alam-dam.json).
- **The bridge works in the tank** (`mir-alam-bridge`): bank of earth, platforms, piers in several states. The bridge is to open in January 2028: [mir-alam-bridge.json](../landmarks/mir-alam-bridge.json).
- **The zoo's gate, the roundabout with the five tubes and the wall** (`zoo-gate`): [zoo-gate.json](../landmarks/zoo-gate.json).
- **Mantra Mall** (`mantra-mall`) and **the wedding hall at pier 243** (`palace-hall`), which looks like a small palace: [mantra-mall.json](../landmarks/mantra-mall.json), [palace-hall.json](../landmarks/palace-hall.json).
- **Two power lines of 132 kV** with 18 towers and two yards (`attapur-zoo-power`), **six petrol stations** (`petrol-stations`).
- **Manmohan Singh Flyover and Bahadurpura Flyover** with six lanes each, their line from the map. guess: their heights and piers, by the rules of the common steps; Rajendranagar Road as a divided road.
- **95 buildings** with front, colour and storeys (`readings.json`), **61 shop boards** with their words as painted (`boards.json`).
- Three places to visit, 21 names for the map screen, 15 street names in Telugu, written from the English names, not checked by a reader.
- No vehicle but the player's drives on the zoo's inner roads (`PARKS` in `src/traffic/shut.ts`). Its gate stands open for the player.

## Guesses
- Two crossings below the expressway ran through piers 181 and 216 on the map; they lie 8 m further on, in the next gap. The ramps of Upperpally and Rajendranagar stand 14.6 m from the axis, the lanes of the shops beside them are 5.6 m wide and up to 2.5 m further out than on the map.
- The dam from near: its crest, its thickness, the steps of its buttresses. No free photo shows it from less than 300 m.
- How far the columns of the new bridge are, and the machines beside them.
- That the wall goes on round the whole zoo as it stands beside the gate. The pens and houses in the zoo are plain: no open photo of most of them.
- That the water plants stay where they were on 13 December 2026. In April 2026 they covered the whole tank.
- The south side of the fisheries building; the back of the zoo's gate; the two lowest floors of Mantra Mall; the wedding hall's sides and its name.
- Four grey block walls along the track round the tank: seen on photos, their ends good to 15 m.
- Which quarter an unnamed lane belongs to (its street sign). Fronts and colours away from the main roads.
- Shops as they were in 2016 to 2020.
- The tower at (4268, 9196), 116 m in the height map of 2023: bare concrete on photos of June 2020, its front is the kit's.

## Still missing or out of date
- Shops and fronts of Bahadurpura and Hassan Nagar away from Zoo Park Road: no clear open photo.
- Zoo Park Road was photographed in 2016 and 2017, before Bahadurpura Flyover was built. The flyover itself is laid from the map alone.
- Singos Tank is drawn all green: the satellite saw no open water on it.
- The large mosque with two green minarets by (5136, 10723) stands as the kit's mosque.
- Two lanes and a street pass below the ramps of the Rajendranagar crossing with 3.5 to 4.2 m of free height, at (3611, 9729), (3607, 9829) and (3617, 9796). A lorry would need more; the ramps' heights are a guess between one laser point each.
- The new bridge itself, and its approach roads.
- East of x 8192 lies `charminar`, south of z 11264 `falaknuma`: both still to build. Zoo Park Road, the expressway and the bridge go on there.
