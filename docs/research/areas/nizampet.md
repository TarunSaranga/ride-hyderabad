# Nizampet and Pragathi Nagar

7.8 km² north of HITEC City: x -502 to 2560, z -10240 to -7680. Pragathi Nagar with its main road under old trees and a painted garden wall down its middle, the causeway through Amber Cheruvu, Nizampet Road, KTR Colony, Madhura Nagar, Yellammabanda, the campus of INCOIS (Indian National Centre for Ocean Information Services), the lakes Nizam Talab and Amber Cheruvu. Neighbours: Bachupally in the west, KPHB Colony in the south-west, Kukatpally in the south-east; the city north of z -10240 and beyond x 2560 is not built. Made with the common steps of [NEW-AREA.md](../../NEW-AREA.md); its own files are in `pipeline/nizampet/`.

## Where things come from
| What | Source |
|---|---|
| Roads, outlines, lakes, names, solar roofs, petrol stations | OpenStreetMap (ODbL), Overture Maps |
| Ground | Copernicus GLO-30, fitted to the borders of the neighbours and to the ground points of NASA's ICESat-2 laser |
| Heights of buildings | Open Buildings 2.5D Temporal, mid 2023 (CC BY 4.0); roofs by the laser (`laser.json`) |
| Trees | Crowns of Meta's and WRI's canopy map; kinds along the main roads by eye on street photos |
| Beds of water hyacinth, open water, building sites | Sentinel-2, 7 April and 13 December 2026 (contains modified Copernicus Sentinel data) |
| Widths, dividers, walls, fronts, boards, statues, arch, fences | Street photos on Mapillary of 2018, February 2021, October 2025 and 12 April 2026, KartaView of February 2020, CC BY-SA 4.0. Only facts were read; no picture is in the game |

**Buildings on no map.** `pipeline/section/trace.py` drew the roofs that stand in the height map of 2023 but on no map (`traced.json`). Place, size and height are good to a few metres, corners are not.

## Set by hand
- **Pragathi Nagar Road** (`facts.py`, `DUAL` and `PLANTERS`): seven stretches with their own widths, read on one drive of 12 April 2026. Two lanes of grey concrete a side, bare earth up to the shops, and between them a garden 3.7 to 4.9 m wide: in the middle of town behind walls painted with half circles and a picket fence of yellow and black panels, in the north behind bare concrete, in the cross street behind courses of stone. South of it a kerb with peepals, then the causeway: for 160 m one roadway for both directions with a double yellow line, though the map draws two only 4 m apart; its height follows the laser (`CAUSEWAY`).
- **What stands in that garden** (`src/landmarks/pragathi-nagar`): the gilded statue with its steel gallery, two elephants, two large boards on single columns, the house of black panels, the ring with a mast, the board of the martyrs' memorial, the bust under a peepal. Then the carved arch before the lake, and 1 km of chain-link and sheet iron on both sides of the causeway (`fences.py`). HYDRAA, the city's lake agency, [set that fence up](https://newsmeter.in/hydraa/hydraa-steps-up-restoration-of-pragathi-nagar-lake-erects-15-km-fence-to-stop-dumping-762913) in early 2026.
- **Lakes**: Amber Cheruvu 20.0 m, between the laser's readings of 18.0 and 20.6; Nizam Talab 31.5 m; both and Madhuranagar Lake with the hyacinth of April 2026 (`mats.json`), 62 ha in all. Plants stand within 70 m of a road, further out there is green ground.
- **Towers** (`towers.py`): twelve, Vazhraa Prathik with 15 storeys and three blocks of it still being built, Vazhraa Pushpak with 8 to 9. Fifty houses with their fronts, eleven outlines and nineteen boards read by eye.
- **Three petrol stations** (HP and Essar on Nizampet Road, Bharat Petroleum on Pragathi Nagar Road), **two water tanks**, **two substations**, **the solar roofs of INCOIS** (`solar.py`), the gilded Gandhi in the divider of Yellammabanda Road.
- **Edges of the streets** (`edges.json`): bare earth almost everywhere, footpaths of red and white slabs on Yellammabanda Road only; huts and carts in rows there, fewer on Pragathi Nagar Road.
- **Telugu names** of the roads and parts of town (`streets.json`).

## Guesses
- The level of Nizam Talab: a metre below the laser of November 2021, so that the lanes on its northern shore stay dry.
- Nizampet Road: two lanes a side as next door, the colours of its divider; the only photos are of a night in February 2020.
- Whom the statue shows; what the two large boards advertise is made up.
- Where each kind of fence begins, to 5 m.
- Pumps and price boards of the petrol stations, the form of the water tanks.
- The Telugu names follow the sound of the English ones; the state's signs were not seen.
- April 2026 stands for the whole year on the lakes. Since 21 November 2026 Amber Cheruvu is [being cleaned and dug out](https://www.deccanchronicle.com/southern-states/telangana/hydraa-begins-restoration-of-ambir-cheruvu-in-pragathinagar-2006470); on 13 December the hyacinth was gone and Nizam Talab half empty.

## Still missing or out of date
- The banks of Madhuranagar Lake and of the ponds in the east are steep, up to 3 m high beside a path and once 8.7 m: the ground there is fitted to roads and to old heights, not measured. `verify_ground.py` names it (2.8 % of the beds stand above the water).
- A banyan reaches 0.4 m into Road No. 5A at (-45, -9119).
- "Three Wise Monkeys" and "Dancing Peacock", which OpenStreetMap has in the garden of the main road: not on the photos of 2018 or 2026, so they are left out.
- The temples (Kodanda Rama Swamy, Shivalayam, Subramanya Swamy, Sai Baba and others) are plain houses: no open photo shows one.
- The campus of INCOIS: its houses have the right outlines and heights, their fronts are the common ones.
- An old name in the map, "Manjeera Water Tank" at (1500, -9337): the height map of 2023 shows nothing there.
