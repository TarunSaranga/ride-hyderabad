# Chandanagar

## Fronts, trees and stops
| What | Source |
|---|---|
| 352 real names of shops on 218 houses | Overture Maps, places (CDLA Permissive 2.0, Apache 2.0, CC0) of December 2026; 3 boards from street photos |
| Kind of front of 8 houses, colour of 7 | Street photos on Mapillary (CC BY-SA 4.0) of 2018 and 2019, read by a program (`fronts.json`, `boards_read.json`; `pipeline/section/fronts.py`). Looked at for facts only. Most photos here were taken at dusk or from behind a lorry, so few houses can be read. All were compared with the photos by eye, and 5 more taken out whose photos show a gap or a car |
| 11,200 trees | Canopy Height Maps v2 of WRI and Meta, 1 m (CC BY 4.0, © 2016 Maxar), kept where a satellite picture of April 2026 still shows green. Crowns cover 8 % of the section |
| 6 bus stops | OpenStreetMap, and the timetable of TGSRTC of February 2026: contains data provided by TGSRTC |
| Edges and tarmac of the main roads | 21 street photos (Mapillary, 2018 and 2019) of Manjeera Pipeline Road, MMTS Road and Deepthi Sree Nagar Road (`edges.json`): bare earth with parked vehicles and stalls on both sides, no kerb, worn grey tarmac without a line |

guess: which house a name of Overture belongs to (its points lie 10 to 18 m off), the kind of each tree, the fronts of all houses that no photo shows, and that the three roads have not been rebuilt since the photos.
