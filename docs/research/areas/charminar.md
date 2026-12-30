# Charminar and the Old City (unfinished)

Work was paused on 30 December 2026 at Tharun's word. The section is **not in the game yet**: `src/core/areas.json` and `public/world` are untouched. Only the files in `pipeline/charminar/` exist.

## To go on
```sh
data/.venv/bin/python pipeline/section/join.py start charminar
data/.venv/bin/python pipeline/section/make.py charminar fetch
HYD_AREA=charminar HYD_WORLD=data/build/world data/.venv/bin/python pipeline/section/laser.py fetch      # then `make`
data/.venv/bin/python pipeline/section/make.py charminar bake
```

## State
- A first bake with the common steps alone ended with **fits**: 15 of 15 roads into `attapur-zoo` go through, no step.
- The second bake, with `facts.py`, stopped at `tables`: the three pieces of the Musi touched each other. `water()` in `facts.py` now keeps them 12 m apart. **That change has not been baked yet.**
- `traced.json`: 2,487 houses that no map has (56.8 ha beside 180.8 ha mapped). Not looked at for false ones.
- `ground_points.csv`, `low_points.csv`, `laser.json` were made from 29 of the 32 laser passes; all 32 have come since, so run `laser.py make` again.
- `mats.json`: grass and hyacinth on the river's bed (`river.py`, Sentinel-2 of 13 December 2026).

## Read so far
- **The Musi:** laser -73.6 to -74.5 above x 9365, -75.3 to -75.9 from there to Naya Pul, -76.2 at Salar Jung Bridge.
- **Metro to Chandrayangutta:** no pillars yet. On 23 December 2026 road widening was to be done by March, pillars after it ([The Hans India](https://www.thehansindia.com/news/cities/hyderabad/old-city-metro-road-widening-deadline-set-for-march-1154713)). So none is to be drawn.
- **Purana Pul** lies west of x 8192 and belongs to `karwan`.
- **Charminar:** outline way 238186115, turned by 10.7 degrees, minarets ways 579939303, 579939304, 579939306, 579939307. Seven arches on the second tier, fifteen small ones on the third, five tiers of openings on each minaret (Matsuo Ara, University of Tokyo, [page](https://www.ioc.u-tokyo.ac.jp/~islamarc/WebPage1/htm_eng/hyderabad/chahar2_e.htm)). Height 48.7 m or 56 m: the sources disagree. Side 20 m, arches about 11 m wide.
- **Mecca Masjid:** way 116029938 (hall), 238186614 (tombs). Five arches, three bays deep, a flat roof with a parapet, two minarets with an arcaded gallery below the dome; plan and photos on the same [site](https://www.ioc.u-tokyo.ac.jp/~islamarc/WebPage1/htm_eng/hyderabad-eng.htm).
- **Dividers (KartaView, May 2020):** Charminar Road from Mecca Masjid to Shah Ali Banda has concrete barriers in yellow and black; Darulshifa Road the same, worn, with police barricades on wheels between. Naya Pul has plants in clay pots on a yellow and black kerb (Mapillary, November 2025).
- **Street photos:** KartaView 2220446, 2220454, 2220466 (11 May 2020) and 2093202, 2093210 (24 March 2020); Mapillary eHpjSh6vQ41bri9C8GVuoA (9 November 2025, taken sideways, good for shop boards from Afzal Gunj to Salar Jung Museum), 9fT78YDOWJrKn24BygZ0aL (20 October 2024).

## Planned models, none begun
Charminar, Char Kaman with Gulzar Houz, Mecca Masjid, Chowmahalla Palace, Salar Jung Museum (reaches over the eastern border), High Court and City College, Osmania General Hospital, the Pathergatti arcades and the Madina building, Naya Pul and Muslim Jung Bridge, State Central Library.

## What held it up
Wikimedia Commons, the best source for these monuments, answered 429 to every call that afternoon, also with its `retry-after` kept. No photo of it was seen.
