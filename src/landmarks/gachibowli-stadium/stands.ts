// The stands: rows of concrete, the white tapering frames that carry them and the roof, and the cream wall behind the walkway. Seen through the open bays in the photo; what lies inside is a guess.
import { TEX } from '../../core/texindex.ts'
import type { Look, Mesher } from '../../core/mesh.ts'
import type { Part } from '../index.ts'
import { BAYS, foot, FRAMES, inn, out, pt, ROOF, roofAt, top, under, WEST } from './ring.ts'

export const WHITE: Look = { tex: TEX.plaster_clean, col: 0xeceae4, rough: 0.85, age: 0.4 }, CREAM: Look = { tex: TEX.plaster_clean, col: 0xd8c4b0, rough: 0.88, age: 0.4 }
const STEP: Look = { tex: TEX.concrete, col: 0xaaa69d, rough: 0.92, age: 0.5 }, DARK: Look = { col: 0x2a2826, rough: 0.9, age: 0.5 }
/** Rows run from the walkway (8 m in, 8.4 m up) down to the front wall (30 m in, 2 m up). guess: number and depth of the rows. */
const BACK = 8.4, FRONT = 2, FROM = 8.5, TO = 30, ROWS = 14
/** The two ends of the ring at the gate. */
export const ends = [0, BAYS] as const
export const rows = (a: number, b: number): Part => m => { m.look(STEP); const dd = (TO - FROM) / ROWS, dy = (BACK - FRONT) / ROWS
  for (let i = Math.round(a * BAYS); i < Math.round(b * BAYS); i++) for (let r = 0; r < ROWS; r++) { const d = FROM + dd * r, y = BACK - dy * r; top(m, i, 1, d, y, d + dd, y); inn(m, i, 0, 1, d + dd, r === ROWS - 1 ? 0 : y - dy, y) } }
/** Outer side in the open bays: walkway floor, cream wall 7.4 to 9.8 m up, dark ground floor behind the frames. */
export const outside = (far: boolean): Part => (m, c, y) => {
  for (let i = 0; i < BAYS; i++) { if (WEST(i)) continue; const g = Math.min(foot(c, y, FRAMES[i], 8), foot(c, y, FRAMES[i + 1], 8)) - 0.6
    m.look(CREAM); out(m, i, 0, 1, 7.6, 7.4, 9.8); if (!far) { inn(m, i, 0, 1, 7.85, BACK, 9.8); top(m, i, 1, 7.6, 9.8, 7.85, 9.8); under(m, i, 1, 7.6, 7.4, 13.5, 7.05) }
    m.look(DARK); out(m, i, 0, 1, far ? 9 : 13.5, g, far ? 7.4 : 7.05) } }
/** A white frame in the open part: a blade that is wide under the roof, narrow at the walkway, and stands back from the edge. */
const BLADE: readonly (readonly [number, number])[] = [[5.2, 13.4], [6.2, 9.6], [7.4, 6.6], [6.9, 0], [8.3, 0], [8.7, 6.6], [9.2, 9.6], [9.4, 13.7]]
export const frames = (far: boolean): Part => (m, c, y) => { m.look(WHITE)
  for (let i = 0; i <= BAYS; i += far ? 2 : 1) { if (i && i < BAYS && (WEST(i - 1) || WEST(i))) continue; const f = FRAMES[i], w = 0.3, g = foot(c, y, f, 7.5) - 0.6, L = [-f.nz * w, f.nx * w]
    const P = (k: number, s: number): [number, number, number] => { const [d, h] = BLADE[k], p = pt(f, d, h || g); return [p[0] + L[0] * s, p[1], p[2] + L[1] * s] }
    for (let k = 0; k < 3; k++) { const o = 7 - k; m.quad(P(k, -1), P(k + 1, -1), P(o - 1, -1), P(o, -1)); m.quad(P(o, 1), P(o - 1, 1), P(k + 1, 1), P(k, 1)); if (!far) { m.quad(P(k + 1, -1), P(k, -1), P(k, 1), P(k + 1, 1)); m.quad(P(o, -1), P(o - 1, -1), P(o - 1, 1), P(o, 1)) } } } }
