// Pieces of the buildings of the Qutb Shahi kings: pointed arches in rows, leaves on a parapet, small round towers with a ring gallery, domes that rise out of petals.
// A wall is drawn in a plane that looks north (-z), `u` metres from its middle to the right as seen from outside and `d` metres into the wall; turn() brings it to the other sides.
import { BUCKET, PATTERN, type Mesher, type V3 } from '../../core/mesh.ts'
import { TEX } from '../../core/texindex.ts'

export type P = [number, number]
/** Lime plaster that has seen three centuries of rain. guess: the exact tones; the texts say granite under plaster, with traces of blue and green tiles. */
export const LIME = 0xd3c9b3, WORN = 0xa89d89, DARK = 0x857c6d, DEEP = 0x5d564b, TILE = 0x3f8a8c
export const lime = (m: Mesher, col = LIME, age = 0.75) => m.look({ tex: TEX.plaster_old, col, rough: 0.92, age })

/** The curve of a four-centred arch: height over the spring line at `t` = -1 .. 1 of the half width. */
const curve = (t: number, rise: number) => rise * (0.72 * Math.sqrt(Math.max(0, 1 - t * t)) + 0.28 * (1 - Math.abs(t)))
export interface Arch { w: number; spring: number; rise: number; deep: number }

/** A wall from u0 to u1 and y0 to y1 with `n` arches of the same size, `z` = where the wall stands. Reveals go `deep` metres in; `back` closes them. */
export function arcade(m: Mesher, u0: number, u1: number, y0: number, y1: number, z: number, n: number, A: Arch, o: { seg?: number; col?: number; age?: number; frame?: boolean; back?: number; foot?: number; /** seen from afar: no reveals */ flat?: boolean; /** masonry instead of plaster */ tex?: number } = {}) {
  const seg = o.seg ?? 10, bay = (u1 - u0) / n, at = (u: number, y: number, d = 0): V3 => [-u, y, z + d], q = (a: number, b: number, c: number, e: number, d = 0) => { if (b > a && e > c) m.quad(at(a, c, d), at(b, c, d), at(b, e, d), at(a, e, d)) }
  const L = (c: number, a?: number) => o.tex === undefined ? lime(m, c, a) : m.look({ tex: o.tex, col: c, rough: 0.94, age: a })
  const foot = o.foot ?? y0, sp = foot + A.spring, xs = Array.from({ length: seg + 1 }, (_, i) => -Math.cos(i / seg * Math.PI)), ys = xs.map(t => sp + curve(t, A.rise))
  for (let i = 0; i < n; i++) {
    const c = u0 + (i + 0.5) * bay, a = c - A.w / 2, b = c + A.w / 2, col = o.col ?? LIME; L(col, o.age)
    q(c - bay / 2, a, y0, y1); q(b, c + bay / 2, y0, y1); if (foot > y0) q(a, b, y0, foot)
    for (let k = 0; k < seg; k++) { const x0 = c + xs[k] * A.w / 2, x1 = c + xs[k + 1] * A.w / 2; m.quad(at(x0, ys[k]), at(x1, ys[k + 1]), at(x1, y1), at(x0, y1)) }
    if (!o.flat) { L(o.tex === undefined ? DARK : 0x6d6155, 0.9)
    m.quad(at(a, foot), at(a, foot, A.deep), at(a, sp, A.deep), at(a, sp)).quad(at(b, foot, A.deep), at(b, foot), at(b, sp), at(b, sp, A.deep))
    for (let k = 0; k < seg; k++) { const x0 = c + xs[k] * A.w / 2, x1 = c + xs[k + 1] * A.w / 2; m.quad(at(x0, ys[k], A.deep), at(x1, ys[k + 1], A.deep), at(x1, ys[k + 1]), at(x0, ys[k])) } }
    if (o.back !== undefined) { lime(m, o.back, 0.9); q(a, b, foot, sp, A.deep); for (let k = 0; k < seg; k++) m.quad(at(c + xs[k] * A.w / 2, sp, A.deep), at(c + xs[k + 1] * A.w / 2, sp, A.deep), at(c + xs[k + 1] * A.w / 2, ys[k + 1], A.deep), at(c + xs[k] * A.w / 2, ys[k], A.deep)) }
    if (!o.frame) continue
    // a raised band that follows the arch, a knot in its spandrels, and a flat frame round the field
    lime(m, 0xcfc5b2, 0.6); const g = 1.13, R = (k: number, f: number, d: number) => at(c + xs[k] * A.w / 2 * f, sp + curve(xs[k], A.rise) * f + (f - 1) * 0.6, d)
    for (let k = 0; k < seg; k++) m.quad(R(k, 1, -0.09), R(k + 1, 1, -0.09), R(k + 1, g, -0.09), R(k, g, -0.09)).quad(R(k, g, -0.09), R(k + 1, g, -0.09), R(k + 1, g, 0), R(k, g, 0))
    const h = Math.min(y1 - 0.12, sp + A.rise + 0.75), e = bay / 2 - 0.16
    for (const s of [-1, 1]) m.box(-(c + s * e), foot, z - 0.05, 0.16, h - foot, 0.12, 'bs'); m.box(-c, h, z - 0.05, 2 * e + 0.16, 0.16, 0.12, 's')
    for (const s of [-1, 1]) m.push().move(-(c + s * A.w * 0.4), sp + A.rise * 0.82, z - 0.02).tilt(-90).lathe(0, 0, 0, [[0.27, 0], [0.24, 0.07], [0.08, 0.1], [0, 0.1]], 8).pop()
  }
}
/** Pointed leaves side by side on top of a parapet. */
export function leaves(m: Mesher, L: number, y: number, z: number, w: number, h: number) {
  const n = Math.round(2 * L / w), s = 2 * L / n; for (let i = 0; i < n; i++) { const x = -L + (i + 0.5) * s, a = s * 0.44, d = 0.09
    for (const k of [-1, 1]) { const f = (px: number, py: number): V3 => [x - k * px, y + py, z + k * d]; m.quad(f(-a, 0), f(a, 0), f(a, h * 0.55), f(-a, h * 0.55)).quad(f(-a, h * 0.55), f(a, h * 0.55), f(0.02, h), f(-0.02, h)) } }
}
/** A ledge on small brackets. `out`: how far it stands before the wall at `z`. */
export function ledge(m: Mesher, L: number, y: number, z: number, out: number, every = 0) {
  m.box(0, y, z - out / 2, 2 * (L + out), 0.2, out, 's').box(0, y + 0.2, z - out * 0.3, 2 * (L + out * 0.6), 0.14, out * 0.6, 'bs')
  if (every) { const n = Math.round(2 * L / every); for (let i = 0; i <= n; i++) { const x = -L + i * 2 * L / n; m.quad([x + 0.09, y - 0.62, z], [x - 0.09, y - 0.62, z], [x - 0.09, y, z - out * 0.85], [x + 0.09, y, z - out * 0.85]); for (const s of [-1, 1]) { const a: V3 = [x + s * 0.09, y - 0.62, z], b: V3 = [x + s * 0.09, y, z - out * 0.85], c: V3 = [x + s * 0.09, y, z]; if (s > 0) m.quad(a, b, c, c); else m.quad(a, c, b, b) } } }
}
/** Pierced stone between posts. */
export function screen(m: Mesher, L: number, y: number, z: number, h: number, every: number) {
  const n = Math.round(2 * L / every); lime(m, 0xcabfab, 0.7); for (let i = 0; i <= n; i++) m.box(-L + i * 2 * L / n, y, z, 0.24, h + 0.1, 0.24, 'b'); m.box(0, y + h, z, 2 * L, 0.12, 0.2, '')
  m.look({ tex: PATTERN.mesh, pitch: 0.3, fill: 0.5, col: 0xb5aa96, rough: 0.92 }, BUCKET.CUT).quad([L, y, z], [-L, y, z], [-L, y + h, z], [L, y + h, z])
}
/** Finer steps on the same outline, so that light runs round a dome without bands. */
export const smooth = (p: P[], n: number) => { const q: P[] = [], g = (i: number) => p[Math.max(0, Math.min(p.length - 1, i))]
  for (let i = 0; i + 1 < p.length; i++) for (let k = 0; k < n; k++) { const t = k / n, c = (j: 0 | 1) => 0.5 * (2 * g(i)[j] + (g(i + 1)[j] - g(i - 1)[j]) * t + (2 * g(i - 1)[j] - 5 * g(i)[j] + 4 * g(i + 1)[j] - g(i + 2)[j]) * t * t + (3 * g(i)[j] - g(i - 1)[j] - 3 * g(i + 1)[j] + g(i + 2)[j]) * t ** 3); q.push([Math.max(0, c(0)), c(1)]) }
  return [...q, p[p.length - 1]] }
