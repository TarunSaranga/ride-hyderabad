# KPHB Colony, JNTU and Hydernagar

6.1 km² north of HITEC City: x -502 to 2048, z -7680 to -5300. 11,900 buildings, the Mumbai Highway (NH 65) under the Red Line with two stations, JNTU's campus, the JNTU - Malaysian Township flyover, Lulu Mall, KPHB Colony's phases 1 to 9, Hydernagar and part of Nizampet Road. Neighbours: Miyapur in the west, Khanamet in the south. Made by the common steps ([NEW-AREA.md](../../NEW-AREA.md)) and the files in `pipeline/kphb/`.

## Where things come from
| What | Source |
|---|---|
| Roads, outlines, metro tracks, parks, lakes, names | OpenStreetMap (ODbL), Overture Maps |
| Ground | Copernicus GLO-30, fitted to Miyapur's and Khanamet's borders |
| Heights of buildings | Open Buildings 2.5D Temporal, mid 2023 (CC BY 4.0), corrected as in HITEC City; roofs by NASA's ICESat-2 laser (`laser.json`) |
| Height of the viaduct and of the flyover | The same laser: nine crossings, 2019 to 2024 (`survey()` in `facts.py`). Since the section `kukatpally` closed the line the slab follows them; before, it stood 15 m over the street east of JNTU College, up to 8.5 m too high |
| Stations, foot bridge, Lulu Mall, Manjeera's towers, fronts and colours | Street photos on Mapillary (2018 to 2026) and KartaView (24 October 2024, 28 August 2025), both CC BY-SA 4.0. Only facts were read; no picture is in the game |

**Names of shops.** 675 shops carry a real name: the boards read here, OpenStreetMap, and Overture's open list of places (`pipeline/open_names.py`), which gives the right block and not always the right door. Trees stand where the canopy map of 1 m shows crowns, and of the 29 bus stops 17 come from TGSRTC's timetable alone.

**Buildings on no map.** `pipeline/section/trace.py` drew the outlines of roofs that stand in the height map of 2023 but on no map (`traced.json`). Place, size and height are good to a few metres, corners are not.

## Set by hand
- **NH 65** has the width it has next door in Miyapur. Under both stations OpenStreetMap's carriageways and service roads lie up to 3.5 m from where the photos show them; `beside()` in `facts.py` lays them there.
- **Black and white kerbs** of the highway's median and the paved strip round both stations (`local.py`).
- **Four signals** with real places, at Nizampet X Roads and JNTU X Roads (`SIGNALS`).
- **Flyover**: three lanes each way on one deck with a low painted kerb between them, opened in April 2019.
- **House fronts** (`readings.json`, 102 houses) and **shop boards** (`boards.json`, 54) were read by eye on street photos that `pipeline/section/photos.py` cut out and put on their houses: Vijay Textiles, JC Brothers, Joyalukkas, Chutneys, Adishwar and the streets of small shops in Phases 1 and 6. Each board has the month of its photo.
- **Two petrol stations** on NH 65 (`src/landmarks/petrol-stations/stations.ts`, group `fuel-kphb`): IndianOil at JNTU, its canopy measured on three photos, and Bharat Petroleum on the north side.
- **Edges of the streets** (`edges.json`): on strips of road seen from above, made by `pipeline/section/edges.py` from the same photos, 216 pieces of road show hardly any paved footpath. High Tension Line Road, Medak Road and the streets of the phases have bare earth beside them.
- **Bare earth** round the two stations and the row of foxtail palms in front of Manjeera Majestic (`streets.json`), as on the photos.
- **Six models**: `metro-jntu`, `metro-kphb`, `kphb-footbridge`, `lulu-mall`, `manjeera-trinity`, `manjeera-majestic` in `docs/research/landmarks/`. The cameras of the photos were solved on numbered piers of the viaduct and on known corners; the fronts were then measured on the straightened pictures, to about half a metre.

## Guesses
- JNTU College station's height: the viaduct was met by the laser 80 and 160 m east of it, not at the station. The west end of the station is drawn like the east one.
- What changed at JNTU College station since March 2020: no later photo by daylight was found.
- North and east side of the mall and the two towers.
- Telugu names on street signs follow the sound of the English ones; the state's signs were not seen.
- Manjeera Trinity's north end stands 5 m further out than its outline in OpenStreetMap; the photos show it.
- A front photographed years ago looks today as it did then; shops change.
- Fronts, colours and names of shops away from the photographed roads.

## Still missing or out of date
- **Shiva Parvathi Theatre** burnt out on 3 January 2022 ([The News Minute](https://www.thenewsminute.com/article/hyderabads-shiva-parvathi-cinema-hall-gutted-fire-no-casualties-159414)). It stands in the game as a plain house of its outline.
- Arjun, Vishwanath, Bramarambha and Mallikarjuna theatres and the Asian GPR multiplex have their outlines, heights and names but no models of their own.
- The golden statue at JNTU X Roads, seen on a photo of June 2025, is not built.
- East of x 2048 KPHB Colony station's eastern stairs stand on ground of the Moosapet section, which is not built yet.
