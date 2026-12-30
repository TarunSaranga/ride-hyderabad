import type { Look, Mesher } from '../../core/mesh'
import type { Solids } from '../../core/solids'
import { boxSolid, type Flight } from './access'
import { across, plate } from './boards'
import { bx, face, LOOK, p3, q4, wa, wq, type P2 } from './shape'
import { bed } from './far'
import { arc } from './roof'
import { course } from './rooms'
import type { Hole, Spec } from './spec'
import type { Draw } from './station'
import { planter } from './street'
/**
 * A station whose box stands on three rows of columns, one in the divider and one at each kerb, instead of a spine on single piers: Ameerpet and Punjagutta. What the rider sees from below: arched cross-beams from column to
 * column, straight beams along the road between them, the dark fields of the slab above. Photos: 462714558128164 and 2878034535741609 of July 2020.
 */
export interface Rows {
  /** rows of columns and both edges of the underside, metres from the line, left negative */ v: readonly number[]; a: number; b: number; /** columns in a row; the first and the last stand `inset` behind the end walls */ n: number; inset: number; size: readonly [along: number, across: number]; /** columns of the middle row, when they are thicker */ mid?: readonly [along: number, across: number]
  /** height of the beams over the road at the columns, how much the arch rises in the middle, how high the slab lies over the beams */ clear: number; rise: number; slab: number
  /** cross-beams between two columns, straight beams between two rows */ cross: number; strings: number; /** number on the first column and step to the next */ plate: number; prefix?: string; look?: Look; /** height over the road up to which the columns are painted dark; above it they are bare like the beams */ dark?: number
}
const mid = (R: Rows) => R.v[1]
/** Half the length and half the width of the columns in the row at v. */
const half = (R: Rows, v: number) => { const q = R.mid && v === mid(R) ? R.mid : R.size; return [q[0] / 2, q[1] / 2] as const }
/** Level of the beams at the columns: it follows the road from end to end. */
export const foot = (S: Spec, R: Rows) => { const H = S.f.L / 2, a = S.f.low(-H, mid(R)) + R.clear, b = S.f.low(H, mid(R)) + R.clear; return (s: number) => a + (b - a) * (s + H) / (2 * H) }
export const columnsAt = (S: Spec, R: Rows) => Array.from({ length: R.n }, (_, i) => -S.f.L / 2 + R.inset + i * (S.f.L - 2 * R.inset) / (R.n - 1))
/** Rise of the arch over the level at the columns, at v. */
const arch = (R: Rows, v: number) => { for (let i = 0; i + 1 < R.v.length; i++) { const a = R.v[i] + half(R, R.v[i])[1], b = R.v[i + 1] - half(R, R.v[i + 1])[1]; if (v > a && v < b) { const t = (2 * v - a - b) / (b - a); return R.rise * (1 - t * t) } } return 0 }
const BEAM = { ...LOOK.under, col: 0x8b867d }
/** Cross-beams number `from` to `to` in quarters of the station, each with its arches. */
export const crossBeams = (R: Rows, part: number, of: number): Draw => S => m => {
  const C = columnsAt(S, R), at: [number, number][] = []; C.forEach((s, i) => { at.push([s, 0.55]); if (i + 1 < C.length) for (let j = 1; j <= R.cross; j++) at.push([s + (C[i + 1] - s) * j / (R.cross + 1), 0.24]) })
  const lo = foot(S, R), V: number[] = [R.a]; R.v.forEach((v, i) => { const w = half(R, v)[1]; V.push(v - w, v + w); if (i + 1 < R.v.length) { const a = v + w, b = R.v[i + 1] - half(R, R.v[i + 1])[1]; for (let j = 1; j < 9; j++) V.push(a + (b - a) * j / 9) } }); V.push(R.b); m.look(BEAM)
  for (let i = Math.floor(at.length * part / of); i < Math.floor(at.length * (part + 1) / of); i++) { const [s, w] = at[i], h = lo(s), top = h + R.slab
    for (let j = 0; j + 1 < V.length; j++) { const a = V[j], b = V[j + 1], ha = h + arch(R, a), hb = h + arch(R, b); if (b - a < 0.01) continue; m.quad(p3(s + w, a, ha), p3(s + w, b, hb), p3(s - w, b, hb), p3(s - w, a, ha)); for (const d of [-1, 1] as const) face(m, 1, [[a, ha], [b, hb], [b, top], [a, top]], s + d * w, d) } }
}
/** Straight beams along the road, the slab over them, the lamps. */
export const strings = (R: Rows): Draw => S => m => {
  const H = S.f.L / 2, lo = foot(S, R), N = 8, at = Array.from({ length: N + 1 }, (_, i) => -H + 2 * H * i / N), L: [number, number, number][] = R.v.map(v => [v, 0.62, 0.02] as [number, number, number]); for (let i = 0; i + 1 < R.v.length; i++) for (let j = 1; j <= R.strings; j++) { const v = R.v[i] + (R.v[i + 1] - R.v[i]) * j / (R.strings + 1); L.push([v, 0.23, arch(R, v) + 0.12]) }
  L.push([R.a + 0.2, 0.2, 0], [R.b - 0.2, 0.2, 0])
  for (let i = 0; i < N; i++) { const s0 = at[i], s1 = at[i + 1], a = lo(s0), b = lo(s1); m.look({ ...BEAM, col: 0x6b665e }); m.quad(p3(s1, R.a, b + R.slab), p3(s1, R.b, b + R.slab), p3(s0, R.b, a + R.slab), p3(s0, R.a, a + R.slab)); m.look(BEAM)
    for (const [v, w, up] of L) { m.quad(p3(s1, v - w, b + up), p3(s1, v + w, b + up), p3(s0, v + w, a + up), p3(s0, v - w, a + up)); m.quad(p3(s0, v + w, a + up), p3(s1, v + w, b + up), p3(s1, v + w, b + R.slab), p3(s0, v + w, a + R.slab)); m.quad(p3(s1, v - w, b + up), p3(s0, v - w, a + up), p3(s0, v - w, a + R.slab), p3(s1, v - w, b + R.slab)) } }
  const C = columnsAt(S, R); for (let i = 0; i + 1 < C.length; i++) for (let r = 0; r + 1 < R.v.length; r++) for (const t of [0.3, 0.75]) { const s = C[i] + (C[i + 1] - C[i]) * t, v = (R.v[r] + R.v[r + 1]) / 2 + (R.strings % 2 ? 0 : 0.6), h = lo(s) + arch(R, v) + 0.1; m.look({ col: 0xd9dcdc, rough: 0.5, age: 0.2 }); bx(m, 1, s - 0.3, s + 0.3, v - 0.17, v + 0.17, h - 0.12, h, 't'); m.look({ col: 0xfff3dc, glow: 0.95, age: 0 }); m.quad(p3(s + 0.26, v - 0.13, h - 0.125), p3(s + 0.26, v + 0.13, h - 0.125), p3(s - 0.26, v + 0.13, h - 0.125), p3(s - 0.26, v - 0.13, h - 0.125)) }
}
/** The columns: dark paint below, bare concrete above. */
export const columns = (R: Rows, far = false): Draw => S => m => { const lo = foot(S, R); for (const s of columnsAt(S, R)) for (const v of R.v) { const [l, w] = half(R, v), g = Math.min(S.f.low(s - l, v), S.f.low(s + l, v)), h = R.dark ? g + R.dark : lo(s); m.look(R.look ?? LOOK.grey); bx(m, 1, s - l, s + l, v - w, v + w, g - 0.5, Math.min(h, lo(s)), 'tb'); if (R.dark && h < lo(s)) { m.look(BEAM); bx(m, 1, s - l, s + l, v - w, v + w, h, lo(s), 'tb') }
  if (far || v !== mid(R)) continue; m.look({ tex: 9, col: 0xb9b8b2, rough: 0.8, age: 0.7 }); bx(m, 1, s - l - 0.16, s + l + 0.16, v - w - 0.12, v + w + 0.12, g - 0.4, g + 0.75, 'b') } }
