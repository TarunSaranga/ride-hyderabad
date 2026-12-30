# Adding a section of the city

How to build a part of Hyderabad that the map does not have yet, from an empty Linux or Mac computer to a pull request. Read [One map, made of areas](AREAS.md) first: it says how areas fit together. Which parts there are, and in which order, is in [The sections](SECTIONS.md).

The common steps (`pipeline/section/`) make a complete first version of any section from open data: ground, roads, flyovers, buildings, street furniture, trees, map, crowd, sounds and the view from afar, joined to the neighbours to the centimetre. That takes about ten minutes. **It is the beginning, not the result.** What makes a section worth having is what comes after: the real heights, fronts, names and landmarks ([Contributing](../CONTRIBUTING.md), [accuracy](ACCURACY.md)).

## 1. Set up

```sh
npm ci
python3 -m venv data/.venv && data/.venv/bin/pip install -r pipeline/requirements.txt
```

Node 24 is what the project asks for; the steps below also ran with Node 22. If your shell has AWS keys in its environment, leave them: the scripts that read public buckets drop them by themselves.

Start from the newest `main`. Check that the sections of the rounds before yours, as far as they touch yours, are in it: a section is fitted to what is there, and what comes later is fitted to it.

## 2. Build the first version

Write the id of your section ([list](SECTIONS.md)) for `<id>`.

| Step | Command | Time | What it does |
|---|---|---|---|
| Start | `data/.venv/bin/python pipeline/section/join.py start <id>` | 1 s | Copies the section from `pipeline/sections.json` into `src/core/areas.json`. What the neighbours had drawn inside your section goes, because you build it properly: ends of flyovers, and the roads and houses of Miyapur, which goes on for up to 300 m past its border |
| Fetch | `data/.venv/bin/python pipeline/section/make.py <id> fetch` | 1 min | OpenStreetMap, Overture (outlines, places, names of quarters), heights of ground, buildings and trees, bus stops of TGSRTC, satellite picture, into `data/raw/<id>` (not in git) |
| Bake | `data/.venv/bin/python pipeline/section/make.py <id> bake` | 3 min | Everything of the section, aside in `data/build/world`; ends with the checks at the border |
| Publish | `data/.venv/bin/python pipeline/section/make.py <id> publish` | 4 min | Copies it into `public/world`, cuts the houses that the neighbours built past their border back from your lanes and gives a flyover that goes on next door the cross-section it has here (`give_way.py`; what a lane cuts off a large house stays as a house of its own), then makes what depends on the whole map (below) |
| Look | `npm run dev`, then `http://127.0.0.1:5199/?ll=<lat>,<lon>,<heading>` | | `&view=free` flies, `&gl=1` runs without WebGPU |

`bake from <step>` goes on with one step after a change: `dem graph level polys paint mesh tables buildings streets maps check`. What each step printed is in `.run/section/<id>/<step>.txt`.

The bake ends with `check.py`, which compares your section with the neighbours' files: do roads go through, are there steps, do the ground, the kerbs and the flyovers agree. It must say **fits**. Then look at the ground itself:

```sh
for p in tables slope ride tiles; do HYD_AREA=<id> data/.venv/bin/python pipeline/verify_ground.py $p; done
```

These checks do not all pass for HITEC City either. A road that is too steep or a bridge that is too low is worth a look at the real place: usually the level of a flyover is missing in OpenStreetMap.

### What two trials showed

Gachibowli and Khanamet were built this way on an empty Linux machine to test the steps, and thrown away again. Both fitted their neighbours (82 of 82 and 75 of 77 roads go through, no step above 2 cm, heights on the border equal), and Gachibowli was looked at in the game. What a section still needs after that:

- **Gachibowli:** has been built since, and both its faults had the same kind of cause: a level that no map says in full. The PJR Flyover was not too low; the lane at (-2384, 454) goes *under* the Ring Road, and OpenStreetMap has only the 47 m between the walls as a tunnel, not the slopes that lead down to it. `head` and `dip` in `facts.py` say so now. The foot bridge at (-3514, -778) is 7 m of level path between two doors; `bridge=False` puts it on the ground. Where real stairs are tied to no path on the map, as on ISB Road, `pins()` ties their foot to the ground.
- **Khanamet:** built since; what the step under the railway and the "quarry" turned out to be stands in [its notes](research/areas/khanamet.md).
- **Everywhere:** heights of buildings come from an open height map of 2023, which knows no floors; fronts, colours, shop names and landmarks are missing. Stairs of foot bridges are often mapped on the traffic lane, because the map draws a road as a line: look at each one, and move it in `shape()` of `facts.py`.

