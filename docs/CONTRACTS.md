# Contracts

Changed only by the lead. If something here blocks you, say so in your report.

## Coordinates
- Local metres. Origin `LAT0 = 17.4380, LON0 = 78.3830`. `x` = east, `z` = south, `y` = up. Right-handed, as three.js.
- `x = (lon - LON0) * 106212.0`, `z = -(lat - LAT0) * 110668.0` (metres per degree at this latitude, WGS84).
- `y = 0` is 560 m above sea level.
- Heading in degrees: 0 = north (-z), 90 = east (+x), clockwise. Direction = `(sin h, 0, -cos h)`.
- Play area: three areas that touch each other, `src/core/areas.json` and [AREAS.md](AREAS.md). HITEC City is lat 17.416..17.460, lon 78.362..78.404, so x is -2230..+2230 and z is -2435..+2435; Kondapur and Miyapur lie north of it, down to z -7316.
- Tiles are 256 m. Tile `(i, j)` covers `x` from `i*256`, `z` from `j*256`. File name `t_<i>_<j>`.
- `src/core/geo.ts` has the conversions. Python: `pipeline/geo.py`. Same constants.

## World files (`public/world/`, produced by `pipeline/`, never edited by hand)
Every file is little-endian and gzip-friendly. JSON is for small tables. `manifest.json` lists every file with its size and hash.

### `height.bin` + `height.json`
Ground height grid, 4 m spacing, `Int16`, centimetres, row-major with z outer. The json has `{x0, z0, nx, nz, step}`. The game loads that of an area when the rider comes within about 2 km (`src/core/terrain.ts`). `ctx.ground.base` answers everywhere, but far away only roughly, from `world/around.bin`: the same heights 16 m apart for the whole map, brought up to date by `node src/build/pack.mjs` (half within 3 cm, 99 % within 0.6 m). Whatever is worked out from a height once and kept has to be worked out again in `ctx.ground.given`, or wait until `ctx.ground.knows(x0, z0, x1, z1)`. A worker is sent the piece its job needs (`cut` and `mosaic` in `src/core/relief.ts`).
Terrain is already flattened under roads, plots and the lake. This is the ground, not bridge decks.

### `roads.json`: the road graph (traffic, minimap, names, tests)
```
{ nodes: [[x, y, z, flags]],            // flags: 1 signal, 2 roundabout, 4 dead end, 8 world edge
  edges: [{ a, b,                       // node indices; travel a -> b
    pts: [[x, y, z]...],                // centreline of this carriageway, every 4-12 m, y on the driven surface
    w, lanes, oneway, cls,              // width m; cls: trunk|primary|secondary|tertiary|residential|service|link|foot
    name, layer, bridge, tunnel, kmh, surf }] }
```
Two-way roads are one edge with `oneway: false`; vehicles keep left of the centreline.
**Edge and node numbers are only good for the roads.json they were made with:** every ground bake numbers them anew. A file that keeps an `edge` (gates, stops, signals) also keeps x, z and heading, and its reader checks the place and
finds the road by position and direction when it does not fit (`home()` in `src/traffic/mark.ts`). On 24 December 64 of 76 gates lay on wrong roads until this was done.

The page keeps the roads of the whole map, packed (`src/core/roads.ts`): route planning and the map need all of them, and road numbers never change. `edge.pts` and `edge.cum` are unpacked at each call, so read them once and keep them in a variable. Traffic lanes and junctions are made area by area, about 1.2 km before the rider gets there, and stay (`src/traffic/coming.ts`). So link numbers depend on where one rode, `net.nLinks` grows, and a list with a place for each link must grow with it.

### `decks.json`: elevated and sunken surfaces (flyovers, cable bridge, underpasses, metro viaduct, foot bridges)
`[{ id, kind, name, edge?, edges?, level, pts: [[x,y,z]...], w, thick, rail, walk: [left, right], fill?, cover? }]`. A deck is a ribbon along `pts`.
`level` is 1..3, or -1 for an underpass. `fill: [[s0,s1]...]` metres along `pts` where it rests on solid earth between retaining walls
(for an underpass: trench walls). `cover: [[s0,s1]...]` the boxed-over part of an underpass; the road above it is ordinary ground.

