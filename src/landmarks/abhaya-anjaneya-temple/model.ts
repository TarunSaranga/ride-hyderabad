import { ShapeUtils, Vector2 } from 'three/webgpu'
import type { Mesher, V3 } from '../../core/mesh.ts'
import { TEX } from '../../core/texindex.ts'
import { frame, type Point } from '../../areas/miyapur/geometry.ts'
import { NAME } from './board.ts'
/**
 * Frame: x towards the lane in front (east), y up, z to the south, 0 in the middle of the mapped roof of the temple (Overture vc118c79c4c), the shed is v489c33a916.
 * From two photographs of 13 June 2025 (Mapillary 1716078445666029, 12 to 20 m in front of it, and 591309916907814, CC BY-SA 4.0, looked at only): steps along the whole front, a porch under blue sheet iron on orange posts
 * with a blue board, white Telugu letters; behind it a ledge of coloured waves and on it a low wall with painted columns, a niche with standing figures under a ribbed brown dome, a round disc to each side and a small
 * tower at each corner; a ribbed stone pillar in front of the niche; to the south a higher open shed with a blue roof. Heights from the picture with the mapped width of 9.3 m as the scale, +-0.6 m.
 * guess: everything behind the porch and at the back, the figures (simple shapes, no faces).
 */
export const AT: Point = [-1996.6, -7792.2]
export const { world, align } = frame(AT, -2)
const paint = (col: number, rough = 0.62) => ({ tex: TEX.plaster_clean, col, rough, age: 0.35 })
const BLUE = 0x2b86b8, BOARD = 0x1d6c93, ORANGE = 0xd4532e, PINK = 0xd987a4, GREEN = 0x4fa07c, TEAL = 0x3f9a9c, YELLOW = 0xdcb23c, CREAM = 0xe6dcc2, INDIGO = 0x3b4f9c, DOME = 0x9c4f36
export const FLOOR = 0.62, X1 = 9.1, X0 = -9.1, HALF = 4.65, SHED: readonly [number, number, number, number] = [-9.2, 4.95, 12.4, 10.6]
const sheet = { tex: TEX.corrugated, col: BLUE, rough: 0.5, metal: 0.2, age: 0.35 }, post = { col: ORANGE, rough: 0.55, age: 0.3 }

