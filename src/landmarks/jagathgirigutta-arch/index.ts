// The painted temple arch over the bazaar street of Jagathgiri Gutta: three pillars in coloured bands, the middle one with a small shrine, a tiled ledge, and three niches with figures on top.
// Seen on five Mapillary photos of 2 February 2019 (763669351015571, 2887279061588769, 808464086439869, 1414463565556227, 319948646193849, CC BY-SA 4.0, looked at only). Measures from them and what is guessed: docs/research/landmarks/jagathgirigutta-arch.json
import type { Landmark } from '../index.ts'
import type { Mesher } from '../../core/mesh.ts'
import { TEX } from '../../core/texindex.ts'

const AT: [number, number] = [4580.9, -7117.6], TURN = 22, HALF = 6.8, UNDER = 4.9, WIDE = 15.8
const paint = (col: number) => ({ tex: TEX.plaster_clean, col, rough: 0.6, age: 0.4 }), PINK = 0xd98795, BLUE = 0x4f8fc0, TEAL = 0x57b3a6, YELLOW = 0xe3b844, CREAM = 0xefe6cf, RED = 0xb8483c, WHITE = 0xeeece4, BANDS = [RED, YELLOW, BLUE, CREAM, PINK, TEAL, YELLOW, WHITE, BLUE, PINK, CREAM, RED]
function pillar(m: Mesher, x: number, fine: boolean) {
  if (!fine) { m.look(paint(0xc9a79a)).box(x, -0.6, 0, 0.8, UNDER + 0.6, 0.8, 'bt'); return } const r = Math.SQRT2 * 0.38
  m.look(paint(CREAM)).box(x, -0.6, 0, 1.1, 1.15, 1.1, 'b'); BANDS.forEach((c, i) => { const y = 0.55 + i * 0.3, k = i % 3 === 1 ? 1.22 : i % 3 === 2 ? 1.06 : 1; m.look(paint(c)); m.push().move(x, 0, 0).turn(45); m.lathe(0, y, 0, [[r * k * 0.94, 0], [r * k, 0.07], [r * k, 0.23], [r * k * 0.94, 0.3]], 4); m.pop() }); m.look(paint(YELLOW)).box(x, 4.15, 0, 1.05, 0.2, 1.05, ''); m.look(paint(PINK)).box(x, 4.35, 0, 1.3, 0.22, 1.2, ''); m.look(paint(CREAM)).box(x, 4.57, 0, 1.6, 0.33, 1.3, '')
}
/** The middle pillar: a cell open to both sides under a round arch, a figure of saffron and brown in it, blue canopy. */
function shrine(m: Mesher, fine: boolean) {
  if (!fine) { m.look(paint(0xc9a79a)).box(0, -0.6, 0, 1.4, UNDER + 0.6, 1.4, 'bt'); return }
  m.look(paint(RED)).box(0, -0.6, 0, 1.7, 1.2, 1.7, 'b'); m.look(paint(CREAM)); for (const x of [-1, 1]) m.box(x * 0.65, 0.6, 0, 0.26, 1.9, 1.4, 'b'); m.look(paint(0x3c5f8a)).box(0, 0.6, 0, 1.04, 1.9, 0.12, 'b')
  for (const s of [-1, 1]) {
    m.look(paint(0xc9662e)).lathe(0, 0.6, s * 0.36, [[0.26, 0], [0.32, 0.18], [0.18, 0.62], [0.24, 0.86], [0.08, 0.98]], 9); m.look(paint(0x8a5c3a)).lathe(0, 1.54, s * 0.36, [[0.05, 0], [0.14, 0.12], [0.12, 0.26], [0.03, 0.36]], 8); m.look({ col: 0x2f86c9, rough: 0.7, age: 0.3 }).box(0, 2.2, s * 0.62, 1, 0.3, 0.3, '')
    for (let j = 0; j < 8; j++) { const a = Math.PI * j / 8, b = Math.PI * (j + 1) / 8; m.look(paint(j % 2 ? PINK : BLUE)); m.bar([Math.cos(a) * 0.72, 2.45 + Math.sin(a) * 0.72, s * 0.7], [Math.cos(b) * 0.72, 2.45 + Math.sin(b) * 0.72, s * 0.7], 0.11, 0.11, 5) } }
  m.look(paint(CREAM)).box(0, 2.5, 0, 1.3, 0.75, 1.3, ''); BANDS.slice(0, 4).forEach((c, i) => m.look(paint(c)).box(0, 3.25 + i * 0.27, 0, 1.0 + (i % 2) * 0.14, 0.27, 1.0 + (i % 2) * 0.14, '')); m.look(paint(PINK)).box(0, 4.33, 0, 1.4, 0.24, 1.2, ''); m.look(paint(CREAM)).box(0, 4.57, 0, 1.8, 0.33, 1.3, '')
}
/** A niche with an arch and a standing figure, open to both sides. */
function niche(m: Mesher, x: number, y: number, k: number, body: number) {
  m.look(paint(CREAM)).box(x, y, 0, 1.5 * k, 0.2, 0.8, 'b'); for (const s of [-1, 1]) { m.look(paint(TEAL)).box(x + s * 0.56 * k, y + 0.2, 0, 0.16, 1.1 * k, 0.5, 'b'); m.look(paint(s > 0 ? YELLOW : PINK)).lathe(x + s * 0.92 * k, y, 0, [[0.2, 0], [0.24, 0.3 * k], [0.12, 0.7 * k], [0.02, 1 * k]], 7) } m.look(paint(0x8fb7cf)).box(x, y + 0.2, 0, 1 * k, 1.1 * k, 0.1, 'b')
  for (let j = 0; j < 8; j++) { const a = Math.PI * j / 8, b = Math.PI * (j + 1) / 8, r = 0.62 * k; m.look(paint(j % 2 ? CREAM : YELLOW)); m.bar([x + Math.cos(a) * r, y + 0.2 + 1.1 * k + Math.sin(a) * r, 0], [x + Math.cos(b) * r, y + 0.2 + 1.1 * k + Math.sin(b) * r, 0], 0.13, 0.13, 5) } m.look({ col: 0xcf9f2e, rough: 0.4, metal: 0.6 }).lathe(x, y + 0.2 + 1.78 * k, 0, [[0.06, 0], [0.13, 0.12], [0.05, 0.26], [0.01, 0.42]], 7)
  for (const s of [-1, 1]) { m.look(paint(body)).lathe(x, y + 0.2, s * 0.16, [[0.18 * k, 0], [0.22 * k, 0.1], [0.15 * k, 0.6 * k], [0.24 * k, 0.86 * k], [0.06, 0.98 * k]], 8); m.look(paint(0xb98c66)).lathe(x, y + 0.2 + 0.95 * k, s * 0.16, [[0.05, 0], [0.12 * k, 0.1 * k], [0.1 * k, 0.24 * k], [0.02, 0.42 * k]], 8) }
}
function arch(m: Mesher, fine: boolean) {
  for (const x of [-HALF, HALF]) pillar(m, x, fine); shrine(m, fine)
  m.look(paint(0xd8d3c4)).box(0, UNDER, 0, WIDE - 1, 0.55, 1.5, ''); if (fine) for (const s of [-1, 1]) for (let i = 0; i < 10; i++) m.look(paint([TEAL, PINK, YELLOW, BLUE][i % 4])).box(-6.8 + i * 1.51, UNDER + 0.08, s * 0.76, 0.8, 0.36, 0.04, '')
  // ledge of glazed tiles to both sides
  for (const s of [-1, 1]) { const n = fine ? 26 : 1, w = WIDE / n; for (let i = 0; i < n; i++) { const a = -WIDE / 2 + i * w, b = a + w, P: [number, number, number][] = [[a, UNDER + 0.5, s * 1.45], [b, UNDER + 0.5, s * 1.45], [b, UNDER + 1.15, s * 0.5], [a, UNDER + 1.15, s * 0.5]]; m.look({ col: i % 2 ? 0x8fcabb : 0xdfe9dd, rough: 0.4, age: 0.35 }); m.quad(...(s > 0 ? P : [P[1], P[0], P[3], P[2]]) as [typeof P[0], typeof P[0], typeof P[0], typeof P[0]]) } } m.look(paint(CREAM)).box(0, UNDER + 0.42, 0, WIDE, 0.1, 2.9, '')
  const y = UNDER + 1.15; m.look(paint(0xcfe0dd)).box(0, y - 0.1, 0, WIDE - 0.8, 0.3, 1, 'b'); if (!fine) { m.box(0, y, 0, WIDE - 1, 0.95, 0.4, 'b'); m.look(paint(CREAM)).box(0, y, 0, 1.7, 2.6, 0.6, 'b'); for (const x of [-3.7, 3.7]) m.box(x, y, 0, 1.3, 1.9, 0.6, 'b'); return }
  for (let i = 0; i < 40; i++) { const x = -7.2 + i * 14.4 / 39; if (Math.abs(x) < 1 || Math.abs(Math.abs(x) - 3.7) < 0.8) continue; m.look(paint([PINK, BLUE, YELLOW][i % 3])).lathe(x, y + 0.2, 0, [[0.1, 0], [0.13, 0.16], [0.06, 0.34], [0.12, 0.52], [0.09, 0.62]], 6) } m.look(paint(WHITE)); for (const [a, b] of [[-7.4, -4.5], [-2.9, -1], [1, 2.9], [4.5, 7.4]]) m.box((a + b) / 2, y + 0.8, 0, b - a, 0.14, 0.34, '')
  niche(m, 0, y + 0.1, 1.15, 0x8b7f78); niche(m, -3.7, y + 0.1, 0.8, 0x4f9a68); niche(m, 3.7, y + 0.1, 0.8, 0x4f86b0); for (const x of [-7.3, 7.3]) m.look(paint(YELLOW)).lathe(x, y + 0.2, 0, [[0.26, 0], [0.32, 0.3], [0.14, 0.7], [0.2, 0.86], [0.02, 1.25]], 8)
}
const landmark: Landmark = {
  id: 'jagathgirigutta-arch', name: 'Arch of Jagathgiri Gutta', at: AT, r: 9, reach: 260, far(m) { m.push().turn(TURN); arch(m, false); m.pop() }, near(m) { m.push().turn(TURN); arch(m, true); m.pop() },
  solids(s, _, y) { const a = TURN * Math.PI / 180; for (const x of [-HALF, 0, HALF]) s.addCircle(AT[0] + x * Math.cos(a), AT[1] + x * Math.sin(a), x ? 0.6 : 0.9, y - 1, y + UNDER) },
}
export default landmark
