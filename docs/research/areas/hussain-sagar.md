# Hussain Sagar, Tank Bund and Khairatabad

11 km² east of Ameerpet, 4.2 of them water: x 8192 to 11264, z 0 to 3584. The lake with its Buddha, Tank Bund with its statues, the Secretariat, the statue of Dr. B. R. Ambedkar, the Martyrs' Memorial, Birla Mandir, NTR Marg and Necklace Road, Khairatabad with its metro station and flyover, Lakdi-ka-pul, Somajiguda's east, the south of Begumpet and Ranigunj, Gandhi Nagar, Domalguda. Made by the common steps ([NEW-AREA.md](../../NEW-AREA.md)).

## Where things come from
| What | Source |
|---|---|
| Roads, outlines, metro and railway tracks, lake, names | OpenStreetMap (ODbL), Overture Maps |
| Ground | Copernicus GLO-30, corrected by NASA's ICESat-2 laser (`ground_points.csv`, `low_points.csv`) |
| Water, crest of the dam, flyovers, viaduct, rails | the same laser, point by point (`facts.py` names the days) |
| Heights of buildings | Open Buildings 2.5D Temporal, mid 2023 (CC BY 4.0); roofs by the laser (`laser.json`) |
| Statues, railings, lamps, kerbs, footpaths, fronts, boards | street photos on Mapillary, 2016 to 2026, CC BY-SA 4.0, and photos on Wikimedia Commons. Only facts were read; no picture is in the game |
| Heights and dates of the monuments | Wikipedia and newspapers, named in `docs/research/landmarks/<id>.json` |

**The radar map cannot see the edge of a lake.** It had the lake a metre too high, the dam two metres too low, and NTR Marg up to two metres too low by the water and as much too high under the trees of NTR Gardens. All three now follow the laser: water -46.2, crest of the dam -41.6 to -42.3, NTR Marg -43.6 (560 m above the sea = 0).

## Set by hand
- **Tank Bund** (`tank-bund`, plan by `pipeline/hussain-sagar/bund.py`): the wall over the water with its lattice railing, 136 lamps, 34 statues with their names in Telugu on the plaques, 14 pavilions of 2021, hedges of red and white oleander. The place of a statue is where the line of sight of one or two sideways photos of 22 August 2025 meets the row, +-1.5 m. The road is one carriageway of 14 m with two white lines in its middle; `twin` in `facts.py` tells the paint step so.
- **Buddha of Hussain Sagar** (`buddha-hussain-sagar`), **statue of Dr. B. R. Ambedkar** (`ambedkar-statue`), both with the kit of `src/landmarks/figure.ts`: one body of rings with clothes, hats and things to hold, also used for Tank Bund.
- **Secretariat** (`secretariat`): the four fronts with their towers and domes, measured on photos from the air at .18 m for a pixel; gate house and fence solved from seven street photos together. No security post, camera or guard is drawn.
- **Martyrs' Memorial** (`martyrs-memorial`), **national flag** in Sanjeevaiah Park (`flag-mast`), **Birla Mandir** (`birla-mandir`), **Prasads** (`prasads-imax`).
- **NTR Marg** (`ntr-marg`, lines by `pipeline/hussain-sagar/marg.py`): the red foot bridge, the barrier with painted leaves, the railing over the water, lamps with two lanterns, palms in granite planters.
- **Khairatabad's metro station** (`src/landmarks/metro-stations/khairatabad.ts`) with the foot bridge that slants across the crossroads, and the Red Line down to Lakdi-ka-pul at the laser's heights.
- **Two railways** with four stations: Sanjeevaiah Park and James Street (`hussain-sagar-rail`), Khairatabad and Necklace Road (`khairatabad-rail`), and the track that joins both lines (`hussain-sagar-link`).
- **Edges of the streets** (`edges.json`): read on 37 views of 15 roads. **Telugu names** of 51 roads and 19 parts of town (`streets.json`).

## Guesses
- Faces, folds and the backs of all figures; everything about the statue of Yerrapragada, which no open photo shows; the smaller lines on the plaques are strokes, not words.
- Secretariat: north, west and south front where no photo shows them; the temple beside it but for its outline; everything inside.
- Birla Mandir: storeys below the terrace, small shrines, ornament. The temple allows no cameras, so nothing from inside its walls was used.
- Martyrs' Memorial: the glass between the edges of the shell, the fronts of the two wings.
- Prasads: three of four sides.
- Level of NTR Marg between the laser's points, +-.5 m; the level floors under the Secretariat, the Ambedkar statue and the Martyrs' Memorial, which are the mean of the radar's ground there, +-.6 m (`MARG`, `PADS` in `facts.py`).
- Lamps, palms and cones stand at the right distance from each other, but not at their true places.
- Colours and strength of the light on the monuments at night. People who wait at the stations.
- Telugu names without an entry on the map follow the sound of the English ones; the state's signs were not seen.
- Numbers on the metro's piers count on from A1179, the only one read.

## Still missing or out of date
- Boats and the jetty of Lumbini Park, its gate and fountain show; NTR Gardens' rides; Jalavihar; Eat Street. No clear open photo of the boats was found.
- The hotels by the lake, Burgula Ramakrishna Bhavan, the city corporation, Ramakrishna Math have outline, height and name, but no models of their own.
- Raj Bhavan, Hyderabad's police and other guarded grounds stay plain on purpose.
- Ganesh's great figure at Khairatabad stands only for some weeks of the year and is not in the game.
- Telugu Talli Flyover and the steel bridge at Indira Park have the common look of flyovers.
