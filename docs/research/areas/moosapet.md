# Moosapet and Kukatpally south

9.5 km² north-east of HITEC City: x 2048 to 5376, z -5300 to -2435. The Mumbai Highway (NH 65) under the Red Line with four stations (Kukatpally, Balanagar, Moosapet, Bharat Nagar), the IDL lake, Kamuni Cheruvu, Balaji Nagar, Moosapet village, Bharat Nagar with its railway station and goods yard, the Moosapet flyover, Lakeshore Mall. Neighbours: HITEC City and Borabanda in the south, Khanamet in the west, KPHB Colony in the north-west. Made by the common steps ([NEW-AREA.md](../../NEW-AREA.md)) and the files in `pipeline/moosapet/`.

## Where things come from
| What | Source |
|---|---|
| Roads, outlines, metro and railway tracks, lakes, names | OpenStreetMap (ODbL), Overture Maps |
| Ground | Copernicus GLO-30, fitted to the borders of the neighbours |
| Heights of buildings | Open Buildings 2.5D Temporal, mid 2023 (CC BY 4.0); roofs by NASA's ICESat-2 laser (`laser.json`) |
| Height of the viaduct, levels of the lakes | The same laser, 2019 to 2024: six crossings of the viaduct (`survey()` in `facts.py`), three lakes |
| Beds of water hyacinth, outlines of new towers | Sentinel-2, 7 April and 13 December 2026 (contains modified Copernicus Sentinel data) |
| Stations, fronts, boards, kerbs, colours | Street photos on Mapillary, 2018 to 2026, CC BY-SA 4.0. Only facts were read; no picture is in the game |

**Buildings on no map.** `pipeline/section/trace.py` drew 1,266 roofs that stand in the height map of 2023 but on no map (`traced.json`). Place, size and height are good to a few metres, corners are not.

## Set by hand
- **Four stations of the Red Line** of one plain type (`src/landmarks/metro-stations/red.ts`, facts in `docs/research/landmarks/metro-*.json`). The feet of the stairs are OpenStreetMap's, frames and walkways were read on photos. The line runs from Kukatpally to Erragadda as one deck; to KPHB Colony 1.2 km are missing until the section `kukatpally` is built.
- **Railway** (`src/landmarks/moosapet-rail`): 26 tracks with the goods yard, Bharat Nagar station with roofs, boards and the foot bridge that goes on to long ramps on both sides.
- **Lakes** full to their mapped shore. Water hyacinth covers 71 % of the IDL lake and 89 % of Kamuni Cheruvu, as on the satellite picture of 7 April 2026 (`mats.py`): green ground a hand's breadth over the water with plants and patches of reeds. The beds drift, and the IDL lake is cleared before the Ganesh festival; in December 2026 it was drained for desilting ([Telangana Today](https://telanganatoday.com/hydraa-steps-up-desilting-of-idl-lake-ahead-of-ganesh-immersion)).
- **Towers** (`towers.py`, 35): Marina Skies, Emami Swanlake, Honer Signatis with four shells still being built, twelve blocks of Rainbow Vistas Rock Garden, three towers without a known name, Lakeshore Mall and Ashoka One. What is measured, published or guessed stands at the top of the file and in `evidence` of each.
- **House fronts** (`readings.json`, 101 houses) and **shop boards** (`boards.json`, 50), read by eye on photos that `pipeline/section/photos.py` put on their houses.
- **Four petrol stations** (`src/landmarks/petrol-stations/stations.ts`, group `fuel-moosapet`) and **16 towers of the 132 kV lines** (`src/landmarks/moosapet-power`).
- **Edges of the streets** (`edges.json`): 134 pieces of road seen from above, hardly any paved footpath. The highway's median and the kerb of the flyover are black and white, the other dividers yellow and black (`local.py`).
- **A steel bridge** leads from Balanagar station to Lakeshore Mall, which opened on 12 December 2025 ([Bizz Buzz](https://www.bizzbuzz.news/national/hyderabad-adds-another-landmark-mall-1200-crore-mega-project-opens-at-y-junction-1381223)); its line and height were read on photos of July 2025, good to 4 m.
- **The Moosapet flyover** has the railing of the photos of 2018 (red posts, three white rails), black and white kerbs, plants in clay pots and lamps along the median.
- **Small roads** beside the stations, at a petrol station and at a tower were moved by 1 to 9 m (`_lay` in `facts.py`), because their mapped lines ran into stairs, columns and pumps.
- **Telugu names** of 23 roads and 18 parts of town (`streets.json`).

## Guesses
- Height of Kukatpally and Moosapet stations: 15 m over the street, as solved on one photo at Kukatpally.
- Height of the rails east of the western border: evenly down to the station.
- Fronts of all towers but the three white ones and Swanlake; which seven towers of Honer Signatis are finished.
- Lakeshore Mall: its roofs, and every side but the one on the highway.
- The beds of hyacinth of one day in April stand for the year.
- Telugu names follow the sound of the English ones; the state's signs were not seen.
- A front photographed years ago looks today as it did then; shops change.

## Still missing or out of date
- The theatres Sri Ramulu, Lakshmikala, Chandrakala and Shashikala, the bus depot and Metro Cash and Carry have their outlines, heights and names but no models of their own.
- A daylight photo of the platforms of Bharat Nagar railway station; wagons in the goods yard.
- A fifth petrol station (Bharat Petroleum at 3245, -3399), which only Overture has.
- The markets under the flyover.
- The Moosapet flyover narrows from three lanes to two at the border to Borabanda, where the older section has it too narrow (8.3 m instead of 14.3; `WAYS` in `pipeline/moosapet/facts.py` has the right width for Borabanda's next bake).
