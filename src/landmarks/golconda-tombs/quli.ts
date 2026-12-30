// The tomb of Muhammad Quli Qutb Shah, who founded Hyderabad; died 1612. The greatest of them: a terrace with 28 arches on each side, blind and open by turns, on it a low platform and the cube with a stone column on every corner,
// a porch of three bays on stone pillars in each side, the hanging balcony of pierced stucco, an attic of small arches, four towers and the dome. Measured on two photos against the outlines of the map (58 to 61 m and 23.2 m) and the published 42.5 m.
import type { Landmark, Part } from '..'
import { BUCKET, PATTERN, type Mesher } from '../../core/mesh.ts'
import type { Solids } from '../../core/solids.ts'
import { CROWN, DARKER, DEEP, LIME, WORN, arcade, calyx, dome, lime, merlons, spike, turret } from '../qutb-tombs/kit.ts'
import { CREAM, DOOR, GRANITE, STONE, grave, stairs, stone } from './plain.ts'

const AT: [number, number] = [1267.4, 4842.5], TURN = 2, T = 29.7, TOMB: [number, number] = [1.6, 3.8]      // the tomb stands a little south-east of the middle of its terrace, as the map has it
const H1 = 4.2, H2 = 5.4, W = 11.1, P = 15, BAL = 14, BALTOP = 17.1, ATTIC = 19.8, TIP = 21.3, R = 9.9, FOOT = 24.2, CROWNY = FOOT + CROWN * R
const four = (m: Mesher, f: (q: number) => void) => { for (let q = 0; q < 4; q++) { m.push().turn(q * 90); f(q); m.pop() } }
const at = (f: Part, tomb = true): Part => (m, c, y) => { m.push().turn(TURN); if (tomb) m.move(TOMB[0], 0, TOMB[1]); f(m, c, y); m.pop() }
/** 14 pairs of arches: one blind, one open to the vaults under the terrace. */
const terrace = (q: number): Part => m => { m.push().turn(q * 90)
  const n = 14, b = 2 * T / n / 2; for (let i = 0; i < n; i++) for (const k of [0, 1]) { const u0 = -T + (2 * i + k) * b, open = !k === (i % 2 === 0 || i > 1) && !(i === 0); arcade(m, u0, u0 + b, 0.35, 3.75, -T, 1, { w: 1.42, spring: 1.75, rise: 0.95, deep: open ? 1.6 : 0.16 }, { seg: 8, col: CREAM, age: 0.9, back: open ? 0x37332e : 0xd9ceb7, foot: 0.5 }) }
  stone(m, STONE, 0.9).box(0, -2.5, -T - 0.04, 2 * T + 0.1, 2.88, 0.2, 'bs').box(0, 3.72, -T - 0.12, 2 * T + 0.5, 0.2, 0.5, 's').box(0, 3.92, -T + 0.1, 2 * T + 0.2, 0.3, 0.5, ''); m.pop() }
