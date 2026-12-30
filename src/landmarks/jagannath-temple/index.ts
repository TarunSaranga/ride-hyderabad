import type { Landmark, Part } from '..'
import type { Look, Mesher } from '../../core/mesh'
import { TEX } from '../../core/texindex'
/**
 * Shree Jagannath Temple between Roads No. 12 and 10, built of red sandstone from Odisha and opened in 2009, after the temple in Puri: a curved tower of about 21 m over the shrine (deul) in the east, then, in one line, the hall with a
 * stepped roof (jagamohana), a flat dancing hall (natamandira) and an open pavilion for offerings (bhoga mandapa). Order, roofs, wheels and flags, stairs and the painted wall: open photos on Wikimedia Commons (looked at only).
 * Place and turn: trace of the roofs from the open height map and one street photo. guess: metres of each part (+-1 m), carving, the inside. Facts: docs/research/landmarks/jagannath-temple.json.
 * Frame: x along the axis to the east (turned 9.1 degrees to the south), z to the south, heights from the yard.
 */
const AT: [number, number] = [4576, 2525.1], TURN = 9.1, C = Math.cos(TURN * Math.PI / 180), Q = Math.sin(TURN * Math.PI / 180), w = (x: number, z: number): [number, number] => [AT[0] + C * x - Q * z, AT[1] + Q * x + C * z]
const FLOOR = 2.6, X0 = -16.4, X1 = 15.2, HALF = 5.9
const stone = (col = 0xa6603f): Look => ({ tex: TEX.plaster_stained, col, rough: 0.85, age: 0.35 }), LIGHT = 0xb9744d, DARK = 0x8c4e33, GOLD: Look = { col: 0xd4a43c, rough: 0.35, metal: 0.7, age: 0.1 }
type P = [number, number]
/** Ground plan of a tower with five steps on each side, as a ring round 0 with half width 1. */
const STAR: P[] = (() => { const s: P[] = [[-0.84, 0.84], [-0.62, 0.84], [-0.62, 0.92], [-0.3, 0.92], [-0.3, 1], [0.3, 1], [0.3, 0.92], [0.62, 0.92], [0.62, 0.84]], o: P[] = []; for (let k = 0; k < 4; k++) { const c = [1, 0, -1, 0][k], q = [0, 1, 0, -1][k]; for (const [x, z] of s) o.push([x * c + z * q, -x * q + z * c]) } return o })()
const BOX: P[] = [[-1, 1], [1, 1], [1, -1], [-1, -1]]
/** Walls between two levels of the same plan, one wider than the other; at the same level it is a ledge, seen from above when it goes inwards and from below when it goes outwards. */
const band = (m: Mesher, p: P[], cx: number, y0: number, r0: number, y1: number, r1: number) => p.forEach((a, i) => { const b = p[(i + 1) % p.length]; m.quad([cx + a[0] * r0, y0, a[1] * r0], [cx + b[0] * r0, y0, b[1] * r0], [cx + b[0] * r1, y1, b[1] * r1], [cx + a[0] * r1, y1, a[1] * r1]) })
/** The ribbed disc, the pot, Vishnu's wheel and a flag. */
const crown = (m: Mesher, x: number, y: number, r: number, far = false) => {
  m.look(stone(LIGHT)); m.lathe(x, y, 0, [[r * 0.62, 0], [r * 0.62, r * 0.22], [r, r * 0.38], [r * 1.02, r * 0.55], [r * 0.7, r * 0.75], [r * 0.3, r * 0.95], [0.02, r]], far ? 8 : 20); if (far) return
  m.look(GOLD); const t = y + r; m.lathe(x, t - 0.05, 0, [[0.12, 0], [0.26, 0.2], [0.22, 0.42], [0.06, 0.6], [0.03, 0.7]], 9); const k = r * 0.32, h = t + 0.65 + k; for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8, b = a + Math.PI / 8; m.bar([x, h + Math.sin(a) * k, Math.cos(a) * k], [x, h + Math.sin(b) * k, Math.cos(b) * k], 0.045, 0.045, 5) } for (let i = 0; i < 4; i++) { const a = i * Math.PI / 4, c = Math.cos(a) * k, s = Math.sin(a) * k; m.bar([x, h - s, -c], [x, h + s, c], 0.03, 0.03, 4) }
  const f = h + k; m.bar([x, f - 0.1, 0], [x, f + 2, 0], 0.03, 0.02, 5); m.look({ tex: TEX.fabric, col: 0xc8321f, rough: 0.9, age: 0.1 }); const a = [x + 0.03, f + 1.95, 0.02] as const, b = [x + 0.5, f + 1.55, -0.5] as const, c = [x + 0.9, f + 1.35, -1.05] as const, d = [x + 0.03, f + 1.05, 0.02] as const; m.quad(d, b, c, a); m.quad(a, c, b, d)
}
const deul = (far: boolean): Part => m => {
  const x = 10, r = 3.7, y0 = FLOOR, wall = 5.4, top = 15.6, N = far ? 6 : 24, half = (t: number) => r * (1 - 0.42 * t ** 2.6 - 0.05 * t)
  m.look(stone(DARK)); band(m, STAR, x, y0, r * 1.12, y0 + 0.9, r * 1.12); m.look(stone()); m.cap(STAR.map(([a, b]): P => [x + a * r * 1.12, b * r * 1.12]), y0 + 0.9); band(m, STAR, x, y0 + 0.9, r, y0 + wall, r)
  if (!far) for (const h of [1.25, 2.9, 3.2, 4.8, 5.15]) { m.look(stone(LIGHT)); band(m, STAR, x, y0 + h, r * 1.05, y0 + h + 0.16, r * 1.05); m.cap(STAR.map(([a, b]): P => [x + a * r * 1.05, b * r * 1.05]), y0 + h + 0.16); m.cap(STAR.map(([a, b]): P => [x + a * r * 1.05, b * r * 1.05]), y0 + h, false) }
  for (let i = 0; i < N; i++) { const a = half(i / N), b = half((i + 1) / N), ya = y0 + wall + (top - wall) * i / N, yb = y0 + wall + (top - wall) * (i + 1) / N, mid = yb - (yb - ya) * 0.3; m.look(stone(i % 5 === 4 ? LIGHT : 0xa6603f)); if (far) band(m, STAR.filter((_, k) => k % 9 === 0 || k % 9 === 4 || k % 9 === 5), x, ya, a, yb, b); else { band(m, STAR, x, ya, a, mid, a * 0.7 + b * 0.3); const c = a * 0.7 + b * 0.3; band(m, STAR, x, mid, c, mid, c * 0.955); m.look(stone(DARK)); band(m, STAR, x, mid, c * 0.955, yb, b * 0.955); if (i < N - 1) band(m, STAR, x, yb, b * 0.955, yb, b) } }
  const e = half(1); m.look(stone()); m.cap(STAR.map(([a, b]): P => [x + a * e, b * e]), y0 + top); m.lathe(x, y0 + top, 0, [[e * 0.62, 0], [e * 0.6, 0.55]], far ? 8 : 16); crown(m, x, y0 + top + 0.5, e * 1.02, far); if (far) return
  // small towers on the middle strip of each side, lions above them, a niche with a dark back
  for (let k = 0; k < 4; k++) { m.push().move(x, 0, 0).turn(k * 90); m.look(stone(0x4a2a1e)); m.box(0, y0 + 1.5, r + 0.02, 1.1, 1.9, 0.1, 'b'); m.look(stone(LIGHT)); for (const s of [-1, 1]) m.box(s * 0.72, y0 + 1.4, r + 0.1, 0.24, 2.1, 0.3, 'b'); m.box(0, y0 + 3.5, r + 0.12, 1.9, 0.25, 0.4, ''); const z = half(0.22) + 0.25, y = y0 + wall + 1.1; m.look(stone()); m.box(0, y - 1, z - 0.2, 1.5, 1.4, 0.7, 'b'); m.lathe(0, y + 0.4, z - 0.15, [[0.72, 0], [0.68, 0.8], [0.42, 1.6], [0.5, 1.8], [0.1, 2.2]], 8)
    const v = half(0.62), h = y0 + wall + (top - wall) * 0.62; m.look(stone(LIGHT)); m.box(0, h, v + 0.15, 0.8, 0.5, 0.9, ''); m.lathe(0, h + 0.5, v + 0.3, [[0.3, 0], [0.36, 0.4], [0.2, 0.75], [0.3, 1], [0.05, 1.25]], 7); m.pop() }
}
/** Hall with a roof of level slabs that get smaller, in two groups. */
const pidha = (m: Mesher, x: number, r: number, y: number, high: number, far: boolean) => {
  const n = far ? 2 : 11; for (let i = 0; i < n; i++) { const t = i / n, g = i >= Math.ceil(n * 0.58) ? 0.86 : 1, a = r * (1.1 - 0.78 * t) * g, h = high * 0.86 / n, b = r * (1.1 - 0.78 * (i + 1) / n) * g; m.look(stone(i % 2 ? 0xa6603f : LIGHT)); if (far) { band(m, BOX, x, y + i * h, a, y + (i + 1) * h, b); continue } m.box(x, y + i * h, 0, a * 2, h * 0.5, a * 2, ''); m.look(stone(DARK)); m.box(x, y + i * h + h * 0.5, 0, b * 1.86, h * 0.5, b * 1.86, 'tb') }
  crown(m, x, y + high * 0.84, r * 0.4, far)
}
const halls = (far: boolean): Part => m => {
  const r = 3.55, x = 2.6; m.look(stone()); band(m, STAR, x, FLOOR, r, FLOOR + 4.9, r); pidha(m, x, r, FLOOR + 4.9, 6.2, far)
  // dancing hall: flat, with a crest of small arches
  const a = -8.6, b = -0.9, h = FLOOR + 4.6; m.look(stone()); m.box((a + b) / 2, FLOOR, 0, b - a, h - FLOOR, 8.2, 'b'); if (!far) { m.look(stone(LIGHT)); for (const y of [FLOOR + 0.7, h - 1, h - 0.3]) m.box((a + b) / 2, y, 0, b - a + 0.4, 0.22, 8.6, ''); for (const s of [-1, 1]) { for (let i = 0; i < 12; i++) m.lathe(a + 0.35 + i * (b - a - 0.7) / 11, h - 0.05, s * 4.05, [[0.3, 0], [0.3, 0.45], [0.02, 0.95]], 6); m.look(stone(0x4a2a1e)); for (const k of [-6.8, -4.75, -2.7]) m.box(k, FLOOR + 1.3, s * 4.11, 1.05, 1.9, 0.06, 'b'); m.look(stone(LIGHT)); for (const k of [-7.8, -5.8, -3.7, -1.7]) m.box(k, FLOOR, s * 4.15, 0.4, 3.6, 0.3, 'b') } }
  // open pavilion at the west end
  const c = -12.2, q = 2.9, e = FLOOR + 4.1; m.look(stone(LIGHT)); for (const i of [-1, -0.34, 0.34, 1]) for (const j of [-1, -0.34, 0.34, 1]) if (Math.max(Math.abs(i), Math.abs(j)) === 1) { m.box(c + i * (q - 0.3), FLOOR, j * (q - 0.3), 0.44, e - FLOOR, 0.44, 'tb'); if (!far) { m.box(c + i * (q - 0.3), e - 0.5, j * (q - 0.3), 0.8, 0.22, 0.8, ''); m.box(c + i * (q - 0.3), FLOOR, j * (q - 0.3), 0.66, 0.6, 0.66, 'b') } } m.look(stone()); m.box(c, e - 0.3, 0, q * 2.1, 0.5, q * 2.1, ''); pidha(m, c, q, e + 0.2, 4.6, far)
}
/** Platform with a rail of steel, stairs on both long sides and at the west end. */
const base = (far: boolean): Part => m => {
  m.look(stone(DARK)); m.box((X0 + X1) / 2, -1.5, 0, X1 - X0, FLOOR + 1.5, HALF * 2, 'b'); if (far) return
  m.look(stone(LIGHT)); for (const y of [0.5, FLOOR - 0.24]) m.box((X0 + X1) / 2, y, 0, X1 - X0 + 0.3, 0.24, HALF * 2 + 0.3, 'b'); m.look({ tex: TEX.granite_clad, col: 0xb7a894, rough: 0.5, age: 0.3 }); m.quad([X0, FLOOR + 0.01, HALF], [X1, FLOOR + 0.01, HALF], [X1, FLOOR + 0.01, -HALF], [X0, FLOOR + 0.01, -HALF])
  for (const s of [-1, 1]) { const n = 13; for (let i = 0; i < n; i++) m.box(-4.7, -1.5, s * (HALF + 0.15 + i * 0.3), 2.6, FLOOR + 1.5 - (i + 1) * FLOOR / (n + 1), 0.3, s > 0 ? 'bn' : 'bs'); m.look(stone()); for (const k of [-6.2, -3.2]) m.box(k, -1.5, s * (HALF + 2), 0.35, FLOOR * 0.62 + 1.5, 4, 'b'); m.look({ tex: TEX.granite_clad, col: 0xb7a894, rough: 0.5, age: 0.3 }) }
  m.look({ col: 0xc9cdce, rough: 0.25, metal: 0.8, age: 0.1 }); const rail = (a: P, b: P) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(L / 1.6)); for (const y of [0.4, 0.75, 1.1]) m.bar([a[0], FLOOR + y, a[1]], [b[0], FLOOR + y, b[1]], 0.028, 0.028, 4); for (let i = 0; i <= n; i++) m.bar([a[0] + (b[0] - a[0]) * i / n, FLOOR, a[1] + (b[1] - a[1]) * i / n], [a[0] + (b[0] - a[0]) * i / n, FLOOR + 1.12, a[1] + (b[1] - a[1]) * i / n], 0.03, 0.03, 4) }, R = HALF - 0.12
  for (const s of [-1, 1]) { rail([X0 + 0.1, s * R], [-6, s * R]); rail([-3.4, s * R], [X1 - 0.1, s * R]) } rail([X0 + 0.1, -R], [X0 + 0.1, R]); rail([X1 - 0.1, -R], [X1 - 0.1, R])
}
/** White shrines in the yard. */
const yard: Part = (m, ctx, y0) => { for (const [x, z] of [[12.5, 9.2], [6, 9.4]] as const) { const g = ctx.ground.base(...w(x, z)) - y0; m.look({ tex: TEX.plaster_clean, col: 0xece8dd, rough: 0.7, age: 0.35 }); m.box(x, g - 0.6, z, 2.6, 3.4, 2.4, 'b'); m.box(x, g + 2.8, z, 3, 0.2, 2.8, ''); m.lathe(x, g + 3, z, [[1.15, 0], [1.1, 0.7], [0.75, 1.5], [0.8, 1.7], [0.1, 2.2]], 10); m.look({ col: 0x3a2a20, rough: 0.9 }); m.box(x, g + 0.1, z - 1.2, 1.1, 1.9, 0.06, 'bs') } }
const T = (f: Part): Part => (m, c, y) => { m.push().turn(TURN); f(m, c, y); m.pop() }
const temple: Landmark = {
  id: 'jagannath-temple', name: 'Shree Jagannath Temple', at: AT, r: 24, reach: 420, near: T(base(false)), parts: [deul(false), halls(false), yard].map(T), far: T((m, c, y) => { base(true)(m, c, y); deul(true)(m, c, y); halls(true)(m, c, y) }),
  solids(s, c) { const y = c.ground.base(...AT), P: P[] = [[X0, -HALF], [X1, -HALF], [X1, HALF], [X0, HALF]]; P.forEach((a, i) => s.addWall(...w(...a), ...w(...P[(i + 1) % 4]), y - 3, y + 14)) }
}
export default temple
