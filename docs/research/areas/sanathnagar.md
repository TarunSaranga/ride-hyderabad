# Sanathnagar, Erragadda and SR Nagar

7.9 km² between Borabanda, Balanagar and Ameerpet: x 5376 to 8192, z -3584 to -768. The old industrial estate of Sanath Nagar, Erragadda along the Mumbai Highway (NH 65) with its hospitals, BK Guda and the north of Sanjeeva Reddy Nagar, Balkampet, Fateh Nagar, the crossroads of Balanagar with its flyover. Made by the common steps ([NEW-AREA.md](../../NEW-AREA.md)). It joins the two ends of the metro's Red Line, which is one viaduct of 13.9 km from Miyapur to Punjagutta now, and gives Balanagar its road.

## Where things come from
| What | Source |
|---|---|
| Roads, outlines, tracks, names | OpenStreetMap (ODbL), Overture Maps |
| Ground | Copernicus GLO-30, taken down by what NASA's ICESat-2 laser found in lanes and yards (`low_points.csv`, `ground_points.csv`) |
| Heights of buildings | Open Buildings 2.5D Temporal, mid 2023 (CC BY 4.0); 1,449 roofs that no map has were drawn after it (`traced.json`): place, size and height are good to a few metres, corners are not |
| Heights of rails, flyovers and viaduct | The same laser on the stones of the track, on both flyovers and on the station's roof (`RAIL`, `survey()`, `METRO` in `facts.py`); clouds of points made from photos between its passes, +-0.6 m |
| Fronts, boards, dividers, kerbs, footpaths, huts | Open street photos on Mapillary, December 2018 to November 2026, and KartaView (11 June 2022), all CC BY-SA 4.0. Only facts were read; no picture is in the game. A front reader (`pipeline/section/fronts.py`) looked at 150 of 325 straightened pictures: colours of 117 houses (`fronts.json`) and, checked by eye, 55 shop boards (`boards_read.json`, `boards.json`). The 175 pictures left are the ones with most of the house hidden |
| Colours of factory roofs, the new hospital | Satellite picture of 13 December 2026 (Copernicus Sentinel-2) |

The height map of 2023 lies 1 m too far west and 2 m too far north here; the scripts move it before they read it.

## Set by hand
- **Widths and dividers** (`DUAL`, `PLANTERS` in `facts.py`): NH 65 has four lanes and a row of parked cars on each side, and a low panelled wall with a hedge round the piers; Balanagar Main Road black and white kerb blocks; Balanagar Road a black wall with a hedge; Balkampet Road a planter of squared stone with trimmed conocarpus; the road past Nature Cure station, which has no name on any map, grass and shrubs.
- **Babu Jagjivan Ram Flyover** and **Fatehnagar Flyover**, the second with red posts and three white rails, as in the city's other flyovers of its time.
- **ESI Hospital metro** (`src/landmarks/metro-stations/esi.ts`), of the type of S.R. Nagar. Facts: `docs/research/landmarks/metro-esi.json`.
- **Railway** (`sanathnagar-rail`, `sanathnagar-branch`): the yard of Sanat Nagar, the sidings to the sheds of Erragadda, the line on its bank to Balkampet, the branch to Ferozguda with its bridge of 160 m; stations Sanat Nagar, Fateh Nagar and Nature Cure Hospital.
- **Balkampet Yellamma Temple** (`balkampet-temple`), **Gokul Theatre**, **St. Theresa's gate** with the hill of the Crucifixion, **D Mart** and the **TIMS hospital**, opened on 17 August 2026 and on no open map yet (`sanathnagar-places`). **Four petrol stations** new in the list, seven in all.
- **Works and godowns** (`seen.py`, common step `pipeline/section/works.py`): inside the outlines of the estates a roof of one floor is a hall under sheet iron in the colour of its roof, what is higher an office, small ones workshops. 1,645 of them by this rule, twelve buildings by eye.
- **Edges of the streets** (`edges.json`), **Telugu names** of 52 roads and 18 parts of town, **five blue lattice towers** beside the road past Nature Cure (`streets.json`; photos of 22 March 2019).

## Guesses
- Which works are halls and which offices; the state of the halls.
- Station houses, roofs, wires and foot bridges of the three railway stations. The last 400 m of the branch: as high over Balanagar Main Road as the height gauges there allow.
- TIMS: porches, gate, all sides but the north-eastern corner.
- Ground below the railway's bridges, +-1 m: height of the rails less girder and the free height that photos show.
- Telugu names follow the sound of the English ones; nobody who reads Telugu has checked them.
- The place of a board along its front is measured from the picture, +-1 m; a board between the ground floor and the first floor may hang one storey off.
- A front photographed years ago looks today as it did then; shops change.

## Still missing or out of date
- A small green mosque on Balanagar Road, near (6432, -3310), was seen in December 2018 and stood under a scaffold in February 2021; the height map of 2023 no longer has it. It is left out.
- The Go Gas station near (6529, -3327) is seen on one old photo only and left out.
- The tomb of Fakhr-ul-Mulk (1902) stands near the Chest Hospital, south of this section's border; its exact place was not found. The old palace inside the hospital's grounds is a plain building: no open photo shows it from the street.
- The Air Force's land beyond the eastern border has only what the open maps and the common steps give. Nothing was looked up, no gate or sign was added.