const decks: Part = m => {
  stone(m, 0xb0aaa0, 0.6).box(0, H1 - 0.3, 0, 2 * T - 0.4, 0.3, 2 * T - 0.4, 'bnsew')
  m.push().turn(0); for (const q of [0, 2]) { m.push().turn(q * 90); stairs(m, -T + 8, T + 0.1, H1, 3.4); m.pop() } m.pop()
}
const low: Part = m => { stone(m, STONE, 0.9).box(0, H1 - 0.1, 0, 2 * P, H2 - H1 + 0.1, 2 * P, 'b'); stone(m, GRANITE, 0.6).box(0, H2 - 0.24, 0, 2 * P + 0.24, 0.24, 2 * P + 0.24, 'b'); m.push().move(0, H1, 0); four(m, () => stairs(m, 0, P + 0.1, H2 - H1, 3.2)); m.pop(); for (const [x, z] of [[-13.4, -6], [-13.4, 5], [13.3, 7]] as const) grave(m, x, H2, z, 2.2, 0) }
/** One side: porch in the middle, a framed blind arch on each hand. */
const side = (q: number): Part => m => { m.push().turn(q * 90)
  const z = -W, y0 = H2, top = BAL - 0.1, p = 4.55, py = 11.3      // half the porch, its lintel
  lime(m, CREAM, 0.7); for (const s of [-1, 1]) { const a = s > 0 ? p : -W + 0.7, b = s > 0 ? W - 0.7 : -p
    arcade(m, a, b, y0, py + 0.6, z, 1, { w: 2.5, spring: 3.1, rise: 1.7, deep: 0.3 }, { seg: 14, col: CREAM, back: 0xe2d9c6, foot: y0 + 0.35, age: 0.6 })
    const c = (a + b) / 2; stone(m, 0x9a8071, 0.6); for (const e of [-1, 1]) m.box(-(c + e * 1.85), y0, z - 0.05, 0.66, 5.4, 0.12, 'bs'); m.box(-c, y0 + 5.1, z - 0.05, 4.36, 0.75, 0.12, 's'); for (const e of [-1, 1]) m.box(-c + e * 1.4, y0 + 0.35, z - 0.02, 0.24, 3.4, 0.1, 'bs')
    m.look({ col: DOOR, rough: 1 }).box(-c - 0.1, y0 + 3.6, z + 0.27, 0.34, 0.5, 0.06, 'bs') }
  // the porch: 3.2 m deep, two pillars with brackets, a stone lintel and three doors behind blind arches
  const d = 3.2; lime(m, CREAM, 0.7).quad([p, y0, z + d], [-p, y0, z + d], [-p, py, z + d], [p, py, z + d]); for (const s of [-1, 1]) { if (s > 0) m.quad([p, y0, z], [p, y0, z + d], [p, py, z + d], [p, py, z]); else m.quad([-p, y0, z + d], [-p, y0, z], [-p, py, z], [-p, py, z + d]) }
  arcade(m, -p + 0.2, p - 0.2, y0, py - 0.4, z + d - 0.35, 3, { w: 2.3, spring: 3.1, rise: 1.35, deep: 0.28 }, { seg: 10, col: CREAM, back: 0xd9ceb7, foot: y0 + 0.3 }); m.look({ col: DOOR, rough: 0.95 }).box(0, y0, z + d - 0.2, 1.3, 2.4, 0.14, 'bs'); stone(m, 0x8a7a6d, 0.6).box(0, y0 + 2.4, z + d - 0.4, 2.5, 0.3, 0.3, 's')
  lime(m, DEEP, 0.9).quad([-p, py, z], [p, py, z], [p, py, z + d], [-p, py, z + d]); stone(m, STONE, 0.75); for (const s of [-1, 1]) { m.box(s * 1.55, y0, z + 0.4, 0.62, 0.5, 0.62, 'b'); m.lathe(s * 1.55, y0 + 0.5, z + 0.4, [[0.3, 0], [0.26, 0.3], [0.25, 3.7], [0.38, 4], [0.38, 4.25]], 8); m.box(s * 1.55, py - 1.05, z + 0.4, 1.7, 0.34, 0.4, '').box(s * 1.55, py - 0.72, z + 0.4, 2.4, 0.28, 0.4, 't'); m.box(s * (p - 0.2), y0, z + 0.4, 0.44, py - y0, 0.6, 'b') }
  m.box(0, py - 0.45, z + 0.35, 2 * p, 0.5, 0.7, ''); for (let i = 0; i < 4; i++) m.box(-p + 0.4 + i * (2 * p - 0.8) / 3, py - 0.2, z - 0.3, 0.3, 0.3, 0.7, 's')
  // over it plain plaster, a string of stone, pairs of brackets under the balcony
  lime(m, CREAM, 0.75).quad([W, py + 0.05, z], [-W, py + 0.05, z], [-W, top, z], [W, top, z]); stone(m, 0x9a8071, 0.7).box(0, py + 1.0, z - 0.04, 2 * W - 1, 0.34, 0.12, 's').box(0, y0, z - 0.06, 2 * W, 0.4, 0.14, 'bs')
  for (const x of [-7, -2.4, 2.4, 7]) for (const e of [-0.4, 0.4]) { stone(m, STONE, 0.8).box(x + e, BAL - 0.9, z - 0.35, 0.26, 0.4, 0.7, 's').box(x + e, BAL - 0.5, z - 0.6, 0.26, 0.42, 1.2, 's') }
  m.pop() }