/** Number plates on both faces that look along the road. */
export const plates = (R: Rows): Draw => S => m => { columnsAt(S, R).forEach((s, i) => { for (const v of R.v) for (const d of [-1, 1] as const) across(m, s + d * half(R, v)[0], d, v, 0, () => plate(m, 0, S.f.low(s, v) + 4.9, 0, `${R.prefix ?? 'A'} ${R.plate + i}`)) }) }
/** Beds with a low wall between the columns of the divider. */
const beds = (S: Spec, R: Rows) => { const C = columnsAt(S, R), w = half(R, mid(R))[0] + 0.35; return C.slice(1).map((s, i) => [C[i] + w, s - w] as const) }
export const planters = (R: Rows): Draw => S => m => { m.push().move(mid(R), 0, 0); beds(S, R).forEach(([a, b], i) => planter(S, a, b, i)(m)); m.pop() }
export const rowSolids = (S: Spec, s: Solids, R: Rows) => { const lo = foot(S, R), v0 = mid(R); for (const q of columnsAt(S, R)) for (const v of R.v) { const [l, w] = half(R, v); boxSolid(S, s, 1, q - l, q + l, v - w, v + w, S.f.y(q, lo(q))) } for (const [a, b] of beds(S, R)) boxSolid(S, s, 1, a, b, v0 - 0.8, v0 + 0.8, S.f.ground0(a, v0) + 0.72) }
/** Underside and beams from far off: one dark sheet with the arches left out. */
export const farRows = (R: Rows): Draw => S => m => { const H = S.f.L / 2, lo = foot(S, R); m.look({ ...BEAM, col: 0x5c5850 }); for (let i = 0; i < 4; i++) { const a = -H + H * i / 2, b = a + H / 2; m.quad(p3(b, R.a, lo(b) + 0.5), p3(b, R.b, lo(b) + 0.5), p3(a, R.b, lo(a) + 0.5), p3(a, R.a, lo(a) + 0.5)) } columns(R, true)(S)(m) }
/** Wall along the line whose lower edge follows the road: the strip from the beams up to `h`, on side `k` at distance `v`. */
export const skirt = (R: Rows, k: 1 | -1, v: number, h: number, look: Look, s0?: number, s1?: number): Draw => S => m => { const H = S.f.L / 2, lo = foot(S, R), a = s0 ?? -H, b = s1 ?? H, n = Math.max(1, Math.round((b - a) / 20)); m.look(look); for (let i = 0; i < n; i++) { const p = a + (b - a) * i / n, q = a + (b - a) * (i + 1) / n; if (k > 0) m.quad(p3(p, v, lo(p)), p3(q, v, lo(q)), p3(q, v, h), p3(p, v, h)); else m.quad(p3(q, v, lo(q)), p3(p, v, lo(p)), p3(p, v, h), p3(q, v, h)) } }
/** Thin dark joints of the shuttering across an end wall: level lines and uprights. */
export const joints = (m: Mesher, s: number, dir: 1 | -1, v0: number, v1: number, H: readonly number[], V: readonly number[], h0: number, h1: number) => { m.look({ ...LOOK.groove, col: 0xa39c90 }); const o = s + dir * 0.012; for (const h of H) wa(m, 1, o, dir, v0, v1, h - 0.014, h + 0.014, 1e9); for (const v of V) wa(m, 1, o, dir, v - 0.014, v + 0.014, h0, h1, 1e9) }
/** A row of openings of one kind, `w` wide with `gap` between them, in the middle of a stretch. */
export const ways = (a: number, b: number, h0: number, h1: number, w: number, gap: number, kind: Hole[4]): Hole[] => { const n = Math.floor((b - a + gap) / (w + gap)), o = (b - a - n * (w + gap) + gap) / 2; return Array.from({ length: n }, (_, i): Hole => [a + o + i * (w + gap), a + o + i * (w + gap) + w, h0, h1, kind]) }
/** Lit lobby behind an opening of a side wall: floor, back wall, cheeks, ceiling with lamps. */
export const niche = (m: Mesher, k: number, a: number, b: number, v: number, h0: number, h1: number, deep: number) => {
  m.look(LOOK.inner); wq(m, k, a, b, h0, h1, v - deep); wa(m, k, a, 1, v - deep, v, h0, h1); wa(m, k, b, -1, v - deep, v, h0, h1); m.look({ ...LOOK.floor, col: 0x8b8f8e }); q4(m, k, p3(a, v, h0), p3(b, v, h0), p3(b, v - deep, h0), p3(a, v - deep, h0)); m.look(LOOK.lining); q4(m, k, p3(a, v - deep, h1), p3(b, v - deep, h1), p3(b, v, h1), p3(a, v, h1))
  m.look({ col: 0xfafaf2, glow: 1, rough: 0.5, age: 0 }); for (let s = a + 1.2; s < b - 0.5; s += 3.5) q4(m, k, p3(s - 0.6, v - deep / 2 - 0.1, h1 - 0.02), p3(s + 0.6, v - deep / 2 - 0.1, h1 - 0.02), p3(s + 0.6, v - deep / 2 + 0.1, h1 - 0.02), p3(s - 0.6, v - deep / 2 + 0.1, h1 - 0.02))
}
/** A stair from the floor of the box to its hall on the footpath, `n` flights. */
export const way = (top: number, k: 1 | -1, v0: number, v1: number, from: number, to: number, roof: Flight['roof'], sheet: Look, n = 2): Flight => ({ k, v0, v1, top, way: course(from, to, n, (Math.abs(to - from) - 4.8 - (n - 1) * 1.7) / 2), roof, sheet, flat: true })
/** Short floor from the wall of the box (at `v`) to the head of a stair, on a column, under a flat sheet. */
export const head = (F: Flight, v: number, wall: Look): Draw => S => m => { const h = F.top ?? -7.3, t = F.way[0][0], d = Math.sign(F.way[1][0] - t), [a, b] = d > 0 ? [t - 3.4, t] : [t, t + 3.4]; m.look(wall); bx(m, F.k, a, b, v, F.v1, h - 0.45, h, 'i'); bx(m, F.k, a, b, F.v1 - 0.16, F.v1, h, h + 1.05, 'b'); const e = d > 0 ? a : b - 0.16; bx(m, F.k, e, e + 0.16, v, F.v1, h, h + 1.05, 'b'); m.look(F.sheet ?? LOOK.grey); bx(m, F.k, a - 0.3, b + 0.3, v, F.v1 + 0.3, h + 2.8, h + 2.9); m.look(LOOK.grey); const c = (a + b) / 2, w = F.v1 - 0.6; bx(m, F.k, c - 0.35, c + 0.35, w - 0.35, w + 0.35, S.f.low(c, F.k * w) - 0.5, h - 0.45, 'tb') }
/** Roof halves from far off. */
export const farRoofs = (S: Spec) => (m: Mesher) => { bed(S)(m); const s = S.f.L / 2 + 0.6, V = [2.1, 5, 8.2, 11.35]; for (const k of [1, -1]) for (const up of [1, -1]) { m.look(up > 0 ? LOOK.sheet : { ...LOOK.lining, glow: 0.22 }); const o = up > 0 ? 0 : 0.35; for (let j = 0; j < 3; j++) { const a = V[j], b = V[j + 1], P = p3(-s, a, arc(a, o)), Q = p3(s, a, arc(a, o)), T = p3(s, b, arc(b, o)), U = p3(-s, b, arc(b, o)); if (up > 0) q4(m, k, Q, P, U, T); else q4(m, k, P, Q, T, U) } } m.look(LOOK.steel); for (let s = -66; s <= 66; s += 12) for (const k of [1, -1]) bx(m, k, s - 0.19, s + 0.19, 9.5, 9.8, 0, 4.4, 'tb') }
export type { P2 }
