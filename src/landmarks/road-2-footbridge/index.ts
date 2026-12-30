// Foot bridge over Road No. 2 beside the PVR cinema (OpenStreetMap: "Cinemax Foot Over", way 913449488): a green lattice of tubes round the walkway, advertisements as high as the lattice on both faces with lamps on top,
// a white clad shaft with a stepped cap at the southern end. Read on Mapillary's street photos of July 2020 and May 2022; the walkway itself, its rails and its stairs are the bridge that the map gives the game.
// guess: all measures (+-0.5 m), taken from the photos with the 26 m between the ends as the scale; the pictures on the boards are the game's own. Facts: docs/research/landmarks/road-2-footbridge.json
import type { Landmark } from '..'
import type { Look, Mesher, V3 } from '../../core/mesh'
import type { Ctx } from '../../core/types'
import { BUCKET, PATTERN } from '../../core/mesh'
import { TEX } from '../../core/texindex'
import { panel } from '../metro-stations/boards'

/** Northern end of the walkway; z runs along it to the south, x across it to the east. */
const AT: [number, number] = [4751.1, 1573.8], TURN = -22.21, U = [0.378, 0.9258] as const, FLOOR = 41.2, HALF = 1.62, LOW = -0.75, HIGH = 2.55, TOP = 7.7, N0 = 1.2, N1 = 28.4
const GREEN: Look = { col: 0x1f827c, rough: 0.5, metal: 0.25, age: 0.45 }, WHITE: Look = { tex: TEX.plaster_clean, col: 0xd9dad6, rough: 0.5, age: 0.5 }, RED: Look = { tex: TEX.plaster_stained, col: 0xb4503c, rough: 0.8, age: 0.4 }
const w = (x: number, z: number): [number, number] => [AT[0] + U[1] * x + U[0] * z, AT[1] - U[0] * x + U[1] * z], g = (c: Ctx, x: number, z: number) => c.ground.base(...w(x, z)), lerp = (a: number, b: number, t: number) => a + (b - a) * t
/** Where columns stand: at both kerbs and in the divider. */
const FEET = [2.6, 4.7, 16, 26.9]
const TOWER: [number, number] = [1.6, 28.3]
const steel = (far: boolean) => (m: Mesher, ctx: Ctx) => {
  m.look(GREEN); const n = 11, Z = (i: number) => lerp(N0, N1, i / n), tube = (a: V3, b: V3, r: number) => m.bar(a, b, r, r, far ? 3 : 6)
  for (const x of [-HALF, HALF]) {
    for (const y of far ? [LOW, HIGH] : [LOW, 0.05, 1.15, HIGH]) tube([x, y, N0], [x, y, N1], y === LOW || y === HIGH ? 0.09 : 0.055)
    if (!far) for (let i = 0; i <= n; i++) { tube([x, LOW, Z(i)], [x, HIGH, Z(i)], 0.06); if (i < n) { tube([x, i % 2 ? HIGH : 0.05, Z(i)], [x, i % 2 ? 0.05 : HIGH, Z(i + 1)], 0.05); tube([x, LOW, Z(i)], [x, 0.05, Z(i + 0.5)], 0.045); tube([x, 0.05, Z(i + 0.5)], [x, LOW, Z(i + 1)], 0.045) } }
  }
  if (!far) for (let i = 0; i <= n; i++) { tube([-HALF, LOW, Z(i)], [HALF, LOW, Z(i)], 0.05); tube([-HALF, HIGH, Z(i)], [HALF, HIGH, Z(i)], 0.05); if (i < n) tube([-HALF, LOW, Z(i)], [HALF, LOW, Z(i + 1)], 0.04) }
  for (const z of FEET) for (const x of [-HALF, HALF]) { const b = g(ctx, x, z) - FLOOR - 0.4; m.look(GREEN); tube([x, b, z], [x, LOW, z], 0.16) }
  if (far) return
  // braced foot at the northern kerb
  for (const x of [-HALF, HALF]) { const b = g(ctx, x, 3.6) - FLOOR + 0.3; m.look(GREEN); for (let i = 0; i < 3; i++) { const y0 = lerp(b, LOW, i / 3), y1 = lerp(b, LOW, (i + 1) / 3); tube([x, y0, FEET[0]], [x, y1, FEET[1]], 0.05); tube([x, y1, FEET[0]], [x, y1, FEET[1]], 0.05) } }
  { const b = g(ctx, 0, 3.6) - FLOOR; m.look(RED); m.box(0, b - 0.4, 3.6, 4.4, 1.0, 3.1, 'b') }
}
const boards = (far: boolean) => (m: Mesher) => {
  const L = N1 - N0 - 1, mid = (N0 + N1) / 2
  if (far) { for (const [x, col] of [[-HALF - 0.2, 0x2a78b8], [HALF + 0.2, 0xe9e6dd]] as const) { m.look({ col, rough: 0.5, age: 0.2 }); m.box(x, HIGH + 0.1, mid, 0.2, TOP - HIGH, L, 'b') } return }
  for (const [turn, k] of [[-90, 0], [90, 1]] as const) { m.push().move(0, 0, mid).turn(-turn); for (let i = 0; i < 2; i++) panel(m, (i - 0.5) * L / 2, HIGH + 0.12, HALF + 0.12, L / 2 - 0.02, TOP - HIGH, 2 + k * 3 + i, 0.3)
    // frame behind the boards, lamps on arms before them
    m.look({ col: 0x6f7678, rough: 0.6, metal: 0.4, age: 0.5 }); for (let i = 0; i <= 11; i++) { const x = lerp(-L / 2 + 0.3, L / 2 - 0.3, i / 11); m.bar([x, HIGH, HALF], [x, TOP + 0.1, HALF], 0.045, 0.045, 5); m.bar([x, TOP, HALF], [x + 0.25, TOP + 0.55, HALF + 1.1], 0.022, 0.022, 4); m.box(x + 0.25, TOP + 0.48, HALF + 1.15, 0.3, 0.1, 0.18, '') }
    for (const y of [HIGH + 0.4, (HIGH + TOP) / 2, TOP - 0.2]) m.bar([-L / 2, y, HALF], [L / 2, y, HALF], 0.03, 0.03, 4); m.pop() }
}
const shaft = (far: boolean) => (m: Mesher, ctx: Ctx) => {
  const [x, z] = TOWER, b = g(ctx, x, z) - FLOOR - 0.5, top = TOP - 0.4; m.look(RED); m.box(x, b, z, 2.7, 1.5, 2.7, 'b'); m.look(WHITE); m.box(x, b + 1.5, z, 1.9, top - b - 1.5, 1.9, 'b')
  for (let i = 0; i < (far ? 1 : 4); i++) m.box(x, top + i * 0.62, z, 2.2 + i * 0.16, far ? 2.5 : 0.5, 2.2 + i * 0.16, ''); if (far) return
  m.look({ ...WHITE, col: 0x9da09d }); for (let y = b + 2.6; y < top; y += 1.15) m.box(x, y, z, 1.93, 0.05, 1.93, 'tb'); for (let i = 0; i < 4; i++) m.box(x, top + i * 0.62 - 0.12, z, 1.95, 0.12, 1.95, 'tb')
  m.look(WHITE); const y = top + 2.4, r = 1.35; for (const k of [0, 90, 180, 270]) { m.push().move(x, 0, z).turn(k); m.quad([-r, y, r], [r, y, r], [0.02, y + 0.75, 0.02], [-0.02, y + 0.75, 0.02]); m.pop() }
}
/** Shade net under the lattice, as on the photo of July 2020: closed floor below the walkway. */
const under = (m: Mesher) => { m.look({ tex: PATTERN.mesh, pitch: 0.4, fill: 0.22, col: 0x1f827c, rough: 0.6, metal: 0.2 }, BUCKET.CUT); for (const x of [-HALF, HALF]) { m.quad([x, 0.1, N0], [x, 0.1, N1], [x, 1.1, N1], [x, 1.1, N0]); m.quad([x, 0.1, N1], [x, 0.1, N0], [x, 1.1, N0], [x, 1.1, N1]) } }
const inFrame = (...f: ((m: Mesher, c: Ctx) => void)[]) => (m: Mesher, ctx: Ctx, y0: number) => { m.push().move(0, FLOOR - y0, 0).turn(TURN); for (const p of f) p(m, ctx); m.pop() }
const bridge: Landmark = {
  id: 'road-2-footbridge', name: 'Road No. 2 foot bridge', at: AT, r: 32, reach: 330, near: inFrame(steel(false), under), parts: [inFrame(boards(false)), inFrame(shaft(false))], far: inFrame(steel(true), boards(true), shaft(true)),
  solids(s, c) { const post = (x: number, z: number, r: number, h: number) => { const b = g(c, x, z), P = [w(x - r, z - r), w(x + r, z - r), w(x + r, z + r), w(x - r, z + r)]; P.forEach((p, i) => s.addWall(...p, ...P[(i + 1) % 4], b - 1, b + h)) }; for (const z of FEET) for (const x of [-HALF, HALF]) post(x, z, 0.17, 5); post(...TOWER, 1.35, 12) }
}
export default bridge
