# Ameenpur

Built with the common steps ([NEW-AREA.md](../../NEW-AREA.md)), December 2026. What is known of this section stands in `pipeline/ameenpur/`; landmarks: Ameenpur Lake's dam and rocks and the fence at Bandam Kommu (`../landmarks/ameenpur-lake.json`), the temple at Bandam Kommu (`../landmarks/bandam-kommu-temple.json`), the arch of Lakshmi Homes (`../landmarks/lakshmi-homes-gate.json`), the HP station (`src/landmarks/petrol-stations`).

Build it again: `make.py ameenpur bake`, then `rocks.py` (it reads the finished ground and writes the places of the rocks, the dam and the fence), then `make.py ameenpur publish`.
`HYD_AREA=ameenpur HYD_WORLD=data/build/world data/.venv/bin/python pipeline/ameenpur/rocks.py`

The section touches the built city only in the south-east (Chandanagar, from x -5888 to -3958). That border lies exactly on the edge of the tiles, the first of its kind. `section/seam.py`, `roads.py`, `level.py` and `check.py` had to learn it.

## Lakes
| What | Known | Source |
|---|---|---|
| Ameenpur Lake | Built under Ibrahim Qutb Shah (1550 to 1580); India's first Biodiversity Heritage Site in a city, November 2016 | <https://en.wikipedia.org/wiki/Ameenpur_Lake> |
| Its level | 562.1 m above sea (2.1 in the game). The open radar map saw it nearly dry, five metres lower; the laser saw it 1 to 3 m lower in 2018 to 2020 and full since | NASA ICESat-2, 30 January 2024 to 28 August 2026 |
| Its dam | Crest at 566 m, the fields behind it at 557 m, below the water | ICESat-2, 11 May 2020; line from Copernicus Sentinel-2, 13 December 2026 |
| Boulders and small hills round it | "All around lie boulders and small hills" | <https://thefederal.com/category/features/ameenpur-hyderabad-biodiversity-lake-telangana-heritage-site-birds-flamingos-211357> |
| Bandam Kommu Lake | 549.5 m above sea | ICESat-2, 2 November 2022 |

The shore is that of the satellite picture (91 hectares of water in December 2026; the map's outline has 127). Birds: the game's own egrets come to the shore; the storks, herons and ibis that newspapers name are not modelled.

## Roads
- HMT Swarnapuri's avenue has two lanes each way, 5.8 to 6.5 m of tar each, and a planted divider with yellow and black kerbs (Mapillary, September 2020). Its name comes from the addresses of shops on it; OpenStreetMap has none.
- Ameenpur Road was one carriageway of 8 m on the pictures of February 2020. OpenStreetMap shows it divided since. guess: its new width.
- Several lanes carry the name of a house or a person in OpenStreetMap. They have no name here.
- Of 140 km of roads 61 % hang together. The other colonies are joined only through Beeramguda and Lingampally, which are not built yet: until then one reaches them by the map's jump, not by riding.
- OpenStreetMap way 348676048 ends 23 m short of the avenue in HMT Swarnapuri. It is left open.

## Houses
- `trace.py` found 952 houses that no map has in the height map of 2023.
- 36 roofs have the laser's height. The others come from the height map and from OpenStreetMap's floors.
- 23 buildings and 11 shop boards were read on photographs of 2020 and 2026. guess: shops that are still the same today.
- A white hall of about 60 x 60 m at (-4114, -9540) is on no map; height map and satellite picture show it. guess: a store or a works hall.
- The temple's name is not known. The yellow banner opposite names a Mallikarjuna Swamy temple, which is another one in Beeramguda.

## Names
11 places and the main roads in English and Telugu (`places.json`, `streets.json`). guess: the Telugu is the English name written by its sound. Somebody who reads Telugu should look through it.

## Guesses
Every one is marked `guess:` in the scripts and in the landmarks' files. The important ones:
- The dam has the same height and slope along its whole length; the laser crossed it once. Stone pitching towards the water, as most old tanks here have it.
- Where each of the 120 rocks lies, and its size.
- A road beside a lake lies at least 0.8 m above its water (1.1 m at Bandam Kommu). The radar map had some of them below it.
- Number of the temple's pillars, its west side, all its figures (plain shapes).
- The canopy of the HP station follows an outline of Overture; the place of its price board is good to 2 m.

## Would help
Photos by somebody on the spot: the dam and the shore of Ameenpur Lake, the hills south of it, Ameenpur Road since it was divided, the temple at Bandam Kommu from all sides. No free picture of these was found.
