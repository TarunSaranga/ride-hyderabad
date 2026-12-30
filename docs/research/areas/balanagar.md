# Balanagar and IDPL

7.2 km² in the north-east of the map: x 5376 to 8192, z -6144 to -3584. The main road from Balanagar to Jeedimetla with its planted divider, the closed medicine works of IDPL and the wood that covers them, the works of Balanagar and Praga Tools, A2A Central and A2A Homeland, the IDPL crossing with the foot bridge of the HMDA, Chintal with its long row of shops, IDPL Colony, the lanes of Raju Colony and Ganesh Nagar. Neighbour: Moosapet and Kukatpally south. Made by the common steps ([NEW-AREA.md](../../NEW-AREA.md)) and the files in `pipeline/balanagar/`.

**Defence land.** Hindustan Aeronautics and the Air Force have grounds in the south-east. They hold only what the open maps and the common steps give for any place: roads, outlines, heights, trees. No photo of them was looked for, and no gate, sign or name was added.

## Where things come from
| What | Source |
|---|---|
| Roads, outlines, water towers, petrol stations, names | OpenStreetMap (ODbL), Overture Maps |
| Ground | Copernicus GLO-30, 912 points of NASA's ICESat-2 laser (`ground_points.csv`), fitted to the borders of Moosapet |
| Heights of buildings | Open Buildings 2.5D Temporal, mid 2023 (CC BY 4.0); 30 roofs by the laser (`laser.json`) |
| Roofs on no map | 774, traced from the same height map (`traced.json`) |
| New towers, demolished halls, colours of large roofs | Sentinel-2, 7 April and 13 December 2026 (contains modified Copernicus Sentinel data) |
| Widths, divider, kerbs, fronts, boards, temples, foot bridge | Street photos on KartaView (April 2019, December 2019, June 2022, September 2026) and Mapillary (2018 to November 2026), CC BY-SA 4.0. Only facts were read; no picture is in the game |

## Set by hand
- **The planted divider** (`pipeline/section/planters.py`, `src/props/kinds/divider.ts`), a common step now for any section. On the main road: concrete walls of .86 m with a yellow and black coping, oleander, tecoma and bougainvillea between them, lamps with two arms in the middle. On Balanagar Road the walls are black with slanting yellow bars and the hedge is clipped; on the road to Jagadgirigutta they are low and the plants young. North of the crossing the same wall stands empty.
- **Foot bridge with lifts** at the IDPL crossing (`src/landmarks/idpl-footbridge`), **three temples** at the kerb of the main road (`idpl-temples`), **seven water tanks** (`idpl-tanks`), **two petrol stations** (`petrol-stations/stations.ts`, group `fuel-idpl`). What is measured, estimated or guessed: `docs/research/landmarks/idpl-*.json`.
- **Works and factories.** The maps give 1,000 large roofs no use, and the common step makes flats of them. `rule()` in `seen.py` makes halls under sheet iron, offices or workshops of them by size, height and ground; the paint follows the colour of the roof on the satellite picture.
- **Praga Tools:** nine halls without a roof in 2023 are gone, three with a new one stay.
- **A2A Homeland:** twelve blocks of 17 floors in two rows, on no map. The rows and their gaps are on the satellite picture; how many blocks and storeys comes from the builder (as given on housiey.com, read 30 December 2026).
- **Fronts at the IDPL crossing and in Chintal** (`seen.py`): Bhagyaradhi with its blue glass, Bajaj Electronics, Sri Chaitanya's college, Haritha Hospital, the row of narrow shop houses; **39 shop boards**. All other shop names are those of the open list of places.
- **Telugu names** of roads and 25 parts of town (`streets.json`).

## No road leads here yet
Balanagar Road crosses the south-western corner for 340 m and leaves the map again; the crossroads where it meets the main road lies 330 m south of the border, in the section `sanathnagar`. Until that one is built, one can look at Balanagar, or start there with `?ll=17.4872,78.4500,190`, but not ride to it from the rest of the city, as it was with the western half of Ameenpur. The five **places to visit** therefore wait in `src/areas/balanagar/places.json`. When `sanathnagar` is in, give the file its line in `src/game/places.ts`, the names theirs in `live/look.js`, and these facts theirs in [places.md](../places.md):

| Place | OSM | Fact | Source | Quote |
|---|---|---|---|---|
| Indian Drugs and Pharmaceuticals (IDPL) | w176772112 | This public works for bulk drugs dates from 1967. Work stopped in 2003, and trees have closed over its concrete halls. | [NewsMeter](https://newsmeter.in/regional/telangana/telangana-orders-vigilance-inquiry-into-idpl-land-dispute-in-balanagar-amid-encroachment-reports-759898) | “IDPL, a Central Public Sector Undertaking, was established in Balanagar in 1967 for the manufacture of bulk drugs.” It says that work there ended in 2003. |
| A2A Central | n8389405333 | A supermarket fills the lower floors, and Miraj Cinemas has its screens in the same house. | [District](https://www.district.in/movies/miraj-cinemas-a2a-central-mall-balanagar-in-hyderabad-CD9338) | “Miraj Cinemas : A2A Central Mall, Balanagar” |
| Sai Baba Temple | w356236357 | It stands a few steps from the foot bridge with lifts at the IDPL crossing. | [OpenStreetMap](https://www.openstreetmap.org/way/356236357) | name=Sai Baba Temple |
| Asian Sha Shahensha | n6822126629 | A film theatre on the main road of Chintal, run by Asian Cinemas. | [Locate Cinemas](https://locatecinemas.com/cinemas/india/trimulgherry/asian-sha-shahensha-chintal-6e0798cb/) | “Asian Sha Shahensha, Chintal”; the page names asiancinemas.in as its site |
| Gandhi statue | n7465741955 | A statue of Gandhi stands where the lanes meet, with a small memorial beside it. | [OpenStreetMap](https://www.openstreetmap.org/node/7465741955) | name=Gandhi statue, tourism=artwork |

## Guesses
- Heights of six of the seven tanks and all their colours; no open photo shows them.
- Everything behind the fronts of the three temples; the eastern stairs of the foot bridge.
- Where one block of A2A Homeland ends and the next begins, and their fronts.
- Which works are halls and which offices; the state of the halls inside IDPL.
- Which mapped house belongs to which front in the row at Chintal, to one house up or down.
- Telugu names follow the sound of the English ones; nobody who reads Telugu has checked them.
- A front photographed in 2019 looks today as it did then; shops change.

## Still missing or out of date
- No open street photo exists of IDPL Colony, Raju Colony, Indira Gandhi Nagar and the inside of the works. Photos would help most there, and of the front of A2A Central.
- The open channel from Kukatpally (OpenStreetMap way 28476533) has no water.
- The painted wall of the works on the west side of the main road, a row of figures in white on maroon, is a plain wall.
- The statues of Dr Ambedkar, Bhagat Singh and Gandhi have no models.
