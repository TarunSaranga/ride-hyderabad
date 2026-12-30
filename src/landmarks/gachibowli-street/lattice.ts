// Foot bridge over ISB Road: a round tube of teal steel lattice over the road and down both stairs, closed below and above, open at eye level; flared legs at the ends and in the median; hoardings on its top.
// The walkway and the stairs themselves are the deck of the map (decks.json). Read from KartaView 587007346, 587007354, 587629802 (February 2020), 2480367337 (October 2024).
import { words } from '../../build/letters.ts'
import type { Look, Mesher, V3 } from '../../core/mesh.ts'
import type { Landmark, Part } from '../index.ts'

export const AT: [number, number] = [-3807.5, 178]
/** Walkway, as the map's deck has it: foot and head of the west stairs, both ends over the road, head and foot of the east stairs. World metres. */
const WAY: readonly V3[] = [[-3817.45, 55.86, 151.71], [-3822.31, 61.86, 160.3], [-3826.37, 61.65, 167.49], [-3791.51, 61.74, 186.9], [-3786.73, 61.92, 178.03], [-3781.94, 56.02, 169.17]]
const R = 2.1, UP = 1.7, N = 12, STEP = 1.5
const TEAL: Look = { col: 0x2f8d86, rough: 0.55, metal: 0.15, age: 0.4 }, SKIN: Look = { col: 0x3f9d95, rough: 0.45, metal: 0.05, age: 0.5 }
interface Ring { c: V3; /** level, to the right of the way */ r: V3; /** up, square to the way */ u: V3 }
/** Rings along one straight piece of the tube. */
const rings = (a: V3, b: V3, step: number, grow = 0): Ring[] => { const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(...d), h = Math.hypot(d[0], d[2]), n = Math.max(1, Math.round((L + 2 * grow) / step)), r: V3 = [-d[2] / h, 0, d[0] / h], t = d.map(v => v / L), u: V3 = [r[1] * t[2] - r[2] * t[1], r[2] * t[0] - r[0] * t[2], r[0] * t[1] - r[1] * t[0]], s = u[1] < 0 ? -1 : 1
  return Array.from({ length: n + 1 }, (_, i) => { const k = -grow / L + (1 + 2 * grow / L) * i / n; return { c: [a[0] + d[0] * k - AT[0], a[1] + d[1] * k + UP, a[2] + d[2] * k - AT[1]] as V3, r, u: [u[0] * s, u[1] * s, u[2] * s] as V3 } }) }
/** Point on a ring, angle counted from its lowest point. */
const on = (q: Ring, a: number, R0 = R): V3 => { const s = Math.sin(a) * R0, c = -Math.cos(a) * R0; return [q.c[0] + q.r[0] * s + q.u[0] * c, q.c[1] + q.r[1] * s + q.u[1] * c, q.c[2] + q.r[2] * s + q.u[2] * c] }
const TURN = 2 * Math.PI / N
const SPAN = [WAY[2], WAY[3]] as const, STAIRS = [[WAY[0], WAY[1]], [WAY[1], WAY[2]], [WAY[4], WAY[3]], [WAY[5], WAY[4]]] as const
/** Metres along the span to the middle of the median. */
const MEDIAN = 17
/** Sheets on the tube from angle a to b, seen from both sides. */
const sheet = (m: Mesher, L: Ring[], a: number, b: number, k: number) => { m.look(SKIN); for (let i = 0; i + 1 < L.length; i++) for (let j = 0; j < k; j++) { const p = a + (b - a) * j / k, q = a + (b - a) * (j + 1) / k, A = on(L[i], p, R - 0.06), B = on(L[i + 1], p, R - 0.06), C = on(L[i + 1], q, R - 0.06), D = on(L[i], q, R - 0.06); m.quad(A, B, C, D).quad(D, C, B, A) } }
/** Piece p of n of a tube. */
const net = (a: V3, b: V3, grow: number, p = 0, n = 1): Part => (m, _c, y) => { m.push().move(0, -y, 0); const L = rings(a, b, STEP, grow), from = Math.round((L.length - 1) * p / n), to = Math.round((L.length - 1) * (p + 1) / n); m.look(TEAL)
  for (let i = from; i < to + (p === n - 1 ? 1 : 0); i++) for (let k = 0; k < N; k++) { const p = on(L[i], (k + (i % 2) / 2) * TURN); if (i + 1 < L.length) for (const s of i % 2 ? [0, 1] : [-1, 0]) m.bar(p, on(L[i + 1], (k + s + ((i + 1) % 2) / 2) * TURN), 0.045, 0.045, 3); if (i % 4 === 0 || i === L.length - 1) m.bar(p, on(L[i], (k + 1 + (i % 2) / 2) * TURN), 0.07, 0.07, 4) }
  const S = L.slice(from, to + 1); sheet(m, S, -1.05, 1.05, 4); sheet(m, S, Math.PI - 0.95, Math.PI + 0.95, 3); m.pop() }
