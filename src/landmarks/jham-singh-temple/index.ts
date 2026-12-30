// Jham Singh Balaji Temple at Gudimalkapur, built in 1810 by a cavalry man of the Nizam: a court behind a high wall, a gate with a tower to the east, a hall of twelve pillars before the shrine, a pillar for Garuda, a well at the south wall
// (MIT Libraries, Dome 1721.3/20243, the text only), stone horses at the gate (The Hans India, 26 August 2013). Wall, hall and rooms lie where the open height map of 2023 has them (+-1.5 m). Facts: docs/research/landmarks/jham-singh-temple.json
// guess: no open photo exists. Colours, the height of both towers, windows, the shape of the pillars and where in the east wall the gate stands (on the axis of the hall).
import type { Landmark } from '../index.ts'
import type { Mesher } from '../../core/mesh.ts'
import type { Ctx } from '../../core/types.ts'
import { TEX } from '../../core/texindex.ts'
import { gopuram, gopuramFar, type Gopuram } from '../gopuram.ts'
import { level, type Point } from '../hitex/site.ts'
const AT: Point = [5288.5, 5886], TURN = 3.7, W = 45.6, D = 34.8, AXIS = -11.8, WAY = 3, HALL = 5.4
const LIME = { tex: TEX.plaster_stained, col: 0xe6dcc4, rough: .85, age: .5 }, FRESH = { tex: TEX.plaster_clean, col: 0xf0e8d6, rough: .8, age: .3 }, STONE = { tex: TEX.granite_clad, col: 0x9c9384, rough: .8, age: .45 }, OCHRE = { tex: TEX.plaster_clean, col: 0xc98f3e, rough: .75, age: .35 }, DARK = { col: 0x3a2a20, rough: .8 }
const GATE: Gopuram = { w: 7.4, d: 5, storeys: 3, base: 3.9, high: 10.5, way: [WAY, 3.1] }, SHRINE: Gopuram = { w: 5, d: 5, storeys: 2, base: 1, high: 5.6, dome: true }
const c = Math.cos(TURN * Math.PI / 180), s = Math.sin(TURN * Math.PI / 180), world = (x: number, z: number): Point => [AT[0] + x * c - z * s, AT[1] + x * s + z * c]
const CORNERS = ([[-1, -1], [1, -1], [1, 1], [-1, 1]] as const).map(([a, b]) => world(a * W / 2, b * D / 2)), ground = (ctx: Ctx) => level(ctx, CORNERS)
/** Boxes x0, z0, x1, z1, height: walls of the court with the gap for the gate, hall, rooms along the west and south wall. */
const E = W / 2, S = D / 2, WALL = 3.1, T = .5, HALL_W = -19.4, HALL_E = 1, PORCH = 10.2
const WALLS = [[-E, -S, E, -S + T, WALL], [-E, S - T, E, S, WALL], [-E, -S, -E + T, S, WALL], [E - T, -S, E, AXIS - GATE.w / 2, WALL], [E - T, AXIS + GATE.w / 2, E, S, WALL]] as const
const HOUSES = [[HALL_W, -S + .5, HALL_E, AXIS + 5.4, HALL], [-E + .5, AXIS + 7, -14, 11.5, 3.7], [-E + .5, S - 4.6, 14, S - .5, 3.6]] as const
type Box = readonly [number, number, number, number, number]
const put = (m: Mesher, [x0, z0, x1, z1, h]: Box, y: number, low: number) => m.box((x0 + x1) / 2, low, (z0 + z1) / 2, x1 - x0, y + h - low, z1 - z0)
function horse(m: Mesher, x: number, z: number) {
  m.push().move(x, 0, z).turn(90); m.look(STONE).box(0, -.6, 0, .9, 1.3, 2, 'b'); m.look({ tex: TEX.plaster_clean, col: 0xd9d3c6, rough: .8, age: .45 }); const y = .7
  m.bar([0, y + 1, .62], [0, y + 1.02, -.5], .27, .26, 10, true).bar([0, y + 1.1, -.45], [0, y + 1.66, -.82], .2, .13, 9).bar([0, y + 1.72, -.74], [0, y + 1.5, -1.2], .13, .08, 8, true).bar([0, y + 1.12, .7], [0, y + .55, .92], .07, .04, 6)
  for (const [a, b] of [[-.15, .5], [.15, .5], [-.15, -.42], [.15, -.42]]) m.bar([a, y, b], [a, y + .95, b], .055, .09, 6); for (const a of [-1, 1]) m.bar([a * .06, y + 1.76, -.72], [a * .08, y + 1.92, -.7], .035, .01, 4); m.look(OCHRE).box(0, y + 1.22, .06, .5, .09, .55, 'b'); m.pop()
}
const temple = (fine: boolean) => (m: Mesher, ctx: Ctx, base: number) => {
  const { floor, low } = ground(ctx), y = floor - base, l = low - base; m.push().turn(TURN)
  m.look(LIME); for (const b of WALLS) put(m, b, y, l); m.look({ ...STONE, tex: TEX.footpath_tile }).box(0, l, 0, W - 1, y + .06 - l, D - 1, 'bnsew')
  HOUSES.forEach((b, i) => { m.look(i ? LIME : FRESH); put(m, b, y, l); m.look(OCHRE); m.box((b[0] + b[2]) / 2, y + b[4] - .32, (b[1] + b[3]) / 2, b[2] - b[0] + .5, .16, b[3] - b[1] + .5, '') })
  // The open hall before the shrine: four rows of three pillars, a flat roof, a low parapet.
  const px = (HALL_E + PORCH) / 2, zd = 9.6; m.look(FRESH).box(px, y + HALL - 1, AXIS, PORCH - HALL_E, .55, zd, 'w'); m.look(OCHRE).box(px, y + HALL - .45, AXIS, PORCH - HALL_E + .3, .14, zd + .3, ''); m.look(STONE).box(px, l, AXIS, PORCH - HALL_E + .6, y + .55 - l, zd + .5, 'b')
  for (let i = 0; i < 3; i++) for (let k = 0; k < 4; k++) { const x = HALL_E + 2.2 + i * 3.2, z = AXIS - zd / 2 + .7 + k * (zd - 1.4) / 3; if (!fine) { m.look(FRESH).box(x, y + .5, z, .45, HALL - 1.5, .45, 'bt'); continue } m.look(STONE).box(x, y + .55, z, .62, .35, .62, 'b'); m.look(FRESH).lathe(x, y + .9, z, [[.27, 0], [.24, .3], [.2, .6], [.22, 1.6], [.26, 2.2], [.36, 2.5]], 10); m.look(OCHRE).box(x, y + 3.4, z, .78, HALL - 4.4, .78, 'bt') }
  if (fine) { m.look(FRESH); for (let i = 0; i < 12; i++) m.box(HALL_E + .5 + i * .78, y + HALL - .31, AXIS + zd / 2 - .1, .4, .5, .22, 'b').box(HALL_E + .5 + i * .78, y + HALL - .31, AXIS - zd / 2 + .1, .4, .5, .22, 'b'); m.look(DARK).box(HALL_E + .02, y + .55, AXIS, .12, 2.4, 1.6, 'bw'); m.look(OCHRE); for (const k of [-1, 1]) m.box(HALL_E + .1, y + .55, AXIS + k * .95, .25, 2.7, .25, 'bw'); m.box(HALL_E + .1, y + 3, AXIS, .3, .3, 2.3, 'w')
    m.look(DARK); for (let i = 0; i < 5; i++) m.box(HALL_W + 2.5 + i * 3.9, y + 1.6, AXIS + 5.42, 1, 1.5, .08, 'n'); for (let i = 0; i < 4; i++) m.box(-13.96, y + .1, AXIS + 9.5 + i * 3.9, .08, 2.1, 1.1, 'bw'); for (let i = 0; i < 8; i++) m.box(-19 + i * 4.1, y + .1, S - 4.62, 1.1, 2.1, .08, 'bs')
    m.look(LIME); for (let i = 0; i < 38; i++) m.lathe(-E + .8 + i * 1.18, y + WALL, S - T / 2, [[.3, 0], [.3, .22], [.16, .46], [.01, .56]], 6).lathe(-E + .8 + i * 1.18, y + WALL, -S + T / 2, [[.3, 0], [.3, .22], [.16, .46], [.01, .56]], 6)
    // Pillar for Garuda, basil on its block, the well with its rim.
    m.look(STONE).box(13.4, y, AXIS, 1.7, .5, 1.7, 'b').box(13.4, y + .5, AXIS, 1.2, .4, 1.2, 'b').lathe(13.4, y + .9, AXIS, [[.3, 0], [.24, .5], [.2, 4.4], [.34, 4.7], [.42, 4.9], [.42, 5.05], [.02, 5.05]], 10); m.look(OCHRE).lathe(13.4, y + 5.95, AXIS, [[.2, 0], [.26, .3], [.14, .62], [.16, .8], [.02, 1]], 8)
    m.look(LIME).box(6.4, y, 2.5, 1.2, 1.25, 1.2, 'b'); m.look({ col: 0x4c6b34, rough: .9 }).lathe(6.4, y + 1.25, 2.5, [[.1, 0], [.36, .3], [.3, .6], [.02, .8]], 7); m.look(STONE).lathe(17.4, y, 8, [[1.9, 0], [1.9, .85], [1.55, .85], [1.55, .1]], 18); m.look({ col: 0x1b2223, rough: .3 }).lathe(17.4, y + .1, 8, [[1.56, 0], [.01, 0]], 18) }
  m.push().move(HALL_W + 3.6, y + HALL - .1, AXIS); (fine ? gopuram : gopuramFar)(m, SHRINE); m.pop(); m.push().move(E - .4, y, AXIS).turn(90); (fine ? gopuram : gopuramFar)(m, GATE); m.pop()
  for (const k of [-1, 1]) if (fine) { m.push().move(0, y, 0); horse(m, E + 2.7, AXIS + k * 2.9); m.pop() } m.pop()
}
const shrine: Landmark = { id: 'jham-singh-temple', name: 'Jham Singh Balaji Temple', at: AT, r: 29, reach: 260, near: temple(true), far: temple(false),
  solids: (o, ctx) => { const { floor } = ground(ctx), wall = (x0: number, z0: number, x1: number, z1: number, h: number) => o.addWall(...world(x0, z0), ...world(x1, z1), floor - 3, floor + h); for (const [x0, z0, x1, z1, h] of [...WALLS, ...HOUSES, [HALL_E, AXIS - 4.8, PORCH, AXIS + 4.8, HALL], ...[-1, 1].map(k => [E - 2.9, AXIS + k * (WAY / 2 + 1.1) - 1.1, E + 2.1, AXIS + k * (WAY / 2 + 1.1) + 1.1, 9])] as Box[]) { wall(x0, z0, x1, z0, h); wall(x1, z0, x1, z1, h); wall(x1, z1, x0, z1, h); wall(x0, z1, x0, z0, h) } } }
export default shrine