## 3. Add what you know

Everything a section knows of itself goes into its own folder `pipeline/<id>/`. Every file is optional; without it the common rules apply. After a change: `bake from` the step in the last column, then `publish`.

| File | For | Bake from |
|---|---|---|
| `facts.py` | Lanes, widths, names, layers and bridges of roads; lanes that are steeper than usual; signals; levels that were measured; stations of the metro (`pipeline/section/roads.py` and `level.py` describe each entry) | `graph` |
| `facts.py`, functions for what the lists cannot say | `hold` lays ground at a known height, such as a railway's bed; `below` says what roads must clear; `deck_more` adds to a flyover, for instance `held`: metres whose piers a landmark draws. Khanamet uses all three | `level` |
| `facts.py`, `deck_more` with a width (`w`) | The ground follows by itself: the ramp's hole and the first 20 m of road where it lands get that width (`pipeline/deck_cross.py`), so no kerb stands in the lane. A flyover that comes over the border takes width, footpath, median and paint from the area next door, unless this section says its own. `node tests/ride-edges.ts` lists the ends with a step left; none is allowed | `polys` |
| `facts.py`, `LAKES` | `{name of the lake in OpenStreetMap: water level}` in game metres (metres above sea less 560), where the radar map of 2011 to 2015 saw it dry or at another level. `laser.py make` prints the level of every lake by day. `known` can then lift roads beside it, `hold` can build a dam (Ameenpur does both) | `dem` |
| `facts.py`, `POOLED` with `water()` | A river that falls on its way through the section: `water()` returns it in level pools, `POOLED` names it so that its one level gives way. `join.py start` then takes the river out of the neighbours' tables inside our box (`pipeline/tappachabutra/facts.py`) | `dem`, after `join.py start` |
| `facts.py`, `DRY` | `(OpenStreetMap numbers of lakes, …)` whose mapped outline is out of date: the section draws their water itself in `water()`. `pipeline/kukatpally/nalla.py` lays a lake park round such a lake: track, lawns, stage, fences, lamps, benches | `dem` |
| `facts.py`, `MATS` | `{name of the lake: polygon}` where water hyacinth covers it: green ground a hand over the water, with plants and reeds, no mud. `pipeline/moosapet/mats.py` finds the beds on a Sentinel-2 picture (names of the waters as arguments); the section's `local.py` adds them to `land['grass']`. `MATS_NEAR = 70.` thins the plants of a large bed: they stand only that near to a road (Amber Cheruvu) | `level` |
| `facts.py`, `POTS` | `{name of a flyover: (3.1, 9)}`: plants in clay pots on the median between its two halves, one every 3.1 m, each ninth a lamp with two arms. Needs `median=1` in `deck_more`; there `paint=1` makes the kerbs black and white, `rail='beams'` puts a railing of red posts and three white rails along the footpath, `'beams-grey'` the same in bare concrete, and `paint=3` yellow and black blocks at the foot of a plain parapet with a black pipe. For flyovers without a name the key is `''`, and a place on each pair of halves follows the two numbers. A flyover of many pieces gives its middle as a third thing: a function that returns `[[x, z, height of the deck]]` (`pipeline/langar-houz/facts.py`) | `streets`, `tables` |
| `facts.py`, `deck_more` with `spine=1` | A viaduct on single piers: a spine girder in the middle with wings and piers that flare to the head. `piers=[[metres along the half, number], …]` says where they stand; with two more numbers (metres to the left and right) a pier becomes a frame of two columns. `pipe='red'` lays a pipe along the barriers, `lines='yellow'` paints yellow edge lines | `tables` |
| `pipeline/section/cleared.py` | A landmark added to a section that is in the game already, without a new bake: takes out the plants and street things inside the rings of `data/dossier/clear/<landmark>.json` and the houses in `gone` of the section's `readings.json` | run once by hand, then `join.py finish` (before it `node tools/bake-lightmap.mjs` if lamps went) |
| `pipeline/section/expressway.py` | The P. V. Narasimha Rao Expressway, measured from pier 038 to 161. A section it crosses calls `halves`, `lay`, `pins`, `road_more` and `deck_more` of it from its `facts.py` (`pipeline/langar-houz/facts.py` shows how) and carries on the tables `PIERS`, `DECK` and `STREET`; run as a script it writes the plates of the piers for `src/landmarks/pvnr-expressway` | `polys` |
| `facts.py`, `PLANTERS` | `{name of a road: dict(kind='planter_yb', bushes=[('oleander', .5, .85), …], step=1.5, lamp=29)}`: its divider becomes a long planter between concrete walls, with earth, bushes (or `hedge=1.05`, clipped) and lamps with two arms; the kerbs then get no lamps. Kinds: yellow and black coping, black with yellow bars, low and unpainted, `planter_stone_yb` of squared stone under a yellow and black coping. `bare=lambda x, z: …`: walls without plants. The walls stand where the divider is 1.7 to 4.4 m wide, so give it that width in `DUAL`; for a wider strip, such as the one below a viaduct, there are `wide=8.2`, `rows=[.75, 1.75, 2.9]` and two walls more, `planter_bars` and `planter_stone` (`pipeline/langar-houz/facts.py`); where it is narrower a concrete barrier stands (`pipeline/section/planters.py`; Balanagar). Two walls came with Pragathi Nagar: `planter_mural`, painted with half circles, a picket fence on top, and `planter_high`, bare concrete .85 m high; `least=3.` and `slim='planter_yb'` say from which width the wall stands and what stands on narrower strips, `barrier='jersey'` which barrier, `board=14.` puts an advertising board every 14 m, and a list of such entries with `where=lambda x, z: …` gives each stretch its own (`pipeline/nizampet/facts.py`). The wall stops where a landmark keeps the ground clear | `streets` |
| `facts.py`, a crossing up on columns | `deck_more` gives the short pieces inside it `bars='none'` (or `'left'`), and each arm `corner=[a, b, c, d]`: metres without a railing and without a divider at its start, and the same at its end. A wide deck whose end meets two narrower arms gets `full=True`, or its barriers draw in to the width of one arm and stand in the lane (head of Fatehnagar Flyover, `pipeline/sanathnagar/facts.py`). `keep`, `fix` and `bank` in `WAYS` hold a raised road where photos show it; up to `bank` metres it is an earth bank between walls, above that it stands on columns. A flyover's ramp gets more than the usual 4.4 m with `WAYS[way] = dict(bank=6.3)`: the walls then go on from its foot until the deck is that high. `wall='blocks'` or `'ribs'` gives a flyover's ramps the wall of cast blocks or of ribbed panels, `tone='sand'` paints its outer sides. `pipeline/ameerpet/facts.py` has one at Begumpet | `level` |
| `facts.py`, `WATER_DAY` | `{name of the lake: day of a satellite scene in data/raw/<id>/sat}`. Open water is taken from the scene of 13 December 2026; a lake that was drained for works then can take that of 7 April (Nallagandla Lake) | `dem` |
| `local.py`, beginning with `from section.local import *` | Paving, kerbs and footpaths of single places; `land(land)` changes the kinds of ground themselves | `polys` |
| `facts.py`, `hill(X, Z, bare, raw)` | The ground itself where the radar map is too coarse, such as a steep hill with laser points of its own (`pipeline/golconda/hill.py`) | `dem` |
| `facts.py`, `PITS` | `[outline, …]`: the ground is cut open there, for a stepwell or a deep basin whose walls a landmark draws (Badi Baoli) | `polys` |
| `readings.json`, `boards.json`, `laser.json`, `towers.json` | Floors, colours and shops of single buildings; shop boards; measured roofs; the shape of towers (`pipeline/section/buildings.py`) | `buildings` |
| `fronts.json`, `boards_read.json` | The same colours, kinds of front and shop boards, read by a small open picture model instead of by you (`pipeline/section/fronts.py`, below). What stands in `readings.json` and `boards.json` wins | `buildings` |
| `traced.json` | Outlines of buildings that no map has, traced from the height map; see below | `buildings` |
| `streets.json` | Street signs in Telugu, trees and things seen on the spot (`pipeline/section/streets.py`) | `streets` |
| `places.json` | Names on the map screen (`pipeline/section/maps.py`) | `maps` |
| `buildings.py`, `streets.py`, `maps.py` | A script of its own instead of the common one | |

