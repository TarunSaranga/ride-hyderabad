# One map, made of areas

Ride Hyderabad has one map. It is made of areas that touch each other, and one rides from one into the next without noticing. Each area is baked by itself, so that people can work on different areas at the same time without changing the same files.

**The list** is [src/core/areas.json](../src/core/areas.json): the zero point of the whole map, and for each area its id, its name, its box in metres (x0, z0, x1, z1) and the box of latitude and longitude for which raw map data is fetched (south, west, north, east). The game (`src/core/geo.ts`) and the bake (`pipeline/geo.py`, `HYD_AREA=<id>`) both read it.

**One zero point.** Every x and z in the project is metres east and south of 17.438 N, 78.383 E, in every area. There is no local zero point of an area in any file the game reads. A recipe with many numbers of its own may keep them in local metres if it adds the offset in one place.

**One grid of tiles.** 256 m tiles `i_j`, `i = floor(x / 256)`, `j = floor(z / 256)`. Their files lie together, whichever area made them: `public/world/ground`, `paint`, `surf`.

**Tables of an area.** HITEC City's lie in `public/world/` (it was the first), those of the others in `public/world/areas/<id>/`, with the same names and forms: `height.json` + `height.bin`, `roads.json`, `decks.json`, `water.json`, `bumps.json`, `towers.json`, `buildings/all.json` (and the blocks cut from it by `node src/build/pack.mjs`), `scatter/plants_all.bin`, `scatter/props.bin`, `scatter/props_places.json`. Numbers of road edges and nodes inside a table count within that area; the game shifts them when it joins the areas (`src/core/join.ts`).

**Where two areas meet**
- The boxes share a border line. The later area is fitted to the earlier one, which stays as it is: roads begin at exactly the point, height and width where the neighbour's road ends, and the ground takes the neighbour's heights along the line and blends into its own.
- The game joins two road ends of different areas when they lie within 0.3 m of each other.
- A tile that both areas touch belongs to the later one, which draws the neighbour's part of it from the neighbour's own results.
- Buildings belong to the area that holds their centre.
- What an area set down past its border (trees, lamps, a last row of houses) stays as long as nothing is built there. Then trees and street furniture inside the neighbour's box are left out when the game joins the areas (`givesWay` in `src/core/geo.ts`), and of the houses only those within 40 m of the border stay.

**Adding one.** [The sections](SECTIONS.md) lists the parts that are not built yet, with their boxes and the order in which they can be built at the same time. [Adding a section](NEW-AREA.md) has the steps.
