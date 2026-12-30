import { BUCKET, PATTERN, type Mesher } from '../../core/mesh.ts'
import { TEX } from '../../core/texindex.ts'
import { words } from '../../build/letters.ts'

/**
 * Street front of the Pochamma temple. Frame: x towards the road (0 = face of the low walls), y up, z along the road to the south, 0 at the middle of the gateway's roof.
 * Places and heights: two street photos of 11 February 2020 (KartaView 2080250, pictures 229 and 230), the camera's place from the size of the station's name sign; +-0.7 m along the
 * road, +-0.3 m in height. guess: number, pose and dress of the small figures, which are only simple shapes here; depth of the gateway.
 */
export const WALLS = [[2.1, 10], [-9.5, -3.3]] as const, COLUMNS = [1.5, -2.7], ROOF = { n: -5.6, s: 4, front: 0.7, back: -2.9, y: 5.3 }
const paint = (col: number, rough = 0.6) => ({ tex: TEX.plaster_clean, col, rough, age: 0.35 })
const RED = 0xa53a2e, BLUE = 0x2b5aa6, TEAL = 0x3b9a94, GREEN = 0x3f8c4b, YELLOW = 0xd8a531, PINK = 0xcf6a7f, CREAM = 0xe2d3a4, SKIN = [0xd9a45f, 0x5f8fb8, 0xc98a5a, 0x7fae6a]
const BRIGHT = [RED, TEAL, YELLOW, BLUE, PINK, GREEN]