**Common scripts for the next steps** (first used for Chandanagar; all take `HYD_AREA=<id> HYD_WORLD=data/build/world`):

| Script | What it does | Then |
|---|---|---|
| `pipeline/section/laser.py` (`fetch`, `make`) | Points of NASA's ICESat-2 laser: heights of the ground (`ground_points.csv`), of a dozen or more roofs (`laser.json`), and of the stones of a railway (note `railway`). Where houses stand wall to wall the radar map rides on their roofs, 4 to 5 m too high in Ameerpet: `low_points.csv` has the lowest level that the photons agree on in every 40 m, and `bake` takes the ground down by it. Run it after `fetch`, before `bake`. The server is slow and breaks off: a pass that it names did not come, so run `laser.py fetch` once more | `bake` |
| `pipeline/section/trace.py` | Finds buildings that no map has; see below | `bake` from `buildings` |
| `pipeline/section/photos.py` | Finds the house fronts of the section on open street photos (Mapillary), cuts them out, straightened and to scale, to read floors, colours and shop boards from. It corrects the places of the photos first (up to 11 m off) and says for every cut how sure they are: use those with `fit` from .04 on. Needs a Mapillary key; about four minutes. The pictures stay outside the repository | nothing |
| `pipeline/section/edges.py` | The edges of the streets: footpath or bare earth, posts with bundles of cable along the main roads, few bushes at the kerb. Every bake uses it, with shares read in Manikonda and Yousufguda (30 % of the edges of secondary roads have a footpath, 8 % of tertiary ones). `edges.py <out folder>` turns the street photos of `photos.py` into strips of road seen from above, so that you can read the real edges into `pipeline/<id>/edges.json` in half an hour | `edges.json`: what was seen, roads of old tarmac without lines, other shares. An office quarter with footpaths everywhere needs its own `share` |
| `pipeline/section/roadside.py` | What stands between a main road and the ground beside it: walls of blue sheet iron or cement blocks before empty plots, heaps of sand and refuse, huts under tarpaulins and push carts. Every bake uses it, with shares counted in Manikonda; a section with its own `streets.py` calls `roadside.seen(t)` before everything else and `roadside.walls(t)`, `roadside.huts(t)` after `t.streets()` | `edges.json`: `walls` and `huts` at the places seen on photos, `empty` and `trade` for other shares. In quarters of offices or villas give a small `trade`; it may also name a road (`"Yellammabanda Road": 4.5`) |
| `pipeline/section/roadside_add.py` | Puts the same huts, carts and walls into a section that is in the game already, in half a minute and without a bake; nothing else there changes. It asks the game's own code what stands there (`solids.ts`). Miyapur needs it after each bake, and HITEC City after each run of `scatter_props.py`, because their own street scripts do not know the step. A plot that has a wall already gets no other |
| `pipeline/section/names_add.py` | Puts the open shop names and the fronts read from photos (`fronts.json`, `boards_read.json`) into a section that is in the game already, without building its houses again: a real name takes the place of an invented shop, a free piece of wall, a board upstairs or a line on the board beside the entrance. For HITEC City, Kondapur and Miyapur, whose houses come from scripts of their own. Outlines, heights and what was read by eye stay. Then `join.py finish <id>` |
| `pipeline/section/rail.py` | The railway: plan from OpenStreetMap, height of the rails from the laser, roads that pass below, platforms. Roads close beside a bank go into `lanes`: the slope ends at their edge, as steep as it then has to be, faced with stone. Writes `src/landmarks/<id>-rail/line.json`; `src/landmarks/rail.ts` draws it (`chandanagar-rail` shows how, with a station) | `publish` is not needed: it is a landmark |
| `pipeline/section/works.py` | Halls, offices and workshops of industrial estates by rule, with the colour of each roof from the satellite picture: the maps give most large roofs no use, and the common step makes flats of them. A script of the section's own calls `works(id, grounds, had)` with the outlines of its estates (`pipeline/sanathnagar/seen.py`) and writes the answer into `readings.json` | `bake` from `buildings` |
| `pipeline/section/power.py` | Power lines on lattice towers and substations, from OpenStreetMap. Writes `src/landmarks/<id>-power/lines.json` and rings that keep plants off the feet; `src/landmarks/power.ts` draws it (`borabanda-power` shows how, in four lines) | `bake` from `streets` |
| `pipeline/section/metro.py` | The viaducts of the metro; `bake` runs it when `facts.py` names the stations. See [Metro lines](#metro-lines) | |
| `pipeline/section/metro_heights.py` | Works out the heights of a finished metro line again, over all sections it runs through, from the laser readings (`survey()`) of all their `facts.py`; writes their published `decks.json`. Run it when a section closes a gap or adds readings, and again when a neighbour's part was baked anew: `HYD_AREA=<id> python pipeline/section/metro_heights.py "Miyapur Red Line" x0 z0 x1 z1 try` prints, without `try` it writes | `publish` |
| `pipeline/section/beside.py` | Carriageways beside a viaduct laid where the photos have them, called from `shape` in `facts.py`: OpenStreetMap's lines drift by up to 4 m along the stations, and stairs and columns would stand on the asphalt (see `BESIDE` in `pipeline/moosapet/facts.py`) | `bake` from `graph` |
| `pipeline/section/stations.py` | Leaves out the outlines of metro stations, which the open maps have as buildings: a plain house would stand under the hall. Works by itself for every station in `SITES` (`src/landmarks/metro-stations/line.ts`); stairs and walkways that the height raster took for houses still go into `gone` in `readings.json` | `bake`, `publish` |

**Ready-made models for things that stand in every part of the city**, each used with a few lines of places: a plain railway station with platforms, roofs, name boards and foot bridge (`src/landmarks/rail-site.ts`, `rail-station.ts`; see `borabanda-rail` and `chandanagar-rail`), power lines (`power.ts`), round water towers (`water-tower.ts`; see `borabanda-tanks`). The simple version of every landmark within 5 km counts against the limit of triangles, so a tower far away is kept at 20. Large water tanks stand on columns: `legs: 8` (or 12) in `waterTower()`.

When the laser points of a railway scatter (trains stand on it, bridges cross it), or its cutting is too narrow for the ground's own data, give its level by hand: `RAIL = [((x, z), height), …]` in `facts.py`, from west to east, and `RAIL_WEST = x` when the rails must begin before the border, where a neighbour's stop. `rail.py` then draws through these heights and says how steep it gets (Indian main lines stay under about 1.2 %), and the bake cuts the ground down to the bed of the track. `pipeline/borabanda/facts.py` shows both. A second line in the same section goes into `RAIL_ALSO = {name: dict(rail=…, zone=…)}` and becomes a model of its own; `RAIL_BRIDGES` puts one long bridge where the common step would make a short one over each road, `(from, to, metres from pier to pier)`, and `RAIL_RISE = True` lets sidings climb with the land (Sanathnagar has all three). `RAIL_ZONE` may be a list of boxes, and `RAIL_YARD = m` lets the sidings of a goods yard follow the ground from that distance to the main line on (Moosapet does both).

**Divided roads that the map draws too close together:** OpenStreetMap often has the two sides of a divided road 6 to 9 m apart, and the common step then makes them narrower. `spread()` in `pipeline/section/dual.py`, called from `shape()` in `facts.py`, moves the sides apart to the width of a side and of the divider that you read from street photos (`pipeline/masjid-banda/facts.py` shows how). Sides less than 4.5 m apart it takes for an opening; `meet=1.5` in an entry says that the map draws them that close by mistake.

**In `streets.json`:** `along` plants a row on each side of a named road, or in its divider (kind, road, distance from the kerb, step, size); `hedge`, `ixora` and `duranta` stand in line there and turn with the road; instead of a name, `along` takes OpenStreetMap's number of a way without one. `pylons` is a list of overhead power lines that the map lacks. Lines that it has (`power=line`) get their lattice towers and wires without a word. In a section that uses `power.py`, the lines of `pylons` become models as well, and `{"p": [...], "k": 0.75}` sets up smaller towers of 33 kV. A tower that the map has between the two sides of a divided road stays in the divider on a narrow foot (High Tension Line Road in Miyapur). `lawns` are rings of kept ground, such as a park round a monument: only the trees of the height map stand there, none drawn by lot. When a park's drives are service roads on the map, add its ring to `PARKS` in `src/traffic/shut.ts`, else cars use them.

**A neighbour's ground made without laser can be metres off** (Gachibowli's is about 5 m too high along Old Bombay Road). Next to it your own laser points would make a ramp out of the difference: `NO_LASER = [(x, z, radius)]` in `facts.py` leaves them out there.

