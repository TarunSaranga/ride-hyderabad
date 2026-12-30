# Manikonda and Puppalaguda

Section `manikonda`: 8 km² south of HITEC City, x -2230 to 768, z 2435 to 5120 (metres of the one map, `docs/AREAS.md`). Built on 29 December 2026 by the steps of `docs/NEW-AREA.md`.
Sources: OpenStreetMap and Overture (roads, outlines, names), Copernicus (ground), Google Open Buildings 2.5D Temporal of mid 2023 (heights and outlines that no map has, CC BY 4.0), NASA's ICESat-2 laser (public domain), photos on Wikimedia Commons. Street photos (looked at on 30 December 2026, after this section was built): Mapillary has 2,708, about 1,650 of them sharp daylight pictures of June 2020 along the main roads; KartaView has 28 sharp ones of January 2019 at the entrance of Lanco Hills. `pipeline/section/photos.py` cuts the fronts out of Mapillary's; what they show is not in the map yet. No picture is in the repository.

## What was measured, counted, estimated
| What | Value | How known |
|---|---|---|
| Buildings | 9,446 | outlines from OpenStreetMap, Overture and 2,147 traced from the height map (`traced.json`) |
| Heights of buildings | 8,952 from the height map, 46 from the laser (`laser.py`, `laser.json`), 19 read, 426 guessed | with the correction found in HITEC City. Beside the laser they come out too low: 1.5 m in the middle of 5 roofs of 8 to 15 m, 3.5 m of 9 roofs of 15 to 30 m. Too few roofs to change the correction, so houses of five storeys and more may lack one storey |
| Traced outlines | 0.49 overlap with 512 mapped houses, where the height map itself has 0.54; 0.74 for the 166 houses where the two agree | `trace.py test` |
| Lanco Hills, 14 towers | twelve of 36 floors and 119 m, one of 27, one of 24 | published, outlines from OpenStreetMap; storeys and fronts from two photos (`towers.py` names them) |
| Sutherland tower | 25 storeys, 88 m, three open parking decks at its foot | counted in a photo |
| The Vue Residences | third tower 85.3 m | laser, 30 April 2026 |
| Tomb of Hussain Shah Wali | `docs/research/landmarks/hussain-shah-wali.json` | one photo and the height map |
| Rock hill of Khajaguda | `docs/research/landmarks/khajaguda-rocks.json` | edge from OpenStreetMap, boulders by rule |

## Guesses
- Fronts, colours and most shop names away from the towers follow the rules of the main area; nobody has read them from the street.
- The lanes of Chitrapuri Colony climb straight up the slope, up to 15 in 100 (`facts.py`). There may be terraces with walls.
- Which of the published floors (18 to 36) belong to which tower of The Vue, except the third.
- The walls of the tomb below the parapet, and the direction it faces.
- Where each boulder lies, and the size of the banyan at Marri Chettu.
- Telugu spelling of names that te.wikipedia.org does not have.

## Known faults
- 27 m² of paving are steeper than 1 in 3, at six places, most of it in Chitrapuri Colony near (-273, 2632) and beside Lanco Hills Road at (-1580, 2926) and (-1651, 2862).
- The stair of the foot bridge over Lanco Hills Road ends 11 cm above the ground at (-1355, 2929).
- One lane has no partner behind the border, at (768, 2445): Shaikpet is not built yet.
- The three towers of Sukhii Ubuntu (37 floors, under construction) are on no open map and are missing.
- The Golden Temple of Puppalaguda, the Anantha Padmanabha Swamy temple and the caves have no free photo and stand as plain temples or not at all.
