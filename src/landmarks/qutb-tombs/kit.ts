// Pieces of the buildings of the Qutb Shahi kings: pointed arches in rows, leaves on a parapet, small round towers with a ring gallery, domes that rise out of petals.
// A wall is drawn in a plane that looks north (-z), `u` metres from its middle to the right as seen from outside and `d` metres into the wall; turn() brings it to the other sides.
import { BUCKET, PATTERN, type Mesher, type V3 } from '../../core/mesh.ts'
import { TEX } from '../../core/texindex.ts'

export type P = [number, number]
/** Lime plaster that has seen three centuries of rain. guess: the exact tones; the texts say granite under plaster, with traces of blue and green tiles. */
export const LIME = 0xc3b8a3, WORN = 0xa89d89, DARK = 0x857c6d, DEEP = 0x5d564b, TILE = 0x3f8a8c
export const lime = (m: Mesher, col = LIME, age = 0.75) => m.look({ tex: TEX.plaster_old, col, rough: 0.92, age })

/** The curve of a four-centred arch: height over the spring line at `t` = -1 .. 1 of the half width. */
const curve = (t: number, rise: number) => rise * (0.72 * Math.sqrt(Math.max(0, 1 - t * t)) + 0.28 * (1 - Math.abs(t)))
export interface Arch { w: number; spring: number; rise: number; deep: number }

