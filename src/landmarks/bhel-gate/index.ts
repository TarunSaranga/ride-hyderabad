// The gate of BHEL Township at the big crossing on the Mumbai Highway: four columns, three beams with the company's name in Telugu, English and Hindi, a guard house between the two ways, a lawn behind a striped wall; the company's
// board on its frame of steel; the golden statue on the round island. What is known and what is a guess: docs/research/landmarks/bhel-gate.json
import type { Look, Mesher, V3 } from '../../core/mesh.ts'
import { TEX } from '../../core/texindex.ts'
import type { Ctx } from '../../core/types.ts'
import type { Landmark } from '../index.ts'
import { word } from '../metro-stations/boards.ts'
import { words } from '../../build/letters.ts'
import { world } from '../rail.ts'
import W from './words.json' with { type: 'json' }

type P = readonly [number, number]
type Word = Parameters<typeof word>[1]
const T = W as unknown as Record<'te' | 'hi' | 'en' | 'board', Word>
/** Middle of the gate; its line runs to the north-west, its front looks east-north-east at the crossing. Worked out from one photograph (Mapillary 228040712423074, 7 February 2021) and its camera: +-1 m. */
const AT: [number, number] = [-7191.7, -6280.3], TURN = -120, C = Math.cos(TURN * Math.PI / 180), S = Math.sin(TURN * Math.PI / 180)
const on = (x: number, z: number): [number, number] => [AT[0] + x * C - z * S, AT[1] + x * S + z * C]
const COLUMNS = [-15.3, -4.95, 3.35, 15.35], LOW = 5.6, MID = 7.3
const salmon: Look = { tex: TEX.acp_panel, col: 0xb8765c, rough: .6, age: .45 }, black: Look = { col: 0x26231f, rough: .7, age: .5 }, cream: Look = { tex: TEX.acp_panel, col: 0xd9c87c, rough: .55, age: .5 }, seam: Look = { col: 0x4d4632, rough: .8 }, ink: Look = { col: 0x232f86, rough: .45, age: .2 }
const pink: Look = { tex: TEX.plaster_stained, col: 0xc9a797, rough: .85, age: .4 }, body: Look = { tex: TEX.plaster_stained, col: 0xb58672, rough: .85, age: .4 }, yellow: Look = { col: 0xd9a516, rough: .65, age: .5 }, tar: Look = { col: 0x23221f, rough: .7, age: .5 }, iron: Look = { col: 0x2a2926, rough: .6, metal: .3, age: .4 }
const floor = (ctx: Ctx) => Math.max(...COLUMNS.map(x => ctx.ground.base(...on(x, 0))))