export function base(m: Mesher) {
  m.look({ tex: TEX.granite_clad, col: 0x9d968b, rough: 0.7 }); m.box((X0 + X1) / 2, -1, 0, X1 - X0, 1 + FLOOR, 2 * HALF + 0.3, 'b')
  for (let k = 0; k < 3; k++) m.box(X1 + 0.17 + k * 0.34, -1, 0, 0.36, 1 + FLOOR * (3 - k) / 4, 2 * HALF - 0.2, 'bw')
  m.look(paint(0xd7d2c6)); m.box(X1 + 0.7, -0.4, -HALF - 0.05, 0.6, 1.5, 0.6)
  // closed rooms behind the porch
  m.look(paint(0x8d7a5a)); m.box(-3.2, FLOOR, 0, 11.4, 3.1, 2 * HALF - 1, 'bt'); m.look(paint(0x3a3230, 0.8)); m.box(2.52, FLOOR, 0, 0.06, 2.35, 2.2, 'bw'); m.look(paint(YELLOW)); for (const z of [-3, 3]) m.box(2.53, FLOOR + 0.5, z, 0.06, 1.9, 0.9, 'bw')
}
export function porch(m: Mesher) {
  m.look(post); for (const x of [X1 - 0.25, 3.4]) for (const z of [-HALF + 0.15, HALF - 0.15]) m.box(x, FLOOR - 0.2, z, 0.16, 3.05, 0.16, 'b')
  m.look(sheet); const a = 2.4, b = X1 + 0.5, z = HALF + 0.35, hi = 3.95, lo = 3.42; m.quad([a, hi, z], [b, lo, z], [b, lo, -z], [a, hi, -z], 0, 0, b - a, 2 * z); m.look({ ...sheet, col: 0x8f9a9c }); m.quad([a, hi - 0.03, -z], [b, lo - 0.03, -z], [b, lo - 0.03, z], [a, hi - 0.03, z])
  m.look(paint(BOARD, 0.5)); m.box(X1 + 0.42, 2.92, 0, 0.1, 0.58, 2 * z, '')
}
const WAVES = [PINK, CREAM, GREEN, CREAM, 0x8d7bb8, CREAM]
/** The ledge over the walls: scales of plaster in rows of colours, leaning outwards. */
function ledge(m: Mesher, fine: boolean) {
  const x = 2.6, y = 3.7, q = HALF - 0.45, n = fine ? 18 : 1
  m.look(paint(CREAM)); m.box(-3.2, y, 0, 11.6, 0.16, 2 * q + 0.1, '')
  for (let r = 0; r < 3; r++) for (let i = 0; i < n; i++) { const w = (2 * q + 1.1 - r * 0.4) / n, z = -q - 0.55 + r * 0.2 + (i + 0.5) * w, o = 0.75 - r * 0.25, a = y + 0.14 + r * 0.22; m.look(paint(fine ? WAVES[(i + r * 2) % 6] : [PINK, CREAM, GREEN][r])); m.quad([x + o, a - 0.08, z + w / 2], [x + o, a - 0.08, z - w / 2], [x + o - 0.27, a + 0.2, z - w / 2], [x + o - 0.27, a + 0.2, z + w / 2]) }
  for (const s of [-1, 1]) for (let r = 0; r < 3; r++) { const o = q + 0.55 - r * 0.2, a = y + 0.14 + r * 0.22; m.look(paint([PINK, CREAM, GREEN][r])); const p: V3[] = [[-9, a - 0.08, s * o], [x + 0.75 - r * 0.25, a - 0.08, s * o], [x + 0.48 - r * 0.25, a + 0.2, s * (o - 0.2)], [-9, a + 0.2, s * (o - 0.2)]]; m.quad(...(s > 0 ? p : [p[1], p[0], p[3], p[2]]) as [V3, V3, V3, V3]) }
}
const TOP = 4.5, W = 3.3
export function crown(m: Mesher, fine = true) {
  ledge(m, fine); m.look(paint(INDIGO)); m.box(0.6, TOP, 0, 3, 0.9, 2 * W, 'b'); m.look(paint(YELLOW)); m.box(0.6, TOP + 0.9, 0, 3.2, 0.12, 2 * W + 0.2, ''); m.box(0.6, TOP, 0, 3.12, 0.1, 2 * W + 0.12, 'b')
  if (fine) for (let i = 0; i <= 12; i++) { m.look(paint([TEAL, PINK, YELLOW][i % 3])); m.lathe(2.14, TOP + 0.1, -W + i * W / 6, [[0.13, 0], [0.1, 0.12], [0.1, 0.62], [0.15, 0.78]], 7) }
  // niche with its dome
  m.look(paint(TEAL)); m.box(0.8, TOP + 0.9, 0, 2.5, 1, 1.9, 'b'); m.look(paint(0x2f3f7c)); m.box(2.02, TOP + 0.15, 0, 0.3, 1.65, 1.35, 'bw'); m.look(paint(YELLOW)); for (const s of [-1, 1]) m.box(2.1, TOP + 0.1, s * 0.78, 0.3, 1.75, 0.18, 'b'); m.box(0.9, TOP + 1.85, 0, 2.9, 0.14, 2.25, '')
  m.look(paint(DOME)); m.lathe(0.8, TOP + 1.98, 0, [[1.12, 0], [1.2, 0.18], [1.02, 0.55], [0.6, 0.86], [0.16, 0.98]], fine ? 16 : 8); m.look(paint(YELLOW)); m.lathe(0.8, TOP + 2.92, 0, [[0.14, 0], [0.22, 0.14], [0.09, 0.28], [0.13, 0.38], [0.01, 0.66]], fine ? 8 : 4)
  // towers at the corners
  for (const s of [-1, 1]) for (const x of [1.85, -0.6]) { m.look(paint(GREEN)); m.box(x, TOP + 1, s * (W - 0.3), 0.62, 0.55, 0.62, 'b'); m.look(paint(PINK)); m.lathe(x, TOP + 1.55, s * (W - 0.3), [[0.4, 0], [0.42, 0.14], [0.26, 0.42], [0.08, 0.56]], fine ? 9 : 5); m.look(paint(YELLOW)); m.lathe(x, TOP + 2.08, s * (W - 0.3), [[0.1, 0], [0.02, 0.3]], 5) }
}
/** Discs beside the niche, the figures in it, and the ribbed pillar with its three plates before it. */
export function dress(m: Mesher) {
  for (const [s, c, d] of [[1, PINK, 0xb8405c], [-1, 0x6c7fc4, 0xe9e5da]] as const) { const y = TOP + 1.62, z = s * 1.72, ring = (r0: number, r1: number, x: number, col: number) => { m.look(paint(col)); for (let i = 0; i < 18; i++) { const p = (r: number, j: number): V3 => [x, y + r * Math.sin(j / 18 * 6.2832), z - r * Math.cos(j / 18 * 6.2832)]; m.quad(p(r0, i + 1), p(r0, i), p(r1, i), p(r1, i + 1)) } }
    m.look(paint(c)); m.bar([1.72, y, z], [1.9, y, z], 0.5, 0.5, 18, true); ring(0.3, 0.48, 1.93, d); ring(0.04, 0.26, 1.94, YELLOW); m.look(paint(TEAL)); m.box(1.8, TOP + 1, z, 0.3, 0.2, 0.5, 'b') }
  for (const [z, h, c] of [[-0.42, 1, 0xd8902f], [0, 1.18, 0x3f9b66], [0.42, 1, 0xb8405c]] as const) { const y = TOP + 0.2; m.look(paint(c)); m.lathe(2.24, y, z, [[0.17 * h, 0], [0.13 * h, 0.55 * h], [0.2 * h, 0.72 * h], [0.09 * h, 0.95 * h]], 8); m.look(paint(0xc99a72)); m.lathe(2.24, y + 0.9 * h, z, [[0.06, 0], [0.12, 0.1], [0.1, 0.22]], 8); m.look(paint(YELLOW)); m.lathe(2.24, y + 0.9 * h + 0.2, z, [[0.12, 0], [0.06, 0.12], [0.01, 0.26]], 6) }
  m.look({ tex: TEX.concrete, col: 0x8a9694, rough: 0.6, age: 0.3 }); m.lathe(6.8, FLOOR, 0, [[0.42, 0], [0.42, 0.5], [0.2, 0.62], [0.2, 4.9]], 12); for (let i = 0; i < 9; i++) m.lathe(6.8, FLOOR + 3.5 + i * 0.3, 0, [[0.2, 0], [0.26, 0.05], [0.26, 0.12], [0.2, 0.17]], 12); for (let i = 0; i < 3; i++) m.box(7, FLOOR + 5 + i * 0.32, 0, 0.75 - i * 0.12, 0.09, 0.42, ''); m.lathe(6.8, FLOOR + 4.9, 0, [[0.14, 0], [0.1, 1.05], [0.02, 1.3]], 8)
  m.look({ col: 0xb9bdbe, rough: 0.35, metal: 0.7 }); for (const y of [0.35, 0.7, 1.05]) m.bar([X1 - 0.4, FLOOR + y, -1.1], [X1 - 0.4, FLOOR + y, 1.1], 0.025, 0.025, 5); for (const z of [-1.1, -0.4, 0.4, 1.1]) m.bar([X1 - 0.4, FLOOR, z], [X1 - 0.4, FLOOR + 1.05, z], 0.025, 0.025, 5)
}
export function shed(m: Mesher) {
  const [a, c, b, d] = SHED; m.look(sheet); m.quad([a, 3.7, d], [b, 4.1, d], [b, 4.1, c - 0.2], [a, 3.7, c - 0.2], 0, 0, b - a, d - c); m.look({ ...sheet, col: 0x7e8a8d }); m.quad([a, 3.67, c - 0.2], [b, 4.07, c - 0.2], [b, 4.07, d], [a, 3.67, d]); m.look({ ...sheet, col: 0x3a9ad0 }); m.box(b, 3.86, (c + d) / 2 - 0.1, 0.06, 0.3, d - c + 0.2, '')
  m.look(post); for (const z of [c + 0.1, d - 0.15]) for (const x of [b - 0.2, 5, -2, a + 0.2]) m.box(x, -0.6, z, 0.14, 4.35, 0.14, 'b'); m.look({ tex: TEX.concrete, col: 0x9b968c, rough: 0.85 }); m.box((a + b) / 2 - 1, -0.8, (c + d) / 2, b - a - 2.4, 1.1, d - c - 0.3, 'b'); m.look(paint(0x6e6a63, 0.8)); m.box(a + 0.1, 0.3, (c + d) / 2, 0.14, 3.3, d - c, 'b')
  m.look({ tex: TEX.corrugated, col: 0x3587b5, rough: 0.55, metal: 0.2, age: 0.5 }); m.box(b - 5.5, -0.3, d + 0.35, 11, 2.3, 0.05, 'b') // the sheet iron fence beside it
}
let faces: number[][] | undefined
/** White letters on the board of the porch. */
export function letters(m: Mesher) {
  const em = 0.4, k = em / 1000; faces ??= NAME.g.map(g => { const v = g.map(l => Array.from({ length: l.length / 2 }, (_, i) => new Vector2(l[2 * i], l[2 * i + 1]))); return ShapeUtils.triangulateShape(v[0], v.slice(1)).flat() })
  m.push().move(X1 + 0.49, 3.12 - NAME.b * k, NAME.w * k / 2).turn(270); m.look(paint(0xf1efe6, 0.5)); NAME.g.forEach((g, i) => { const id: number[] = []; for (const l of g) for (let j = 0; j < l.length; j += 2) id.push(m.v(l[j] * k, l[j + 1] * k, 0, 0, 0, 1, l[j] * k, l[j + 1] * k)); const t = faces![i]; for (let j = 0; j < t.length; j += 3) m.tri(id[t[j]], id[t[j + 1]], id[t[j + 2]]) }); m.pop()
}
export function far(m: Mesher) { m.look(paint(0x6f6355)); m.box(-3.2, -1, 0, 11.4, 4.7, 2 * HALF - 1, 'bt'); porch(m); crown(m, false); const [a, c, b, d] = SHED; m.look(sheet); m.box((a + b) / 2, 3.7, (c + d) / 2, b - a, 0.3, d - c, '') }
