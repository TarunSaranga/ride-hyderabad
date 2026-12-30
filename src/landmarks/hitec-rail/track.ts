// Two electrified tracks. Rails, sleepers and stones are drawn as at Hafeezpet; over the roads under them they lie on slabs.
import type { Mesher, V3 } from '../../core/mesh.ts'
import type { Solids } from '../../core/solids.ts'
import type { Ctx } from '../../core/types.ts'
import { TEX } from '../../core/texindex.ts'
import { track, way } from '../hafeezpet-rail/track.ts'
import { arm, post, wire } from '../hafeezpet-rail/wires.ts'
import { concrete, gap, inWorld, nearest, on, OVER, piece, RAILS, steel, UNDER, type Point, type Rail, type Stop } from './site.ts'

const TOP = .19
/** The ground beside the stones; over a road under the tracks there is none, so they end on the slab. */
const beside = (ctx: Ctx, t: Rail) => ({ ground: { base: (x: number, z: number) => gap(x, z) < 2.5 ? nearest(t, x, z).y - TOP - .3 : ctx.ground.base(x, z) } })
export const near = (at: Point, x0: number, x1: number) => RAILS.map((t, n) => inWorld(at, (m, ctx) => { const q = piece(t, x0, x1); if (q.length) track(m, beside(ctx, t), q, n * .003) }))
export const far = (at: Point, x0: number, x1: number) => inWorld(at, m => { for (const t of RAILS) { const q = piece(t, x0, x1), p = q.filter((_, i) => i % 4 === 0 || i === q.length - 1).map((s): V3 => [s.x, s.y - .16, s.z]); if (p.length < 2) continue; m.look({ tex: TEX.concrete, col: 0x6f6961, rough: .95, age: .6 }).sweep(p, [[-1.9, -.5], [-1.4, 0], [1.4, 0], [1.9, -.5]], false); m.look({ col: 0x8d8a85, metal: .5, rough: .4, age: .3 }); for (const d of [-.874, .874]) m.sweep(p, [[d - .04, .16], [d + .04, .16]], false) } })
/** Slab and low walls where a road passes under a track. guess: their form; the depth is what the free height of 5.5 m and 3.6 m leaves. */
export const slabs = (at: Point, x0: number, x1: number) => inWorld(at, m => { for (const [x, z, r] of UNDER) { if (x < x0 || x >= x1) continue; const t = RAILS.reduce((a, b) => Math.hypot(nearest(a, x, z).x - x, nearest(a, x, z).z - z) < Math.hypot(nearest(b, x, z).x - x, nearest(b, x, z).z - z) ? a : b), out = t.id === 'n' ? -1 : 1, s = nearest(t, x, z).s, q = piece(t, s - r - 1.2, s + r + 1.2, 's'), p = q.map((c): V3 => [c.x, c.y - TOP - .36, c.z])
  m.look({ ...concrete, col: 0xa39e94 }).sweep(p, [[-3, -.75], [-3, 0], [3, 0], [3, -.75]], true); m.look({ ...concrete, col: 0xb4afa4 }).sweep(p, [[out * 2.85 - .14, -.1], [out * 2.85 - .14, 1.35], [out * 2.85 + .14, 1.35], [out * 2.85 + .14, -.1]], true) } })