/** A beam with slanting ends: from x0 to x1 at the top, `cut` shorter below at each end. */
function beam(m: Mesher, x0: number, x1: number, y: number, h: number, cut: number, near: boolean, w?: Word, long = 0) {
  const d = .5, q = (x: number, v: number, z: number): V3 => [x, v, z], a = x0 + cut, b = x1 - cut; m.look(cream)
  m.quad(q(a, y, d), q(b, y, d), q(x1, y + h * .62, d), q(x0, y + h * .62, d)); m.quad(q(x0, y + h * .62, d), q(x1, y + h * .62, d), q(x1, y + h, d), q(x0, y + h, d)); m.quad(q(b, y, -d), q(a, y, -d), q(x0, y + h * .62, -d), q(x1, y + h * .62, -d)); m.quad(q(x1, y + h * .62, -d), q(x0, y + h * .62, -d), q(x0, y + h, -d), q(x1, y + h, -d))
  m.quad(q(x0, y + h, d), q(x1, y + h, d), q(x1, y + h, -d), q(x0, y + h, -d)); m.quad(q(a, y, -d), q(b, y, -d), q(b, y, d), q(a, y, d)); m.quad(q(a, y, -d), q(a, y, d), q(x0, y + h * .62, d), q(x0, y + h * .62, -d)); m.quad(q(b, y, d), q(b, y, -d), q(x1, y + h * .62, -d), q(x1, y + h * .62, d)); m.quad(q(x0, y + h * .62, -d), q(x0, y + h * .62, d), q(x0, y + h, d), q(x0, y + h, -d)); m.quad(q(x1, y + h * .62, d), q(x1, y + h * .62, -d), q(x1, y + h, -d), q(x1, y + h, d))
  if (!near) return; m.look(seam); for (let x = Math.ceil(a / 1.06) * 1.06; x < b; x += 1.06) for (const z of [d + .004, -d - .004]) m.box(x, y + .01, z, .02, h - .02, .006, 'bt'); m.box((x0 + x1) / 2, y + h - .05, d + .02, x1 - x0, .05, .05, '')
  if (w) { const em = long / w.w * 1000, k = em / 1000; m.look(ink); word(m, w, (x0 + x1) / 2 - long / 2, y + h * .5 - (w.h / 2 - w.b) * k, d, em, .05, 'front') }
}
const gate = (near: boolean) => world(AT, (m, ctx) => {
  const Y = floor(ctx); m.push().move(AT[0], Y, AT[1]).turn(TURN)
  COLUMNS.forEach((x, i) => { const g = ctx.ground.base(...on(x, 0)) - Y - .5, top = i === 1 || i === 2 ? MID : LOW; m.look(black).box(x, g, 0, .94, .95 - g, .94, 'b'); m.look(salmon).box(x, .95, 0, .9, top - .95, .9, 'b'); if (near) { m.look(seam); for (let y = 1.95; y < top; y += 1.02) m.box(x, y, 0, .91, .02, .91, '') } })
  beam(m, COLUMNS[0] - 1.35, COLUMNS[1] + 1.35, LOW, 1.12, 1.1, near, T.te, 7.9); beam(m, COLUMNS[1] - 1.5, COLUMNS[2] + 1.5, MID, 1.15, 1.2, near, T.en, 7.4); beam(m, COLUMNS[2] - 1.35, COLUMNS[3] + 1.35, LOW, 1.12, 1.1, near, T.hi, 8.1)
  // guard house: a band of plaster 2 m high with slanting corners round a low room with large panes
  const x0 = -3.8, x1 = 3.1, z0 = -4.6, z1 = -1, g = -.6; m.look(body).box((x0 + x1) / 2, g, (z0 + z1) / 2, x1 - x0, 3.6 - g, z1 - z0, 'bt'); m.look(pink); for (const [x, z, w, d] of [[(x0 + x1) / 2, z1 + .75, x1 - x0 + 2.6, .25], [(x0 + x1) / 2, z0 - .75, x1 - x0 + 2.6, .25], [x0 - 1.18, (z0 + z1) / 2, .25, z1 - z0 + 1.3], [x1 + 1.18, (z0 + z1) / 2, .25, z1 - z0 + 1.3]] as const) m.box(x, 3.1, z, w, 1.75, d, '')
  m.box((x0 + x1) / 2, 3.5, (z0 + z1) / 2, x1 - x0 + 2.4, .2, z1 - z0 + 1.4, ''); if (near) { for (const s of [-1, 1]) m.look(pink).box((x0 + x1) / 2 + s * (x1 - x0 + 1.4) / 2, 2.45, z1 + .75, .9, .66, .24, 't')
    m.glass(0x2f3a3c, .5, .35, 7).box(-.6, .9, z1 + .02, 3.6, 1.75, .06, ''); m.box(-.4, 2.78, z1 + .02, 4.2, .5, .06, ''); m.look({ col: 0xd8d9d6, rough: .5, metal: .3 }); for (const x of [-2.4, -1.5, -.6, .3, 1.2]) m.box(x, .9, z1 + .06, .05, 1.75, .05, ''); for (const y of [.88, 2.2, 2.63]) m.box(-.6, y, z1 + .06, 3.65, .05, .05, '') ; m.look({ col: 0x57483f, rough: .7 }).box(2.35, 0, z1 + .02, .95, 2.1, .06, '') }
  m.pop()
})
/** The lawn between the two ways: a polygon that keeps clear of the roads as the map has them. */
const LAWN: readonly P[] = [[-7171.79, -6282.71], [-7174.02, -6286.86], [-7175.44, -6290.71], [-7176.24, -6295], [-7192.27, -6283.68], [-7188.12, -6276.5], [-7184.27, -6277.34], [-7169.45, -6279.75]]
const RING: { at: P; r: number } = { at: [-7149.8, -6298.8], r: 14 }, ringOf = (n: number): P[] => Array.from({ length: n }, (_, i) => [RING.at[0] + Math.cos(i / n * Math.PI * 2) * RING.r, RING.at[1] - Math.sin(i / n * Math.PI * 2) * RING.r])
/** Wall in yellow and black, .75 m high, with a railing of spears on it; a lower step before it. */
function striped(m: Mesher, ctx: Ctx, path: readonly P[], y: number, near: boolean) {
  path.forEach((a, i) => { const b = path[(i + 1) % path.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < .4) return; const g = Math.min(ctx.ground.base(...a), ctx.ground.base(...b)) - .3; m.push().move(a[0], 0, a[1]).turn(Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI)
    const n = near ? Math.max(1, Math.round(l / .62)) : 1; for (let k = 0; k < n; k++) m.look(near ? k % 2 ? tar : yellow : { ...yellow, col: 0x8f7220 }).box((k + .5) * l / n, g, 0, l / n, y - g, .32)
    if (near) { m.look(iron); for (const h of [.12, .52]) m.bar([0, y + h, 0], [l, y + h, 0], .018, .018, 4); const q = Math.max(1, Math.round(l / .3)); for (let k = 0; k < q; k++) { const x = (k + .5) * l / q; m.look(k % 3 ? iron : yellow).bar([x, y, 0], [x, y + .66, 0], .016, .016, 4); if (k % 3 === 0) m.bar([x, y + .66, 0], [x, y + .84, 0], .045, .002, 5) } }
    m.pop() })
}
const rim = (ctx: Ctx, p: readonly P[]) => Math.max(...p.map(q => ctx.ground.base(...q))) + .72
const gold: Look = { col: 0xc79a35, metal: .75, rough: .34, age: .15 }, stone: Look = { tex: TEX.granite_clad, col: 0x5d3d36, rough: .3, age: .2 }
function statue(m: Mesher, ctx: Ctx, near: boolean) {
  const y = rim(ctx, ringOf(24)) - .35, n = near ? 20 : 7; m.push().move(RING.at[0], y, RING.at[1]).turn(-20)
  m.look(stone).box(0, -1, 0, 4, 1.35, 4).box(0, .35, 0, 3.1, 1.95, 3.1).box(0, 2.3, 0, 3.4, .22, 3.4, ''); if (near) { m.look({ col: 0x16211f, rough: .25 }); for (const a of [0, 90, 180, 270]) { m.push().turn(a).box(0, .62, 1.56, 2.3, 1.45, .03, ''); m.look({ col: 0xb99b4f, metal: .5, rough: .4 }); for (let i = 0; i < 6; i++) m.box(0, 1.82 - i * .19 - (i > 3 ? .12 : 0), 1.58, 1.9 - (i * 37 % 5) * .1, .055, .012, ''); m.pop(); m.look({ col: 0x16211f, rough: .25 }) } }
  // a woman in a sari, bronze painted gold, 2.8 m, her right arm raised to the east
  m.look(gold); m.push().move(0, 2.52, 0); m.lathe(0, 0, 0, [[.4, 0], [.39, .12], [.35, .6], [.34, 1.05], [.3, 1.42], [.33, 1.72], [.37, 1.98], [.3, 2.14], [.11, 2.24], [.1, 2.36]], n); m.lathe(0, 2.3, 0, [[.07, 0], [.15, .08], [.18, .22], [.16, .38], [.08, .48], [0, .5]], n)
  m.bar([.1, 2.04, .28], [.62, 2.16, .42], .1, .085, near ? 8 : 4); m.bar([.62, 2.16, .42], [1.2, 2.48, .46], .08, .05, near ? 8 : 4); m.bar([-.05, 2.02, -.3], [-.02, 1.42, -.4], .1, .085, near ? 8 : 4); m.bar([-.02, 1.42, -.4], [.3, 1.2, -.3], .08, .06, near ? 8 : 4)
  if (near) { m.lathe(-.17, 2.42, 0, [[.02, 0], [.1, .05], [.1, .16], [.02, .22]], 10); m.bar([1.2, 2.48, .46], [1.38, 2.56, .46], .05, .02, 6); for (let k = 0; k < 7; k++) { const a = k / 7 * Math.PI * 2 + .3; m.bar([Math.cos(a) * .33, 1.9, Math.sin(a) * .33], [Math.cos(a + .7) * .39, .06, Math.sin(a + .7) * .39], .022, .03, 4) } m.quad([-.34, 2, -.2], [-.44, .7, -.2], [-.44, .7, .22], [-.34, 2, .2]); m.quad([-.34, 2, .2], [-.44, .7, .22], [-.44, .7, -.2], [-.34, 2, -.2]) }
  m.pop(); m.pop()
}
const BOARD: { at: [number, number]; turn: number } = { at: [-7187, -6315], turn: -47 }, white: Look = { tex: TEX.acp_panel, col: 0xd5dcdc, rough: .6, age: .5 }, navy: Look = { col: 0x1d2f66, rough: .45, age: .25 }, frame: Look = { col: 0xa9adad, metal: .4, rough: .5, age: .55 }
const board = (near: boolean) => world(BOARD.at, (m, ctx) => { const g = ctx.ground.base(...BOARD.at), B = 12.8, H = 6; m.push().move(BOARD.at[0], g, BOARD.at[1]).turn(BOARD.turn)
  m.look(white).box(0, B, 0, 10.4, H, .3, ''); m.look(navy).box(0, B + .4, .3, 4.9, H - .3, .3, ''); m.look(frame); for (const x of [-3.6, 3.6]) { for (const [a, b] of [[-.6, -1.2], [.6, -1.2], [-.6, .1], [.6, .1]] as const) m.bar([x + a, -.5, b], [x + a, B + (b < 0 ? H * .8 : 0), b], .09, .09, 4); if (near) for (let y = 0; y < B - 1.4; y += 1.6) { m.bar([x - .6, y, .1], [x + .6, y + 1.6, .1], .035, .035, 4); m.bar([x + .6, y, -1.2], [x - .6, y + 1.6, -1.2], .035, .035, 4); m.bar([x - .6, y, -1.2], [x - .6, y + 1.6, .1], .035, .035, 4); m.bar([x + .6, y, .1], [x + .6, y + 1.6, -1.2], .035, .035, 4) } } m.box(0, B - .12, .7, 10.8, .1, 1.3, '')
  if (near) { for (const y of [.5, 1]) m.bar([-5.4, B + y - .1, 1.3], [5.4, B + y - .1, 1.3], .02, .02, 4); for (let x = -5.4; x <= 5.41; x += 1.35) m.bar([x, B - .1, 1.3], [x, B + .9, 1.3], .02, .02, 4); for (let x = -5; x < 5.4; x += 1.25) { m.bar([x, B - .2, .1], [x + 1.25, B - 1.1, .1], .03, .03, 4); m.bar([x, B - 1.1, .1], [x + 1.25, B - .2, .1], .03, .03, 4) } m.bar([-5.2, B - 1.1, .1], [5.2, B - 1.1, .1], .045, .045, 4); for (const x of [-1.6, 0, 1.6]) { m.bar([x, B + H, .2], [x, B + H + .45, 1.2], .025, .025, 4); m.look({ col: 0x222426, rough: .5 }).box(x, B + H + .3, 1.3, .34, .24, .2, ''); m.look(frame) }
    m.look({ col: 0xf2f3f0, rough: .4 }); words(m, 'BHEL', 0, B + 1.55, .62, 1.35, { w: .24, d: .1, mid: true }); const k = 3.5 / T.board.w; word(m, T.board, -1.75, B + 4.35 - (T.board.h / 2 - T.board.b) * k, .6, k * 1000, .05, 'front') }
  m.pop() })