### `surf/t_i_j.bin`: surface raster
1024 x 1024 bytes, 0.25 m cells, row-major, z outer: the ground-level surface id. Height to stand on = bilinear(`height.bin`) + `raise`.
Id 0 `none` = tile not loaded. Id 21 `hole` = there is no ground here (open trench or solid ramp): a deck takes over.

### `water.json`, `bumps.json`
`water.json`: `[{ name, y, rings: [[[x,z]...]...] }]`, all lakes and ponds; the ground mesh under water is the bed. `dry` (optional): squares of 16 m `[i, j]` behind a dam, where the land lies lower than the water and no water is drawn (`behind()` in `pipeline/bake_ground.py`). `height.json.lakeY` is Durgam Cheruvu.
`bumps.json`: speed breakers `[x, z, heading, length, width, height]`.

### `ground/t_i_j.bin`: ground meshes
Header `u32 magic 'HGR1', u32 nVerts, u32 nIdx, f32 y0, f32 yScale`, then
`u16 x,z (position in the tile / 65535 * 256), u16 y, u8 surface, u8 ao, i8 nx,nz, u8 u (across the road 0..255), u8 wear` per vertex
(12 bytes), then `u16` or (if nVerts > 65535) `u32` indices. `surface` ids are in `src/core/surfaces.ts`.
Kerb faces are part of this mesh. Lane paint is in `paint/t_i_j.bin` with the same layout (surface = paint colour id).

### `buildings/t_i_j.json`
`[{ id, p: [[x,z]...], holes?, y, h, lv, use, style, seed, col, name?, lm?, shop? }]`, footprints counter-clockwise seen from above.
`use`: it|office|apartments|house|shop|mall|hotel|hospital|school|worship|industrial|shed|site.
`style` is an id from `src/build/styles.ts`. `lm` names the landmark module that replaces the generic building. `src` tells where `h` came from (dossier|tag|laser|raster|guess). `h` counts from `y`, the lowest ground along the outline; `dy` is how far the ground rises along it. Ids `g<x>_<z>` are outlines traced from the height raster, `<id>.b` is the second part of a split building. `buildings/all.json` is the full list of an area; the bake, the tools and the tests read it, the game does not. Bake buildings, then towers, again after every ground bake.

### `buildings/b_i_j.json` and `buildings/index.json`
What the game reads instead of the full list, cut from it by `node src/build/pack.mjs` (all areas; the last step after anything that writes `all.json` or `towers.json`; `--check` only says whether it was forgotten, as `tests/build-blocks.test.ts` does). One file for each square of 1024 m, `x = -256 + 1024 i`, `z = -512 + 1024 j`, with the same records in the same order. A record with `rim: 1` is at home in a neighbouring block and is there only because a wall looks up to 14 m out. So a new area can change block files of the area beside it. `index.json` has `blocks` (`[i, j, buildings]`), `special` (buildings with a landmark). Shop names are not in the index: they come with the blocks, and the lettering is drawn round the rider only (`src/build/loans.ts`), so a section can have any number of them and `looks` (one building for each look, for reflections).
`src/build/blocks.ts` decides from where the rider is, how fast they ride and how fast their vehicle can go what each block is: whole near by, one light mesh of outlines and flat roofs up to 3.5 to 6 km away, and beyond that not there.

### `light/b_i_j.bin`: baked light, 512 m blocks
Written by `node tools/bake-lightmap.mjs` (15 s, needs nothing but `public/world`; run it after every change of buildings, towers or heights), read by `src/core/lightmap.ts`. `u32 'LGT1'`, then 17 planes of bytes, each
stored as differences to the texel left and above: 128 x 128 (4 m) share of the sky that level ground sees; 64 x 64 (8 m) the same for walls facing +x, +z, -x, -z at 2, 12 and 36 m above the street, then the
square root of the mean colour of the walls round about (r, g, b, unused). `src/core/lightmap-file.ts` has the code. The sun is not in it: hour and weather are put on in the shader. The game holds 4 x 4 blocks round the rider.