Things learnt in Lingampally: **a station with more than two platforms** needs nothing by hand: `rail.py` makes two platforms back to back out of an island between two tracks as soon as there are more than four tracks. `wide` in the call of `railway()` (`src/landmarks/rail.ts`) lays the tracks of the yard on one bed under gantries, and `wings` of a roof (`rail-site.ts`) draws one that rises to both sides from a row of posts; `lingampally-rail` shows both. **A flyover with two carriageways:** `spread()` leaves bridges where the map has them; `bridge=True` in an entry of `DUAL` sets the halves of a flyover apart as well. **Signals that a newer flyover has made needless:** `NO_SIGNAL = {numbers of OpenStreetMap nodes}` in `facts.py`. **The foot of a ramp where side roads leave at the same point:** let its first 24 m lie level (`pins()` in `pipeline/lingampally/facts.py`), or its wall crosses the side road, and end the footway there (`kerb=[from, to]` of a deck in `deck_more`). **A crossing up on a flyover:** cut the arms a few metres before it and give those pieces no divider and no footway. `tests/ground-mesh.test.ts` finds what still stands across a road, `node tests/ride-solids.ts 0.25` lists everything that stands on one. A laser pass over a flyover gives the height of its deck (`DECK`), and two on one ramp give its slope. The rails of a railway lie lower than the radar's ground beside them, so set `RAIL` from the laser's stones. Roofs of platforms, foot bridges, water tanks and trains stand as houses in Overture and in the height map: `GONE` in `known.py` takes them away.

