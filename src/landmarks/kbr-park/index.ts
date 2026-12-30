import type { Landmark } from '..'
import { letters, textWidth } from '../../build/letters'
import { BUCKET, PATTERN, type Mesher } from '../../core/mesh'
import { inside } from '../../core/geo'
import type { Solids } from '../../core/solids'
import { TEX } from '../../core/texindex'
import type { Ctx } from '../../core/types'
import { word } from '../metro-stations/boards'
import DATA from './fence.json' with { type: 'json' }
import { NAME } from './words'
/**
 * What stands round KBR National Park: a low wall of rough granite with a black iron fence on it, 5.1 km long, and its gates. The forest itself is planted by the common steps (pipeline/jubilee-hills/local.py says what grows
 * there), the climbers on the fence stand in pipeline/jubilee-hills/streets.json. Line of the wall: pipeline/jubilee-hills/park.py. Facts: docs/research/landmarks/kbr-park.json.
 * guess: heights +-0.3 m, all of the gates but their places, the words on the boards.
 */
type P2 = [number, number]
const R = DATA.ring as P2[], CUM = [0]; R.forEach((p, i) => { const q = R[(i + 1) % R.length]; CUM.push(CUM[i] + Math.hypot(q[0] - p[0], q[1] - p[1])) })
const L = CUM[R.length], PIECES = 24, WALL = 0.75, HIGH = 2.25, BAY = 3
const point = (s: number): P2 => { s = (s % L + L) % L; let i = 0; while (CUM[i + 1] < s) i++; const a = R[i], b = R[(i + 1) % R.length], t = (s - CUM[i]) / (CUM[i + 1] - CUM[i] || 1); return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t] }
const along = (x: number, z: number) => { let b = 1e9, s = 0; R.forEach((p, i) => { const q = R[(i + 1) % R.length], ex = q[0] - p[0], ez = q[1] - p[1], t = Math.max(0, Math.min(1, ((x - p[0]) * ex + (z - p[1]) * ez) / (ex * ex + ez * ez || 1))), d = Math.hypot(p[0] + ex * t - x, p[1] + ez * t - z); if (d < b) { b = d; s = CUM[i] + t * (CUM[i + 1] - CUM[i]) } }); return s }
/** Gates where OpenStreetMap's ways or gate nodes meet the wall: the main one opposite NTR Trust Bhavan, those on Road No. 1 and on Road No. 92, and the way in from Road No. 2. */
interface Gate { s: number; w: number; main?: true; text: string }
const GATES: Gate[] = ([[4608, 1674, 11, 'KASU BRAHMANANDA REDDY NATIONAL PARK', true], [4409, 1607, 5, 'KBR NATIONAL PARK'], [3072, 1946, 5, 'KBR NATIONAL PARK'], [3451, 2269, 5, 'KBR NATIONAL PARK']] as const).map(([x, z, w, text, main]) => ({ s: along(x, z), w, text, ...(main && { main: true as const }) }))
/** Bays of the fence: from and to along the wall. Corners of the line end a bay. */
const BAYS: { a: number; b: number }[] = []
{ const cuts = [...CUM.slice(0, -1), L]; for (let i = 0; i + 1 < cuts.length; i++) { const n = Math.max(1, Math.round((cuts[i + 1] - cuts[i]) / BAY)); for (let k = 0; k < n; k++) { const a = cuts[i] + (cuts[i + 1] - cuts[i]) * k / n, b = cuts[i] + (cuts[i + 1] - cuts[i]) * (k + 1) / n; if (b - a > 0.3 && !GATES.some(g => b > g.s - g.w / 2 && a < g.s + g.w / 2)) BAYS.push({ a, b }) } } }
const IRON = { col: 0x1b1d1e, rough: 0.55, metal: 0.4, age: 0.35 }, STONE = { tex: TEX.stone_rubble, rough: 0.9, age: 0.5 }, COPE = { tex: TEX.concrete, col: 0xb1aca0, rough: 0.85, age: 0.6 }
/** Diamonds in signal colours on low panels, for 90 m on both sides of the main gate (photo of 2018). */
const PAINT = [0xc8392f, 0xe5b32c, 0x2f6fb0, 0x3b8f4a, 0xe9e6dc]
const low = (c: Ctx, p: P2) => c.ground.base(p[0], p[1])
/** Level slab between two points of the ground, `w` thick, from y0 to y1 over it at each end. */
const slab = (m: Mesher, a: P2, b: P2, ya: number, yb: number, w: number, y0: number, y1: number) => {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l * w / 2, nz = (b[0] - a[0]) / l * w / 2
  for (const k of [1, -1]) { const [p, q, yp, yq] = k > 0 ? [b, a, yb, ya] : [a, b, ya, yb], x = nx * -k, z = nz * -k; m.quad([p[0] + x, yp + y0, p[1] + z], [q[0] + x, yq + y0, q[1] + z], [q[0] + x, yq + y1, q[1] + z], [p[0] + x, yp + y1, p[1] + z], 0, y0, l, y1) }
  m.quad([a[0] + nx, ya + y1, a[1] + nz], [b[0] + nx, yb + y1, b[1] + nz], [b[0] - nx, yb + y1, b[1] - nz], [a[0] - nx, ya + y1, a[1] - nz], 0, 0, l, w)
}
function bay(m: Mesher, c: Ctx, at: P2, y: number, q: { a: number; b: number }) {
  const A = point(q.a + 1e-4), B = point(q.b - 1e-4), ya = low(c, A) - y, yb = low(c, B) - y, a: P2 = [A[0] - at[0], A[1] - at[1]], b: P2 = [B[0] - at[0], B[1] - at[1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), near = Math.min(Math.abs(q.a - GATES[0].s), L - Math.abs(q.a - GATES[0].s))
  m.look(STONE); slab(m, a, b, ya, yb, 0.38, -0.4, WALL); m.look(COPE); slab(m, a, b, ya, yb, 0.46, WALL, WALL + 0.07)
  m.look(IRON); m.box(a[0], ya + WALL, a[1], 0.06, HIGH - WALL + 0.12, 0.06, 'b'); for (const h of [WALL + 0.22, HIGH - 0.12]) m.bar([a[0], ya + h, a[1]], [b[0], yb + h, b[1]], 0.02, 0.02, 4)
  m.look({ tex: PATTERN.bars, pitch: 0.12, fill: 0.16, ...IRON }, BUCKET.CUT); for (const [p, r, yp, yr] of [[a, b, ya, yb], [b, a, yb, ya]] as const) m.quad([p[0], yp + WALL + 0.07, p[1]], [r[0], yr + WALL + 0.07, r[1]], [r[0], yr + HIGH, r[1]], [p[0], yp + HIGH, p[1]], 0, 0, l, HIGH - WALL)
  if (near < 90) { const ux = (b[0] - a[0]) / l, uz = (b[1] - a[1]) / l, n = Math.max(1, Math.round(l / 0.75)), Y = (t: number) => ya + (yb - ya) * t; for (const k of [1, -1]) for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, x = a[0] + (b[0] - a[0]) * t - uz * 0.2 * k, z = a[1] + (b[1] - a[1]) * t + ux * 0.2 * k, w = l / n * 0.46 * k; m.look({ col: PAINT[i % PAINT.length], rough: 0.7, age: 0.5 }); m.quad([x + ux * w, Y(t) + 0.37, z + uz * w], [x, Y(t) + 0.7, z], [x - ux * w, Y(t) + 0.37, z - uz * w], [x, Y(t) + 0.05, z]) } }
}
/** Which way a gate looks: out of the park. x runs along the wall, the road lies in front (+z). */
const face = (g: Gate) => { const a = point(g.s - 1), b = point(g.s + 1), h = Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI; return h + (OUT < 0 ? 180 : 0) }
const OUT = Math.sign(R.reduce((s, p, i) => { const q = R[(i + 1) % R.length]; return s + p[0] * q[1] - q[0] * p[1] }, 0)) > 0 ? -1 : 1
function gate(m: Mesher, c: Ctx, at: P2, y: number, g: Gate, far = false) {
  const p = point(g.s), y0 = low(c, p) - y, H = g.main ? 4.6 : 2.7, W = g.main ? 1.1 : 0.7, X = g.w / 2 - W / 2; m.push().move(p[0] - at[0], y0, p[1] - at[1]).turn(face(g))
  m.look({ tex: TEX.granite_rock, rough: 0.9, age: 0.4 }); for (const x of [-X, X]) m.box(x, -0.6, 0, W, H + 0.6, W, 'b'); m.look(COPE); for (const x of [-X, X]) m.box(x, H, 0, W + 0.18, 0.14, W + 0.18, '')
  if (far) { m.pop(); return }
  const leaf = { col: 0x24553a, rough: 0.5, metal: 0.3, age: 0.35 }, open = g.main ? 78 : 0, w = X - W / 2; for (const k of [1, -1]) { m.push().move(k * (X - W / 2), 0, 0).turn(k * open); m.look(leaf); const x = -k * w / 2; for (const h of [0.12, 1.1, 2.1]) m.box(x, h, 0, w, 0.06, 0.05, ''); for (const e of [-k * 0.04, -k * (w - 0.04)]) m.box(e, 0.05, 0, 0.07, 2.15, 0.07, ''); m.look({ tex: PATTERN.bars, pitch: 0.13, fill: 0.2, ...leaf }, BUCKET.CUT); const [a, b] = [x - w / 2, x + w / 2]; m.quad([a, 0.12, 0], [b, 0.12, 0], [b, 2.13, 0], [a, 2.13, 0], 0, 0, w, 2); m.quad([b, 0.12, 0], [a, 0.12, 0], [a, 2.13, 0], [b, 2.13, 0], 0, 0, w, 2); m.pop() }
  if (g.main) { // a board from pillar to pillar, the Telugu name over the English one
    m.look({ col: 0x24553a, rough: 0.6, age: 0.3 }); m.box(0, H - 1.5, 0, g.w - W * 2, 1.5, 0.22, ''); m.look({ col: 0xf2ead2, rough: 0.6, age: 0.1, glow: 0.15 }); for (const k of [0, 180]) { m.push().turn(k); const em = Math.min(0.52, (g.w - W * 2 - 0.8) / NAME.w * 1000); word(m, NAME, -NAME.w * em / 2000, H - 0.66, 0.115, em, 0.01, 'front'); const e = 0.32, f = Math.min(1, (g.w - W * 2 - 0.8) / textWidth(g.text, e)); letters(m, g.text, 0, H - 1.22, 0.125, e * f, 0, 0.17); m.pop() }
    // ticket room beside the way in
    m.push().move(X + 3.4, 0, -3.2); m.look({ tex: TEX.plaster_stained, col: 0xd9cfae, rough: 0.85, age: 0.5 }); m.box(0, -0.5, 0, 4.2, 3.4, 3.4, 'b'); m.look(COPE); m.box(0, 2.9, 0.2, 4.9, 0.16, 4.2, ''); m.look({ col: 0x2a2c2c, rough: 0.6 }); m.quad([-1.4, 1.05, 1.72], [0.2, 1.05, 1.72], [0.2, 2.0, 1.72], [-1.4, 2.0, 1.72]); m.look({ col: 0x24553a, rough: 0.6 }); m.box(-0.6, 2.2, 1.76, 2.4, 0.42, 0.06, ''); m.look({ col: 0xf2ead2, rough: 0.6 }); letters(m, 'TICKETS', -0.6, 2.3, 1.8, 0.24, 0, 0.17); m.pop()
  } else { m.look({ col: 0x24553a, rough: 0.6, age: 0.3 }); m.box(X + 2.6, 1.0, -0.5, 3.0, 1.1, 0.07, ''); m.look(IRON); for (const x of [1.3, 3.9]) m.box(X + x, 0, -0.55, 0.07, 2.1, 0.07, 'b'); m.look({ col: 0xf2ead2, rough: 0.6 }); letters(m, g.text, X + 2.6, 1.42, -0.455, 0.26 * Math.min(1, 2.7 / textWidth(g.text, 0.26)), 0, 0.17) }
  m.pop()
}
const solids = (s: Solids, c: Ctx, l: { a: number; b: number }[], G: Gate[]) => {
  for (let i = 0; i < l.length;) { let k = i; while (k + 1 < l.length && l[k + 1].a - l[k].b < 0.01 && l[k + 1].b - l[i].a < 12 && !CUM.some(q => q > l[i].a + 0.01 && q < l[k + 1].b - 0.01)) k++; const p = point(l[i].a + 1e-4), q = point(l[k].b - 1e-4), y = Math.min(low(c, p), low(c, q)); if (inside(...p) && inside(...q)) s.addWall(p[0], p[1], q[0], q[1], y - 0.5, y + HIGH + 0.6); i = k + 1 }   // south of the map nobody rides yet
  for (const g of G) { const p = point(g.s); if (!inside(...p)) continue; const h = face(g) * Math.PI / 180, W = g.main ? 1.1 : 0.7, X = g.w / 2 - W / 2, y = low(c, p); for (const x of [-X, X]) s.addCircle(p[0] + Math.cos(h) * x, p[1] + Math.sin(h) * x, W * 0.62, y - 1, y + 4); if (!g.main) s.addWall(p[0] - Math.cos(h) * X, p[1] - Math.sin(h) * X, p[0] + Math.cos(h) * X, p[1] + Math.sin(h) * X, y - 0.5, y + 2.3) }
}
export const each: Landmark[] = Array.from({ length: PIECES }, (_, i) => {
  const a = L * i / PIECES, b = L * (i + 1) / PIECES, own = BAYS.filter(q => (q.a + q.b) / 2 >= a && (q.a + q.b) / 2 < b), G = GATES.filter(g => g.s >= a && g.s < b), at = point((a + b) / 2), S: P2[] = [point(a), ...R.filter((_, k) => CUM[k] > a && CUM[k] < b), point(b)]
  return {
    id: `kbr-park-${i}`, name: 'KBR National Park', at, r: Math.max(...S.map(p => Math.hypot(p[0] - at[0], p[1] - at[1]))) + 3, reach: 230,
    far(m, c, y) { for (let k = 0; k + 1 < S.length; k++) { const p = S[k], q = S[k + 1], n = Math.max(1, Math.round(Math.hypot(q[0] - p[0], q[1] - p[1]) / 45)); for (let j = 0; j < n; j++) { const e = (t: number): P2 => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t], A = e(j / n), B = e((j + 1) / n), ya = low(c, A) - y, yb = low(c, B) - y, u: P2 = [A[0] - at[0], A[1] - at[1]], v: P2 = [B[0] - at[0], B[1] - at[1]]; m.look({ col: 0x7d776b, rough: 0.9 }); for (const [f, g, yf, yg] of [[u, v, ya, yb], [v, u, yb, ya]] as const) m.quad([f[0], yf - 0.4, f[1]], [g[0], yg - 0.4, g[1]], [g[0], yg + WALL, g[1]], [f[0], yf + WALL, f[1]]) } } for (const g of G) gate(m, c, at, y, g, true) },
    near(m, c, y) { for (const q of own.slice(0, 24)) bay(m, c, at, y, q) },
    parts: [...Array.from({ length: Math.ceil(Math.max(0, own.length - 24) / 24) }, (_, k) => (m: Mesher, c: Ctx, y: number) => { for (const q of own.slice(24 * (k + 1), 24 * (k + 2))) bay(m, c, at, y, q) }), ...G.map(g => (m: Mesher, c: Ctx, y: number) => gate(m, c, at, y, g))],
    solids(s, c) { solids(s, c, own, G) },
  }
})
/** All of it, for tools/accuracy.mjs. */
export default { ...each[0], id: 'kbr-park' } satisfies Landmark