### `scatter/t_i_j.json`: things that stand still
`[[kind, x, y, z, heading, scale, seed]...]`. Kinds are in `src/core/kinds.ts` (trees, lamps, poles, signs, stalls, ...).

## The System interface (`src/core/types.ts`)
```ts
export interface System {
  name: string
  init(ctx: Ctx): Promise<void> | void
  fixed?(dt: number, ctx: Ctx): void   // 120 Hz, physics only
  update?(dt: number, ctx: Ctx): void  // once a frame, after physics
  tile?(t: TileKey, on: boolean, ctx: Ctx): Promise<void> | void  // stream in/out
  warm?(ctx: Ctx): Promise<void> | void // once, behind the loading screen: draw your own passes (mirror, map), so that their shaders exist
  stats?(): Record<string, number>
}
```

At the start one mesh of every material and geometry layout in the scene is drawn once, hidden or not (`src/core/warm.ts`). So put a material into the scene in
`init`, on an empty or hidden mesh if need be; one that appears only during the ride stops the picture for 20 to 500 ms.
One default export per system, registered in `src/core/registry.ts` (the lead adds the line). URL flags: `?skip=a,b`, `?only=a,b`.

`ctx` gives: `renderer, scene, camera, quality, bus, input, assets, mats, ground, solids, env, player, rng(seed), stats`.
- `ctx.ground.at(x, z, yHint)` -> `{ y, nx, ny, nz, surface, deck }`. Ground and decks compete: the highest at or below `yHint + 0.6` wins; if all are above, the lowest one. Always pass the current height as `yHint`, or you will be put on the top flyover. Use it for everything that touches the ground.
- `ctx.solids`: static collision. `addWall(x0,z0,x1,z1,yLo,yHi)`, `addCircle(x,z,r,yLo,yHi,kind)`, `query(x,z,r,out)`, `ray(...)`.
- `ctx.env`: `sunDir, sunColor, hour, wet, night (0..1), wind`. Shared TSL uniforms live in `ctx.env.u`.
- Weather: `src/weather` moves `ctx.env` (`cloud, rain, mist, fog, dust, gloom, hail, heat, storm, wind`) a little every frame; `wet` and `flood` follow from the rain in `env.ts`. Read those, do not write them: `weather.hold()` from `src/weather/api.ts` takes the sky away from it, `weather.job = true` borrows it. An address with `hour`, `rain`, `cloud`, `wet` or `mist` holds it too, unless it also has `weather=live|clear|haze|cloud|drizzle|rain|storm|hail|dust|heat|fog` or `month=1..12` (with `day=n` for a certain day of the plan).
- `ctx.bus`: typed events: `horn, crash, bell, signal, splash, place, chat, weather, tile, vehicle, view, toast, quality, sound, bat, blast`.
- Off the bike: `player.mode` is `'walk'`, and the parked machine is in the movers as kind VEHICLE, id 1. `src/bike/api.ts` tells the display about it. The bat reaches vehicles only through `src/traffic/api.ts` (`smash, carOf, holdCar, releaseCar, emptyCar`) and people through the `bat` event (`src/people/quarrel.ts`). Children cannot be hit.
- Blows with the fist come over `bat` too, with `fist` 1 to 3 (no `fist`: the bat). How badly a person is hurt is `Crowd.hurt[i]`; only `src/people/quarrel.ts` raises it.
- No texture larger than 4096 on a side: many phones refuse it and say nothing.
- Blows, falls and blasts: `smash()` tells what it hit (`ref`: a handle for traffic and parked vehicles alike; `down`, `thrown`: a two-wheeler fell and who sat on it). `bat` carries `ref`, `power` and `thrown`; `src/people/quarrel.ts` makes people of the thrown. `src/blast/` counts damage per `ref` (`fuse.ts`), draws fire and smoke in one draw (340 particles at most) and the scorched ground in another, calls `wreckCar(ref)` and sends `blast { x, y, z, reach }`, which throws the player (`src/bike`). `?blast=0` switches it off.
- `ctx.player`: `{ x, y, z, heading, speed, lean, vehicle, mode }`.