/** The balcony: three bands of stucco, the middle one pierced; its corners stand out over the columns. */
const balcony = (fine: boolean): Part => m => four(m, () => {
  const o = 1.55, z = -W - o, L = W - 1.2, band = (x: number, w: number, zz: number, d: number) => {
    lime(m, 0xb9ad98, 0.95).box(x, BAL, zz + d / 2, w, 0.55, d, 's').box(x, BAL + 0.55, zz + d / 2 - 0.14, w + 0.28, 0.16, d + 0.1, 's').box(x, BALTOP - 0.75, zz + d / 2 - 0.1, w + 0.2, 0.2, d, 's').box(x, BALTOP - 0.16, zz + d / 2 - 0.16, w + 0.32, 0.18, d + 0.1, 's')
    if (!fine) { lime(m, 0x8f8574, 0.95).box(x, BAL + 0.7, zz + d / 2, w, BALTOP - BAL - 0.8, d, 'bts'); return }
    lime(m, 0x6d665a, 0.95).box(x, BAL + 0.7, zz + 0.4, w, BALTOP - BAL - 1.4, 0.1, 'bts'); lime(m, 0x8f8574, 0.95).box(x, BALTOP - 0.56, zz + 0.2, w, 0.4, 0.2, 'bts'); m.look({ tex: PATTERN.mesh, pitch: 0.42, fill: 0.42, col: 0xcbbfab, rough: 0.92 }, BUCKET.CUT).quad([x + w / 2, BAL + 0.72, zz + 0.05], [x - w / 2, BAL + 0.72, zz + 0.05], [x - w / 2, BALTOP - 0.75, zz + 0.05], [x + w / 2, BALTOP - 0.75, zz + 0.05])
    lime(m, 0xcabfab, 0.9); const n = Math.max(2, Math.round(w / 1.5)); for (let i = 0; i <= n; i++) m.box(x - w / 2 + i * w / n, BAL + 0.7, zz + 0.05, 0.22, BALTOP - BAL - 1.4, 0.2, 'bst'); const k = Math.round(w / 0.42); for (let i = 0; i < k; i++) { const a = x - w / 2 + (i + 0.5) * w / k; m.quad([a + 0.17, BAL + 0.02, zz - 0.01], [a - 0.17, BAL + 0.02, zz - 0.01], [a - 0.02, BAL - 0.34, zz - 0.01], [a + 0.02, BAL - 0.34, zz - 0.01].map((v, i) => i === 0 ? a + 0.02 : v) as [number, number, number]) }
    if (n) lime(m, 0xcabfab, 0.9) }
  band(0, 2 * L, z, 1.6); lime(m, WORN, 0.9).quad([L, BAL + 0.02, -W], [-L, BAL + 0.02, -W], [-L, BAL + 0.02, z], [L, BAL + 0.02, z].map((v, i) => i === 1 ? BAL + 0.02 : v) as [number, number, number])
  // the corner bay, eight-sided, on the head of the column
  const C = -W - 0.15; m.push().move(C, 0, C); lime(m, 0xb9ad98, 0.95); m.lathe(0, 0, 0, [[1.1, BAL - 0.35], [2.15, BAL - 0.05], [2.15, BAL + 0.55], [2.3, BAL + 0.62], [2.3, BAL + 0.72], [2.1, BAL + 0.74]], 8); lime(m, fine ? 0x9d927f : 0x8f8574, 0.95).lathe(0, 0, 0, [[2.1, BAL + 0.74], [2.1, BALTOP - 0.75]], 8); lime(m, 0xb9ad98, 0.95).lathe(0, 0, 0, [[2.1, BALTOP - 0.75], [2.28, BALTOP - 0.7], [2.28, BALTOP - 0.55], [2.12, BALTOP - 0.5], [2.12, BALTOP - 0.16], [2.32, BALTOP - 0.12], [2.32, BALTOP + 0.04], [0, BALTOP + 0.06]], 8)
  if (fine) { lime(m, 0xd3c8b4, 0.9); for (let i = 0; i < 8; i++) { m.push().turn(i * 45 + 22.5); for (const u of [-0.45, 0.45]) m.push().move(u, BAL + 1.55, -2.1 * Math.cos(Math.PI / 8) - 0.01).tilt(-90).lathe(0, 0, 0, [[0.36, 0], [0.3, 0.06], [0.12, 0.09], [0, 0.09]], 8).pop(); m.pop() } }
  stone(m, STONE, 0.75); m.lathe(0, 0, 0, fine ? [[1.05, H2], [1.05, H2 + 0.5], [0.92, H2 + 0.7], [0.88, BAL - 2.0], [1.02, BAL - 1.85], [1.02, BAL - 1.6], [0.9, BAL - 1.5], [1.35, BAL - 0.85], [1.35, BAL - 0.6], [1.75, BAL - 0.2], [1.75, BAL - 0.02]] : [[0.95, H2], [0.9, BAL - 1.5], [1.7, BAL - 0.1]], fine ? 8 : 6); m.pop() })
