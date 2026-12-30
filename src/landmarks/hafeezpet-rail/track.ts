// Broad gauge, 1.676 m (OpenStreetMap), on concrete sleepers in grey stone. guess: sleepers 0.6 m apart, as Indian Railways lays main lines (1,660 a kilometre).
import type { Mesher, V3 } from '../../core/mesh.ts'
import type { Solids } from '../../core/solids.ts'
import type { Ctx } from '../../core/types.ts'
import type { Point } from '../../areas/miyapur/geometry.ts'
import { TEX } from '../../core/texindex.ts'
import { inWorld, piece, rails, type Rail, type Stop } from './site.ts'

const bed = { tex: TEX.stone_rubble, col: 0x77736c, rough: .96, bump: .5, age: .3 }, sleeper = { tex: TEX.concrete, col: 0x8f8b81, rough: .92, age: .55 }
const web = { col: 0x53392b, rough: .88, age: .4 }, head = { col: 0xaaa9a5, metal: .65, rough: .28, age: .2 }
const HALF = .838 + .036, TOP = .19
/** Direction of a track at one of its points. */
export const way = (q: readonly Stop[], i: number): Point => { const a = q[Math.max(0, i - 1)], b = q[Math.min(q.length - 1, i + 1)], l = Math.hypot(b.x - a.x, b.z - a.z) || 1; return [(b.x - a.x) / l, (b.z - a.z) / l] }

/** Only corners where the line bends or its slope changes: a straight track needs few. */
function thin(q: Stop[]): Stop[] { const o = [q[0]]; let last = 0; for (let i = 1; i + 1 < q.length; i++) { const a = o[o.length - 1], b = q[i], c = q[i + 1], l = Math.hypot(b.x - a.x, b.z - a.z) || 1, n = Math.hypot(c.x - b.x, c.z - b.z) || 1; if (Math.abs((b.x - a.x) * (c.z - b.z) - (b.z - a.z) * (c.x - b.x)) / l / n > .006 || Math.abs((b.y - a.y) / l - (c.y - b.y) / n) > .004 || i - last >= 3) { o.push(b); last = i } } o.push(q[q.length - 1]); return o }
export function track(m: Mesher, ctx: { ground: Pick<Ctx['ground'], 'base'> }, q: Stop[], lift: number) {
  const g = ctx.ground, W = [-2.55, -1.62, 1.62, 2.55], k = 6 /* stones of 4 to 6 cm: the texture of the stone walls, a sixth of its size */, row = (i: number) => { const [x, z] = way(q, i), p = q[i]; return W.map((d, j): V3 => { const X = p.x - z * d, Z = p.z + x * d; return [X, j % 3 ? p.y - TOP - .012 + lift : Math.min(p.y - TOP - .1, g.base(X, Z) - .06), Z] }) }
  m.look(bed); let last = row(0); for (let i = 1; i < q.length; i++) { const r = row(i); for (let j = 0; j < 3; j++) m.quad(last[j], last[j + 1], r[j + 1], r[j], W[j] * k, q[i - 1].s * k, W[j + 1] * k, q[i].s * k); last = r }
  m.look(sleeper); for (let i = 1; i < q.length; i++) { const a = q[i - 1], b = q[i], L = b.s - a.s, x = (b.x - a.x) / L, z = (b.z - a.z) / L; for (let s = Math.ceil(a.s / .6) * .6; s < b.s; s += .6) { const f = (s - a.s) / L, P = (u: number, v: number): V3 => [a.x + (b.x - a.x) * f + x * u - z * v, a.y + (b.y - a.y) * f - TOP + .012 + lift, a.z + (b.z - a.z) * f + z * u + x * v]; m.quad(P(-.12, 1.37), P(.12, 1.37), P(.12, -1.37), P(-.12, -1.37)) } }
  const p = thin(q).map((s): V3 => [s.x, s.y, s.z]); for (const d of [-HALF, HALF]) { m.look(web).sweep(p, [[d - .075, -TOP], [d - .036, -.012], [d + .036, -.012], [d + .075, -TOP]], false); m.look(head).sweep(p, [[d - .036, 0], [d + .036, 0]], false) }
}
export const near = (at: Point, x0: number, x1: number, ids: string) => [...ids].map((id, n) => inWorld(at, (m, ctx) => { const t = rails(ctx.ground).find(t => t.id === id)!, q = piece(t, x0, x1); if (q.length) track(m, ctx, q, n * .003) }))
/** From afar: dark stone and two lines of steel. */
export const far = (at: Point, x0: number, x1: number, ids: string) => inWorld(at, (m, ctx) => { for (const id of ids) { const q = piece(rails(ctx.ground).find(t => t.id === id)!, x0, x1), p = q.filter((_, i) => i % 4 === 0 || i === q.length - 1).map((s): V3 => [s.x, s.y - .16, s.z]); if (p.length < 2) continue; m.look({ tex: TEX.concrete, col: 0x6f6961, rough: .95, age: .6 }).sweep(p, [[-1.4, 0], [1.4, 0]], false); m.look({ col: 0x8d8a85, metal: .5, rough: .4, age: .3 }); for (const d of [-HALF, HALF]) m.sweep(p, [[d - .04, .16], [d + .04, .16]], false) } })
/** The bank of stones stops a rider on the outer side of the outer tracks; between the tracks nobody rides. */
export function bank(s: Solids, ctx: Ctx, x0: number, x1: number, ids: string) {
  const all = rails(ctx.ground), beside = (t: Rail, x: number, z: number) => all.some(o => o !== t && o.p.some((b, i) => { if (!i) return false; const a = o.p[i - 1]; if (Math.max(a.x, b.x) < x - 9 || Math.min(a.x, b.x) > x + 9) return false; const dx = b.x - a.x, dz = b.z - a.z, f = Math.max(0, Math.min(1, ((x - a.x) * dx + (z - a.z) * dz) / (dx * dx + dz * dz || 1))); return Math.hypot(a.x + dx * f - x, a.z + dz * f - z) < 3.4 }))
  for (const id of ids) { const t = all.find(t => t.id === id)!, q = piece(t, x0, x1); for (let i = 2; i < q.length + 1; i += 2) { const a = q[i - 2], b = q[Math.min(i, q.length - 1)], l = Math.hypot(b.x - a.x, b.z - a.z); if (l < .5) continue; const x = (b.x - a.x) / l, z = (b.z - a.z) / l; for (const e of [-2.3, 2.3]) { if (beside(t, (a.x + b.x) / 2 - z * e, (a.z + b.z) / 2 + x * e)) continue; s.addWall(a.x - z * e, a.z + x * e, b.x - z * e, b.z + x * e, Math.min(a.y, b.y) - 1.2, Math.max(a.y, b.y) + .1) } } }
}
