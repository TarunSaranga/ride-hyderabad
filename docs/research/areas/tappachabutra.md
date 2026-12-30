# Tappachabutra, Karwan and Jiyaguda

3.3 km² east of Langar Houz and Attapur: x 5376 to 6656, z 6144 to 8704. Gudimalkapur in the north, Golconda Road with its wedding halls and Toli Masjid, Karwan and Jiyaguda in the east, the Musi with 100 Feet Road along it, and Hyderguda Road through Nandi Muslaiguda to Kishanbagh in the south. Some 8,300 houses, among the densest parts of the map so far. Made by the common steps ([NEW-AREA.md](../../NEW-AREA.md)) and the files in `pipeline/tappachabutra/`.

## Where things come from
| What | Source |
|---|---|
| Roads, outlines, water, names | OpenStreetMap (ODbL), Overture Maps |
| Ground | Copernicus GLO-30, fitted to the border of Langar Houz; 118 ground points and the river's level by NASA's ICESat-2 |
| Heights of buildings | Open Buildings 2.5D Temporal, mid 2023 (CC BY 4.0), corrected as in HITEC City |
| 1,133 houses that no map has | Traced from the same height map (`traced.json`): place, size and height good to about 3 m, corners not |
| Shop boards, fronts, street edges of Hyderguda Road and Karwan Road | KartaView (CC BY-SA 4.0), drives 2378430 (12 June 2020) and 2086774 (6 March 2020), looked at only |
| Golconda Road and 100 Feet Road | Mapillary (CC BY-SA 4.0), 6 March 2020; Wikimedia Commons, 30 October 2025 (CC0); looked at only |
| The Musi's green bed | Sentinel-2 of 7 April 2026 (`mats.json`, made by `river.py`) |

No photo is in the game.

## Set by hand
- **Toli Masjid** (`src/landmarks/toli-masjid`), 1671: front, minarets and bulbs from one photo whose camera was solved, plan from Overture's outline. Facts and what is guessed: [toli-masjid.json](../landmarks/toli-masjid.json).
- **Darbar Maisamma Temple** (`maisamma-temple`) on Golconda Road, from three photos of October 2025: [maisamma-temple.json](../landmarks/maisamma-temple.json).
- **The Musi in seven level pools.** The river falls 4.7 m here (laser: -65.2 two kilometres upstream, -69.9 by x 6220). One level for the whole river, as next door, would stand up to 4.6 m too high. guess: that it comes down over sills of rock about a metre high.
- **Golconda Road, Karwan Road south of z 7400 and 100 Feet Road** as divided roads, with the widths of the photos; a row of trees on Golconda Road's divider. OpenStreetMap has no name for the road along the river; the traffic police and the papers call it 100 Feet Road.
- **Wedding halls:** Vintage Palace, Mahboob, Mehaboob Palace, Crown Palace, K.S. Palace, Mohini, S.B.A. Garden, Mahek Garden. OpenStreetMap has their grounds as one building each; the halls' shapes come from the height map.
- **Mekala Mandi**, the goat market of Jiyaguda: its low open roofs and white wall. **Vegetable market** of Hyderguda Road: 19 carts and huts. **Blue sheet walls** on both sides of Golconda Road.
- **Two petrol stations** (`petrol-stations`): HP near Gudimalkapur (map and height map), Supergas on Hyderguda Road (photos).
- **53 shop boards** with their words as painted (`boards.json`), 45 houses with front and colour (`readings.json`).
- Two places to visit, nine names for the map screen, 14 street names in Telugu, written from the English names, not checked by a reader.

## Guesses
- Toli Masjid: sides and back, the tank, the grave's shape, where exactly the steps lie in the terrace.
- Maisamma Temple: back and inside.
- Canopy, pumps and board of the HP station.
- Fronts of the wedding halls, which stand behind walls and trees on all photos.
- Which quarter an unnamed lane belongs to (its street sign). Fronts and colours away from the main roads.
- Shops as they were in June 2020.

## Still missing
- Kesari Hanuman Temple, Jama Masjid Qutub Shahi in Kishanbagh and the Jain temples of Karwan stand as the kit's temple and mosque: no open photo shows their fronts.
- The small temple with white domes on Hyderguda Road by (5610, 8450): seen on one photo from afar, not built.
- East of x 6656 lies `karwan`, south of z 8704 the section of the zoo: both still to build. 100 Feet Road, the Musi and Karwan Road go on there.