/** The bulb of the Golconda domes, its greatest radius 1: drawn in at the foot where the petals hold it, nearly upright, then round to a flat point. Measured on photos of nine of the tombs (docs/research/areas/golconda.md). */
export const BULB: P[] = [[0.86, 0], [0.93, 0.1], [0.985, 0.24], [1, 0.42], [0.985, 0.6], [0.93, 0.78], [0.83, 0.95], [0.69, 1.09], [0.5, 1.21], [0.28, 1.295], [0.04, 1.35]]
export const CROWN = 1.35
export const bulb = (r: number, y = 0): P[] => BULB.map(([a, b]) => [a * r, y + b * r])
/** The same with half the steps, for the view from afar. */
export const coarse = (r: number) => bulb(r).filter((_, i) => !(i % 2))
/** A ring of standing petals that lean out, each with a rib up the middle. */
export function petals(m: Mesher, n: number, r0: number, r1: number, y0: number, y1: number, x = 0, z = 0) {
  const w = Math.PI / n * 0.95, at = (a: number, r: number, y: number): V3 => [x + Math.cos(a) * r, y, z + Math.sin(a) * r], ym = y0 + (y1 - y0) * 0.76, rm = r0 + (r1 - r0) * 0.72, d = 0.02 * r1 + 0.02
  for (let i = 0; i < n; i++) { const a = i / n * 2 * Math.PI
    m.quad(at(a + w, r0, y0), at(a, r0 + d, y0), at(a, rm + d * 1.7, ym), at(a + w, rm, ym)).quad(at(a, r0 + d, y0), at(a - w, r0, y0), at(a - w, rm, ym), at(a, rm + d * 1.7, ym))
    m.quad(at(a + w, rm, ym), at(a, rm + d * 1.7, ym), at(a, r1 + d, y1), at(a + w * 0.45, r1, y1 - (y1 - y0) * 0.09)).quad(at(a, rm + d * 1.7, ym), at(a - w, rm, ym), at(a - w * 0.45, r1, y1 - (y1 - y0) * 0.09), at(a, r1 + d, y1)) }
}
export const FINIAL: P[] = [[0.1, 0], [0.24, 0.16], [0.1, 0.34], [0.26, 0.6], [0.1, 0.86], [0.17, 1.02], [0.05, 1.2], [0.01, 1.7]]
export const finial = (m: Mesher, x: number, y: number, z: number, s: number, n = 8) => { m.look({ col: 0x8b7443, rough: 0.5, metal: 0.4, age: 0.7 }); m.lathe(x, y, z, FINIAL.map(([a, b]) => [a * s, b * s] as P), n) }
/** A small round tower on a corner: twelve-sided shaft, one or more ring galleries, a bulb with petals round its foot. `r` radius of the shaft, `h` height up to the bulb. */
export function turret(m: Mesher, x: number, y: number, z: number, r: number, h: number, rings: number[], n = 12, fine = true, cap = WORN) {
  lime(m); m.lathe(x, y, z, fine ? [[r * 1.25, 0], [r * 1.25, 0.25], [r, 0.4], [r * 0.96, h]] : [[r, 0], [r * 0.96, h]], n)
  for (const g of rings) { const R = r * 1.62; lime(m, 0xcabfab, 0.7); m.lathe(x, y + g, z, [[r, -r * 0.7], [R, -0.02], [R, 0.18], [r, 0.18]], n)
    if (fine) for (let i = 0; i < n; i++) { const a = (i + 0.5) / n * 2 * Math.PI, b = a + 2 * Math.PI / n, c = R - 0.1; m.bar([x + Math.cos(a) * c, y + g + 0.18, z + Math.sin(a) * c], [x + Math.cos(a) * c, y + g + 1.0, z + Math.sin(a) * c], 0.07, 0.07, 4).bar([x + Math.cos(a) * c, y + g + 1.0, z + Math.sin(a) * c], [x + Math.cos(b) * c, y + g + 1.0, z + Math.sin(b) * c], 0.08, 0.08, 4) }
    else m.lathe(x, y + g, z, [[R, 0.18], [R, 1.0], [R - 0.2, 1.0]], n) }
  const b = r * 1.16; if (fine) { lime(m, 0xcabfab, 0.7); petals(m, n, b * 0.92, b * 1.22, y + h - b * 0.35, y + h + b * 0.3, x, z) }
  lime(m, cap, 0.85); m.lathe(x, y + h, z, fine ? smooth(bulb(b), 2) : coarse(b), n); if (fine) { lime(m, DEEP, 0.9); for (let i = 0; i < n; i++) { const a = i / n * 2 * Math.PI, p = bulb(b * 1.012), k = 9; for (let j = 0; j < k; j += 2) m.bar([x + Math.cos(a) * p[j][0], y + h + p[j][1], z + Math.sin(a) * p[j][0]], [x + Math.cos(a) * p[Math.min(j + 2, k)][0], y + h + p[Math.min(j + 2, k)][1], z + Math.sin(a) * p[Math.min(j + 2, k)][0]], b * 0.045, b * 0.03, 3) } }
  if (fine) finial(m, x, y + h + b * 1.32, z, b * 0.75, 6); else m.lathe(x, y + h + b * 1.32, z, [[b * 0.12, 0], [0, b * 1.2]], 4)
}
const mix = (a: number, b: number, t: number) => { const c = (s: number) => Math.round((a >> s & 255) + ((b >> s & 255) - (a >> s & 255)) * t); return c(16) << 16 | c(8) << 8 | c(0) }
/** Plaster of a dome: pale where the petals shelter it, nearly black with algae towards the crown. */
export const PALE = 0xb9ad98, SOOT = 0x5f5a53
/** As on photos of 2023 to 2025: the domes that wait for their new plaster are nearly black, only the domes of Abdullah and of Hayat Bakshi Begum are grey. */
export const DARKER = [0x8d8678, 0x403f3e] as const
/**
 * A great dome with its foot at height `y`. `n` sides; `ribs` > 0 gives it that many swelling gores, as on the tombs of Abdullah, Subhan and the physicians (then `n` counts sides within one gore). Light runs round it smoothly,
 * the weathering is in the colour of the corners: patches that the sun has bleached stand between dark runs.
 */
