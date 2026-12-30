// The overhead line, 25 kV (OpenStreetMap): galvanised lattice portals over all tracks at the station, single masts beside the two tracks beyond it.
import type { Mesher, V3 } from '../../core/mesh.ts'
import type { Ctx } from '../../core/types.ts'
import type { Solids } from '../../core/solids.ts'
import type { Point } from '../../areas/miyapur/geometry.ts'
import { block, inStation, inWorld, on, piece, rails, steel, world, type Stop } from './site.ts'

/** Along the station, from the picture from above. */
export const PORTALS = [-267.7, -225.7, -97, -33.3, 37.6, 106.1, 157.1, 225.6, 297.2, 368.3, 431.4, 498.4, 547.7]
/** guess: the feet stand 2.55 m beside the outer tracks. */
const FOOT = 2.55, BEAM = 7.4
export const wire = { col: 0x4a4643, rough: .6, metal: .4 }
const span = (ctx: Ctx, u: number) => { const q = rails(ctx.ground).filter(t => t.id !== 's').map(t => on(t, u)).filter((s): s is Stop => !!s).sort((a, b) => a.v - b.v); return { a: q[0], b: q[q.length - 1], all: q } }
/** Under the flyover the wires come down: its beams end about 5.8 m over the rails. */
const under = (u: number) => Math.max(0, 1 - Math.max(0, Math.abs(u + 181) - 14) / 45)
const contact = (u: number) => 5.4 - .4 * under(u), carrier = (u: number, k: number) => (contact(u) + 1.25 - .55 * (1 - (2 * k - 1) ** 2)) * (1 - under(u)) + 5.3 * under(u)

export function post(m: Mesher, u: number, g: number, v: number, h: number) { m.look(block).box(u, g - .4, v, .85, .75, .85); m.look(steel); for (const s of [-.15, .15]) m.box(u, g + .3, v + s, .2, h - g - .3, .07, 'b'); const n = Math.round((h - g) / .75); for (let i = 0; i < n; i++) { const a = g + .4 + (h - g - .5) * i / n, b = g + .4 + (h - g - .5) * (i + 1) / n, s = i % 2 ? .12 : -.12; m.bar([u, a, v + s], [u, b, v - s], .02, .02, 3) } }
function portal(m: Mesher, ctx: Ctx, u: number) {
  const { a, b, all } = span(ctx, u), v0 = a.v - FOOT, v1 = b.v + FOOT, top = Math.max(a.y, b.y) + BEAM, L = v1 - v0
  post(m, u, a.y - .3, v0, top + .35); post(m, u, b.y - .3, v1, top + .35)
  m.look(steel); for (const y of [top - .3, top + .3]) for (const d of [-.16, .16]) m.box(u + d, y, (v0 + v1) / 2, .06, .06, L, 'ns')
  const n = Math.round(L / .9); for (let k = 0; k < n; k++) { const p = v0 + L * k / n, q = v0 + L * (k + 1) / n; m.bar([u, k % 2 ? top + .3 : top - .3, p], [u, k % 2 ? top - .3 : top + .3, q], .02, .02, 3) }
  for (const s of all) arm(m, u, s.y, s.v, 1.5, top - .3)
}
/** Drop post with its bracket and insulator over one track. */
export function arm(m: Mesher, u: number, y: number, v: number, out: number, top: number) { const w = v + out; m.look(steel).box(u, y + 5.3, w, .09, top - y - 5.3, .09, ''); m.bar([u, y + 6.65, w], [u, y + 6.65, v], .025, .025, 4); m.bar([u, y + 5.5, w], [u, y + 6.6, v + .1], .025, .025, 4); m.bar([u, y + 5.75, w - .3 * Math.sign(out)], [u, y + 5.4, v], .015, .015, 3); m.look({ col: 0x6a3b2a, rough: .35, age: .2 }); m.bar([u, y + 6.65, w - .12 * Math.sign(out)], [u, y + 6.65, w - .5 * Math.sign(out)], .06, .06, 6) }
export const portals = (at: Point, from: number, to: number) => inStation(at, (m, ctx) => { for (const u of PORTALS.slice(from, to)) portal(m, ctx, u) })
export const portalsFar = (at: Point) => inStation(at, (m, ctx) => { m.look(steel); for (const u of PORTALS) { const { a, b } = span(ctx, u), v0 = a.v - FOOT, v1 = b.v + FOOT, t = a.y + BEAM; m.box(u, t - .3, (v0 + v1) / 2, .2, .5, v1 - v0); for (const v of [v0, v1]) m.box(u, a.y - .4, v, .25, BEAM + .5, .25) } })
/** Contact wire, the wire that carries it, and the thin ones between them. */
export const wires = (at: Point, x0: number, x1: number, ids: string) => inWorld(at, (m, ctx) => {
  m.look(wire); for (const id of ids) { const t = rails(ctx.ground).find(t => t.id === id)!, e = piece(t, x0, x1); if (!e.length) continue
    const lo = e[0].u, hi = e[e.length - 1].u, cut = [lo, ...stands.filter(u => u > lo + 1 && u < hi - 1), hi]
    for (let i = 1; i < cut.length; i++) { const L = cut[i] - cut[i - 1], n = Math.max(2, Math.round(L / 10)); let a = on(t, cut[i - 1])!; for (let k = 1; k <= n; k++) { const u = cut[i - 1] + L * k / n, b = on(t, Math.min(u, hi))!, A: V3 = [a.x, a.y + contact(a.u), a.z], B: V3 = [b.x, b.y + contact(b.u), b.z], C: V3 = [a.x, a.y + carrier(a.u, (k - 1) / n), a.z], D: V3 = [b.x, b.y + carrier(b.u, k / n), b.z]; m.bar(A, B, .012, .012, 3); m.bar(C, D, .012, .012, 3); if (k < n) m.bar(B, D, .007, .007, 3); a = b } } }
})
/** Masts in pairs on the open line, one on the outer side of each track. guess: 58 m apart, measured are 56 to 60. */
const WEST = Array.from({ length: 9 }, (_, i) => -326 - 58 * i), EAST = Array.from({ length: 6 }, (_, i) => 606 + 58 * i)
export const stands = [...WEST, ...PORTALS, ...EAST].sort((a, b) => a - b)
const pair = (ctx: Ctx, u: number) => { const R = rails(ctx.ground).filter(t => t.id !== 's'), q = R.map(t => on(t, u)).filter((s): s is Stop => !!s).sort((a, b) => a.v - b.v); return q.length > 1 ? [[q[0], -1], [q[q.length - 1], 1]] as [Stop, number][] : [] }
export const masts = (at: Point, west: boolean) => inStation(at, (m, ctx) => { for (const u of west ? WEST : EAST) for (const [s, d] of pair(ctx, u)) { post(m, u, s.y - .3, s.v + d * 2.9, s.y + 7.5); arm(m, u, s.y, s.v, d * 2.75, s.y + 6.9) } })
export const feet = (s: Solids, ctx: Ctx) => { for (const u of PORTALS) { const { a, b } = span(ctx, u); for (const [q, v] of [[a, a.v - FOOT], [b, b.v + FOOT]] as const) s.addCircle(...world([u, v]), .42, q.y - 1, q.y + 7) } }
export const mastFeet = (s: Solids, ctx: Ctx, west: boolean) => { for (const u of west ? WEST : EAST) for (const [q, d] of pair(ctx, u)) s.addCircle(...world([u, q.v + d * 2.9]), .42, q.y - 1, q.y + 7) }