/** Low wall: stripes at the foot, tiled panels in frames, a rounded ledge. */
export const wall = (m: Mesher) => {
  for (const [a, b] of WALLS) {
    const n = Math.round((b - a) / 0.85), w = (b - a) / n, mid = (a + b) / 2
    m.look(paint(CREAM)); m.box(-0.18, -0.6, mid, 0.36, 3.05, b - a, 'b')
    for (let i = 0; i < n; i++) { m.look(paint([BLUE, RED, GREEN][i % 3])); m.box(0.02, -0.6, a + (i + 0.5) * w, 0.16, 1.15, w, 'b') }
    m.look(paint(RED)); for (const y of [0.55, 2.02]) m.box(0.05, y, mid, 0.2, 0.13, b - a, ''); m.look(paint(TEAL)); m.box(0.08, 2.4, mid, 0.62, 0.2, b - a, ''); m.look(paint(YELLOW)); m.box(0.08, 2.15, mid, 0.34, 0.25, b - a, 'b')
    const k = Math.round((b - a) / 1.25), q = (b - a) / k; for (let i = 0; i < k; i++) { const z = a + (i + 0.5) * q; m.look({ tex: TEX.ceramic_tile, col: 0xc8794a, rough: 0.45, age: 0.35 }); m.box(0.02, 0.72, z, 0.12, 1.26, q - 0.16, 'bw'); m.look(paint(YELLOW)); m.box(0.075, 0.95, z, 0.06, 0.8, 0.34, 'bw'); m.look(paint(RED)); m.box(0.085, 1.05, z, 0.07, 0.55, 0.18, 'bw') }
  }
}
/** Someone of the many that sit and stand there: skirt, chest, head, crown. No faces. */
const figure = (m: Mesher, x: number, y: number, z: number, h: number, i: number, sit = false) => {
  const t = h / (sit ? 1 : 1.35), b = BRIGHT[i * 5 % 6], s = SKIN[i % 4]; m.push().move(x, y, z)
  m.look(paint(b)); m.lathe(0, 0, 0, sit ? [[0.34 * t, 0], [0.36 * t, 0.16 * t], [0.17 * t, 0.3 * t]] : [[0.2 * t, 0], [0.19 * t, 0.4 * t], [0.15 * t, 0.66 * t]], 6); const c = (sit ? 0.28 : 0.64) * t
  m.look(paint(s)); m.lathe(0, c, 0, [[0.14 * t, 0], [0.19 * t, 0.26 * t], [0.07 * t, 0.34 * t], [0.11 * t, 0.42 * t], [0.09 * t, 0.53 * t]], 6); m.look(paint(YELLOW)); m.lathe(0, c + 0.5 * t, 0, [[0.12 * t, 0], [0.08 * t, 0.1 * t], [0.015, 0.2 * t]], 6)
  m.look(paint(s)); for (const k of [-1, 1]) { m.bar([0, c + 0.26 * t, k * 0.18 * t], [0.14 * t, c + 0.06 * t, k * 0.27 * t], 0.045 * t, 0.04 * t, 4); m.bar([0.14 * t, c + 0.06 * t, k * 0.27 * t], [0.2 * t, c + 0.24 * t, k * 0.2 * t], 0.04 * t, 0.035 * t, 4) } m.pop()
}
/** Round arches with a figure in each, on the ledge. */
export const niches = (part: 0 | 1) => (m: Mesher) => {
  const [a, b] = WALLS[part], k = Math.round((b - a) / 1.28), q = (b - a) / k
  for (let i = 0; i < k; i++) {
    const z = a + (i + 0.5) * q, c = BRIGHT[(i * 2 + 1 + part) % 6], d = BRIGHT[(i + 4) % 6]; m.look(paint(c)); for (const s of [-1, 1]) { m.box(0.05, 2.6, z + s * 0.47, 0.3, 0.5, 0.16, 'b'); m.look(paint(d)); m.box(0.05, 3.1, z + s * 0.47, 0.36, 0.08, 0.22, ''); m.look(paint(c)) }
    const arc = (r: number, x: number, n = 7): [number, number, number][] => Array.from({ length: n + 1 }, (_, j) => { const t = Math.PI * j / n; return [x, 3.18 + r * Math.sin(t) * 0.95, z + r * Math.cos(t)] }), o = arc(0.58, 0.2), p = arc(0.36, 0.2), w = arc(0.58, -0.1)
    m.look(paint(c)); for (let j = 1; j < o.length; j++) { m.look(paint(j % 2 ? c : d)); m.quad(p[j - 1], o[j - 1], o[j], p[j]); m.quad(o[j - 1], w[j - 1], w[j], o[j]); m.quad([p[j - 1][0] - 0.3, p[j - 1][1], p[j - 1][2]], p[j - 1], p[j], [p[j][0] - 0.3, p[j][1], p[j][2]]) }
    m.look(paint(d)); m.lathe(0.05, 3.7, z, [[0.12, 0], [0.07, 0.12], [0.1, 0.2], [0.015, 0.36]], 6); m.look(paint(0x2d4f78)); m.box(-0.12, 2.6, z, 0.06, 0.95, 0.9, 'bw'); figure(m, 0.1, 2.6, z, 0.74, i + part * 3, true)
  }
}
/** Square column with the upright lion that stands against it, a green snake along its chest. */
export const column = (i: number) => (m: Mesher) => {
  const z = COLUMNS[i]; m.look(paint(RED)); m.box(0.05, -0.6, z, 1.05, 1.5, 0.95, 'b'); m.look(paint(BLUE)); m.box(-0.12, 0.9, z, 0.6, 4.4, 0.7, 'tb'); m.look(paint(RED)); m.box(0.2, 0.9, z, 0.05, 4.1, 0.46, 'bt'); m.look(paint(YELLOW)); m.box(-0.12, 4.95, z, 0.78, 0.35, 0.86, 't')
  const G = paint(0xd19a2a, 0.5); m.look(G); const x = 0.44
  for (const s of [-1, 1]) { m.bar([x, 0.9, z + s * 0.17], [x - 0.02, 1.5, z + s * 0.19], 0.1, 0.12, 6); m.bar([x - 0.02, 1.5, z + s * 0.19], [x + 0.02, 2.15, z + s * 0.12], 0.13, 0.17, 6); m.box(x + 0.1, 0.9, z + s * 0.17, 0.32, 0.12, 0.2, 'b'); m.bar([x, 3.05, z + s * 0.2], [x + 0.28, 2.7, z + s * 0.24], 0.1, 0.08, 6); m.bar([x + 0.28, 2.7, z + s * 0.24], [x + 0.36, 3.05, z + s * 0.14], 0.08, 0.1, 6) }
  m.lathe(x - 0.02, 1.95, z, [[0.2, 0], [0.24, 0.3], [0.2, 0.6], [0.27, 1.1], [0.2, 1.4]], 8); m.look(paint(0xb9632a)); m.lathe(x - 0.04, 3.2, z, [[0.2, 0], [0.34, 0.2], [0.35, 0.5], [0.2, 0.74], [0.02, 0.8]], 9)
  m.look(G); m.box(x + 0.27, 3.42, z, 0.26, 0.34, 0.3, ''); m.box(x + 0.36, 3.33, z, 0.14, 0.09, 0.24, ''); m.look(paint(0xefe6d2)); m.box(x + 0.41, 3.41, z, 0.06, 0.06, 0.22, ''); m.look(paint(0x1c1a18)); for (const s of [-1, 1]) m.box(x + 0.4, 3.62, z + s * 0.09, 0.03, 0.06, 0.06, '')
  m.look(paint(0x3f9a45, 0.45)); m.sweep([[x + 0.42, 3.36, z], [x + 0.4, 2.9, z + 0.06], [x + 0.3, 2.4, z - 0.06], [x + 0.28, 1.9, z + 0.1], [x + 0.22, 1.4, z + 0.3], [x + 0.1, 1, z + 0.42]], [[-0.07, 0], [0, -0.07], [0.07, 0], [0, 0.07]])
}
/** Two leaves of wrought iron. */
export const gate = (m: Mesher) => {
  const [a, b] = [COLUMNS[1] + 0.5, COLUMNS[0] - 0.5], c = (a + b) / 2, x = -0.1, rise = (z: number) => 2.05 + 0.75 * Math.cos((z - c) / (b - a) * Math.PI); m.look({ col: 0x1b1c1e, rough: 0.5, metal: 0.4, age: 0.3 })
  const n = 12; for (let i = 0; i < n; i++) { const p = a + (b - a) * i / n, q = a + (b - a) * (i + 1) / n; m.bar([x, rise(p), p], [x, rise(q), q], 0.03, 0.03, 4); m.bar([x, 0.1, p], [x, rise(p) + 0.12, p], 0.014, 0.014, 4); if (i % 2) m.bar([x, 1.2, p], [x, 1.55, q], 0.012, 0.012, 4) } for (const y of [0.12, 1.1]) m.bar([x, y, a], [x, y, b], 0.026, 0.026, 4); for (const z of [a, c - 0.04, c + 0.04, b]) m.bar([x, 0, z], [x, rise(z), z], 0.035, 0.035, 4)
  m.look({ tex: PATTERN.bars, pitch: 0.13, fill: 0.16, col: 0x1b1c1e, rough: 0.5 }, BUCKET.CUT); for (let i = 0; i < n; i++) { const p = a + (b - a) * i / n, q = a + (b - a) * (i + 1) / n; m.quad([x, 0.1, q], [x, 0.1, p], [x, rise(p), p], [x, rise(q), q], b - q, 0, b - p, 2.4) }
}
/** Slab over the gate: blue beams, the band with the name, a waving ledge on three sides. */
export const slab = (m: Mesher) => {
  const { n, s, front: f, back: r, y } = ROOF, mid = (n + s) / 2, len = s - n; m.look(paint(BLUE)); m.box((f + r) / 2, y - 0.42, mid, 0.34, 0.42, len - 1, 't'); for (const z of COLUMNS) m.box((f + r) / 2, y - 0.42, z, f - r - 0.5, 0.42, 0.34, 't')
  m.look(paint(YELLOW)); for (const z of COLUMNS) m.box(r + 0.35, -0.5, z, 0.34, y + 0.1, 0.34, 'tb')
  m.look(paint(CREAM)); m.box((f + r) / 2, y, mid, f - r, 0.45, len, ''); const wave = (p: [number, number], q: [number, number]) => { // ledge with waves hanging from it
    const L = Math.hypot(q[0] - p[0], q[1] - p[1]), dx = (q[0] - p[0]) / L, dz = (q[1] - p[1]) / L, ox = -dz, oz = dx, k = Math.round(L / 0.3), at = (t: number, o: number, h: number): [number, number, number] => [p[0] + dx * t + ox * o, h, p[1] + dz * t + oz * o]
    m.look(paint(TEAL)); m.quad(at(0, 0.32, y + 0.45), at(L, 0.32, y + 0.45), at(L, 0, y + 0.72), at(0, 0, y + 0.72)); m.look(paint(PINK)); m.quad(at(0, 0, y + 0.45), at(L, 0, y + 0.45), at(L, 0.32, y + 0.45), at(0, 0.32, y + 0.45))
    for (let i = 0; i < k; i++) { const a = L * i / k, b = L * (i + 1) / k, c = (a + b) / 2; m.look(paint(i % 2 ? BLUE : TEAL)); m.quad(at(a, 0.33, y + 0.3), at(c, 0.33, y + 0.2), at(c, 0.33, y + 0.56), at(a, 0.33, y + 0.5)); m.quad(at(c, 0.33, y + 0.2), at(b, 0.33, y + 0.3), at(b, 0.33, y + 0.5), at(c, 0.33, y + 0.56)) } }
  wave([f, s], [f, n]); wave([f, n], [r, n]); wave([r, s], [f, s])
  m.look(paint(0xa8b0a2)); m.quad([r, y + 0.72, s], [f, y + 0.72, s], [f, y + 0.72, n], [r, y + 0.72, n]); m.quad([r, y + 0.4, n], [r, y + 0.4, s], [r, y + 0.72, s], [r, y + 0.72, n])
  m.push().move(f, 0, mid).turn(-90); m.look(paint(0x8c1f1c, 0.5)); words(m, 'SRI SRI SRI POCHAMMA THALLI TEMPLE', 0, y + 0.03, 0.01, 0.24, { mid: true }); m.pop()
}
/** The crowd of figures on the roof and the small tower in the middle. */
export const crown = (part: 0 | 1 | 2) => (m: Mesher) => {
  const { n, s, front: f, y } = ROOF, Y = y + 0.72, mid = (n + s) / 2
  if (part === 2) { m.push().move(f - 1.3, Y, mid); [[1.7, 0.45, PINK], [1.35, 0.45, YELLOW], [1.02, 0.4, BLUE], [0.74, 0.36, TEAL]].reduce((h, [w, t, c]) => { m.look(paint(c)); m.box(0, h, 0, w * 0.8, t, w, 'b'); m.look(paint(CREAM)); m.box(0, h + t - 0.08, 0, w * 0.8 + 0.12, 0.09, w + 0.12, ''); return h + t }, 0); m.look(paint(GREEN)); m.lathe(0, 1.66, 0, [[0.34, 0], [0.4, 0.14], [0.2, 0.34], [0.05, 0.42]], 8); m.look(paint(YELLOW)); m.lathe(0, 2.05, 0, [[0.05, 0], [0.11, 0.08], [0.05, 0.18], [0.01, 0.34]], 6); m.pop(); return }
  const k = 7, L = (s - n - 0.6) / 2, a = part ? mid : n + 0.3; for (let i = 0; i < k; i++) { const z = a + (i + 0.5) * L / k, h = 0.95 + (i * 7 % 3) * 0.12; figure(m, f - 0.3 - (i % 2) * 0.12, Y, z, h, i + part * 4, i % 4 === 1) }
  const e = part ? s - 0.35 : n + 0.35; for (let i = 0; i < 3; i++) figure(m, f - 0.95 - i * 0.62, Y, e, 1.15 + (i % 2) * 0.15, i + 2 + part * 3); m.look(paint(part ? PINK : TEAL)); m.box(f - 0.85, Y, a + L / 2, 0.24, 0.8, L - 0.3, 'b')
}
export const far = (m: Mesher) => {
  for (const [a, b] of WALLS) { m.look(paint(0xb0744c)); m.box(-0.1, -0.6, (a + b) / 2, 0.4, 3.1, b - a, 'b'); m.look(paint(0x5a8a92)); m.box(0, 2.5, (a + b) / 2, 0.34, 1.2, b - a, 'b') }
  m.look(paint(BLUE)); for (const z of COLUMNS) { m.box(-0.1, -0.6, z, 0.65, 5.9, 0.75, 'tb'); m.look(paint(0xd19a2a)); m.box(0.4, 0.9, z, 0.45, 3, 0.5, 'b'); m.look(paint(BLUE)) }
  const { n, s, front: f, back: r, y } = ROOF; m.look(paint(TEAL)); m.box((f + r) / 2, y, (n + s) / 2, f - r + 0.5, 0.72, s - n + 0.5, ''); m.look(paint(0xb8785a)); m.box(f - 0.5, y + 0.72, (n + s) / 2, 0.7, 1, s - n - 0.6, 'b'); m.look(paint(PINK)); m.box(f - 1.3, y + 0.72, (n + s) / 2, 1.1, 1.2, 1.4, 'b'); m.look(paint(GREEN)); m.box(f - 1.3, y + 1.9, (n + s) / 2, 0.6, 0.8, 0.7, 'b')
}
