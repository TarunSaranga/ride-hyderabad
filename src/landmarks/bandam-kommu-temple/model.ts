import { BUCKET, PATTERN, type Mesher } from '../../core/mesh.ts'
import { TEX } from '../../core/texindex.ts'
import { frame, type Point } from '../../areas/miyapur/geometry.ts'
import type { Part } from '../index.ts'
/**
 * Frame: x towards the road (east), y up, z to the south, 0 in the middle of the mapped outline (OpenStreetMap way 355694791).
 * From four photos of 11 February 2020 (Mapillary, sequence swaq, CC BY-SA 4.0, looked at only): pillared hall with a painted ledge, top at 4.6 m; orange wall of 1.3 m; stepped tower behind it, top
 * about 11.5 m; flag on a pole with loudspeakers; peepal on a round platform; a low granite back painted with white and red stripes; a small yellow shrine beyond it. +-1 m in place, +-0.7 m in height.
 * guess: number and place of the pillars, what stands in the dark behind them, the west side, all small figures (simple shapes, no faces).
 */
export const { world, align } = frame([-6913.8, -8117.2], 1.8)
const paint = (col: number, rough = 0.62) => ({ tex: TEX.plaster_clean, col, rough, age: 0.4 })
const RED = 0xa8402f, BLUE = 0x3d6fae, SKY = 0x7fb0cf, PINK = 0xcf7f8c, GREEN = 0x3f8a5a, TEAL = 0x3f918e, YELLOW = 0xd8a93a, CREAM = 0xe5dabd, ORANGE = 0xd9713a, GOLD = 0xc99a3c
const E = 7.85, S = 5.4, UNDER = 3.65, LEDGE = 4.6, OUT = 0.95, PILLARS = [-1.9, 1.5, 4.7, 7.3]
/** Wall round the yard: ends in the frame; the gap towards the road is the gate. */
export const WALLS: readonly [Point, Point][] = [[[-8.6, 6.6], [9.2, 6.6]], [[9.2, 6.6], [9.2, -2.6]], [[9.2, -4.8], [9.2, -6]], [[9.2, -6], [-8.6, -6]]]

