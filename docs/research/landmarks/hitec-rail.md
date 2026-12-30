# The railway through Khanamet and HITEC City station

Model: `src/landmarks/hitec-rail/`. Bake: `pipeline/khanamet/rail.py` (tracks, heights, slabs over the roads; run it again after every bake), `facts.py` (ground under the platforms, `held` piers), `streets.py` (plants, posts). Test: `tests/hitec-rail.test.ts`.

## Sources
- Tracks, platforms, old footbridge, old hall in outline: OpenStreetMap (ODbL).
- 19 pictures "Hi-Tech City railway station 2 … 20" of 23 February 2025 by Kavali Chandrakanth KCK (Wikimedia Commons, CC BY-SA 4.0). Sizes were measured in them by the gauge of the tracks, 1.676 m.
- One picture from a tower of 15 July 2024 by iMahesh (Wikimedia Commons, CC BY-SA 4.0).
- The station as reopened on 17 July 2026, newspaper pictures looked at only: <https://telanganatoday.com/hyderabad-hi-tech-city-railway-station-redevelopment-completed>, <https://www.deccanchronicle.com/amp/southern-states/telangana/modi-virtually-inaugurates-revamped-hitec-city-railway-station-1971768>, <https://ianslive.in/hyderabads-redeveloped-hi-tech-city-railway-station-virtually-inaugurated-by-pm--20260717200612>.
- Ground: NASA's ICESat-2 along its passes, the radar map elsewhere.

## Known
| What | Value |
|---|---|
| Frame | zero at x 200, z -3560; u along the platforms to the south-east, turned 67.4 degrees; v across to the south-west |
| Tracks | 2, electrified; the southern one up to 2.1 m higher than the northern one beside the old footbridge |
| Platforms | u -131 to 400, long enough for 24 coaches since August 2021 |
| Old footbridge | u 20.2, 2 m wide, floor 6.7 m over the southern rails, lift houses at both ends |
| New footbridge | u 99 ±5 m, 12 m wide, floor 6.3 m over the southern rails, round striped roof |
| Portico of the new hall | 75 m from foot to foot, 8.7 m high, 11 m deep |
| Old booking hall | blue portal 11.5 m wide, parapet 5.4 m over the floor |
| KPHB Road flyover | rests on two rows of 14 round columns, one on each platform; girders 8 m over the floor |

## Guesses
- Position of the portico along the platform (±6 m), the plain hall behind it, the depth of the old hall's porch.
- 28 girders and 70 m of beam under the flyover.
- That the ramp of platform 1, a bare frame in 2025, was finished like the one of platform 2.
- Heights of the rails between the laser's passes.

## Not built
- The new lifts, the two escalators and the extra shelters of 2026: the newspapers count them, but no picture shows where they stand.
- Trains and waiting passengers.
