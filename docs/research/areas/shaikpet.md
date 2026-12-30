# Shaikpet

4.5 km² south of HITEC City and east of Manikonda: x 768 to 2816, z 2435 to 4608. 9,137 buildings, Old Bombay Highway under the Shaikpet flyover, Film Nagar Road, OU Colony, Aparna One, G. Narayanamma Institute, two lakes and the northern end of the Qutb Shahi tombs. Made by the common steps ([NEW-AREA.md](../../NEW-AREA.md)) and the files in `pipeline/shaikpet/`.

## Where things come from
| What | Source |
|---|---|
| Roads, outlines, lakes, parks, names, the storeys of Abdullah Qutb Shah's tomb | OpenStreetMap (ODbL), Overture Maps |
| Ground | Copernicus GLO-30, fitted to the borders of HITEC City and Manikonda |
| Heights of buildings | Open Buildings 2.5D Temporal, mid 2023 (CC BY 4.0), corrected as in HITEC City; 17 roofs by NASA's ICESat-2 laser; towers by their storeys |
| Floors, colours, fronts, shop boards | Street photos on KartaView (CC BY-SA 4.0). Old Bombay Highway: drives 3302525 (November 2020), 4385241 (January 2022), 10119641 (October 2024), 10828969 (April 2025). Film Nagar Road: 1969633 (September 2019), 2378430 (June 2020). OU Colony: 11401545 (June 2025). Only facts were read; no picture is in the game |
| Edges of the main roads | Street photos on Mapillary (CC BY-SA 4.0), looked at only: 179 of 22 August 2025 along the south edge of Old Bombay Highway, 28 April 2023 for the north edge east of the flyover, 15 June 2025 for Manikonda Road, and 247 pieces of road seen from above, mostly of 2020 (`pipeline/shaikpet/edges.json`) |
| Storeys of the towers | Published figures of the builders and of property sites, checked by counting on the photos (`pipeline/shaikpet/known.py` names each) |
| Tombs and Great Mosque | The map, the open height map and published descriptions; each fact with its source in `docs/research/landmarks/qutb-tombs.json` |

**Traced buildings.** 1,115 outlines of `traced.json` stand in the height map of 2023 but on no map. Place, size and height are good to about 3 m, corners are not.

**The height map is too high for towers here.** The correction from HITEC City makes 100 m of Aparna One's 22 to 36 storeys where the photos give less. In Chandanagar it was the other way round. Take storeys from a source.

## Set by hand
- **111 buildings** with floors, use and colours (`readings.json`), **69 with a front of their own** (`towers.json`): Aparna One, Harsha Sky High, Sattva Magnus and its offices, Aditya Empress Towers, Aparna Aura, the shop fronts on both sides of Old Bombay Highway, the government's flats on Film Nagar Road in their painted strips.
- **73 shop boards** with their words as painted (`boards.json`), 325 more names from open data at the place of the map. The other shop names are invented by the rule in CLAUDE.md.
- **Three monuments** are models (`src/landmarks/qutb-tombs`): the tombs of Abdullah Qutb Shah and of Hayat Bakshi Begum, and the Great Mosque.
- **Street edges** (`edges.json`): along Old Bombay Highway a tiled footpath with a yellow and black kerb by the old wall (x 950 to 1140), stone kerbs by the shops (x 1600 to 1840), bare earth and forecourts between them; bare earth along Film Nagar Road, the road to Jubilee Hills and Manikonda Road.
- Telugu of the street signs and of the map screen (`streets.json`, `places.json`), written out from the English names.

## Guesses
- Everything in the three monuments that no text or map gives: plinths, parapets, plaster colours, the storey heights of Hayat Bakshi's tomb, the height of the mosque's towers (22 m). No free photo of them could be opened while they were made.
- Fronts and colours away from the main roads.
- The north edge of Old Bombay Highway beside the flyover: bare earth in 2020, no photo since. It has a footpath along half its length, as the south edge has now.
- The height map has Hayat Bakshi's tomb and the mosque 8 m further north than OpenStreetMap; the model follows OpenStreetMap, whose lanes fit its outlines.

## Still missing or out of date
- **Signs of the flyover**: screens on the median and chevron boards at its two bends; the sign gantry near x 2675, z 3787.
- **Film Nagar Road**: the lattice pylons of the power line, the cutting with its stone walls (x 2010 to 2050, z 3270 to 3330), the boulder with the blue hut in the fork, the black and white blocks of the median. The power line is not on the map.
- The grey stone temple that was being built at x 1130, z 3325.
- The lanes round Hayat Bakshi's tomb and the Great Mosque join the road network only south of z 4608. Until the Golconda section is built one sees them from the north but cannot ride to them.
- The other royal tombs lie south of z 4608, in the Golconda section.
- Shop boards of Film Nagar Road are of 2019 and 2020.