export function dome(m: Mesher, R: number, y: number, n: number, k: number, ribs = 0, pale = PALE, soot = SOOT) {
  const prof = k > 1 ? smooth(bulb(R), k) : k ? bulb(R) : coarse(R), N = ribs ? ribs * n : n, rows: number[][] = [], last = prof.length - 1
  const f = (a: number) => ribs ? 0.945 + 0.055 * Math.sqrt(Math.abs(Math.sin(a * ribs / 2))) : 1, at = (a: number, j: number): V3 => { const r = prof[j][0] * (j > last - 2 ? 1 : f(a)); return [Math.cos(a) * r, y + prof[j][1], Math.sin(a) * r] }
  for (let j = 0; j <= last; j++) { const row: number[] = [], lo = prof[Math.max(0, j - 1)], hi = prof[Math.min(last, j + 1)], dr = hi[0] - lo[0], dy = hi[1] - lo[1], h = prof[j][1] / (CROWN * R)
    for (let i = 0; i <= N; i++) { const a = -(i % N) / N * 2 * Math.PI, e = 0.01, p = at(a, j), g = (f(a + e) - f(a - e)) / (2 * e) / f(a), c = Math.cos(a), s = Math.sin(a), nr = dy, tx = nr * (c + g * s), tz = nr * (s - g * c)
      const u = i % N / N * 6.2832, run = Math.sin(u * 7 + 1.2 * Math.sin(h * 4)) * 0.5 + Math.sin(u * 13 + 2 + h * 2) * 0.32 + Math.sin(u * 3 + h * 7) * 0.3, t = Math.min(1, Math.max(0, h * 1.35 + 0.22 + run * 0.34 * (1 - h * 0.6) - (ribs && f(a) > 0.98 ? 0.14 : 0)))
      lime(m, mix(pale, soot, t), 0.9); row.push(m.v(p[0], p[1], p[2], tx, -dr, tz, i / N * 6.2832 * R, prof[j][1])) } rows.push(row) }
  for (let j = 0; j < last; j++) for (let i = 0; i < N; i++) { m.tri(rows[j][i], rows[j][i + 1], rows[j + 1][i + 1]); m.tri(rows[j][i], rows[j + 1][i + 1], rows[j + 1][i]) }
}
/** The stepped knob on a crown and the tall spike of four balls over it, `s` high. */
export function spike(m: Mesher, R: number, y: number, s: number, n = 10) {
  lime(m, 0x8d8576, 0.8); m.lathe(0, y, 0, [[R * 0.2, -R * 0.055], [R * 0.17, -R * 0.02], [R * 0.09, 0], [R * 0.075, s * 0.1]], n * 2)
  m.look({ col: 0x3b3833, rough: 0.6, metal: 0.2, age: 0.6 }); const q = s / 10; m.lathe(0, y + s * 0.08, 0, [[0.5 * q, 0], [0.35 * q, 0.7 * q], [0.85 * q, 1.2 * q], [0.85 * q, 1.7 * q], [0.3 * q, 2.2 * q], [0.75 * q, 2.7 * q], [0.75 * q, 3.2 * q], [0.28 * q, 3.7 * q], [0.62 * q, 4.1 * q], [0.62 * q, 4.5 * q], [0.24 * q, 5 * q], [0.5 * q, 5.3 * q], [0.5 * q, 5.7 * q], [0.2 * q, 6.1 * q], [0.55 * q, 6.4 * q], [0.12 * q, 7.8 * q], [0, 9.2 * q]], n)
}
/** Merlons as on all these parapets: a narrow foot, a round belly, a point. */
export function merlons(m: Mesher, L: number, y: number, z: number, w: number, h: number) {
  const n = Math.max(1, Math.round(2 * L / w)), s = 2 * L / n, a = s * 0.2, b = s * 0.47, d = 0.11
  for (let i = 0; i < n; i++) { const x = -L + (i + 0.5) * s; for (const k of [-1, 1]) { const f = (px: number, py: number): V3 => [x - k * px, y + py * h, z + k * d]; m.quad(f(-a, 0), f(a, 0), f(a, 0.16), f(-a, 0.16)).quad(f(-a, 0.16), f(a, 0.16), f(b, 0.44), f(-b, 0.44)).quad(f(-b, 0.44), f(b, 0.44), f(s * 0.24, 0.74), f(-s * 0.24, 0.74)).quad(f(-s * 0.24, 0.74), f(s * 0.24, 0.74), f(0.015, 1), f(-0.015, 1)) } }
}
/** What a dome of radius `D` with its foot at `y3` stands on: the drum from the roof at `y2`, a moulded ring, and the petals that the dome seems to grow out of. */
export function calyx(m: Mesher, D: number, y2: number, y3: number, n: number, leavesN = 40) {
  lime(m, LIME, 0.85); const r = D * 0.9; m.lathe(0, 0, 0, leavesN ? [[r, y2], [r, y3 - 0.2 * D], [D * 0.95, y3 - 0.17 * D], [D * 0.985, y3 - 0.13 * D], [D * 0.985, y3 - 0.09 * D], [D * 0.93, y3 - 0.05 * D], [D * 0.87, y3 + 0.01 * D]] : [[r, y2], [D * 0.96, y3 - 0.1 * D], [D * 0.87, y3 + 0.01 * D]], n)
  if (!leavesN) return; lime(m, 0xcabfab, 0.85); petals(m, leavesN, D * 0.9, D * 1.0, y3 - 0.03 * D, y3 + 0.25 * D); if (y3 - y2 > 0.35 * D) { lime(m, WORN, 0.85); petals(m, leavesN, D * 0.92, D * 1.0, y3 - 0.36 * D, y3 - 0.19 * D) }
}