export const each: Landmark[] = [
  { id: 'bhel-gate', name: 'Gate of BHEL Township', at: AT, r: 27, reach: 330, closeReach: 90, far: gate(false), near: gate(true), parts: [world(AT, (m, ctx) => { const y = rim(ctx, LAWN); striped(m, ctx, LAWN, y, true); m.look({ tex: TEX.lawn, col: 0xffffff, rough: .95 }).cap(LAWN, y - .3) })],
    solids: (s, ctx) => { const Y = floor(ctx); for (const x of COLUMNS) { const p = [[-.47, -.47], [.47, -.47], [.47, .47], [-.47, .47]].map(([a, b]) => on(x + a, b)); p.forEach((q, i) => s.addWall(...q, ...p[(i + 1) % 4], Y - 1, Y + MID)) } const b = [[-3.8, -4.6], [3.1, -4.6], [3.1, -1], [-3.8, -1]].map(([a, c]) => on(a, c)); b.forEach((q, i) => s.addWall(...q, ...b[(i + 1) % 4], Y - 1, Y + 3.6)); const y = rim(ctx, LAWN); LAWN.forEach((p, i) => { const q = LAWN[(i + 1) % LAWN.length]; s.addWall(p[0], p[1], q[0], q[1], y - 1.6, y + .7) }) } },
  { id: 'bhel-statue', name: 'Golden statue at the BHEL crossing', at: [RING.at[0], RING.at[1]], r: 15, reach: 300, closeReach: 60, far: world(RING.at, (m, ctx) => statue(m, ctx, false)), near: world(RING.at, (m, ctx) => { statue(m, ctx, true); const p = ringOf(40); striped(m, ctx, p, rim(ctx, p), true) }),
    solids: (s, ctx) => { const p = ringOf(24), y = rim(ctx, p); p.forEach((a, i) => { const b = p[(i + 1) % 24]; s.addWall(a[0], a[1], b[0], b[1], y - 1.6, y + .7) }) } },
  { id: 'bhel-board', name: 'Board of BHEL Township', at: BOARD.at, r: 7, reach: 330, far: board(false), near: board(true), solids: (s, ctx) => { const g = ctx.ground.base(...BOARD.at), c = Math.cos(BOARD.turn * Math.PI / 180) * 3.6, n = Math.sin(BOARD.turn * Math.PI / 180) * 3.6; for (const k of [-1, 1]) s.addCircle(BOARD.at[0] + c * k, BOARD.at[1] + n * k, .9, g - 1, g + 13) } },
]
export default each[0]
