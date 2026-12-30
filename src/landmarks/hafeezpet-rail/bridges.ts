// Two footbridges. The new one is 12 m wide (newspaper, May 2026); measured in a picture from the street of October 2026: top of its roof 11.9 m over the rails, a round roof in
// white and grey stripes of 1.7 m. Outlines of the stairs' roofs from above. guess: floor at 7 m, how the stairs turn, that its sides are open lattice above a parapet.
import type { Mesher, V3 } from '../../core/mesh.ts'
import type { Solids } from '../../core/solids.ts'
import type { Ctx } from '../../core/types.ts'
import { TEX } from '../../core/texindex.ts'
import { concrete, edgeAt, inWorld, oldBridge, paint, steel, world, type Side } from './site.ts'
import type { Point } from '../../areas/miyapur/geometry.ts'
import { floor } from './platforms.ts'

const U = -21.7, HALF = 6, V0 = -26.4, V1 = 26, STRIPE = 1.7, WHITE = 0xe4e0d4, GREY = 0xb4b1a8
/** Height of the rails that all heights of the bridge count from. */
export const rail = (ctx: Ctx) => (edgeAt(ctx, -1, U).y + edgeAt(ctx, 1, U).y) / 2 - .76
const FLOOR = 7, EAVE = 9.55, TOP = 11.9
/** Round roof between two lines, striped across. `a`, `b`: middle of its eaves at both ends; w: half its width; rise: height of the arc. */
export function vault(m: Mesher, a: V3, b: V3, w: number, rise: number, n = 8, stripe = STRIPE) {
  const L = Math.hypot(b[0] - a[0], b[2] - a[2]), dx = (b[0] - a[0]) / L, dz = (b[2] - a[2]) / L, k = Math.max(1, Math.round(L / stripe)), P = (s: number, j: number, d = 0): V3 => { const t = Math.PI * j / n, r = -Math.cos(t) * (w - d), h = Math.sin(t) * (rise - d); return [a[0] + dx * L * s - dz * r, a[1] + (b[1] - a[1]) * s + h, a[2] + dz * L * s + dx * r] }
  for (let i = 0; i < k; i++) { m.look({ tex: TEX.plaster_clean, col: i % 2 ? GREY : WHITE, rough: .55, age: .5 }); for (let j = 0; j < n; j++) m.quad(P((i + 1) / k, j), P(i / k, j), P(i / k, j + 1), P((i + 1) / k, j + 1)) }
  m.look({ tex: TEX.corrugated, col: 0xa9a79f, rough: .8, age: .4 }); for (let j = 0; j < n; j++) m.quad(P(0, j, .06), P(1, j, .06), P(1, j + 1, .06), P(0, j + 1, .06))
}
/** Stairs: side of the tracks, where they leave the bridge, how far their roof reaches, its near and far edge. */
const STAIRS = [[-1, U - HALF, -56, -26, -18], [-1, U + HALF, 16.5, -23.4, -17.4], [1, U - HALF, -54, 16.8, 25.4], [1, U + HALF, 13.3, 18.3, 24.1]] as const
export function far(m: Mesher, ctx: Ctx) {
  const y = rail(ctx); m.look({ tex: TEX.concrete, col: 0x8f959a, rough: .8, age: .5 }).box(U, y + FLOOR - .9, (V0 + V1) / 2, 2 * HALF, 1.9, V1 - V0, ''); vault(m, [U, y + EAVE, V0], [U, y + EAVE, V1], HALF + .3, TOP - EAVE, 6, 3.4)
  for (const [side, u0, u1, v0, v1] of STAIRS) { const v = (v0 + v1) / 2, d = Math.sign(u1 - u0), f = floor(ctx, side, u1).y; vault(m, [u0, y + 9.3, v], [u0 + d * 6, y + 9.3, v], (v1 - v0) / 2, 1.5, 4, 3.4); vault(m, [u0 + d * 6, y + 9.3, v], [u1, f + 2.9, v], (v1 - v0) / 2, 1.5, 4, 3.4) }
}
export function hall(m: Mesher, ctx: Ctx) {
  const y = rail(ctx), L = V1 - V0, mid = (V0 + V1) / 2; vault(m, [U, y + EAVE, V0], [U, y + EAVE, V1], HALF + .3, TOP - EAVE, 10)
  m.look({ ...concrete, col: 0x9ba0a2 }).box(U, y + FLOOR - .22, mid, 2 * HALF, .22, L, ''); m.look(paint(0x66727b, .45)); for (const s of [-1, 1]) for (const [h, t] of [[-.95, .3], [EAVE - FLOOR - .15, .22]] as const) m.box(U + s * HALF, y + FLOOR + h, mid, .3, t, L, ''); for (let v = V0 + .15; v < V1 + .1; v += (L - .3) / 16) m.box(U, y + FLOOR - .7, v, 2 * HALF, .42, .18, 't')
  // Sides: beams above and below, posts and diagonals between them, a parapet of sheet up to 1.2 m.
  const n = 16; for (const s of [-1, 1]) { const x = U + s * HALF; m.look(paint(0x6b7780, .45)); for (let i = 0; i <= n; i++) m.box(x, y + FLOOR - .7, V0 + .15 + (L - .3) * i / n, .2, EAVE - FLOOR + .7, .2, 'b'); for (let i = 0; i < n; i++) { const a = V0 + .15 + (L - .3) * i / n, b = a + (L - .3) / n; m.bar([x, y + FLOOR + (i % 2 ? 1.2 : 2.3), a], [x, y + FLOOR + (i % 2 ? 2.3 : 1.2), b], .05, .05, 5) } m.look({ tex: TEX.corrugated, col: 0xd9d2bb, rough: .7, age: .5 }); for (const e of [-.06, .06]) if (e > 0) m.quad([x + e, y + FLOOR, V1], [x + e, y + FLOOR, V0], [x + e, y + FLOOR + 1.2, V0], [x + e, y + FLOOR + 1.2, V1]); else m.quad([x + e, y + FLOOR, V0], [x + e, y + FLOOR, V1], [x + e, y + FLOOR + 1.2, V1], [x + e, y + FLOOR + 1.2, V0]) }
  // Both ends are glazed under the arc.
  for (const [v, d] of [[V0, -1], [V1, 1]] as const) { m.push().move(U, y + FLOOR, v).turn(d > 0 ? 0 : 180); m.glass(0x9fb2b8, .45, .5, 3); m.quad([-HALF, 0, .02], [HALF, 0, .02], [HALF, EAVE - FLOOR, .02], [-HALF, EAVE - FLOOR, .02], 0, 0, 6, 1); m.look({ tex: TEX.corrugated, col: 0xcfcabb, rough: .7, age: .5 }); const c = m.v(0, EAVE - FLOOR, .02, 0, 0, 1, 0, 0); let last = -1; for (let j = 0; j <= 10; j++) { const t = Math.PI * j / 10, k = m.v(Math.cos(t) * HALF, EAVE - FLOOR + Math.sin(t) * (TOP - EAVE), .02, 0, 0, 1, Math.cos(t) * HALF, Math.sin(t) * 2); if (last >= 0) m.tri(c, last, k); last = k } m.pop() }
  m.look({ col: 0xf4f1e4, glow: .8, rough: .5 }); for (let v = V0 + 4; v < V1; v += 7) for (const s of [-1, 1]) m.box(U + s * 3, y + EAVE + 1.2, v, .1, .06, 1.2, 't')
}
/** Pairs of round columns, four rows across the station: on the platforms and behind them, never between the tracks. */
const COLUMNS = [-24.8, -15, 14.6, 24.4]
export function legs(m: Mesher, ctx: Ctx) {
  const y = rail(ctx); for (const v of COLUMNS) { const f = floor(ctx, v < 0 ? -1 : 1, U).y; for (const s of [-1, 1]) { m.look({ ...concrete, col: 0xb1ada4 }).bar([U + s * 4.4, f - .1, v], [U + s * 4.4, y + FLOOR - 1.3, v], .38, .38, 14) } m.look({ ...concrete, col: 0xaaa69d }).box(U, y + FLOOR - 1.45, v, 2 * HALF, .6, .9, '') }
}
export function stairs(m: Mesher, ctx: Ctx, k: number) {
  const [side, u0, u1, v0, v1] = STAIRS[k], y = rail(ctx), d = Math.sign(u1 - u0), v = (v0 + v1) / 2, w = (v1 - v0) / 2 - .7, foot = u1 - d * 3.2, f = floor(ctx, side, foot).y, head = u0 + d * 3.5, H = y + FLOOR - f, run = Math.abs(foot - head), n = Math.round(H / .16), land = 1.6, step = (run - land) / (n - 1)
  // A flight to a landing half way, a second one to the platform.
  m.look({ tex: TEX.granite_clad, col: 0x9a948b, rough: .6, age: .5 }); m.box((u0 + head) / 2, y + FLOOR - .25, v, Math.abs(head - u0), .25, 2 * w, ''); let u = head, h = H; const P: Point[] = [[head, H]]
  for (let i = 0; i < n; i++) { h -= H / n; const l = i === n >> 1 ? land : step; if (i < n - 1) { m.box(u + d * l / 2, f + h - .03, v, l, .03 + H / n * 0, 2 * w, 'b'); const x = u; if (d > 0) m.quad([x, f + h, v + w], [x, f + h, v - w], [x, f + h + H / n, v - w], [x, f + h + H / n, v + w]); else m.quad([x, f + h, v - w], [x, f + h, v + w], [x, f + h + H / n, v + w], [x, f + h + H / n, v - w]); u += d * l; if (i === (n >> 1) - 1 || i === n >> 1) P.push([u, h]) } } P.push([u, 0])
  for (const s of [-1, 1]) for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i]; m.look({ ...concrete, col: 0xa8a49b }).bar([a[0], f + a[1] - .22, v + s * w], [b[0], f + b[1] - .22, v + s * w], .16, .16, 4); m.look(steel); m.bar([a[0], f + a[1] + 1, v + s * w], [b[0], f + b[1] + 1, v + s * w], .03, .03, 6); const c = Math.max(1, Math.round(Math.abs(b[0] - a[0]) / 1.6)); for (let j = 0; j <= c; j++) { const q = j / c, x = a[0] + (b[0] - a[0]) * q, z = f + a[1] + (b[1] - a[1]) * q; m.bar([x, z - .2, v + s * w], [x, z + 1, v + s * w], .022, .022, 4) } }
  const roofY = (x: number) => { const t = Math.max(0, Math.min(1, (Math.abs(x - u0) - 6) / (Math.abs(u1 - u0) - 6))); return y + 9.3 + (f + 2.9 - y - 9.3) * t }
  vault(m, [u0, y + 9.3, v], [u0 + d * 6, y + 9.3, v], (v1 - v0) / 2, 1.5, 7); vault(m, [u0 + d * 6, y + 9.3, v], [u1, f + 2.9, v], (v1 - v0) / 2, 1.5, 7)
  m.look(paint(0x6b7780, .45)); for (let x = Math.abs(u1 - u0) - .5; x > 2; x -= 5) for (const s of [-1, 1]) { const X = u0 + d * x, t = roofY(X); m.bar([X, f, v + s * (w + .45)], [X, t + .1, v + s * (w + .45)], .1, .1, 8); if (s > 0) m.box(X, t - .05, v, .14, .16, v1 - v0, '') }
}
/** The old footbridge got a round roof of light blue-grey sheet; its floor and stairs are the map's (OpenStreetMap). */
export const tube = (at: Point, fine: boolean) => inWorld(at, m => { const p = oldBridge.filter((_, i) => fine || i % 3 === 0 || i === oldBridge.length - 1).map(([x, y, z]): V3 => [x, y, z]), n = fine ? 9 : 5, arc = (r: number) => Array.from({ length: n + 1 }, (_, j) => { const t = Math.PI * (j / n * 1.3 - .15); return [-Math.cos(t) * r, 1.75 + Math.sin(t) * r * .95] as [number, number] }); m.look({ tex: TEX.corrugated, col: 0xa9bccb, rough: .6, metal: .15, age: .5 }).sweep(p, arc(1.32), false); if (fine) { m.look({ tex: TEX.corrugated, col: 0x8fa0ad, rough: .7, age: .5 }).sweep([...p].reverse(), arc(1.29), false); m.look(paint(0x5d7d99, .5)); for (const q of p) for (const s of [-1, 1]) { const i = p.indexOf(q), a = p[Math.max(0, i - 1)], b = p[Math.min(p.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[2] - a[2]), x = q[0] - (b[2] - a[2]) / l * s * 1.18, z = q[2] + (b[0] - a[0]) / l * s * 1.18; m.bar([x, q[1], z], [x, q[1] + 1.5, z], .035, .035, 5) } } })
export function solids(s: Solids, ctx: Ctx) { for (const v of COLUMNS) { const f = floor(ctx, v < 0 ? -1 : 1, U).y; for (const e of [-4.4, 4.4]) s.addCircle(...world([U + e, v]), .42, f - 2, f + 6) } for (const [side, u0, u1, v0, v1] of STAIRS) { const f = floor(ctx, side, u1).y; for (const v of [v0 + .3, v1 - .3]) s.addWall(...world([u0, v]), ...world([u1, v]), f - .2, f + 3) } }
export type { Side }
