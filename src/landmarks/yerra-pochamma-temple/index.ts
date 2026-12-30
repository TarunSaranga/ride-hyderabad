import type { Landmark } from '../index.ts'
import type { Mesher } from '../../core/mesh.ts'
import { TEX } from '../../core/texindex.ts'
import { word } from '../metro-stations/boards.ts'
import W from './words.json' with { type: 'json' }
/**
 * Temple of Yerra Pochamma in Allwyn Colony, and the roof of sheet metal that shades the street before it. Seen on Mapillary photos of 12 April 2026 (949764811249542, 1314013523926943, 1269025028652804, 1875271280526687, CC BY-SA 4.0, looked at only).
 * Measures and guesses: docs/research/landmarks/yerra-pochamma-temple.json. Two frames, both with x to the right of who looks at the front and +z towards the looker: the temple faces east over the lane, the roof's banner faces up the street.
 */
type P = readonly [number, number, number]
const AT: P = [3388, 0, -7019], TEMPLE = { x: 3375.75, z: -7023.1, a: -90, w: 11.2, d: 12.4 }, ROOF = { x: 3398, z: -7019.1, a: -109.8, half: 6.3, w0: -4.7, w1: 5.6, eave: 4.5, top: 5.5 }
const paint = (col: number, rough = 0.6) => ({ tex: TEX.plaster_clean, col, rough, age: 0.35 }), MINT = 0x4fae93, PINK = 0xcf7fae, BLUE = 0x4d79b8, PURPLE = 0x5a5296, RED = 0xb03036, CREAM = 0xdccdb0, GOLD = 0xb98f3f, SKIN = 0xc98a5a
const at = (F: { x: number; z: number; a: number }, m: Mesher, f: () => void) => { m.push().move(F.x - AT[0], 0, F.z - AT[2]).turn(F.a); f(); m.pop() }
const place = (F: { x: number; z: number; a: number }, x: number, z: number): [number, number] => { const a = F.a * Math.PI / 180, c = Math.cos(a), s = Math.sin(a); return [F.x + c * x - s * z, F.z + s * x + c * z] }
/** Flat shape round a middle, facing +z and leaning back by `lean` from bottom to top. */
function fan(m: Mesher, x: number, y: number, z: number, rx: number, ry: number, from: number, to: number, lean = 0) { const n = 10, c = m.v(x, y, z, 0, 0.3, 1, 0, 0); let q = -1; for (let i = 0; i <= n; i++) { const t = from + (to - from) * i / n, dy = Math.sin(t) * ry, p = m.v(x + Math.cos(t) * rx, y + dy, z - dy * lean, 0, 0.3, 1, 0, 0); if (i) m.tri(c, q, p); q = p } }
/** Seated figure of painted cement: crossed legs, body, head with a crown, arms. */
function figure(m: Mesher, x: number, y: number, z: number, k: number, robe: number, body = SKIN) {
  m.look(paint(robe)); m.lathe(x, y, z, [[0.36 * k, 0], [0.4 * k, 0.1 * k], [0.26 * k, 0.26 * k], [0.15 * k, 0.34 * k]], 9); m.look(paint(body)); m.lathe(x, y + 0.32 * k, z, [[0.14 * k, 0], [0.18 * k, 0.24 * k], [0.05 * k, 0.4 * k]], 8); m.lathe(x, y + 0.7 * k, z, [[0.04 * k, 0], [0.1 * k, 0.08 * k], [0.08 * k, 0.2 * k]], 8)
  m.look(paint(GOLD, 0.4)); m.lathe(x, y + 0.86 * k, z, [[0.11 * k, 0], [0.09 * k, 0.12 * k], [0.02 * k, 0.26 * k]], 8); m.look(paint(body)); for (const s of [-1, 1]) { m.bar([x + s * 0.16 * k, y + 0.6 * k, z], [x + s * 0.33 * k, y + 0.42 * k, z + 0.08 * k], 0.045 * k, 0.04 * k, 5); m.bar([x + s * 0.33 * k, y + 0.42 * k, z + 0.08 * k], [x + s * 0.3 * k, y + 0.68 * k, z + 0.12 * k], 0.04 * k, 0.03 * k, 5) }
}
function hall(m: Mesher, fine: boolean) {
  const { w, d } = TEMPLE, h = w / 2; m.look(paint(CREAM)); m.box(0, -0.8, -d / 2 - 0.35, w, 5, d - 0.5, 'b')
  // dark grille with the open door in the middle, on a footing of tiles with a red lotus band
  m.look({ col: 0x1c1f1a, rough: 0.7 }); m.box(0, 0.4, -0.09, w - 0.9, 3, 0.06, 'nb'); m.look({ tex: TEX.ceramic_tile, col: 0xd8cbb2, rough: 0.35, age: 0.3 }); for (const s of [-1, 1]) m.box(s * (h / 2 + 0.85), 0.75, 0, h - 1.7, 0.95, 0.24, ''); m.look(paint(0x4a4038)); for (const s of [-1, 1]) m.box(s * (h / 2 + 0.85), -0.8, 0, h - 1.7, 1.3, 0.24, 'bt'); m.look(paint(RED)); for (const s of [-1, 1]) m.box(s * (h / 2 + 0.85), 0.5, 0.02, h - 1.7, 0.25, 0.3, '')
  m.look({ tex: TEX.granite_clad, col: 0x222428, rough: 0.35, age: 0.15 }); for (const s of [-1, 1]) m.box(s * 1.95, -0.8, 0.08, 0.6, 2.75, 0.4, 'b')
  // cornice of lotus petals, the dark board above it, the parapet's foot
  m.look(paint(GOLD, 0.45)); m.box(0, 3.28, 0.32, w + 0.3, 0.2, 0.5, ''); m.look(paint(PINK)); m.quad([-h - 0.15, 3.48, 0.62], [h + 0.15, 3.48, 0.62], [h + 0.15, 3.98, 0.3], [-h - 0.15, 3.98, 0.3]); m.look(paint(0x23695a)); m.box(0, 3.9, 0, w + 0.2, 0.42, 0.62, ''); m.look(paint(BLUE)); m.box(0, 4.32, 0.05, w + 0.3, 0.12, 0.7, '')
  if (!fine) { m.look(paint(PINK)); for (const x of [-3.3, 3.1]) m.box(x, 4.44, -0.05, 1.7, 1.5, 0.4, 'b'); m.look(paint(0x3c5a86)); m.box(0, 4.44, -0.05, 2, 2.1, 0.5, 'b'); m.look(paint(PURPLE)); m.box(0, 4.44, -0.05, w - 0.4, 0.7, 0.3, 'b') }
}
function front(m: Mesher) {
  const { w } = TEMPLE, h = w / 2; for (let i = 0; i < 8; i++) { const x = -h + 0.7 + i * (w - 1.4) / 7; m.look(paint(BLUE)); fan(m, x, 3.93, 0.36, 0.66, 0.41, Math.PI, 2 * Math.PI, 0.64); m.look(paint(MINT)); fan(m, x, 3.92, 0.385, 0.57, 0.33, Math.PI, 2 * Math.PI, 0.64); m.look(paint(0xd8cda8)); fan(m, x, 3.9, 0.41, 0.2, 0.09, Math.PI, 2 * Math.PI, 0.64) }
  m.look({ col: 0xd9d6b8, rough: 0.5 }); for (const [n, x, em] of [['left', -3.6, 0.22], ['mid', 0, 0.23], ['right', 3.4, 0.22]] as const) word(m, W[n], x - W[n].w * em / 2000, 4.04, 0.32, em, 0.02, 'front')
  m.look({ col: 0x5b5f4c, rough: 0.5, metal: 0.4 }); for (let y = 1.8; y < 3.25; y += 0.13) for (const s of [-1, 1]) m.box(s * (h / 2 + 0.95), y, -0.03, h - 1.9, 0.025, 0.03, 'n'); m.look({ col: 0x7c2226, rough: 0.55, metal: 0.2 }); for (const x of [-3.9, 3.9]) m.box(x, 1.7, -0.02, 0.06, 1.58, 0.05, 'n')
  // leaves of the iron door and of the low gate, open
  const leaf = (x: number, y: number, z: number, a: number, wd: number, ht: number) => { m.push().move(x, y, z).turn(a); m.look({ col: RED, rough: 0.5, metal: 0.2 }); for (const q of [0.03, wd - 0.03]) m.box(q, 0, 0, 0.06, ht, 0.05, 'b'); for (const q of [0, ht * 0.5, ht - 0.06]) m.box(wd / 2, q, 0, wd, 0.06, 0.05, ''); for (let i = 1; i < 7; i++) m.box(wd * i / 7, 0, 0, 0.022, ht, 0.022, 'bt'); m.pop() }
  leaf(-1.6, 0.4, 0, 200, 0.8, 2.75); leaf(1.6, 0.4, 0, -20, 0.8, 2.75); leaf(-1.62, 0.1, 0.3, -72, 0.75, 1.45); leaf(1.62, 0.1, 0.3, -108, 0.75, 1.45)
  m.look({ col: 0xe2b765, rough: 0.6 }); for (const x of [-2.9, 0, 2.9]) m.bar([x, 3.2, 0.2], [x, 3.08, 0.2], 0.035, 0.03, 6); m.look(paint(0x2f2d2c)); for (let i = 0; i < 2; i++) m.box(0, -0.4 + i * 0.2, 0.42 - i * 0.24, 3.1, 0.5, 0.26, 'b')
  for (const s of [-1, 1]) { const x = s * (h - 0.32); [[1.7, 0.5, RED, 0.5], [2.2, 0.36, 0x2f7d5a, 0.62], [2.56, 0.2, BLUE, 0.5], [2.76, 0.3, RED, 0.56], [3.06, 0.24, 0x2f7d5a, 0.62]].forEach(([y, ht, c, wd]) => { m.look(paint(c)); m.box(x, y, 0.05, wd, ht, 0.34, '') }) }
}
/** Over the board: two round niches, the tall square one between them, small guardians on blue panels, turrets at the ends, a loudspeaker. */
function crown(m: Mesher) {
  const Y = 4.44, h = TEMPLE.w / 2
  for (const [x, robe, body] of [[-3.3, 0x8fb5a4, 0xc7a04c], [3.1, 0xe8e2d2, 0xe0b79a]] as const) {
    m.look(paint(0x1f6b4c)); m.box(x, Y, -0.2, 1.2, 1.45, 0.12, 'b'); fan(m, x, Y + 0.9, -0.12, 0.62, 0.62, 0, Math.PI); for (const s of [-1, 1]) { m.look(paint(0xd98f3a)); m.box(x + s * 0.7, Y, 0, 0.22, 0.34, 0.4, 'b'); m.look(paint(MINT)); m.box(x + s * 0.7, Y + 0.34, 0, 0.18, 0.56, 0.34, '') }
    for (let i = 0; i < 9; i++) { const a = Math.PI * i / 9, b = Math.PI * (i + 1) / 9; for (const [r, c, q] of [[0.66, 0x8bb7dc, 0.07], [0.8, PINK, 0.1]] as const) { m.look(paint(c)); m.bar([x + Math.cos(a) * r, Y + 0.9 + Math.sin(a) * r, 0], [x + Math.cos(b) * r, Y + 0.9 + Math.sin(b) * r, 0], q, q, 6) } } figure(m, x, Y + 0.05, 0.02, 1.15, robe, body)
  }
  m.look(paint(0x2b3f6d)); m.box(0, Y, -0.24, 1.5, 1.75, 0.12, 'b'); for (const s of [-1, 1]) { m.look(paint(0xd98a72)); m.box(s * 0.84, Y, 0, 0.24, 1.75, 0.42, 'b') } m.look(paint(BLUE)); m.box(0, Y + 1.75, 0, 2.2, 0.12, 0.6, ''); m.look(paint(MINT)); m.box(0, Y + 1.87, 0, 1.6, 0.16, 0.44, 'b'); for (const x of [-0.55, 0, 0.55]) { m.look(paint(x ? 0x2f7d5a : GOLD)); m.lathe(x, Y + 2.03, 0, [[0.12, 0], [0.18, 0.12], [0.08, 0.26], [0.1, 0.34], [0.02, 0.5]], 8) } figure(m, 0, Y + 0.08, 0.02, 1.4, 0xc9742f, 0xc99a3e)
  for (const x of [-1.85, 1.7]) { m.look(paint(PURPLE)); m.box(x, Y, 0, 1, 0.62, 0.34, 'b'); m.look(paint(0x8f86c4)); for (const q of [-0.25, 0.25]) fan(m, x + q, Y + 0.31, 0.175, 0.17, 0.2, 0, 2 * Math.PI); figure(m, x, Y + 0.62, 0, 0.85, 0xb5413c, 0xc65a4c) }
  for (const s of [-1, 1]) { for (let i = 0; i < 3; i++) { m.look(paint(i % 2 ? RED : MINT)); m.lathe(s * (4.25 + i * 0.26), Y, 0, [[0.08, 0], [0.12, 0.14], [0.05, 0.34], [0.1, 0.52]], 7) } m.look(paint(MINT)); m.box(s * 4.6, Y + 0.52, 0, 1.2, 0.1, 0.3, ''); const x = s * (h - 0.35); m.look(paint(PINK)); m.box(x, Y, 0, 0.5, 0.62, 0.42, 'b'); m.look(paint(PURPLE)); m.box(x, Y + 0.62, 0, 0.4, 0.36, 0.36, 'b'); m.look(paint(GOLD, 0.4)); m.lathe(x, Y + 0.98, 0, [[0.18, 0], [0.12, 0.12], [0.05, 0.24], [0.01, 0.42]], 8) }
  m.look({ col: 0xb9b9b2, rough: 0.5, metal: 0.2 }); m.lathe(-4.7, Y + 0.6, -0.2, [[0.06, 0], [0.05, 0.4]], 6); m.push().move(-4.7, Y + 1.05, 0).tilt(90); m.lathe(0, 0, 0, [[0.06, -0.3], [0.1, 0], [0.3, 0.3]], 12); m.pop()
}
/** Low gable of sheets with its ridge along the street, posts of brown pipe; `fine` adds the trusses and the banners. */
function shade(m: Mesher, fine: boolean) {
  const { half: H, w0: A, w1: B, eave: e, top: t } = ROOF, mid = (A + B) / 2, sheet = { tex: TEX.corrugated, col: 0xa39c92, rough: 0.6, metal: 0.25, age: 0.6 }
  for (const [a, ya, b, yb] of [[A - 0.5, e, mid, t], [mid, t, B + 0.5, e]] as const) { m.look(sheet); m.quad([a, ya, H], [b, yb, H], [b, yb, -H], [a, ya, -H]); m.look({ ...sheet, col: 0x5f564d, metal: 0.1 }); m.quad([a, ya - 0.03, -H], [b, yb - 0.03, -H], [b, yb - 0.03, H], [a, ya - 0.03, H]) }
  const pipe = { col: 0x6d5444, rough: 0.7, metal: 0.2, age: 0.5 }; m.look(pipe); for (const x of [A, B]) for (let i = 0; i < 4; i++) m.bar([x, -0.7, -H + 0.5 + i * (2 * H - 1) / 3], [x, e + 0.05, -H + 0.5 + i * (2 * H - 1) / 3], 0.055, 0.055, 6); if (!fine) return
  for (let i = 0; i < 4; i++) { const z = -H + 0.5 + i * (2 * H - 1) / 3; m.look(pipe); m.bar([A - 0.4, e - 0.02, z], [mid, t - 0.08, z], 0.035, 0.035, 5); m.bar([mid, t - 0.08, z], [B + 0.4, e - 0.02, z], 0.035, 0.035, 5); m.bar([A, e - 0.1, z], [B, e - 0.1, z], 0.03, 0.03, 5); for (let k = 1; k < 6; k++) { const x = A + (B - A) * k / 6; m.bar([x, e - 0.1, z], [x, t - 0.08 - Math.abs(x - mid) / (mid - A + 0.5) * (t - e), z], 0.02, 0.02, 4) } }
  m.look(pipe); for (const x of [A, A + 1.7, A + 3.4, B - 3.4, B - 1.7, B]) { const y = t - Math.abs(x - mid) / (mid - A + 0.5) * (t - e) - 0.06; m.bar([x, y, -H], [x, y, H], 0.028, 0.028, 4) } m.look({ tex: TEX.concrete, col: 0x9a948a, rough: 0.9 }); for (const x of [A, B]) for (const z of [-H + 0.5, H - 0.5]) m.box(x, -0.7, z, 0.5, 1, 0.5, 'b')
}
function banners(m: Mesher) {
  const { half: H, w1: B } = ROOF, z = H + 0.06, x0 = -2.8, x1 = 3.7, y = 4.42, h = 0.82; m.look({ col: 0x2a2440, rough: 0.5 }); m.box((x0 + x1) / 2, y, z, x1 - x0, h, 0.03, ''); m.look({ col: 0xa3382c, rough: 0.5 }); m.box(0.85, y + h * 0.42, z + 0.01, 5, h * 0.55, 0.03, 'n'); m.look({ col: 0xd8b32e, rough: 0.5 }); for (const x of [x0 + 0.36, x1 - 0.34]) m.box(x, y + 0.03, z + 0.01, 0.68, h - 0.06, 0.03, 'n'); m.look({ col: 0xb5402c, rough: 0.5 }); for (const x of [x0 + 0.36, x1 - 0.34]) m.box(x, y + 0.2, z + 0.02, 0.46, 0.3, 0.03, 'n'); m.look({ col: 0x3d6b38, rough: 0.6 }); m.box(x0 + 0.98, y + 0.03, z + 0.01, 0.5, h - 0.06, 0.03, 'n')
  m.look({ col: 0xf1eee6, rough: 0.45 }); const em = 4.5 / W.name.w * 1000; word(m, W.name, -1.5, y + 0.32, z + 0.03, em, 0.01, 'front')
  // large banner of the festival committee on the temple's side: a yellow field with rows of round portraits, left without faces
  m.push().move(B - 0.6, 0, -H + 0.7).turn(12); m.look({ col: 0xd9a22c, rough: 0.55 }); m.box(0, 1.5, 0, 2.6, 2.8, 0.04, ''); m.look({ col: 0xc9772c, rough: 0.55 }); fan(m, 0, 3, 0.03, 0.62, 0.72, 0, 2 * Math.PI); m.look({ col: 0x8c3f28, rough: 0.55 }); fan(m, 0, 2.95, 0.035, 0.36, 0.5, 0, 2 * Math.PI)
  for (let r = 0; r < 5; r++) for (let i = 0; i < 7; i++) { if (r > 1 && i > 1 && i < 5) continue; const x = -1.08 + i * 0.36, y = 1.75 + r * 0.42; m.look({ col: 0xefe3c4, rough: 0.55 }); fan(m, x, y - 0.05, 0.03, 0.13, 0.13, 0, 2 * Math.PI); m.look({ col: i % 3 ? 0x9a6a48 : 0x84583c, rough: 0.55 }); fan(m, x, y + 0.03, 0.035, 0.065, 0.085, 0, 2 * Math.PI); m.look({ col: 0x2a211c, rough: 0.55 }); fan(m, x, y + 0.07, 0.04, 0.068, 0.055, 0, Math.PI) }
  m.look({ col: 0x8e2f2a, rough: 0.55 }); m.box(0, 3.85, 0.03, 2.3, 0.3, 0.02, 'n'); m.pop()
}
const landmark: Landmark = {
  id: 'yerra-pochamma-temple', name: 'Yerra Pochamma Temple', at: [AT[0], AT[2]], r: 24, reach: 220, closeReach: 110,
  far: m => { at(TEMPLE, m, () => hall(m, false)); at(ROOF, m, () => shade(m, false)) }, near: m => at(TEMPLE, m, () => hall(m, true)), parts: [m => at(TEMPLE, m, () => front(m)), m => at(TEMPLE, m, () => crown(m)), m => at(ROOF, m, () => shade(m, true)), m => at(ROOF, m, () => banners(m))],
  solids(s, _, y) {
    const { w, d } = TEMPLE, c: [number, number][] = [[-w / 2, 0.15], [w / 2, 0.15], [w / 2, -d], [-w / 2, -d]]; c.forEach((p, i) => { const q = c[(i + 1) % 4]; s.addWall(...place(TEMPLE, ...p), ...place(TEMPLE, ...q), y - 1, y + 4.4) })
    const { half: H, w0, w1 } = ROOF; for (const x of [w0, w1]) for (let i = 0; i < 4; i++) s.addCircle(...place(ROOF, x, -H + 0.5 + i * (2 * H - 1) / 3), 0.12, y - 1, y + 4.5)
  },
}
export default landmark