Things learnt in Nallagandla: photos of a long straight road place high towers well. Turn each forward picture into a strip of directions (`compass_angle` of Mapillary's own reconstruction), mark the edges of a tower on two or three of them, and the crossing lines give its corners to a few metres and its storeys by counting. Check the photos' positions against a mapped corner first; near the mall they lay 31 m too far north. A big house with courts wants its inner rings cut out of the outline (`cut()` in `pipeline/nallagandla/known.py`), or it becomes a solid block. In a landmark, everything must be drawn in the frame of a side (`edge(...)`): `npm run accuracy -- <id>` showed a roof that lay beside its house.

Things that cost time in Narsingi: a river that the map has as a line only gets its water from `water()` in `facts.py` (one entry for each level pool, `firm=True` where it is only a few cells wide, so that the banks do not fill its bed). A road that passes under an embankment on a short bridge leaves cliffs beside the bridge: lengthen the opening there with the bridge's own class and give it walls (`emb`). Medians narrower than 1.6 m are paved unless `planted()` in `local.py` names the place. Rows of clipped hedge go into `"rows"` of `streets.json`; `pipeline/section/track.py` lays them along a kerb: it makes the solar cycle track beside the Ring Road, for every section that has a part of it.

Things that cost time in Chandanagar: a lane that the map calls a tunnel under a railway usually runs level through a high bank (`WAYS[...] = dict(tunnel=False, layer=0)`); mapped stairs of a foot bridge need `dict(bridge=True, layer=1, keep=True)` and a height for their foot in `pins`; outlines of Overture beside a highway can be the stairs of a foot bridge (`gone` in `readings.json`).

A height in OpenStreetMap that cannot belong to its own number of storeys is left out when the height map knows the house: one mapper in Yousufguda had written 90 m at houses of five floors.

**Fronts from street photos.** `pipeline/section/photos.py` cuts the house fronts of a section out of Mapillary's photos. Then `pipeline/section/fronts.py <id>` turns them into facts: `read` asks a small open picture model (Qwen3-VL-4B, about 8 s a picture on four cores, six pictures at once, 9 GB of memory) for the kind of front, the colour of the wall and the words on the boards; `words` lets a plain text reader look at the same pictures; `make` and `boards` write the two files of the table above. A board counts only if somebody else has its words too: the text reader, a photo of another day, or the open list of places. Storeys are not taken from photos, because the height map knows them better (in Yousufguda right in 15 of 21 houses, the model in 4 of 15). `check` compares all of it with what a person read. Houses without a photo take after the read houses round about.

The street photos of [KartaView](https://kartaview.org) (CC BY-SA 4.0, looked at only) cover most main roads and are the best source for floors, colours and signs. Its interface is `api.kartaview.org`, pictures come from `cdn.kartaview.org`.

[Mapillary](https://www.mapillary.com) (CC BY-SA 4.0, looked at only as well) has pictures where KartaView has none, for instance in Ameenpur. Its interface `graph.mapillary.com` needs a free key: `images?fields=id,computed_geometry,compass_angle,captured_at,thumb_2048_url&bbox=<west,south,east,north>`, in boxes of about 0.005 degrees.

A border may lie exactly on the edge of a tile (Ameenpur against Chandanagar): the neighbour's tiles then stay as they are and `check` compares both edges.

**Buildings that no map has.** Where much was built in the last years, OpenStreetMap and Overture are empty or still show the small houses of before (in Manikonda 0.5 km² of roofs were missing). After the bake has passed `tables`, `HYD_AREA=<id> HYD_WORLD=data/build/world data/.venv/bin/python pipeline/section/trace.py` finds them in the height map of 2023 and writes `traced.json`; bake again from `buildings`. The same command with `test` at its end traces houses that the map does have and tells how well that went. Place, size and height are good, corners are not. Outlines drawn by hand are left alone. Towers that the file gets wrong are drawn by hand in `readings.json` under `outlines`, and what is gone or drawn wrongly goes under `gone`. The script also takes viaducts, stations and roofs of landmarks for houses: look for traced outlines beside them and put these under `gone` too.

Landmarks are models in `src/landmarks/<id>/` with a file of facts in `docs/research/landmarks/<id>.json`, as everywhere ([how](../src/landmarks/README.md)). The planting fills every green or empty patch with trees, also a stadium's field: rings in `data/dossier/clear/<id>.json` keep them out ([format](CONTRACTS.md)), then bake from `streets`. Places to visit, awards and jobs stand in `src/game/`.

**Landmarks are not made by the common steps.** Give a model the OpenStreetMap ids it draws in its file of facts (`"osm": ["way/…"]`); the common building step then leaves these houses to it. Outlines that OpenStreetMap does not know go into `gone` in `readings.json`. So do the houses under a ruin: a house gives way by itself only where the model covers most of its plan, and a ruin has no roof.

### Metro lines

`pipeline/section/metro.py` lays a viaduct along every line that OpenStreetMap has in the section, from the end of the neighbour's viaduct to 100 m past the border. What it needs from you, in `facts.py`: `METRO` (the ends of the stations, where the line runs straight and level), `OVERHEAD` (outlines of stations, which stand over the road and not in it) and, if the carriageways are mapped beside the viaduct instead of on both sides of it, `shape()`. `pipeline/yousufguda/facts.py` shows all three. `survey()` gives what the laser met on the viaduct, `(line, x, z, height, weight)`: without it the slab lies 15 m over the street, which was up to 8.5 m too high on the Red Line at Kukatpally. The plain stations of the Red Line are built from a list of frames, stairs and walkways: `src/landmarks/metro-stations/red.ts`, used by `kukatpally.ts` and its three neighbours.

- **Every piece of a line has the same `name`.** Where the ends of two pieces meet, the game makes one line of them (`joinMetro` in `src/core/join.ts`).
- **A line with a gap in it** has its trains per piece: `LINES` in `src/traffic/places.ts`. A piece without a terminus says `through`. When a section closes the gap, take its piece out and add its stations to the line it now belongs to.
- **Wires and masts** are cut into blocks along the line by hand: `CUTS` in `src/landmarks/metro-line/index.ts`. When a line grows, look at its blocks again.
- **Stations** are models: `src/landmarks/metro-stations/<name>.ts` on a site in `line.ts`; names in four scripts come from `tools/metro-names.py`. Keep the facts in a file of their own, `docs/research/landmarks/metro-<name>.json`: `metro-stations.json` sets the levels of HITEC City's part of the line.
- **A neighbour whose ground was taken down by laser** lies up to 5 m below yours at the border. The step `dem` leads your ground over to it within 130 m (`to_borders()` in `pipeline/terrain_dem.py`) and says how much; `tests/ground-far.test.ts` finds a step that is left.
- **A viaduct over a street** stands with its piers in the divider; the map's carriageways often lie metres beside that. `pipeline/section/viaduct.py` lays them round the piers (`around`) and adds a carriageway that the map lacks (`twin`); call both from `shape()`, as `pipeline/jubilee-hills/facts.py` does. Where the piers do not stand in the middle, `aside` is a list of places with a distance for each side.
- **Two lines in one section** (Ameerpet): `METRO` without `name`, and each station says whose it is. `over` gives the height of the deck over the street where photos told it, `at` its own height at a place, such as where one line crosses the other, `grade` its steepest slope, `turn` the lines whose pieces must run the other way, `leave` tracks that a model draws. All six words are explained at the top of `metro.py`.
- **A new station stands in six places**: its site in `line.ts`, `all.ts`, `names.ts`, `STATIONS` and `LINES` in `src/traffic/places.ts`, `CUTS` in `metro-line/index.ts`, `STATIONS` in `src/ground/deck.ts`. People and autos come from `marks.ts`. Large ones with rooms of several floors use `metro-stations/box.ts` (`ameerpet.ts`, `begumpet.ts`, `punjagutta.ts`).
- **Radar maps see the viaduct, the trees and the houses instead of the street.** Give the street's own heights in `ground()` in `facts.py`: a list of points that go into the ground before anything is solved.
- **An elevated station of the usual kind** (box over the street, curved roof, stairs on both sides) is `src/landmarks/metro-stations/plain.ts` with a dozen numbers; `peddamma.ts`, `road5.ts` and `checkpost.ts` use it.

**Temples of the south** have a gate tower in stepped storeys: `src/landmarks/gopuram.ts` builds one from storeys, widths and colours (`peddamma-temple` uses it).

**Fronts of malls** are put together from parts in `src/landmarks/ameerpet-malls/kit.ts`: glass bays, letters, boards, screens, canopies. Names of shops stand there in plain letters, without emblems.

## 4. Files that everybody changes

Sections are built at the same time, so nothing that two of them write is ever merged by hand. Your own files (`pipeline/<id>/`, `public/world/areas/<id>/`, your landmarks) never clash. The others are made again:

| File | What to do when `main` has moved |
|---|---|
| `src/core/areas.json`, the tables of the neighbours (`public/world/*.json`, `public/world/buildings/`, `public/world/areas/<other>/`), every `manifest.json` | Take the version of `main` |
| `src/ground/far/*`, `public/world/around.*`, `public/world/light/*` | Take the version of `main`. They show the whole map, and the game refuses to start with a view from afar that was made for other areas |
| Tiles in `public/world/ground`, `paint`, `surf` | Yours where your section lies, those of `main` elsewhere. Sections of one round share no tile |

Then make them again, in this order:

```sh
git fetch origin main && git merge origin/main        # for each file in conflict: git checkout --theirs <file>   (theirs = main)
data/.venv/bin/python pipeline/section/join.py start <id>
data/.venv/bin/python pipeline/section/make.py <id> publish
```

`publish` takes the bake that is still in `data/build/world`. It has to be baked again only if a neighbour of yours changed. If the map has not grown since, it does not download anything.

Places to visit go into `src/areas/<id>/places.json`, with one line for the file in `src/game/places.ts`, their names in `live/look.js` and their sources in `docs/research/places.md`. These lists, `src/game/awards.ts` and `credits/` are ordinary text: put your entries at the end, and keep both sides when they clash.

One pull request at a time can be merged this way; the next one runs the three commands again. That is about five minutes of computer time and no thinking.

## 5. Check and hand in

1. `npm run types` and `npm test`. `tests/areas.test.ts` checks that areas and sections fit together, `tests/build-blocks.test.ts` and `tests/lightmap.test.ts` that the files made from all buildings are up to date.
2. Ride over every border road in both directions, and look at the border from above.
3. A pull request with pictures, the sources, and what is still guessed. Data comes from OpenStreetMap, Overture, Copernicus, Google Open Buildings (CC BY 4.0) and your own eyes and photos. **Nothing from Google Maps, Apple, Bing or Esri**, not even to look something up.

## What limits the map as a whole

- **Loaded at the start for the whole map**, however far away: `roads.json`, rough heights (`world/around.bin`), the far models of towers. Each section adds to everybody's wait. Ordinary buildings, flyovers, plants, exact heights, ground and light load round the rider only. [Open work](OPEN-WORK.md) has the state of this.
- **Number of files.** A section adds 250 to 700 files, by its size. The free plan of Cloudflare Pages takes 20,000 files a site, the paid ones 100,000 ([limits](https://developers.cloudflare.com/pages/platform/limits/)). Counted over the list of sections, the free plan is full in about round 9; before that, tiles have to be put together in packs.
- **Size of the repository.** Tiles of new sections are stored compressed.
