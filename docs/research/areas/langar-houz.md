# Langar Houz, Rethibowli and Attapur

8.4 km² south of Tolichowki and Golconda: x 3328 to 5376, z 4608 to 8704. Rethibowli and Nanal Nagar in the north, Langar Houz with its lake and its flyover in the west, the Musi with its two bridges, Hyderguda and Attapur in the south, and through all of it 4.7 km of the P. V. Narasimha Rao Expressway with the Inner Ring Road below. Made by the common steps ([NEW-AREA.md](../../NEW-AREA.md)) and the files in `pipeline/langar-houz/`.

Grounds of the army lie in the west and the middle. They are built from the open map alone, plainly, and nothing was looked up about them.

## Where things come from
| What | Source |
|---|---|
| Roads, outlines, water, names | OpenStreetMap (ODbL), Overture Maps |
| Ground | Copernicus GLO-30, fitted to the borders of Golconda and Tolichowki; the street below the expressway by hand (`STREET` in `pipeline/section/expressway.py`), because the radar map saw the viaduct and lies up to 3.8 m too high there |
| Heights of buildings | Open Buildings 2.5D Temporal, mid 2023 (CC BY 4.0), corrected as in HITEC City; taller roofs by NASA's ICESat-2 (`laser.json`) |
| Fronts, colours, storeys, shop boards | Street photos on Mapillary (CC BY-SA 4.0) and KartaView (CC BY-SA 4.0), looked at only: June and July 2020 for most, August 2025 for Langar House Road |
| Street edges, walls, carts | The same photos, 128 of them counted (`edges.json`) |
| The Musi's green bed | Sentinel-2 of 7 April 2026 (`mats.json`, made by `pipeline/moosapet/mats.py`) |
| Water levels | ICESat-2 on the river and the lakes |

No photo is in the game.

**Traced buildings.** The outlines of `traced.json` stand in the height map of 2023 but on no map. Place, size and height are good to about 3 m, corners are not.

## The P. V. Narasimha Rao Expressway
`pipeline/section/expressway.py` holds what was measured and serves every section that the expressway crosses. Next: Mehdipatnam in the north, Attapur's south towards the zoo.

- **Piers.** Every plate from 043 to 158 was read on 12 drives below the deck (June and July 2020). Places along the road are good to 4 m. 095, 096, 135 and 150 to 161 stand evenly between read ones.
- **Shape.** Cloud of 3D points of the drives and photos from near by: both halves together 17 m wide (+-.3 m); a spine girder 2.2 m deep in the middle with wings; a pier 2.3 m wide at the foot, 4.9 m at the head, 1.7 m thick. Frames of two columns stand where a carriageway passes from one side to the other (109, 110, 118, 119).
- **Height of the deck.** Laser at 16 places from z 4696 to 5925, at 7135, 8222 to 8340 and 8610, +-.2 m. Between them it keeps the free height that the clouds of points show.
- **Ramps of Laxmi Nagar.** Opened in March 2022: 195 m long, 7 m wide. The way up lies on the east side, the way down on the west side. The laser met the western one at one place. The rest of their slopes is a guess that keeps to 4 %.
- **On top** (KartaView 9024217, June 2024): barriers with a red pipe, a median with clay pots and lamps with two arms, yellow edge lines.
- **Below:** three lanes a side and a divider of 7 m in which the piers stand; two lanes beside the ramps. North of the Musi the divider has walls of dark concrete with yellow bars, south of it walls of grey stone in four courses behind a painted kerb, .75 m high; green shrubs grow between them (Mapillary 2990142771275344, 322037902901549 and 4092813110784698, June 2020; `PLANTERS` in facts.py). guess: which shrubs, and that the walls change at the river.

## Set by hand
- **Langar House Flyover:** two halves on single round piers, yellow and black parapets.
- **M Cube Mall** (`src/landmarks/m-cube-mall`), its front from one photo of June 2020.
- **Nanal Nagar junction** (`nanal-nagar-junction`): the island with palms, the figures in gold and the hand.
- **Jham Singh Balaji Temple** (`jham-singh-temple`): court, gate tower, hall of twelve pillars, stone horses.
- **Plates and poster boards on the piers** (`pvnr-expressway`). The posters carry plain words, no real advertisement.
- **Seven petrol stations** (`petrol-stations`), six of them from photos; `clear.py` keeps trees and stalls off them and off the temple gate.
- **King's wedding halls** at Gudimalkapur: OpenStreetMap has their whole grounds as one building each; the halls come from the height map.
- **258 buildings** with front, colour and storeys (`readings.json`), **137 shop boards** with their words as painted (`boards.json`).
- Four places to visit, 12 names for the map screen, 29 street names in Telugu, written from the English names, not checked by a reader.

## Guesses
- Which piers carry posters. The ramps' slope above the laser's one point.
- M Cube Mall: north, south and east sides, the order of the coloured panels.
- Nanal Nagar: the side of the sculpture away from the roads photographed, whether the hand is gold today, the size of the island.
- King's halls: their fronts. Large low halls elsewhere: their use.
- Which quarter an unnamed lane belongs to (its street sign).
- Fronts and colours away from the main roads.

## Still missing or out of date
- Below the western ramp of Laxmi Nagar a side street joins the Inner Ring Road at (4922, 6071) with only 3 m of free height. The laser gives the ramp's height near by, the map the street; which of them is off is not known.
- Two petrol stations east of Rethibowli, (5157, 4770) and (5217, 4948): no open photo shows them, so they stand as houses.
- Jham Singh Balaji Temple: no open photo exists. Its layout follows a text of the MIT Libraries and the height map; every front and colour is a guess.
- Bapu Ghat, the memorial for Mahatma Gandhi, lies some 80 m west of our border at (3247, 7239).
- Shops as they were in June 2020, except on Langar House Road.