## Rendering rules
- three.js r188 `WebGPURenderer` with TSL node materials. Must also run on the WebGL2 fallback: no storage textures or compute
  without a fallback path, and never a raw WGSL or GLSL string.
- Reverse depth is on. Camera near 0.1, far 6000. Output is AgX tone mapped sRGB.
- On computers the scene is drawn with fewer pixels than the canvas and one sample each, the camera shifted by part of a pixel in every picture, and `core/upscale.ts` puts the last pictures together (`Quality.up`). So: take sizes from the scene pass's texture, not from the canvas; keep no copy of the camera's projection from while it draws;
  use `dither()` from `core/dither.ts` for anything that fades by leaving out pixels; and enter whatever moves by itself in `ctx.movers`, or it leaves a trail. What is in one place only for a picture or two (drops, sparks) takes `fleeting()` from `core/fleeting.ts`, or it is not seen; what adds light takes `shining()`. The alpha of the scene's picture is theirs and the contact shading's: 1 in general, below it a mark, above it the share of light from around. `dFdx`, `dFdy`, `fwidth` and the mip level already count in pixels of the finished picture. The order of the passes stands at `Engine.build`.
- Merge or instance everything. No system adds more than its budget of draw calls. Static meshes: `matrixAutoUpdate = false`.
- Geometry work over 2 ms goes to a worker. Uploads are spread out: at most 2 MB a frame while riding.
- No allocations in `fixed` or `update`. Reuse vectors.
- What stands wholly behind houses is not drawn: `src/core/hidden.ts` finds it on the main thread, `src/core/veil.ts` leaves it out of the main camera (never out of shadow maps or the lake's mirror). A mesh that stands still joins with `veil(mesh)`,
  a joined mesh of many buildings with `new Sieve(...)`. Only what is closed from the ground to the roof may be entered as hiding others (`hidden.add`), and it must leave (`hidden.drop`) when it is no longer drawn. `?hidden=0` draws everything.
- Every system supports `quality.level` 0 (phone), 1 (medium), 2 (high), 3 (ultra).

## Budgets (M4, 1512x893 at pixel ratio 1.5, quality 2, busiest junction)
| | GPU ms | main-thread ms | draws | triangles | download |
|---|---|---|---|---|---|
| ground, roads, water | 1.4 | 0.2 | 60 | 300k | 9 MB |
| generic buildings | 0.9 | 0.2 | 40 | 300k | 3 MB |
| towers (prominent buildings) | 0.7 | 0.1 | 30 | 400k | 2 MB |
| landmarks (all) | 0.8 | 0.1 | 60 | 400k | 4 MB |
| trees and plants | 1.2 | 0.2 | 40 | 500k | 6 MB |
| street furniture, signs | 0.4 | 0.2 | 40 | 200k | 4 MB |
| traffic | 0.6 | 0.9 | 40 | 350k | 7.5 MB (finest levels and cabins in files of their own, fetched after "ready") |
| people, animals | 0.5 | 0.8 | 30 | 250k | 7 MB |
| bike and rider | 0.3 | 0.4 | 15 | 90k | 4 MB |
| sky, shadows, post | 2.0 | 0.5 | 100 | (shadow passes) | 6 MB |
| audio, UI, game | 0 | 0.4 | 0 | 0 | 9 MB |
| ambient occlusion | 0.9 | 0.05 | 6 | 0 | 0 |
| **total** | **8.9** | **4.0** | **461** | **2.8M** | **61.5 MB** |

Frame target: median 8.3 ms, p95 under 12 ms, p99 under 16.7 ms, no frame over 50 ms while streaming.
The frame target wins over the table: the budgets are ceilings that do not all peak at one place, and their sum (8.9) lies above the target. Ambient occlusion therefore lands only if the measured median at the start,
at Mindspace Junction and on the bridge stays under 8.3 ms with it; otherwise it gets cheaper or something else pays for it.
**Reading the numbers.** Flat out, the main thread mostly waits for the GPU, and the wait shows up inside `writeBuffer`/`writeTexture` (Chrome trace: 4.1 of 6.5 ms was
`WaitForToken`; capped, 0). `npm run perf` therefore takes `cpu` and "main thread ms" from a stretch capped at 100 frames a second; `wait` is GPU time in disguise, not upload work.
GPU times count only in a perf slot; in a `gpu` slot a second browser may share the GPU.
First ride within 8 s on 50 Mbit/s, with at most 22 MB needed before riding. That is the goal; on 24 December a first visit (`node tools/cold.mjs`, empty shader cache)
is "ready" after 13 to 17 s with 116 pipelines (goal 70), a second visit after 6 to 12 s. `?beside=0` is the old way of loading (25 to 28 s).
Since 29 December the shaders are begun while files still come (`Engine.begin`); a modelled first visit took a third less, on a real machine it has not been timed. For that to work a system adds its lights in `lights(ctx)`, not in `init`, and does not change the key of a material after its start: either has shaders made twice. `?early=0` is the old way.
At "ready" nothing solid may be missing; only grass, overhead cables, rain, spray and the lake's mirror may follow within 5 s. Goal, not proven on a first visit yet: no picture later than 50 ms after the one before, counted from "ready".
Smoothness is judged by finished pictures at a 120 Hz pace (`npm run perf`: p50, p95, p99, longest, missed). JS heap under 500 MB.

## Debug surface (`window.__hyd`, always present)
`ready: Promise`, `stats()`, `teleport({lat,lon,heading})`, `drive({throttle,brake,steer})`, `step(seconds)`, `freeze(bool)`, `set({hour,wet,quality})`.
URL: `?ll=lat,lon,heading&hour=17.5&wet=0&view=ride|chase|free&alt=2&pitch=-5&ui=0&q=2&freeze=1&seed=1`. `blur=0` switches motion blur off, `blur=1` on at any quality. `up=0` draws every pixel of the canvas with four samples as before, `up=1` upscales on any device, `up=0.5` with another share of the pixels each way.

## Lamps of landmarks: `src/landmarks/<id>/lamps.ts`
Lights the ground, people, plants and cars beside a landmark at night. `export function lamps(g: Ground): Lamp[]`, type from `src/props/lightgrid`. Found by file name, asked once at the first dusk; a failing file loses only its own lamps.
`x, z, y` world metres; `h` height above the ground it lights, which also sets the reach (35 % of the light at h metres, 9 % at 2 h, none past 3 h; a strip shining sideways counts as a softer lamp higher up); `p` 0..1 right under it
(street lamp 0.95, soffit or wall lamp 0.3 to 0.4, lamps close together add up); `rgb` with the brightest channel 1; `along`, `long` stretch it along a heading in radians; `at` 0..1 within the minute of dusk, leave it out and they come on one by one.
Only lamps the model draws, none that the street lamps of the props already give. Brightness without a night photo is marked as a guess.

## Room in front of landmarks: `data/dossier/clear/<landmark id>.json`
Written by the landmark's builder, read by `pipeline/scatter_props.py` and `pipeline/scatter_plants.py`, and for a new section by `pipeline/section/streets.py` (only the rings). World metres; rings are `[[x, z], ...]`.
| Field | Meaning |
|---|---|
| `props` | rings in which no street furniture is scattered; `keepProps` lists kinds that may stay (`street_lamp`) |
| `paved` | rings with paving of the landmark's own: no plants, and no grass either |
| `plants` | rings in which nothing is planted, except |
| `trees` | real trees seen in photos: `{kind, x, z, h, thin?}`; `any-...` in `kind` leaves the species to the plants agent |
| `why`, `source` | one line each |