/** Legs: two broad plates that spread at the top and hold the tube, one pair at either end and one in the median. */
const legs = (far: boolean): Part => (m, c, y) => { m.push().move(0, -y, 0); const L = rings(...SPAN, 1), n = L.length - 1; for (const i of [1, MEDIAN + 1, n - 1]) { const q = L[i], g = c.ground.base(AT[0] + q.c[0], AT[1] + q.c[2]) - 0.5, d: V3 = [q.r[2], 0, -q.r[0]]
  for (const s of [-1, 1]) { const at = (o: number, h: number, w: number): V3 => [q.c[0] + q.r[0] * o * s + d[0] * w, h, q.c[2] + q.r[2] * o * s + d[2] * w], H = [g, q.c[1] - 3.2, q.c[1] - 1.3, q.c[1] + 1.6], O = [1.5, 1.35, 1.85, 2.15], W = [0.6, 0.4, 0.55, 0.15]
    m.look(TEAL); for (let k = 0; k < (far ? 2 : 3); k++) { const T = 0.12, f = (j: number, w: number, o: number) => at(O[j] + o, H[j], w * W[j]); const A = [f(k, -1, T), f(k, 1, T), f(k + 1, 1, T), f(k + 1, -1, T)] as const, B = [f(k, -1, -T), f(k, 1, -T), f(k + 1, 1, -T), f(k + 1, -1, -T)] as const; for (const [e, h, v, w] of [[A[0], A[1], A[2], A[3]], [B[0], B[1], B[2], B[3]], [A[0], B[0], B[3], A[3]], [A[1], B[1], B[2], A[2]]] as const) m.quad(e, h, v, w).quad(w, v, h, e) } }
  if (!far) for (let k = 0; k < N; k++) m.bar(on(q, k * TURN, R + 0.06), on(q, (k + 1) * TURN, R + 0.06), 0.11, 0.11, 5)
  if (!far) m.bar([q.c[0] - q.r[0] * 1.4, q.c[1] - 3.1, q.c[2] - q.r[2] * 1.4], [q.c[0] + q.r[0] * 1.4, q.c[1] - 3.1, q.c[2] + q.r[2] * 1.4], 0.12, 0.12, 6) } m.pop() }
/** Two hoardings on each side, 5 m high, on a frame over the tube. The real ones carry changing advertisements; ours stand empty. */
const boards = (far: boolean): Part => (m, _c, y) => { const [a, b] = SPAN, dx = b[0] - a[0], dz = b[2] - a[2], L = Math.hypot(dx, dz); m.push().move(a[0] - AT[0], a[1] + UP + R + 0.35 - y, a[2] - AT[1]).turn(Math.atan2(dz, dx) * 180 / Math.PI)
  for (const [x0, x1] of [[1.2, L / 2 - 0.3], [L / 2 + 0.3, L - 1.2]]) { const w = x1 - x0, x = (x0 + x1) / 2; m.look({ col: 0xe4e2da, rough: 0.7, age: 0.5 }).box(x, 0, 0, w, 5, 0.9, ''); if (far) continue; m.look({ col: 0xb9b7af, rough: 0.7, age: 0.5 }); for (const s of [-1, 1]) { m.box(x, 0, s * 0.47, w, 0.14, 0.06).box(x, 4.86, s * 0.47, w, 0.14, 0.06); for (const e of [x0 + 0.07, x1 - 0.07]) m.box(e, 0, s * 0.47, 0.14, 5, 0.06) }
    for (const s of [1, -1]) { m.push().move(x, 0, 0); if (s < 0) m.turn(180); m.look({ col: 0x3b5d7a, rough: 0.7 }); words(m, 'SPACE FOR HIRE', 0, 2.1, 0.46, 1.05, { w: 0.16, d: 0, mid: true }); m.pop() } }
  if (!far) { m.look(TEAL); const n = 12; for (let i = 0; i <= n; i++) for (const s of [-1, 1]) m.bar([L * (0.03 + 0.94 * i / n), 0.05, s * 0.4], [L * (0.03 + 0.94 * i / n), -0.6, s * 1.1], 0.05, 0.05, 4); for (const s of [-1, 1]) m.bar([1, -0.06, s * 0.45], [L - 1, -0.06, s * 0.45], 0.08, 0.08, 5) } m.pop() }
const hull: Part = (m, _c, y) => { m.push().move(0, -y, 0); m.look(SKIN); for (const [a, b] of [SPAN, ...STAIRS]) { const L = rings(a, b, 40); for (let k = 0; k < 8; k++) { const p = k * Math.PI / 4, q = p + Math.PI / 4; if (Math.abs(Math.sin(p + Math.PI / 8)) > 0.8) continue; const A = on(L[0], p), B = on(L[1], p), C = on(L[1], q), D = on(L[0], q); m.quad(A, B, C, D).quad(D, C, B, A) } } m.pop() }
export const bridge: Landmark = { id: 'isb-road-footbridge', name: 'Foot bridge on ISB Road', at: AT, r: 28, reach: 260,
  far(m, c, y) { hull(m, c, y); legs(true)(m, c, y); boards(true)(m, c, y) },
  near: net(...SPAN, 0.8, 0, 5), parts: [1, 2, 3, 4].map(p => net(...SPAN, 0.8, p, 5)).concat(STAIRS.flatMap(([a, b]) => [0, 1].map(p => net(a, b, 0.4, p, 2))), legs(false), boards(false)),
  solids(s, c) { const L = rings(...SPAN, 1), n = L.length - 1; for (const i of [1, MEDIAN + 1, n - 1]) for (const k of [-1, 1]) { const q = L[i], x = AT[0] + q.c[0] + q.r[0] * 1.5 * k, z = AT[1] + q.c[2] + q.r[2] * 1.5 * k, g = c.ground.base(x, z); s.addCircle(x, z, 0.4, g - 0.5, g + 5) } } }
