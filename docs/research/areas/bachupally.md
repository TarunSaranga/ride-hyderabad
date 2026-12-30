# Miyapur north and Bachupally road

10.1 km² north of Miyapur: x -3958 to -502, z -10240 to -7316. Bachupally Road and Bollaram Road from the crossing with High Tension Line Road to the works of the industrial estate, Mayuri Nagar, HMT Swarnapuri Colony, JP Nagar, the west of Nizampet, GRIET's campus, two bus depots, three lakes. Neighbours: Miyapur and Chandanagar in the south, Ameenpur in the west, KPHB in the south-east. Made by the common steps ([NEW-AREA.md](../../NEW-AREA.md)) and the files in `pipeline/bachupally/`.

## Where things come from
| What | Source |
|---|---|
| Roads, outlines, parks, lakes, power line, water towers, names | OpenStreetMap (ODbL), Overture Maps |
| Ground | Copernicus GLO-30, fitted to the neighbours' borders, with 1,382 points of NASA's ICESat-2 laser (`laser.json`, `ground_points.csv`) |
| Level of the lakes | The same laser: Kandi Kunta 9.9 m over the map's zero (November 2022, October 2024), Achari Kunta 34.5 m (April 2026), Rajivgandhi Nagar Pond 22.2 m (February 2021) |
| Heights of buildings | Open Buildings 2.5D Temporal, mid 2023 (CC BY 4.0), checked with 193 laser readings on 183 roofs |
| Towers built or finished since 2023 | Sentinel-2 scenes of 2026 (the last of 13 December) for what stands; floors counted on street photos |
| Fronts, colours, boards, kerbs, dividers, trees, power towers | Street photos on Mapillary (CC BY-SA 4.0): Bachupally Road 13 June 2025 and 4 September 2018, High Tension Line Road and Mayuri Nagar 24 October 2024 and 19 July 2026, JP Nagar 2019 and 2020. Only facts were read; no picture is in the game |

**Buildings on no map.** `pipeline/section/trace.py` drew 1,020 roofs (28 ha) that stand in the height map of 2023 but on no map (`traced.json`).

## Set by hand
- **Roads** (`facts.py`): widths and dividers of the main roads, the new link from KPHB to Mayuri Nagar, the concrete road north of Mayuri Nagar, one signal. Names that OpenStreetMap spells in several ways are made one.
- **56 towers** (`seen.py` writes `towers.json`): Candeur Twins, NYLA by Team4, SMR Vinay City, Lakshmi's Emperia, Buddhas Virtue Heights, Landmark Towers, Fortune Green Homes Mayura, Dhivya @ Shakthi, ARK Towers, Hill County and others. Where a photo shows a tower its floors were counted and its colours seen; elsewhere the height map gives the height and the front is a guess (each entry says which).
- **ARIA by Team4** is a building site: OpenStreetMap already has three towers of 48 floors, but a board of June 2025 says "coming soon", the project's registration runs to May 2031 ([Square Yards](https://www.squareyards.com/hyderabad-residential-property/team4-aria/343094/project)) and the satellite scene of 13 December 2026 shows pits.
- **169 fronts and 22 shop boards** (`readings.json`, `boards.json`), 30 of them the blocks on GRIET's campus, which are lecture halls and hostels and no flats. The halls and laboratories of the industrial estate along Coca Cola Road are told apart by their roofs on the satellite picture.
- **Power lines** (`src/landmarks/bachupally-power`): 34 towers. Eight stand in the divider of High Tension Line Road, as on the photos. Two lines along Bachupally Road are on no map; their towers were placed from the directions in which one drive shows them, to about 15 m.
- **Models**: Sri Abhaya Anjaneya Swamy temple and a small shrine, the gate of Dhivya @ Shakthi, the bus depots Miyapur 1 and 2 with the blue gate, seven water tanks, three petrol stations (`docs/research/landmarks/`).
- **Trees and hedges** along the main roads, black and white kerbs and a footpath along the link road (`streets.json`, `local.py`). Nowhere else was a footpath seen, only bare earth.

## Guesses
- **Nizampet Road and everything north of it**: no open street photo exists. Width, divider, fronts and shops there follow the map and the usual forms.
- All fronts away from the photographed roads, all factory fronts.
- Telugu names follow the sound of the English ones; only "బాచుపల్లి", "మియాపూర్", MedPlus, Vijetha and the temple were read on boards.
- How many buses stand in the depots. The white rows on the satellite picture are taken for buses.
- The form of the water tanks.

## Still missing or out of date
- The private drive round the towers of Candeur 40 ends before the border: Miyapur's outlines of the towers stand on the rest of it.
- A courtyard lane at (-1651, -7803) and a drive at (-1860, -8422) touch the towers beside them, as on the map.
- The concrete blocks that divide Bachupally Road for 200 m near z -9400, and the large hoardings on single posts beside it.
- The temple in the divider of High Tension Line Road near (-1173, -7684) and the golden statue near (-615, -7615).
- GRIET, BVRIT, SLG Hospitals, Vignan School and D-Mart have their outlines, heights and names but no models of their own.
- Houses built since mid 2023 that no map has.
