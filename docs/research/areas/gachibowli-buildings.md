# Gachibowli: buildings

5,601 buildings in `public/world/areas/gachibowli/buildings/all.json`, made by the common step (`pipeline/section/buildings.py`). Outlines come from OpenStreetMap (ODbL), where it has none from Overture Maps, and about 740 that no map has from the open height map: 60 large ones (`pipeline/gachibowli/mass.py`) and 676 mostly small ones (`pipeline/section/trace.py`). Metres of the one map (`docs/AREAS.md`).

## Heights
| Source | Buildings | Share |
|---|---|---|
| Open height map of mid 2023 (Google Open Buildings 2.5D, CC BY 4.0), corrected with NASA's laser | 5,086 | 91 % |
| Set by hand: storeys counted on street pictures, on the map or published | 72 | 1.3 % |
| Height or storeys written on OpenStreetMap | 30 | 0.5 % |
| ICESat-2 laser (`pipeline/gachibowli/laser.json`) | 7 | 0.1 % |
| **Guess** from plot and use | 406 | 7 % |

## Set by hand
Everything stands in `pipeline/gachibowli/known.py`, each building with its evidence and the number of the picture beside it. That script writes `readings.json` and `towers.json`.
- 118 buildings with storeys, use, colour or name; 30 outlines; 8 mapped shapes that are no buildings, four of them pieces of the indoor stadium's foot bridges.
- 52 fronts of their own: My Home Vihanga (20 towers and its striped office block), My Home Krishe, the cream blocks above the Ring Road, Lotus, Primrose and Daisy, the four towers on ISB Road, DLF Cyber City in three blocks and a link, Q City, Phoenix Centaurus, TIMS, Clarion, Kritunga and others.
- Pictures: KartaView (CC BY-SA 4.0), 2019 to 2025, looked at only; none is in the repository.

## Models
| Model | Measured | Dossier |
|---|---|---|
| GMC Balayogi Athletic Stadium | outline from the map, heights and bays from one photo with its camera solved | `docs/research/landmarks/gachibowli-stadium.json` |
| GMC Balayogi Indoor Stadium | the same | `docs/research/landmarks/gachibowli-indoor.json` |
| Foot bridge on ISB Road, banner arch over Old Bombay Road | place and form from street photos | `docs/research/landmarks/gachibowli-street.json` |

## Still wrong or missing
- The 676 traced houses are good in place, size and height, not in their corners. Compared with houses that the map has, a traced outline covers about 55 % of what the two have together, 70 % where height map and map agree.
- **Guess:** the fronts of ISB, Infosys, Microsoft, Wipro and TCS Synergy Park. They stand behind trees and walls, and no open picture shows them; only outline and height are known. The walls of My Home Krishe too.
- **Guess:** use, wall and colour of all houses away from the main roads follow rules.
- No shop board was read. Shops have the names that OpenStreetMap has; 1,213 are invented by the rule of the building kit.
- Not modelled: the campuses, the Aquatics Complex, the Gopichand academy, Sundarayya Vignana Kendram, the gates of the university.
- Built after mid 2023 and on no map: not there.
