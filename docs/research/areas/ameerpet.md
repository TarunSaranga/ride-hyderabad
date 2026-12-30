# Ameerpet, Punjagutta and Somajiguda

6.5 km² east of Yousufguda and Jubilee Hills: x 5376 to 8192, z -768 to 1536. The Red and the Blue Line of the metro meet at Ameerpet station; both lines, five stations, two flyovers, the railway from Balkampet to Begumpet with Begumpet station, Sri Nagar Colony, Sanjeeva Reddy Nagar, Madhura Nagar, Punjagutta crossing, Raj Bhavan Road. Made by the common steps ([NEW-AREA.md](../../NEW-AREA.md)).

## Where things come from
| What | Source |
|---|---|
| Roads, outlines, metro and railway tracks, names | OpenStreetMap (ODbL), Overture Maps |
| Ground | Copernicus GLO-30, taken down by what NASA's ICESat-2 laser found in lanes and yards (`low_points.csv`, `ground_points.csv`) |
| Heights of buildings | Open Buildings 2.5D Temporal, mid 2023 (CC BY 4.0); roofs by the same laser (`laser.json`) |
| Height of the viaducts over the street | Clouds of points of 793 photo drives along both lines (`METRO` in `facts.py`), +-0.6 m; the laser where it crosses them |
| Stations, malls, towers, fronts, boards, kerbs, footpaths | 17,919 street photos on Mapillary, 2016 to 2026, CC BY-SA 4.0. Only facts were read; no picture is in the game |

**The ground was 4 to 5 m too high** in the radar map: houses stand wall to wall here, and the map rides on their roofs. The laser met almost no open ground 10 m wide, but a few photons of nearly every 40 m come from a lane or a yard. Neighbours that are as dense may have the same fault.

**Buildings on no map.** `trace.py` drew 1,130 roofs that stand in the height map of 2023 but on no map (`traced.json`): place, size and height are good to a few metres, corners are not.

## Set by hand
- **Ameerpet station** (`src/landmarks/metro-stations/ameerpet.ts`): one box on three rows of columns, the Red Line on the upper floor, the Blue Line below and beside it. The Blue Line passes under the Red one 60 m south of the box. Name boards in four scripts. A single track joins both lines west of the station (`ameerpet-link`), on portals across the street.
- **Punjagutta station** with a roofed foot bridge over the whole road and eight stairs; **Begumpet**, which stands beside the railway flyover and has its stairs under the box; **S.R. Nagar** with frames of two floors at both ends; **Madhura Nagar**. Facts: `docs/research/landmarks/metro-*.json`.
- **Foot bridge at Punjagutta crossing**, dark steel with frosted glass and red-brown slats, newer than 2020 and in no open map; its western way up shows in the height map of 2023, escalators and porches on photos of August 2025: `docs/research/landmarks/punjagutta-footbridge.json`.
- **Two lattice foot bridges with lift towers** on the way to Begumpet (`begumpet-footbridges`), of the same make as the one at KPHB: at Greenlands crossing and over Sardar Patel Road.
- **Railway** (`ameerpet-rail`): two tracks from the border at Balkampet to the eastern edge, Begumpet station as it was rebuilt in 2025.
- **Punjagutta Flyover** and **Begumpet Railway Flyover** with the slip road that leaves it: yellow and black blocks at the foot of a plain parapet, a thick black pipe on top. The ramps stand on walls of cast blocks that stand out by turns under a sand-coloured band (Begumpet, June 2025) and on ribbed panels (Punjagutta, July 2020). The ramp of Punjagutta Flyover in Begumpet has been painted since (June 2025): `art` of a deck.
- **The raised road from Begumpet to Balkampet** has a crossing up on columns that no map shows as such. Photos of 22 March 2019 (Mapillary 321024806089340, 467052941043585, 199305658685241) show it: concrete railing of three bars, footpath, narrow divider with lamps.
- **Malls** (`ameerpet-malls`): Next Galleria at Punjagutta station, Asian Satyam Mall with AAA Cinemas, the former Hyderabad Central, Value Zone with the Platinum Cinemas, and My Home Tycoon with the Lifestyle store; **shops** in the same folder: R.S. Brothers and the KLM mall at Ameerpet, Oasis Centre, the Tanishq house, Westside and Snehalata at Begumpet. Shop names stand there in plain letters without emblems. **Kanaka Durga Temple** and the **gurudwara** (`ameerpet-shrines`), with a small temple of painted niches at Punjagutta that no open map has. **Two gilded statues**, B.R. Ambedkar at Punjagutta and N.T. Rama Rao at Maitrivanam (`ameerpet-statue`). **Three petrol stations** (group `fuel-ameerpet`).
- **Five towers** (`towers.py`): Aditya Trade Centre, Vasavi MPM Grand, White House, Maitrivanam, Swarna Jayanthi Complex.
- **House fronts** (`fronts.json`: colour and kind of 362 houses) and **shop boards** (`boards_read.json`: 125), read by `pipeline/section/fronts.py` on the 456 clearest of 1,286 usable pictures. The rest can be read later: the program goes on where it stopped, 8 s a picture.
- **Shops on the main road from Punjagutta to Ameerpet and in S.R. Nagar** (`enclave.py`, list `SEEN`): 179 boards. The south-western side was read on a drive of 7 February 2026 that looks straight at the shops, the north-eastern side and the main road of S.R. Nagar on three drives of 14 July 2025. Order, words and house are read; the place on the wall comes from the angles of the photo, +-1.5 m on the first side and +-3 m on the other.
- **The training institutes of Aditya Enclave** (`enclave.py` writes `boards.json`): their boards cover both blocks from the first floor to the sixth. Names, block and flat come from Overture's open list, 14 more boards beside them were read on photos of August 2025 and June 2026. Both blocks have seven storeys (flats 601 to 607); the 24 m of the Annapurna block are a guess from that.
- **Edges of the streets** (`edges.json`, `local.py`): wide paved footpaths under the metro, shops and vendors right at the tarmac on Ameerpet Road and Balkampet Road; the divider under the metro is black and white, all others yellow and black.
- **Small roads** beside the stations and ramps were moved by 2 to 5 m (`_aside` in `facts.py`), because their mapped lines ran through columns, stairs or walls.
- **Telugu names** of 94 roads and 17 parts of town (`streets.json`).

## Guesses
- The painting on that ramp: maroon ground, colours and kinds of shapes are read, their order is invented.
- Height of the raised road: 4.5 m, +-1 m. How far its bank of earth goes.
- Madhura Nagar station: no open photo shows the box. The inside of all stations.
- Three sides of every tower, their floors in part. Swarna Jayanthi was seen only over trees, My Home Tycoon only up to its third row of windows.
- The mapped height of 50 of the film studio beside Ameerpet's crossing is taken as feet: photos from the crossing show nothing above its trees.
- Two houses beside the raised road are cut back by a metre and have no garden wall.
- Telugu names follow the sound of the English ones; the state's signs were not seen.
- A front photographed years ago looks today as it did then; shops change.

## Still missing or out of date
- The hoardings on the metro's portals (no advertising in the game).
- The Leela, ITC Kakatiya, Greenpark, Praja Bhavan and Raj Bhavan's gate have their outlines, heights and names but no models of their own.
- Balkampet Yellamma Temple lies 280 m north of this section, in the one that comes next there.
- The nala between Ameerpet and Begumpet, which small bridges cross, stands on no map as water and is not dug.
