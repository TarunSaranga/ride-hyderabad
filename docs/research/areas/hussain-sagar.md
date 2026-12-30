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

## One can ride here, but the way back is not built yet
From Ameerpet one rides down Raj Bhavan Road and through the lanes east of it to the lake. Back to Ameerpet leads only the other carriageway of Raj Bhavan Road, and between (7938, 1536) and (8192, 1633) that road crosses 270 m of the section `banjara-hills`. Its divider has no opening for cars between there and Greenlands Road (Mapillary, drive of 2 June 2025), so none was made up. Until `banjara-hills` is built the game knows no way home from here, and the eight **places to visit** wait in `src/areas/hussain-sagar/places.json`. When that section is in, give the file its line in `src/game/places.ts`, the names theirs in `live/look.js`, and these facts theirs in [places.md](../places.md):

| id | OSM | lat, lon | fact in the game | source | quote | remark |
|---|---|---|---|---|---|---|
| tank-bund | w26452645 | 17.4214614, 78.4844840 | The dam of Hussain Sagar, built in 1562. Along the road stand 34 bronze statues of people of Telugu culture and history. | [Wikipedia](https://en.wikipedia.org/wiki/Hussain_Sagar) | “built in 1562 by Ibrahim Quli Qutb Shah; 34 bronze statues along the road” | the south-western lane by the water |
| ambedkar-statue | w1177236843 | 17.4132589, 78.4674215 | The figure is 125 feet high and stands on a building of 50 feet. It was unveiled on 14 April 2023. | [Wikipedia](https://en.wikipedia.org/wiki/Statue_of_B._R._Ambedkar,_Hyderabad) | “Statue figure height: 125 feet; base 50 feet; 14 April 2023, Ambedkar's 132nd birth anniversary” |  |
| secretariat | r19418013 | 17.4097849, 78.4711888 | Opened on 30 April 2023 and named after Dr. B. R. Ambedkar. The dome rises to 265 feet. | [Wikipedia](https://en.wikipedia.org/wiki/Telangana_Secretariat) | “Inaugurated: 30 April 2023; Height: 265 feet (81 m)” | the point lies at the gate on NTR Marg |
| martyrs-memorial | w29124134 | 17.4086688, 78.4730061 | An oil lamp of polished steel, 45 metres high with its golden flame. It was opened on 22 June 2023. | [Newsmeter](https://newsmeter.in/hyderabad/amara-deepam-here-are-details-about-45-meter-tall-telangana-martyrs-memorial-713969) | “45 m total, flame 26 m; date: https://en.wikipedia.org/wiki/Telangana_Martyrs_Memorial” | the memorial is not on OpenStreetMap; w29124134 is Lumbini Park beside it |
| birla-mandir | w105726070 | 17.4061880, 78.4691738 | Built over ten years with 2,000 tons of white marble from Makrana and opened in 1976, on a hill called Naubat Pahad. | [Wikipedia](https://en.wikipedia.org/wiki/Birla_Mandir,_Hyderabad) | “It was constructed using 2,000 tons of white Makrana marble. The construction took ten years and was opened in 1976” |  |
| prasads | w357057597 | 17.4127763, 78.4658595 | A cinema with six screens. It opened on 25 July 2003 with an IMAX screen, which it kept until 2014. | [Wikipedia](https://en.wikipedia.org/wiki/Prasads_Multiplex) | “Opened: 25 July 2003; IMAX until 2014” |  |
| hyderabad-flag | n4415311799 | 17.4294921, 78.4731134 | The mast is 291 feet high and the flag measures 108 by 72 feet. It was first hoisted on 2 June 2016. | [Wikipedia](https://en.wikipedia.org/wiki/Sanjeevaiah_Park) | “The flagpole is 291 feet tall and the flag measures 72 feet x 108 feet; unfurled on 2 June 2016” |  |
| khairatabad-metro | w635386189 | 17.4114505, 78.4608465 | This station on the Red Line opened on 24 September 2018. A foot bridge crosses the whole junction beside it. | [Wikipedia](https://en.wikipedia.org/wiki/Khairatabad_metro_station) | “It was opened on 24 September 2018.” | the same page also says 2017; the Red Line's part from Ameerpet to LB Nagar opened on 24 September 2018. Foot bridge: street photos |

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