/** Masts in pairs, one on the outer side of each track; in the station both stand between the tracks (pictures of February 2025). guess: 56 m apart; none stands on a road or under a flyover. */
const clear = (p: Stop) => gap(p.x, p.z) > 6 && OVER.every(([x, z]) => Math.hypot(x - p.x, z - p.z) > 9)
export interface Mast { p: Stop; /** which side of the track, and the way it runs */ side: number; id: string; h: number }
const inside = (p: Stop) => p.u > -140 && p.u < 408 && Math.abs(p.v) < 40
export const MASTS: Mast[] = RAILS.flatMap(t => { const o: Mast[] = [], L = t.p[t.p.length - 1].s; for (let s = 20; s < L - 5; s += 56) { let q = s; while (!clear(on(t, q, 's')!) && q < s + 26) q += 4; const i = t.p.findIndex(p => p.s > q), [dx, dz] = way(t.p, Math.max(1, i)); o.push({ p: on(t, q, 's')!, side: (t.id === 'n' ? -1 : 1) * (inside(on(t, q, 's')!) ? -1 : 1), id: t.id, h: Math.atan2(dz, dx) * 180 / Math.PI }) } return o })
const within = (x0: number, x1: number) => MASTS.filter(k => k.p.x >= x0 && k.p.x < x1)
/** 5.4 m over the rails, lower where something crosses above. */
const lid = (p: Stop) => Math.min(99, ...OVER.map(([x, z, y]) => { const d = Math.hypot(x - p.x, z - p.z); return y - p.y - .45 + Math.max(0, d - 14) * .03 }))
export const contact = (p: Stop) => Math.min(5.4, lid(p) - .35)
const carrier = (p: Stop, k: number) => Math.min(contact(p) + 1.25 - .55 * (1 - (2 * k - 1) ** 2), lid(p))
export const masts = (at: Point, x0: number, x1: number) => inWorld(at, (m, ctx) => { for (const { p, side, h } of within(x0, x1)) { const v = side * 2.9, a = h * Math.PI / 180, g = Math.min(p.y - .3, ctx.ground.base(p.x - Math.sin(a) * v, p.z + Math.cos(a) * v)); m.push().move(p.x, 0, p.z).turn(h); post(m, 0, g, v, p.y + 7.5); arm(m, 0, p.y, 0, side * 2.75, p.y + 6.9); m.pop() } })
export const mastsFar = (at: Point, x0: number, x1: number) => inWorld(at, m => { m.look(steel); for (const { p, side, h } of within(x0, x1)) m.push().move(p.x, 0, p.z).turn(h).box(0, p.y - .4, side * 2.9, .22, 7.9, .28).pop() })
export const wires = (at: Point, x0: number, x1: number) => inWorld(at, m => { m.look(wire); for (const t of RAILS) { const e = piece(t, x0, x1); if (e.length < 2) continue
  const lo = e[0].s, hi = e[e.length - 1].s, all = MASTS.filter(k => k.id === t.id).map(k => k.p.s), cut = [lo, ...all.filter(s => s > lo + 1 && s < hi - 1), hi]
  for (let i = 1; i < cut.length; i++) { const L = cut[i] - cut[i - 1], n = Math.max(2, Math.round(L / 9)), whole = all.includes(cut[i - 1]) || all.includes(cut[i]), k0 = all.includes(cut[i - 1]) ? 0 : 1 - L / 56, k1 = all.includes(cut[i]) ? 1 : L / 56, f = (k: number) => whole ? Math.max(0, Math.min(1, k0 + (k1 - k0) * k / n)) : .5; let a = on(t, cut[i - 1], 's')!
    for (let k = 1; k <= n; k++) { const b = on(t, Math.min(hi, cut[i - 1] + L * k / n), 's')!, B: V3 = [b.x, b.y + contact(b), b.z], D: V3 = [b.x, b.y + carrier(b, f(k)), b.z]; m.bar([a.x, a.y + contact(a), a.z], B, .012, .012, 3); m.bar([a.x, a.y + carrier(a, f(k - 1)), a.z], D, .012, .012, 3); if (k < n) m.bar(B, D, .007, .007, 3); a = b } } } })
/** The rails go on a little past the section's eastern end, where nobody rides. */
const EAST = 2045
export function solids(s: Solids, x0: number, x1: number) {
  for (const t of RAILS) { const d = t.id === 'n' ? -1 : 1, q = piece(t, x0, x1); for (let i = 2; i < q.length + 1; i += 2) { const a = q[i - 2], b = q[Math.min(i, q.length - 1)], l = Math.hypot(b.x - a.x, b.z - a.z); if (l < .5 || Math.max(a.x, b.x) > EAST) continue; const x = (b.x - a.x) / l * d * 2.4, z = (b.z - a.z) / l * d * 2.4; s.addWall(a.x - z, a.z + x, b.x - z, b.z + x, Math.min(a.y, b.y) - 1, Math.max(a.y, b.y) + .3) } }
  for (const { p, side, h } of within(x0, x1)) { if (p.x > EAST) continue; const a = h * Math.PI / 180, v = side * 2.9; s.addCircle(p.x - Math.sin(a) * v, p.z + Math.cos(a) * v, .42, p.y - 1, p.y + 7) }
}