/** A wall from u0 to u1 and y0 to y1 with `n` arches of the same size, `z` = where the wall stands. Reveals go `deep` metres in; `back` closes them. */
export function arcade(m: Mesher, u0: number, u1: number, y0: number, y1: number, z: number, n: number, A: Arch, o: { seg?: number; col?: number; age?: number; frame?: boolean; back?: number; foot?: number; /** seen from afar: no reveals */ flat?: boolean } = {}) {
  const seg = o.seg ?? 10, bay = (u1 - u0) / n, at = (u: number, y: number, d = 0): V3 => [-u, y, z + d], q = (a: number, b: number, c: number, e: number, d = 0) => { if (b > a && e > c) m.quad(at(a, c, d), at(b, c, d), at(b, e, d), at(a, e, d)) }
  const foot = o.foot ?? y0, sp = foot + A.spring, xs = Array.from({ length: seg + 1 }, (_, i) => -Math.cos(i / seg * Math.PI)), ys = xs.map(t => sp + curve(t, A.rise))
  for (let i = 0; i < n; i++) {
    const c = u0 + (i + 0.5) * bay, a = c - A.w / 2, b = c + A.w / 2, col = o.col ?? LIME; lime(m, col, o.age)
    q(c - bay / 2, a, y0, y1); q(b, c + bay / 2, y0, y1); if (foot > y0) q(a, b, y0, foot)
    for (let k = 0; k < seg; k++) { const x0 = c + xs[k] * A.w / 2, x1 = c + xs[k + 1] * A.w / 2; m.quad(at(x0, ys[k]), at(x1, ys[k + 1]), at(x1, y1), at(x0, y1)) }
    if (!o.flat) { lime(m, DARK, 0.9)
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
/** The bulb, for a drum of radius 1: a little wider than its foot, then drawn in to a point. */
export const BULB: P[] = [[0.94, 0], [1.02, 0.12], [1.055, 0.27], [1.05, 0.42], [0.995, 0.58], [0.885, 0.74], [0.72, 0.88], [0.51, 0.995], [0.29, 1.08], [0.12, 1.14], [0.05, 1.18]]
export const bulb = (r: number, y = 0): P[] => BULB.map(([a, b]) => [a * r, y + b * r])
/** The same with half the steps, for the view from afar. */
export const coarse = (r: number) => bulb(r).filter((_, i) => !(i % 2))
/** A ring of standing petals that lean out, each with a rib up the middle. */
export function petals(m: Mesher, n: number, r0: number, r1: number, y0: number, y1: number, x = 0, z = 0) {
  const w = Math.PI / n * 0.95, at = (a: number, r: number, y: number): V3 => [x + Math.cos(a) * r, y, z + Math.sin(a) * r], ym = y0 + (y1 - y0) * 0.64, rm = r0 + (r1 - r0) * 0.6, d = 0.02 * r1 + 0.02
  for (let i = 0; i < n; i++) { const a = i / n * 2 * Math.PI
    m.quad(at(a + w, r0, y0), at(a, r0 + d, y0), at(a, rm + d * 1.7, ym), at(a + w, rm, ym)).quad(at(a, r0 + d, y0), at(a - w, r0, y0), at(a - w, rm, ym), at(a, rm + d * 1.7, ym))
    m.quad(at(a + w, rm, ym), at(a, rm + d * 1.7, ym), at(a, r1 + d, y1), at(a + w * 0.3, r1, y1 - (y1 - y0) * 0.08)).quad(at(a, rm + d * 1.7, ym), at(a - w, rm, ym), at(a - w * 0.3, r1, y1 - (y1 - y0) * 0.08), at(a, r1 + d, y1)) }
}
export const FINIAL: P[] = [[0.1, 0], [0.24, 0.16], [0.1, 0.34], [0.26, 0.6], [0.1, 0.86], [0.17, 1.02], [0.05, 1.2], [0.01, 1.7]]
export const finial = (m: Mesher, x: number, y: number, z: number, s: number, n = 8) => { m.look({ col: 0x8b7443, rough: 0.5, metal: 0.4, age: 0.7 }); m.lathe(x, y, z, FINIAL.map(([a, b]) => [a * s, b * s] as P), n) }
/** A small round tower on a corner: twelve-sided shaft, one or more ring galleries, a bulb with petals round its foot. `r` radius of the shaft, `h` height up to the bulb. */
export function turret(m: Mesher, x: number, y: number, z: number, r: number, h: number, rings: number[], n = 12, fine = true, cap = WORN) {
  lime(m); m.lathe(x, y, z, fine ? [[r * 1.25, 0], [r * 1.25, 0.25], [r, 0.4], [r * 0.96, h]] : [[r, 0], [r * 0.96, h]], n)
  for (const g of rings) { const R = r * 1.62; lime(m, 0xcabfab, 0.7); m.lathe(x, y + g, z, [[r, -r * 0.7], [R, -0.02], [R, 0.18], [r, 0.18]], n)
    if (fine) for (let i = 0; i < n; i++) { const a = (i + 0.5) / n * 2 * Math.PI, b = a + 2 * Math.PI / n, c = R - 0.1; m.bar([x + Math.cos(a) * c, y + g + 0.18, z + Math.sin(a) * c], [x + Math.cos(a) * c, y + g + 1.0, z + Math.sin(a) * c], 0.07, 0.07, 4).bar([x + Math.cos(a) * c, y + g + 1.0, z + Math.sin(a) * c], [x + Math.cos(b) * c, y + g + 1.0, z + Math.sin(b) * c], 0.08, 0.08, 4) }
    else m.lathe(x, y + g, z, [[R, 0.18], [R, 1.0], [R - 0.2, 1.0]], n) }
  const b = r * 1.08; if (fine) { lime(m, 0xcabfab, 0.7); petals(m, n, b * 0.92, b * 1.22, y + h - b * 0.35, y + h + b * 0.3, x, z) }
  lime(m, cap, 0.85); m.lathe(x, y + h, z, fine ? smooth(bulb(b), 2) : coarse(b), n); if (fine) { lime(m, DEEP, 0.9); for (let i = 0; i < n; i++) { const a = i / n * 2 * Math.PI, p = bulb(b * 1.012), k = 9; for (let j = 0; j < k; j += 2) m.bar([x + Math.cos(a) * p[j][0], y + h + p[j][1], z + Math.sin(a) * p[j][0]], [x + Math.cos(a) * p[Math.min(j + 2, k)][0], y + h + p[Math.min(j + 2, k)][1], z + Math.sin(a) * p[Math.min(j + 2, k)][0]], b * 0.045, b * 0.03, 3) } }
  if (fine) finial(m, x, y + h + b * 1.15, z, b * 0.75, 6); else m.lathe(x, y + h + b * 1.15, z, [[b * 0.12, 0], [0, b * 1.2]], 4)
}
