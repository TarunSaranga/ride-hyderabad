# Kukatpally and Vivekananda Nagar

6.1 km² north-east of HITEC City: x 2048 to 4608, z -7680 to -5300. The Mumbai Highway (NH 65) with its shopping malls under the Red Line, old Kukatpally with the Sita Ramalayam temple, Vivekananda Nagar, Bhagyanagar Colony, Allwyn Colony, the bazaar of Jagathgiri Gutta, the lakes Nalla Cheruvu and Yellamma Kunta, the towers of Bhavya's Avani. Neighbours: Khanamet in the south-west, KPHB Colony in the west, Moosapet in the south; Nizampet in the north and the city beyond x 4608 are not built. Made by the common steps ([NEW-AREA.md](../../NEW-AREA.md)) and the files in `pipeline/kukatpally/`.

## Where things come from
| What | Source |
|---|---|
| Roads, outlines, metro tracks, lakes, power lines, names | OpenStreetMap (ODbL), Overture Maps |
| Ground | Copernicus GLO-30, fitted to the borders of the neighbours and to 405 points of NASA's ICESat-2 laser |
| Heights of buildings | Open Buildings 2.5D Temporal, mid 2023 (CC BY 4.0); roofs by the laser (`laser.json`) |
| Height of the viaduct | The same laser, 2019 to 2024: three crossings here, fourteen on the whole line |
| Nalla Cheruvu as it is since March 2026, towers newer than every map | Sentinel-2, 7 April and 13 December 2026 (contains modified Copernicus Sentinel data) |
| Fronts, boards, kerbs, dividers, colours, temple, arch | Street photos on Mapillary, 2018 to 2026, CC BY-SA 4.0. Only facts were read; no picture is in the game |

**Buildings on no map.** `pipeline/section/trace.py` drew 1,597 roofs that stand in the height map of 2023 but on no map (`traced.json`). Place, size and height are good to a few metres, corners are not.

## The Red Line is whole
- The last 1.2 km between KPHB Colony and Kukatpally are here, so one line runs from Miyapur to Erragadda: 9.7 km, eight stations, trains on it (13.9 km to Punjagutta since `sanathnagar` is built). The exception for KPHB Colony's eastern stairs in `tests/landmark-walls.test.ts` is gone, because the ground under them is here.
- **The viaduct was too high.** `pipeline/section/metro.py` left a section's laser readings unused when the line had none of HITEC City's, and set the slab 15 m over the street everywhere. `pipeline/section/metro_heights.py` works out the heights of a finished line again over all its sections: 14 readings between JNTU College and Balanagar are met to 0.3 m. The slab came down by up to 8.5 m, in KPHB Colony and Moosapet too; near Bagh Ameer it runs 7 to 8 m over the highway, as on the street photos.

## Set by hand
- **Nalla Cheruvu** ([siasat.com](https://www.siasat.com/cm-revanth-reddy-inaugurates-kukatpally-nalla-cheruvu-in-hyderabad-3432100/)): dug out by HYDRAA and opened again on 9 March 2026. The two pools, the island and the bare road beside it are drawn on the satellite picture of 7 April 2026, because the maps still have the old marsh. The track, fences, lamps, benches and the stage are known from the news; where each stands is a guess (`nalla.py`, `src/landmarks/nalla-cheruvu`). On 13 December 2026 the lake lay almost dry; it is shown full.
- **Yellamma Kunta** is full to its mapped shore, at the level of the laser on its water in December 2021.
- **Sri Sita Ramalayam** (`src/landmarks/sita-ramalayam`): white gate tower with gilded figures, yard wall with niches, read on three photos of June 2025.
- **The arch of Jagathgiri Gutta** (`src/landmarks/jagathgirigutta-arch`) with a shrine in its middle pillar, read on five photos of February 2019. The lanes part round that pillar (`part()` in `facts.py`).
- **Towers** (`towers.py`, 19): seven of Bhavya's Avani with 34 storeys and an eighth begun, four of Aarna, eight of Tulasi Vanam in lilac grey, ochre and white as painted in October 2025, with their **gate** on Gajularamaram Road (landmark `tulasi-vanam-gate`: slate wall, beam with the Telugu name, guard room of green glass, shelter). **Eighteen blocks on the highway** with their boards: South India Shopping Mall, CMR, J.C. Brothers, Malabar, ATC, A Square, Bankers Chamber, Adarsha Enclave, Highway Grand, Ankura Hospital, MJ Heights and others.
- **House fronts and shop boards** read on photos by a small open picture model (`fronts.json`: 347 houses on 400 cut-outs of 2019 to 2026; `boards_read.json`: 103 boards on 79 houses that a second reader has too, 12 struck by hand as misread or doubled) and by eye (`boards.json`). guess: shops change, those of 2019 may have gone.
- **Two petrol stations** (`fuel-kukatpally`, `fuel-gajularamaram`), **30 towers of four power lines**, most of them over the middle of High Tension Road, and a substation (`kukatpally-power`).
- **Dividers and widths** of the highway, Vivekananda Nagar Road, Gajularamaram Road, NTR Nagar Road and the road to Jagathgiri Gutta; Jagathgiri Gutta Road is a bazaar street 11.5 m wide without one.
- **The divider of NH 65** (`divider.py`, `src/landmarks/kukatpally-dividers`): a low wall in dark and light grey stripes along both kerbs, a clipped hedge behind it, no trees, read on nine photos of June 2025. It runs from KPHB Colony's stairs to the border with Moosapet; further on the common shrubs stand there. Gajularamaram Road has the same wall in faded yellow and black, with hedges of golden duranta and red leaves (October 2025).
- **Temple of Yerra Pochamma** in Allwyn Colony (`src/landmarks/yerra-pochamma-temple`): painted front with three niches, and the roof of sheets that shades the whole street before it, read on four photos of April 2026.
- **Boards and numbers on the metro's piers** (`piers.py`, `src/landmarks/kukatpally-piers`): lit boards with invented advertisements, blue plates A 758 to A 795 after two that were read (A 762, A 774).
- **The bund of Yellamma Kunta** (`hold()` in `facts.py`): water 7.0, crest 8.6, Gajularamaram Road 6.0, as the laser of December 2021 has them. The common rule for lake shores had kept a bank 3 m high up to the kerb.
- **Edges of the streets** (`edges.json`): hardly any paved footpath; huts and carts denser than elsewhere on the bazaar streets.
- **Telugu names** of 60 roads and 32 parts of town (`streets.json`).

## Guesses
- The level of Nalla Cheruvu (a quarter of a metre below the lowest lane on its eastern shore, which the radar map has at -6.1), and everything of its park but water, island and road.
- Height and storeys of the gate tower of Sri Sita Ramalayam: the photos cut its top off. Hall and sanctum tower.
- Fronts of Aarna, the plan inside each tower's outline, sides of the highway blocks that no photo shows.
- Which company has the petrol station on the highway, and its canopy.
- Whether the arch of Jagathgiri Gutta still stands as in 2019.
- Telugu names follow the sound of the English ones; the state's signs were not seen.
- A front photographed years ago looks today as it did then; shops change.

## Still missing or out of date
- The open drain (nala) from Allwyn Colony past Nalla Cheruvu: the common steps cannot cut a channel, so its bridges lie flat on the ground.
- A second petrol station of Bharat Petroleum at (3246, -6763): on the map, but neither on photos of 2019 nor in the height map.
- The statue of Ambedkar at (2180, -7270): no open photo shows it.
- The flag stand in the middle of the crossing before Sri Sita Ramalayam: it would stand in the lanes of the ride.