/** The gate in the east, 19 m wide and open to the sky: the stands end in white walls beside it. */
export const gate: Part = (m, c, y) => { m.look(WHITE); for (const e of ends) { const f = FRAMES[e], g = foot(c, y, f, 18) - 0.8, d = [6.5, FROM, TO, TO], h = [9.8, BACK + 1.2, FRONT + 1, g]
  for (let k = 0; k < 2; k++) { const a = pt(f, d[k], g), b = pt(f, d[k + 1], g), t = pt(f, d[k + 1], h[k + 1]), u = pt(f, d[k], h[k]); if (e) m.quad(a, b, t, u); else m.quad(b, a, u, t) } } }
/** The roof: rust-red sheet, outer edge raised over a valley, long arm over the seats. */
const SHEET = (col: number, age: number): Look => ({ tex: TEX.corrugated, col, rough: 0.62, metal: 0.1, age })
export const roof = (far: boolean, a = 0, b = 1): Part => m => { const n = far ? 2 : 1, T = ROOF.thick
  for (let i = Math.round(a * BAYS); i < Math.round(b * BAYS); i += n) {
    m.look(SHEET(0xb27d69, 0.55)); top(m, i, n, 0, ROOF.out, ROOF.at, ROOF.valley); top(m, i, n, ROOF.at, ROOF.valley, ROOF.deep, ROOF.in)
    m.look(SHEET(0x80382c, 0.3)); under(m, i, n, 0, ROOF.out - 0.2, ROOF.at, ROOF.valley - T); under(m, i, n, ROOF.at, ROOF.valley - T, ROOF.deep, ROOF.in - 0.25)
    if (far) continue; m.look({ col: 0x6a3028, rough: 0.6, metal: 0.2, age: 0.4 }); out(m, i, 0, 1, 0, ROOF.out - 0.2, ROOF.out); inn(m, i, 0, 1, ROOF.deep, ROOF.in - 0.25, ROOF.in) } }
const YELLOW: Look = { col: 0xd3a02c, rough: 0.55, metal: 0.1, age: 0.35 }, TRUSS: Look = { col: 0x4a403c, rough: 0.6, metal: 0.3, age: 0.4 }, TIP: Look = { col: 0xd9c49a, rough: 0.6, metal: 0.1, age: 0.4 }
/** Yellow ties from the raised edge of the roof out to the ground, 6.5 m before it; one at every frame. */
export const ties = (sides: number): Part => (m, c, y) => { m.look(YELLOW); for (const f of FRAMES) m.bar(pt(f, -0.2, 15.7), pt(f, -6.5, foot(c, y, f, -6.5) - 0.2), 0.17, 0.17, sides) }
/** Trusses under the roof. The outer arms are in the photo; guess: the inner ones. */
export const trusses = (a: number, b: number): Part => m => { for (let i = Math.round(a * BAYS); i < Math.round(b * BAYS) + (b === 1 ? 1 : 0); i++) { const f = FRAMES[i], low = (d: number) => roofAt(d) - ROOF.thick - 0.12
  m.look(TRUSS).bar(pt(f, 6, 12.6), pt(f, 0.6, 15), 0.11, 0.11, 4).bar(pt(f, 3.3, 13.8), pt(f, 3, low(3)), 0.06, 0.06, 3).bar(pt(f, 6.2, 11.2), pt(f, 18, low(18) - 1.1), 0.12, 0.12, 4).bar(pt(f, 18, low(18) - 1.1), pt(f, 29, low(29)), 0.09, 0.09, 4)
  for (let d = 9; d < 27; d += 4.5) { const u = d < 18 ? 11.2 + (low(18) - 12.3) * (d - 6.2) / 11.8 : low(18) - 1.1 + (low(29) - low(18) + 1.1) * (d - 18) / 11; m.bar(pt(f, d, u), pt(f, d + 2.2, low(d + 2.2)), 0.05, 0.05, 3) }
  m.look(TIP); const p = pt(f, 0.9, 14.9); for (const s of [-1, 0, 1]) { const q = pt(f, -0.9, 16.3 - Math.abs(s) * 0.2); m.bar(p, [q[0] - f.nz * s * 0.9, q[1], q[2] + f.nx * s * 0.9], 0.07, 0.06, 3) } } }
/** Wall of the rooms behind the walkway, dark mouths of the stairs in it. guess: seen only as a dark gap. */
export const inner: Part = m => { m.look(DARK); for (let i = 0; i < BAYS; i++) if (WEST(i)) inn(m, i, 0, 1, 6.2, BACK, 13.4) }
