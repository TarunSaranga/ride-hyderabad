// What stands round the platforms of Begumpet: the old station building with its hipped roof of tiles, the newer rooms east of it with the porch, lifts and roof of the foot bridge of 2025.
// Known: roof of the old building from street photos taken on the flyover beside it (Mapillary, 16 September 2019 and 15 June 2025), where rooms stand and how high from the height map of mid 2023, the foot bridge
// from OpenStreetMap. guess: walls, doors, colours of the newer rooms, everything on the side of the porch. No open photo of the redeveloped front is known.
import type { Mesher, V3 } from '../../core/mesh.ts'
import type { Ctx } from '../../core/types.ts'
import type { Solids } from '../../core/solids.ts'
import { TEX } from '../../core/texindex.ts'
import { word } from '../metro-stations/boards.ts'
import { steel } from '../rail.ts'
import type { Names } from '../rail-station.ts'
import { SITE as S, BRIDGE } from './site.ts'

const cream = { tex: TEX.plaster_clean, col: 0xe9dfca, rough: .85, age: .35 }, white = { tex: TEX.plaster_clean, col: 0xeceae3, rough: .8, age: .3 }, brown = { tex: TEX.ceramic_tile, col: 0x8a4a33, rough: .6, age: .3 }
const tiles = { tex: TEX.corrugated, col: 0xb39a83, rough: .85, age: .6 }, ridge = { col: 0x9a4b35, rough: .8, age: .5 }, dark = { col: 0x2a2622, rough: .6 }, sheet = { tex: TEX.corrugated, col: 0xb9c3c6, rough: .5, metal: .3, age: .35 }
/** Frame of a platform at `s`: x along it, -z away from the tracks (platform 0). */
const at = (m: Mesher, k: number, s: number, w: number, f: () => void) => { const p = S.at(k, s); m.push().move(p.x + p.dx * w, p.y, p.z + p.dz * w).turn(p.turn); f(); m.pop() }
const OLD = { s: 148, w: 8, long: 32, deep: 7.6, over: 1.5, eaves: 4.1, top: 8 } as const
/** Newer rooms: from, to, front and back behind the edge, height over the floor. */
const ROOMS = [[172, 208, 11.6, 18.4, 5.6], [209, 252, 11.4, 16.4, 4.2], [253, 298, 11.4, 16, 4.2]] as const