function ledge(m: Mesher, waves: boolean) {
  // slab, then a board leaning outwards all round with a red lip on top
  const x0 = -E - 0.2, x1 = E, a = [[x0, S], [x1, S], [x1, -S], [x0, -S]] as const, b = [[x0 - 0.5, S + OUT], [x1 + OUT, S + OUT], [x1 + OUT, -S - OUT], [x0 - 0.5, -S - OUT]] as const
  m.look(paint(0xb9ad94, 0.8)); m.quad([b[3][0], UNDER, b[3][1]], [b[2][0], UNDER, b[2][1]], [b[1][0], UNDER, b[1][1]], [b[0][0], UNDER, b[0][1]]); m.quad([b[0][0], LEDGE + 0.12, b[0][1]], [b[1][0], LEDGE + 0.12, b[1][1]], [b[2][0], LEDGE + 0.12, b[2][1]], [b[3][0], LEDGE + 0.12, b[3][1]])
  for (let i = 0; i < 4; i++) {
    const p = b[i], q = b[(i + 1) % 4], L = Math.hypot(q[0] - p[0], q[1] - p[1]), dx = (q[0] - p[0]) / L, dz = (q[1] - p[1]) / L, nx = -dz, nz = dx, at = (t: number, y: number, o: number): [number, number, number] => [p[0] + dx * t + nx * o, y, p[1] + dz * t + nz * o]
    m.look(paint(SKY)); m.quad(at(0, UNDER, 0), at(L, UNDER, 0), at(L, LEDGE, 0.08), at(0, LEDGE, 0.08)); m.look(paint(RED)); m.quad(at(-0.1, LEDGE, 0.14), at(L + 0.1, LEDGE, 0.14), at(L + 0.1, LEDGE + 0.14, 0.14), at(-0.1, LEDGE + 0.14, 0.14)); m.quad(at(0, UNDER - 0.08, 0.03), at(L, UNDER - 0.08, 0.03), at(L, UNDER + 0.06, 0.05), at(0, UNDER + 0.06, 0.05))
    if (waves) { const n = Math.round(L / 1.1); for (let k = 0; k < n; k++) { const t = L * (k + 0.5) / n, w = L / n * 0.44; m.look(paint(k % 2 ? PINK : CREAM)); m.quad(at(t - w, UNDER + 0.34, 0.075), at(t, UNDER + 0.16, 0.06), at(t + w, UNDER + 0.34, 0.075), at(t, UNDER + 0.72, 0.115)); m.look(paint(BLUE)); m.quad(at(t - w * 0.5, UNDER + 0.38, 0.095), at(t, UNDER + 0.3, 0.085), at(t + w * 0.5, UNDER + 0.38, 0.095), at(t, UNDER + 0.54, 0.115)) } }
  } void a
}
export function hall(m: Mesher) {
  m.look({ tex: TEX.granite_clad, col: 0x8f867c, rough: 0.6 }); m.box(0.2, -0.8, 0, 2 * E + 0.6, 1.15, 2 * S + 0.6, 'b')
  ledge(m, true)
  // the closed room below the tower, dark red grilles between the pillars
  m.look(paint(CREAM)); m.box(-5.1, 0.35, 0, 5, UNDER - 0.35, 2 * S - 1, 'bt')
  for (const x of PILLARS) for (const z of [-S + 0.5, S - 0.5]) pillar(m, x, z); for (const z of [-1.7, 1.7]) pillar(m, PILLARS[3], z)
  m.look({ tex: PATTERN.bars, pitch: 0.14, fill: 0.2, col: 0x6b2a22, rough: 0.6 }, BUCKET.CUT)
  for (const z of [-S + 0.5, S - 0.5]) for (let i = 0; i < 3; i++) { const a = PILLARS[i] + 0.25, b = PILLARS[i + 1] - 0.25; m.quad([a, 0.35, z], [b, 0.35, z], [b, 2.9, z], [a, 2.9, z]) }
  for (const [a, b] of [[4.65, 1.95], [-1.95, -4.65]]) m.quad([PILLARS[3], 0.35, a], [PILLARS[3], 0.35, b], [PILLARS[3], 2.9, b], [PILLARS[3], 2.9, a])
}
function pillar(m: Mesher, x: number, z: number) {
  m.look(paint(RED)); m.box(x, 0.35, z, 0.5, 0.55, 0.5, 'b'); m.look(paint(GREEN)); m.box(x, 0.9, z, 0.36, 1.05, 0.36, 'bt'); m.look(paint(YELLOW)); m.box(x, 1.95, z, 0.46, 0.14, 0.46, ''); m.look(paint(BLUE)); m.box(x, 2.09, z, 0.36, 1.05, 0.36, 'bt'); m.look(paint(RED)); m.box(x, 3.14, z, 0.62, 0.51, 0.62, 'b')
}
export function wall(m: Mesher) {
  for (const [a, b] of WALLS) { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), x = (a[0] + b[0]) / 2, z = (a[1] + b[1]) / 2, along = a[1] === b[1]; m.look(paint(ORANGE, 0.75)); m.box(x, -0.9, z, along ? L + 0.2 : 0.2, 2.15, along ? 0.2 : L, 'b'); m.look(paint(0xb9562c, 0.75)); m.box(x, 1.25, z, along ? L + 0.3 : 0.32, 0.07, along ? 0.32 : L + 0.1, '') }
  m.look(paint(0x8c3f25)); for (const z of [-2.6, -4.8]) m.box(9.2, -0.9, z, 0.34, 2.5, 0.34, 'b'); m.box(9.2, 0.05, -3.7, 0.06, 1.35, 1.86, '')
  m.look({ tex: TEX.concrete, col: 0x9a948a, rough: 0.85 }); for (const z of [3.2, 0.9]) { m.box(11, 0.02, z, 0.42, 0.44, 0.14, 'b'); m.box(11, 0.02, z + 1.4, 0.42, 0.44, 0.14, 'b'); m.box(11, 0.46, z + 0.7, 0.46, 0.08, 1.8, ''); m.box(10.82, 0.54, z + 0.7, 0.08, 0.42, 1.8, 'b') }
}
const TIERS: readonly [number, number, number][] = [[3.5, 1.35, PINK], [3, 1.15, TEAL], [2.45, 1, BLUE], [1.95, 0.85, PINK]]
export function tower(m: Mesher) {
  m.push().move(-4.9, LEDGE + 0.1, -0.4); m.look(paint(CREAM)); m.box(0, 0, 0, 3.9, 0.3, 3.9, 'b'); let y = 0.3
  TIERS.forEach(([w, h, c], i) => {
    m.look(paint(c)); m.box(0, y, 0, w - 0.35, h, w - 0.35, 'b'); m.look(paint(i % 2 ? YELLOW : CREAM)); m.box(0, y + h - 0.2, 0, w, 0.12, w, ''); m.look(paint(RED)); m.box(0, y + h - 0.08, 0, w - 0.14, 0.08, w - 0.14, 'b')
    for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { // a round-headed field in the middle of each side, small towers at the corners
      m.look(paint(i % 2 ? PINK : BLUE)); m.box(a * (w / 2 - 0.14), y, b * (w / 2 - 0.14), a ? 0.2 : 0.8 - i * 0.1, h * 0.72, b ? 0.2 : 0.8 - i * 0.1, 'b'); m.look(paint(YELLOW)); m.lathe(a * (w / 2 - 0.12), y + h * 0.7, b * (w / 2 - 0.12), [[0.34 - i * 0.04, 0], [0.26 - i * 0.03, 0.16], [0.02, 0.32]], 7)
    }
    for (const a of [-1, 1]) for (const b of [-1, 1]) { m.look(paint([GREEN, YELLOW, PINK, SKY][i])); m.lathe(a * (w / 2 - 0.24), y, b * (w / 2 - 0.24), [[0.2, 0], [0.2, h * 0.42], [0.27, h * 0.5], [0.2, h * 0.68], [0.02, h * 0.84]], 6) }
    y += h
  })
  m.look(paint(GREEN)); m.lathe(0, y, 0, [[0.62, 0], [0.58, 0.3], [0.86, 0.42], [0.9, 0.62], [0.72, 0.95], [0.3, 1.2], [0.1, 1.26]], 12); m.look(paint(YELLOW)); m.lathe(0, y + 0.36, 0, [[0.9, 0], [0.96, 0.05], [0.9, 0.1]], 12)
  m.look({ col: GOLD, rough: 0.35, metal: 0.6 }); m.lathe(0, y + 1.24, 0, [[0.12, 0], [0.2, 0.12], [0.08, 0.24], [0.13, 0.33], [0.015, 0.62]], 8); m.pop()
}
/** Orange cloth on a pole, in the tree and on the roof. */
export function flags(m: Mesher) {
  for (const [x, z, y0, y1, k] of [[-0.6, 1.6, LEDGE, 9.9, 1], [13.35, -1.6, 0.3, 14.6, 1.5]]) {
    m.look({ col: 0x8d8f8d, rough: 0.5, metal: 0.4 }); m.bar([x, y0, z], [x, y1, z], 0.035, 0.03, 6); m.look({ tex: TEX.fabric, col: 0xd9702a, rough: 0.9 })
    const p: [number, number, number][] = [[x, y1, z], [x, y1 - 1.05 * k, z], [x + 0.75 * k, y1 - 1.5 * k, z + 0.12]]; m.quad(p[0], p[1], p[2], p[0]); m.quad(p[0], p[2], p[1], p[0])
  }
  m.look({ col: 0x9da1a1, rough: 0.5, metal: 0.3 }); for (const s of [-1, 1]) m.bar([-0.6, 7.6, 1.6], [-0.6 + 0.34 * s, 7.62, 1.75], 0.05, 0.2, 9)
}
/** Round platform with an orange rim about the peepal; the tree itself is in pipeline/ameenpur/streets.json. */
export function platform(m: Mesher) {
  m.look(paint(0xcf6a3c, 0.8)); m.lathe(13.2, -0.5, -1.8, [[1.9, 0], [1.9, 0.86], [1.66, 0.86], [1.66, 0.7]], 18); m.look({ tex: TEX.soil_red }); m.cap(Array.from({ length: 18 }, (_, i): Point => [13.2 + 1.68 * Math.cos(i / 18 * 6.2832), -1.8 + 1.68 * Math.sin(i / 18 * 6.2832)]), 0.24)
}
/** An arch with a seated figure on the edge of the roof. */
export function niche(m: Mesher) {
  m.push().move(E + 0.2, LEDGE + 0.12, 3.7); m.look(paint(BLUE)); m.box(-0.25, 0, 0, 0.12, 1.1, 1, 'b'); m.look(paint(GREEN)); for (const s of [-1, 1]) m.box(0, 0, s * 0.62, 0.42, 1.1, 0.2, 'b')
  const arc = Array.from({ length: 9 }, (_, i): [number, number, number] => { const t = Math.PI * i / 8; return [0, 1.1 + 0.62 * Math.sin(t), 0.62 * Math.cos(t)] }); m.look(paint(TEAL)); for (let i = 0; i < 8; i++) m.bar(arc[i], arc[i + 1], 0.13, 0.13, 6)
  seated(m, 0, 0.12, 0, 0.95, PINK); for (const s of [-1, 1]) { m.look(paint(GREEN)); m.lathe(0, 1.1, s * 0.62, [[0.16, 0], [0.2, 0.1], [0.12, 0.22], [0.02, 0.4]], 7); seated(m, 0, 0, s * 1.3, 0.62, s < 0 ? YELLOW : SKY) } m.pop()
}
function seated(m: Mesher, x: number, y: number, z: number, h: number, c: number) {
  m.look(paint(c)); m.lathe(x, y, z, [[0.36 * h, 0], [0.38 * h, 0.14 * h], [0.18 * h, 0.3 * h]], 7); m.look(paint(0xc99a72)); m.lathe(x, y + 0.27 * h, z, [[0.15 * h, 0], [0.2 * h, 0.24 * h], [0.07 * h, 0.32 * h], [0.12 * h, 0.4 * h], [0.09 * h, 0.52 * h]], 7); m.look(paint(YELLOW)); m.lathe(x, y + 0.77 * h, z, [[0.12 * h, 0], [0.08 * h, 0.12 * h], [0.015, 0.24 * h]], 6)
}
/** Garlands under the ledge, and a figure in each field of the tower's first two steps. */
export function ornament(m: Mesher) {
  m.look(paint(0xd98a2a, 0.9)); for (let i = 0; i < 9; i++) { const z = -S + 0.9 + i * 1.13; for (let k = 0; k < 4; k++) { const f = (t: number): [number, number, number] => [E + 0.5, UNDER - 0.12 - 0.5 * Math.sin(Math.PI * t), z + t * 1.05]; m.bar(f(k / 4), f((k + 1) / 4), 0.045, 0.045, 4) } }
  m.push().move(-4.9, LEDGE + 0.4, -0.4); [0, 1.35].forEach((y, i) => { const o = TIERS[i][0] / 2 + 0.06; for (const [a, b] of [[1, 0], [0, 1], [0, -1]]) seated(m, a * o, y + 0.05, b * o, 0.72 - i * 0.1, [RED, GREEN][i]) }); m.pop()
}
/** The painted back of granite: middle x, z in the world, half length, height above the ground, half width. */
export const ROCK: readonly (readonly [number, number, number, number, number, number])[] = [[-6904.2, -8140.2, 4.8, 1.25, 2.9, 0], [-6908.2, -8145, 3, 1.1, 2.2, 0.5]]
/** Smooth whale-backs with stripes of whitewash and red earth running down from the crest. */
export const rocks = (stripes: boolean): Part => (m, ctx, y) => {
  for (const [X, Z, a, h, c, turn] of ROCK) {
    const n = 26, k = 6, C = Math.cos(turn), T = Math.sin(turn), at = (t: number, r: number, up = 0): [number, number, number] => {
      const w = 1 + 0.1 * Math.sin(3 * t + X) + 0.06 * Math.sin(5 * t), u = a * r * w * Math.cos(t), v = c * r * w * Math.sin(t), x = X + u * C - v * T, z = Z + u * T + v * C
      return [x + 6913.8, ctx.ground.base(x, z) - y - 0.12 + (h + 0.12) * (1 - r ** 2.6) + up, z + 8117.2]
    }
    m.look({ tex: TEX.granite_rock, tri: true, rough: 0.92, col: 0x958a80 })
    for (let j = 0; j < k; j++) for (let i = 0; i < n; i++) { const t = -i / n * 6.2832, s = -(i + 1) / n * 6.2832, r = j / k, q = (j + 1) / k; if (j) m.quad(at(t, q), at(s, q), at(s, r), at(t, r)); else m.quad(at(t, q), at(s, q), at(0, 0), at(0, 0)) }
    if (stripes) for (let i = 0; i < 15; i++) { const t = -i / 15 * 6.2832, d = 0.035, R = [0.32, 0.55, 0.75, 0.9, 0.98]; m.look({ tex: TEX.plaster_old, col: i % 2 ? 0xa35a4a : 0xe6e2d6, rough: 0.9 }); for (let j = 0; j < 4; j++) m.quad(at(t + d / R[j + 1], R[j + 1], 0.02), at(t - d / R[j + 1], R[j + 1], 0.02), at(t - d / R[j], R[j], 0.02), at(t + d / R[j], R[j], 0.02)) }
  }
}
export const SHRINE: Point = [-6902.2, -8147.4]
/** Small yellow shrine beyond the rock: slab on blue posts, a closed back, garlands. */
export const shrine: Part = (m, ctx, y) => {
  m.push().move(SHRINE[0] + 6913.8, ctx.ground.base(...SHRINE) - y, SHRINE[1] + 8117.2); m.look(paint(CREAM)); m.box(0, -0.6, 0, 2.6, 0.95, 3.2, 'b'); m.look(paint(YELLOW)); m.box(-0.75, 0.35, 0, 0.9, 2.25, 2.5, 'bt'); m.look(paint(TEAL)); for (const s of [-1, 1]) m.box(1, 0.35, s * 1.3, 0.24, 2.25, 0.24, 'bt')
  m.look(paint(0xe0b030)); m.box(0.1, 2.6, 0, 2.9, 0.32, 3.5, ''); m.look(paint(RED)); m.box(-0.28, 0.35, 0, 0.06, 1.7, 0.9, 'bw'); m.look(paint(0xd98a2a, 0.9)); for (let i = 0; i < 7; i++) m.box(1.3, 2.25 - (i % 2) * 0.12, -1.35 + i * 0.45, 0.07, 0.36 + (i % 2) * 0.12, 0.09, ''); m.pop()
}
export function far(m: Mesher) {
  m.look(paint(0x6d4a40)); m.box(-0.2, -0.8, 0, 2 * E - 0.6, UNDER + 0.8, 2 * S - 0.8, 'bt'); ledge(m, false); m.look(paint(ORANGE, 0.75)); for (const [a, b] of WALLS) { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), along = a[1] === b[1]; m.box((a[0] + b[0]) / 2, -0.9, (a[1] + b[1]) / 2, along ? L : 0.2, 2.2, along ? 0.2 : L, 'b') }
  let y = LEDGE + 0.4; for (const [w, h, c] of TIERS) { m.look(paint(c)); m.box(-4.9, y, -0.4, w - 0.1, h, w - 0.1, 'b'); y += h } m.look(paint(GREEN)); m.lathe(-4.9, y, -0.4, [[0.6, 0], [0.88, 0.5], [0.3, 1.2], [0.02, 1.85]], 8)
}
