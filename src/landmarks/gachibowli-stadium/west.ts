// The white front in the west: rooms on three floors under the main stand. Counted in the photo bay by bay: white pillars at the frames, between them a cream wall with a white field and its window, narrow windows
// beside the pillars; two plain white bays with a pair of windows stand left and right of the middle.
import { TEX } from '../../core/texindex.ts'
import { ROOMS, type Mesher } from '../../core/mesh.ts'
import type { Part } from '../index.ts'
import { BAYS, foot, FRAMES, mid, out, pt, top, WEST } from './ring.ts'
import { CREAM, WHITE } from './stands.ts'

const D = 5.5, TOP = 13.5, FIELD = 12.3
/** Heights of the rows of windows. */
const ROWS = [[7.9, 10.1], [7, 7.6], [3.4, 4], [2.6, 3.1]] as const
const PLAIN = (i: number) => { const z = Math.abs((FRAMES[i].z + FRAMES[i + 1].z) / 2); return z > 11.6 && z < 19.2 || z > 63 && z < 80 }
const long = (i: number) => Math.hypot(FRAMES[i + 1].x - FRAMES[i].x, FRAMES[i + 1].z - FRAMES[i].z)
/** A dark window with its white bars, t0..t1 of the bay. */
const pane = (m: Mesher, i: number, t0: number, t1: number, y0: number, y1: number, cols: number, bars: boolean) => {
  const a = mid(i, t0, D - 0.03, y0), b = mid(i, t1, D - 0.03, y0); m.glass(0x20303a, 0.5, 0.25, i * 7 + Math.round(t0 * 20), { rooms: ROOMS.office, spandrel: 0, joints: 0 }).quad(a, b, [b[0], y1, b[2]], [a[0], y1, a[2]], 0, 0, cols, 1)
  if (!bars) return; m.look(WHITE); const w = 0.03 / long(i); for (let k = 1; k < cols; k++) { const t = t0 + (t1 - t0) * k / cols; out(m, i, t - w, t + w, D - 0.07, y0, y1) } if (y1 - y0 > 1.5) out(m, i, t0, t1, D - 0.07, y0 + 0.72, y0 + 0.78) }
/** Bays from..to of the front, as shares of the whole ring. */
export const front = (far: boolean, from = 0, to = 1): Part => (m, c, y) => { const i0 = Math.round(BAYS * from), i1 = Math.round(BAYS * to)
  for (let i = i0; i < i1; i++) { if (!WEST(i)) continue; const L = long(i), g = Math.min(foot(c, y, FRAMES[i], D), foot(c, y, FRAMES[i + 1], D)) - 0.6, u = (v: number) => v / L, bars = !far, plain = PLAIN(i)
    m.look(plain ? WHITE : CREAM); out(m, i, 0, 1, D, g, TOP); if (plain) { const n = L > 10 ? [0.12, 0.32, 0.52, 0.68, 0.84] : [0.3, 0.68]; for (const [k, r] of ROWS.entries()) if (!far || !k) for (const t of n) pane(m, i, t - u(0.75), t + u(0.75), r[0], r[1], 2, bars && !k); continue }
    m.look(WHITE); out(m, i, 0.5 - u(2.05), 0.5 + u(2.05), D - 0.02, g, FIELD); for (const [k, r] of ROWS.entries()) { if (far && k) continue; pane(m, i, 0.5 - u(0.95), 0.5 + u(0.95), r[0], r[1], 3, bars && !k); if (k !== 3) for (const t of [u(1.05), 1 - u(1.05)]) pane(m, i, t - u(0.3), t + u(0.3), r[0], r[1], 1, false) } }
  if (far) return; m.look(WHITE)
  for (let i = i0; i < i1 + (to === 1 ? 1 : 0); i++) { const a = i > 0 && WEST(i - 1), b = i < BAYS && WEST(i); if (!a && !b) continue; const f = FRAMES[i], g = foot(c, y, f, D) - 0.6; m.push().move(...pt(f, D, 0)).turn(Math.atan2(f.nz, f.nx) * 180 / Math.PI).box(0.12, g, 0, 0.5, TOP - g, 0.55, 'bt').pop() }
  for (let i = i0; i < i1; i++) if (WEST(i)) top(m, i, 1, D, TOP, 8, TOP)
}
/** The two ends of the white front, where the open stand begins. */
export const sides: Part = (m, c, y) => { m.look(WHITE); for (let i = 1; i < BAYS; i++) { const a = WEST(i - 1), b = WEST(i); if (a === b) continue; const f = FRAMES[i], g = foot(c, y, f, 9) - 0.6, p = pt(f, D, g), q = pt(f, 13, g), t = pt(f, 13, 7.2), u = pt(f, 9, TOP), v = pt(f, D, TOP), r = pt(f, 9, g); if (b) { m.quad(r, p, v, u); m.quad(q, r, pt(f, 9, 8.4), t) } else { m.quad(p, r, u, v); m.quad(r, q, t, pt(f, 9, 8.4)) } } }
/** Porch before the middle of the front: a red roof that rises outwards on white legs. In the photo half behind trees; its size is that of the open height map (14 by 16 m). */
export const porch: Part = (m, c, y) => { const x0 = -88.2, x1 = -109, w = 8, n = 6, h = (t: number) => 5.6 + 1.7 * t * t, lx = (t: number) => x0 + (x1 - x0) * t, g = c.ground.base(-4128.6 + x1, -911.4) - y
  for (let k = 0; k < n; k++) { const a = k / n, b = (k + 1) / n; m.look({ tex: TEX.corrugated, col: 0xa86f5c, rough: 0.6, metal: 0.1, age: 0.5 }).quad([lx(b), h(b) + 0.35, w], [lx(a), h(a) + 0.35, w], [lx(a), h(a) + 0.35, -w], [lx(b), h(b) + 0.35, -w]); m.look({ col: 0x80382c, rough: 0.6, metal: 0.1 }).quad([lx(a), h(a), w], [lx(b), h(b), w], [lx(b), h(b), -w], [lx(a), h(a), -w])
    for (const s of [-1, 1]) { const A = [lx(a), h(a), w * s] as const, B = [lx(b), h(b), w * s] as const, C = [lx(b), h(b) + 0.35, w * s] as const, E = [lx(a), h(a) + 0.35, w * s] as const; if (s > 0) m.quad(B, A, E, C); else m.quad(A, B, C, E) } }
  m.quad([x1, h(1), -w], [x1, h(1), w], [x1, h(1) + 0.35, w], [x1, h(1) + 0.35, -w]); m.look(WHITE); for (const s of [-1, 1]) for (const t of [0.42, 0.92]) m.bar([lx(t) + 1.2, g - 0.5, s * 5.6], [lx(t), h(t), s * 6.8], 0.3, 0.22, 10)
  m.look({ col: 0x1d2326, rough: 0.4 }).quad([x0 + 0.08 - 0.12, g - 0.3, -4.4], [x0 + 0.08 - 0.12, g - 0.3, 4.4], [x0 + 0.08 - 0.12, 4.2, 4.4], [x0 + 0.08 - 0.12, 4.2, -4.4]) }