function old(m: Mesher, far: boolean) {
  const { long, deep, over, eaves, top } = OLD, a = long / 2 + over, b = deep / 2 + over, r = a - b * 1.05
  at(m, 0, OLD.s, OLD.w, () => {
    m.look(cream).box(0, -2, 0, long, eaves + 2.1, deep, 'tb')
    m.look(tiles); const N: V3 = [-r, top, 0], E: V3 = [r, top, 0], P = (x: number, z: number): V3 => [x, eaves, z]
    m.quad(P(-a, b), P(a, b), E, N).quad(P(a, -b), P(-a, -b), N, E); m.quad(P(a, b), P(a, -b), E, E).quad(P(-a, -b), P(-a, b), N, N)
    if (far) return
    m.look(dark).quad(P(-a, -b), P(a, -b), P(a, b), P(-a, b)); m.look(ridge).bar(N, E, .13, .13, 5); for (const [x, z] of [[-a, -b], [-a, b], [a, -b], [a, b]]) m.bar(P(x, z), x < 0 ? N : E, .12, .12, 5)
    for (const z of [-1, 1]) for (let i = 0; i < 7; i++) { const x = -13.2 + i * 4.4, door = i % 3 === 1; m.look({ col: 0x5b3a28, rough: .6 }).box(x, door ? 0 : .95, z * deep / 2, door ? 1.5 : 1.7, door ? 2.5 : 1.5, .12, 'b'); m.look(white).box(x, door ? 2.5 : 2.45, z * (deep / 2 + .04), 2, .14, .24, '') }
    m.look(ridge).box(0, 0, 0, long + .06, .5, deep + .06, 'tb')
  })
}
function rooms(m: Mesher, far: boolean, N?: Names) {
  for (const [s0, s1, w0, w1, h] of ROOMS) at(m, 0, (s0 + s1) / 2, (w0 + w1) / 2, () => {
    const L = s1 - s0, D = w1 - w0; m.look(white).box(0, -2, 0, L, h + 2, D); m.look(brown).box(0, h, 0, L + .5, .7, D + .5, 't'); m.look({ tex: TEX.concrete, col: 0xaaa69c, rough: .9, age: .6 }).box(0, h, 0, L + .4, .5, D + .4, 'nsewb'); if (far) return
    for (const z of [-1, 1]) for (let i = 0, n = Math.round(L / 4.4); i < n; i++) { const x = (i + .5) * L / n - L / 2, door = i % 4 === 2; m.look(dark).box(x, door ? 0 : 1, z * D / 2, door ? 1.8 : 2, door ? 2.4 : 1.3, .1, 'b'); m.look(steel).box(x, door ? 2.4 : 2.3, z * (D / 2 + .02), 2.2, .1, .16, '') }
  })
  // The porch towards the forecourt, on four columns, with the name over it
  at(m, 0, 190, 18.4, () => { const g = -1.5; m.look(brown); for (const x of [-8, -2.8, 2.8, 8]) m.box(x, g, -5.4, .7, 5.3 - g, .7, 'tb'); m.look(white).box(0, 5, -3.1, 18, .9, 6.2, ''); m.look({ tex: TEX.concrete, col: 0xaaa69c, rough: .9 }).box(0, 5.9, -3.1, 18.4, .1, 6.6, '')
    m.look(brown).box(0, 6.25, -5.6, 9.5, 1.9, .5, 'b'); if (!N) return
    m.push().move(0, 0, -5.86).turn(180); m.look({ col: 0xf1ead8, rough: .5, age: .15 }); for (const [k, x, em] of [['te', -3.05, .5], ['en', 0, .5], ['hi', 3.05, .5]] as const) { const w = N[k], z = em / 1000; word(m, w, x - w.w * z / 2, 7.0, .02, em, 0, 'front') } m.pop()
    m.look({ tex: TEX.footpath_tile, col: 0xaaa49a, rough: .9 }); for (let i = 0; i < 4; i++) m.box(0, g + i * .37, -6.4 + i * .4, 17, .37, .8 + (3 - i) * .01, 'b') })
}
/** Lift shafts at the two ends of the foot bridge, the last metres of the bridge to them, and its roof. */
const LIFTS = [{ k: 0, s: 330, w: 14.9 }, { k: 1, s: 350, w: 9.6 }] as const
function bridge(m: Mesher, far: boolean) {
  const E = S.bridge!.ends.map(e => { const p = S.at(e.k, e.s); return { x: p.x + p.dx * e.w, z: p.z + p.dz * e.w, dx: p.dx, dz: p.dz } }), y = BRIDGE.floor, w = 5.6, turn = Math.atan2(E[1].z - E[0].z, E[1].x - E[0].x) * 180 / Math.PI, L = Math.hypot(E[1].x - E[0].x, E[1].z - E[0].z)
  m.push().move(E[0].x, y, E[0].z).turn(turn); const a = -w / 2 - .6, b = L + w / 2 + .6, h = w / 2 + .5, V = (x: number, z: number, u: number): V3 => [x, u, z]
  m.look(sheet).quad(V(a, h, 3), V(b, h, 3), V(b, 0, 3.7), V(a, 0, 3.7)).quad(V(b, -h, 3), V(a, -h, 3), V(a, 0, 3.7), V(b, 0, 3.7)); m.look({ ...sheet, col: 0x8f979a }).quad(V(b, h, 2.96), V(a, h, 2.96), V(a, 0, 3.66), V(b, 0, 3.66)).quad(V(a, -h, 2.96), V(b, -h, 2.96), V(b, 0, 3.66), V(a, 0, 3.66))
  if (!far) { m.look(steel); for (let i = 0, n = Math.round((b - a) / 5); i <= n; i++) { const x = a + .5 + (b - a - 1) * i / n; for (const z of [-1, 1]) m.bar(V(x, z * (w / 2 - .1), 0), V(x, z * (w / 2 - .1), 3.1), .07, .07, 6); m.bar(V(x, -h + .1, 3), V(x, 0, 3.6), .05, .05, 5); m.bar(V(x, 0, 3.6), V(x, h - .1, 3), .05, .05, 5) } }
  m.pop()
  LIFTS.forEach((l, i) => { const p = S.at(l.k, l.s), x = p.x + p.dx * l.w, z = p.z + p.dz * l.w, H = y - p.y + 3.3, e = E[i]
    m.push().move(x, p.y, z).turn(p.turn); m.look({ tex: TEX.acp_panel, col: 0x9fb4bd, rough: .35, metal: .2, age: .2 }).box(0, -1.6, 0, 2.7, H + 1.6, 2.7); m.look({ tex: TEX.acp_panel, col: 0x4d5a63, rough: .5 }).box(0, H, 0, 3, .35, 3, '')
    if (!far) { m.look({ col: 0x20262b, rough: .2, metal: .5 }); m.box(-1.36, .05, 0, .05, 2.1, 1.2, 'e'); m.box(-1.36, y - p.y + .05, 0, .05, 2.1, 1.2, 'e') } m.pop()
    // from the corner of the bridge to the door of the lift
    const c = Math.cos(p.turn * Math.PI / 180), s = Math.sin(p.turn * Math.PI / 180), at = [e.x, e.z] as const, u = (x - at[0]) * c + (z - at[1]) * s, v = -(x - at[0]) * s + (z - at[1]) * c, sg = Math.sign(v), v1 = v + sg * 1.35, v0 = sg * 2.6
    m.push().move(e.x, y, e.z).turn(p.turn); m.look({ tex: TEX.concrete, col: 0xa19c92, rough: .9, age: .4 })
    if (Math.abs(v1) > 2.9) m.box(0, -.3, (v0 + v1) / 2, 5.6, .3, Math.abs(v1 - v0), ''); const u0 = 2.7, u1 = u - 1.35; if (u1 > u0) m.box((u0 + u1) / 2, -.3, v, u1 - u0, .3, 2.7, '')
    m.look(sheet).box((u1 - 2.7) / 2, 3, v, u1 + 2.7 + 1, .08, 3, ''); m.look(steel); for (const q of [-1, 1]) if (u1 > u0) m.box((u0 + u1) / 2, 0, v + q * 1.33, u1 - u0, 1.2, .05, far ? '' : 'b'); m.pop() })
}
export const far = (m: Mesher) => { old(m, true); rooms(m, true); bridge(m, true) }
export const near = (N: Names) => [(m: Mesher) => old(m, false), (m: Mesher) => rooms(m, false, N), (m: Mesher) => bridge(m, false)]
export function solids(s: Solids, ctx: Ctx) {
  const box = (k: number, s0: number, s1: number, w0: number, w1: number, h: number) => { const p = S.at(k, (s0 + s1) / 2), c = Math.cos(p.turn * Math.PI / 180), n = Math.sin(p.turn * Math.PI / 180), X = p.x + p.dx * (w0 + w1) / 2, Z = p.z + p.dz * (w0 + w1) / 2, W = (u: number, v: number) => [X + u * c - v * n, Z + u * n + v * c] as const, a = (s1 - s0) / 2, b = (w1 - w0) / 2, y = Math.min(p.y, ctx.ground.base(X, Z)) - .5, Q = [W(-a, -b), W(a, -b), W(a, b), W(-a, b)]
    for (let i = 0; i < 4; i++) s.addWall(...Q[i], ...Q[(i + 1) % 4], y, p.y + h) }
  box(0, OLD.s - OLD.long / 2, OLD.s + OLD.long / 2, OLD.w - OLD.deep / 2, OLD.w + OLD.deep / 2, OLD.eaves); for (const r of ROOMS) box(0, r[0], r[1], r[2], r[3], r[4])
  for (const l of LIFTS) box(l.k, l.s - 1.35, l.s + 1.35, l.w - 1.35, l.w + 1.35, 9)
  const p = S.at(0, 190); for (const x of [-8, -2.8, 2.8, 8]) { const c = Math.cos(p.turn * Math.PI / 180), n = Math.sin(p.turn * Math.PI / 180), w = 18.4 + 5.4; s.addCircle(p.x + p.dx * w + x * c, p.z + p.dz * w + x * n, .4, p.y - 2, p.y + 5) }
}