const attic = (fine: boolean): Part => m => { const A = W - 0.5; four(m, () => { arcade(m, -A, A, BAL + 0.5, ATTIC - 0.5, -A, 15, { w: 0.86, spring: BALTOP - BAL + 0.35, rise: 0.62, deep: 0.3 }, { seg: fine ? 6 : 2, col: CREAM, back: 0xcabd9f, flat: !fine, age: 0.8 }); lime(m, 0xb9ad98, 0.95).box(0, ATTIC - 0.5, -A + 0.1, 2 * A + 0.2, 0.42, 0.44, 's').box(0, ATTIC - 0.08, -A + 0.05, 2 * A + 0.4, 0.14, 0.6, 's'); lime(m, 0xcabfab, 0.9); if (fine) merlons(m, A - 0.6, ATTIC, -A + 0.15, 1.42, TIP - ATTIC); else m.box(0, ATTIC, -A + 0.15, 2 * A, 0.8, 0.2, 'b') }); lime(m, WORN, 0.9).box(0, ATTIC - 0.2, 0, 2 * A, 0.2, 2 * A, 'b') }
const towers = (fine: boolean): Part => m => four(m, () => { const c = -W - 0.05; if (fine) turret(m, c, BALTOP - 0.1, c, 0.92, 5.2, [], 12, true, 0x80776a); else { lime(m, LIME, 0.9); m.lathe(c, BALTOP, c, [[0.92, 0], [0.88, 5.2], [1.1, 6], [0.5, 6.9], [0, 8.2]], 5) } })
const top = (fine: boolean): Part => m => { calyx(m, R, ATTIC, FOOT, fine ? 48 : 14, fine ? 40 : 0); if (fine) { lime(m, 0xcabfab, 0.85) } }
const bulb = (fine: boolean): Part => m => { dome(m, R, FOOT, fine ? 56 : 16, fine ? 2 : 0, 0, ...DARKER); if (fine) spike(m, R, CROWNY, 4.9); else { lime(m, DEEP).lathe(0, CROWNY, 0, [[0.4, -0.2], [0, 4.6]], 4) } }
const PIECES = [terrace(0), terrace(1), terrace(2), terrace(3), decks].map(f => at(f, false)).concat([low, side(0), side(1), side(2), side(3), balcony(true), attic(true), towers(true), top(true), bulb(true)].map(f => at(f)))
export const quli: Landmark = {
  id: 'tomb-muhammad-quli', name: 'Tomb of Muhammad Quli Qutb Shah', at: AT, r: 44, reach: 440, near: PIECES[0], parts: PIECES.slice(1),
  far(m, c, y) {
    at(m => { four(m, () => { lime(m, CREAM, 0.9).quad([T, -2, -T], [-T, -2, -T], [-T, H1, -T], [T, H1, -T]); m.look({ col: 0x4a443c, rough: 0.95 }); for (let i = 1; i < 14; i++) m.quad([-T + (i + 0.5) * 2 * T / 14 + 1.75, 0.4, -T - 0.05], [-T + (i + 0.5) * 2 * T / 14 + 0.35, 0.4, -T - 0.05], [-T + (i + 0.5) * 2 * T / 14 + 0.5, 3, -T - 0.05], [-T + (i + 0.5) * 2 * T / 14 + 1.6, 3, -T - 0.05]) }); stone(m, 0xb0aaa0, 0.6).box(0, H1 - 0.1, 0, 2 * T, 0.1, 2 * T, 'bnsew') }, false)(m, c, y)
    at((m, c, y) => { stone(m, STONE, 0.9).box(0, H1, 0, 2 * P, H2 - H1, 2 * P, 'b'); four(m, () => { lime(m, CREAM, 0.8).quad([W, H2, -W], [-W, H2, -W], [-W, BAL, -W], [W, BAL, -W]); lime(m, 0x8d8272, 0.9).box(0, H2, -W - 0.05, 9.1, 5.9, 0.1, 'bs'); m.look({ col: 0x57504a, rough: 1 }).box(0, H2, -W - 0.08, 8.3, 5.2, 0.1, 'bs') }); balcony(false)(m, c, y); attic(false)(m, c, y); towers(false)(m, c, y); top(false)(m, c, y); bulb(false)(m, c, y) })(m, c, y)
  },
  solids(s: Solids, _, y) { const a = TURN * Math.PI / 180, c = Math.cos(a), d = Math.sin(a), ring = (h: number, ox: number, oz: number, hi: number) => { const p = [[-h, -h], [h, -h], [h, h], [-h, h]].map(([u, v]) => [AT[0] + (u + ox) * c - (v + oz) * d, AT[1] + (u + ox) * d + (v + oz) * c]); p.forEach((q, i) => { const r = p[(i + 1) % 4]; s.addWall(q[0], q[1], r[0], r[1], y - 2, y + hi) }) }; ring(T, 0, 0, H1); ring(W + 0.8, ...TOMB, BALTOP) },
}
