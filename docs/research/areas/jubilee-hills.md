# Jubilee Hills with KBR National Park

6.0 km² east of HITEC City and north-east of Shaikpet: x 2230 to 5376, z 512 to 2435. The Blue Line from Raidurg to Yousufguda with three stations, Roads No. 36, 10, 5, 45 and 2, the Checkpost, Peddamma Temple, Annapurna Studios, the north of Banjara Hills and the middle of KBR Park. The park is one model that also stands south of z 2435. Made by the common steps ([NEW-AREA.md](../../NEW-AREA.md)) and the files in `pipeline/jubilee-hills/`.

## Where things come from
| What | Source |
|---|---|
| Roads, outlines, park, stations, names | OpenStreetMap (ODbL), Overture Maps |
| Ground | Copernicus GLO-30, fitted to HITEC City, Shaikpet and Yousufguda; Roads No. 36 and 10 under the viaduct by hand (`ground()` in `facts.py`), because the radar maps saw the trees, the houses and the viaduct |
| Heights of buildings | Open Buildings 2.5D Temporal, mid 2023 (CC BY 4.0); 13 roofs, the viaduct and two station roofs by NASA's ICESat-2 laser |
| Floors, colours, fronts, shop boards | Street photos on Mapillary (May 2018 to November 2026) and KartaView (2018 to 2020), both CC BY-SA 4.0: `credits/jubilee-hills.json` names the drives. Only facts were read; no picture is in the game |
| Edges of the main roads | The same photos, 61 places (`edges.json`) |
| Stations, park, temple, foot bridge, D. E. Shaw, studios | Each fact with its source in `docs/research/landmarks/` |

**Traced buildings.** 776 outlines of `traced.json` stand in the height map of 2023 but on no map. Place, size and height are good to about 3 m, corners are not.

**The height map is too low for towers here** once corrected as in HITEC City; the uncorrected value of the Phoenix towers fits the laser (73 m). `towers.json` gives such heights by hand.

## Set by hand
- **287 buildings** with floors, use and colours (`readings.json`), **13 with a front of their own** (`towers.json`): the two Phoenix towers, Karma, Trendset Towers, Park Hyatt, NTR Trust Blood Bank, RK Cineplex, the building site at the Checkpost with its cranes, the floors of Annapurna Studios.
- **53 shop boards** with their words as painted (`boards.json`). Other names come from open data at the place of the map, or are invented by the rule in CLAUDE.md.
- **Models**: Peddamma Gudi, Jubilee Hills Check Post and Road No. 5 stations (`metro-stations/`), KBR Park's walls, fences and gates (`kbr-park`), Peddamma Temple, the substation beside it with its lines (`jubilee-hills-power`), D. E. Shaw, the foot bridge over Road No. 2, the gates of Annapurna Studios.
- **Roads under the metro**: the piers stand in the divider on every photo; `shape()` in `facts.py` lays the carriageways beside them and adds the second one of Road No. 5, which the map lacks (`pipeline/section/viaduct.py`, for any section with a viaduct over a street).
- Telugu names of streets and places (`streets.json`, `places.json`), written out from the English names, not checked by a reader.

## Guesses
- Peddamma Temple: storeys and height of the gate tower, all colours, the yard. No open photo was found.
- Annapurna Studios: shape and colours of both gates and the fronts of the studio floors. No open photo.
- KBR Park: the look of the gates; the height of wall and fence to 0.3 m. The trees inside follow the open canopy map, not a survey.
- Height of the street under the Checkpost station: open sources differ by up to 3 m.
- Fronts and colours away from the main roads.

## Still missing or out of date
- **The flyover round KBR Park.** A steel flyover from the Checkpost over Road No. 2 is being built (132 piers, the first ones stood in December 2026). The game shows the roads as before the works.
- Chiran Palace in the park: its outline stands there as a plain house. No open photo.
- The western third of the substation beside Peddamma Temple lies in HITEC City's section, where trees stand; the model ends at the border. The lattice pylon beside NTR Trust Bhavan is on no map.
- Climbers stand along the park's fence on Roads No. 1, 92 and 10; which kinds and how dense is a guess (`rows` in `streets.json`).
- A lane that OpenStreetMap leads down a 1.9 m bank into Shaikpet's road at (2819, 2433), without a junction, ends above the bank.
- One bank inside Annapurna Studios is grass in the game, though the map calls the whole ground paved.
