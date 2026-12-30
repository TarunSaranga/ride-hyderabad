// The two white tusks at HITEX, their fountain and island. Pictures: Kavali Chandrakanth KCK, 22 May 2025 (five), Malyadri, 14 July 2013 (Wikimedia Commons). Measured by eye height and barrier: feet 8 m
// apart, 2.5 m thick, tips about 18 m and 14.5 m high and 1.5 m apart, the western one taller. +-15 %. The bend was read off the pictures, point by point.
import type { Mesher, V3 } from '../../core/mesh.ts'
import type { Solids } from '../../core/solids.ts'
import type { Ctx } from '../../core/types.ts'
import { TEX } from '../../core/texindex.ts'
import { GATE, type Point } from './site.ts'

/** From above: the line through both feet, west to east, runs 5 degrees north of east; the island lies along the roads, 17 degrees east of north. */
const A = -5 * Math.PI / 180, X: Point = [Math.cos(A), Math.sin(A)], B = -73 * Math.PI / 180, L: Point = [Math.cos(B), Math.sin(B)], W: Point = [-L[1], L[0]]
interface Tusk { x: number; h: number; lean: number; power: number; r: number }
const TUSKS: Tusk[] = [{ x: -4, h: 18, lean: 2.7, power: 3.4, r: 1.3 }, { x: 4, h: 14.5, lean: -3.9, power: 2.4, r: 1.2 }]
/** Thickness over height, read off picture 4. */
const FORM = [[0, 1], [.15, .99], [.3, .95], [.45, .87], [.6, .76], [.72, .64], [.82, .5], [.9, .34], [.96, .17], [1, 0]] as const
const ground = (ctx: Ctx) => ctx.ground.base(...GATE)
export const tusks = (m: Mesher, ctx: Ctx, sides = 20, fine = true) => {
  const g = ground(ctx) - .4; m.look({ tex: TEX.plaster_clean, col: 0xeeedea, rough: .7, bump: .35, age: .18 })
  for (const t of TUSKS) { const ring = fine ? FORM.flatMap((p, i) => { const q = FORM[i + 1]; return q ? [p, [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2 + .012] as const] : [p] }) : FORM.filter((_, i) => i % 2 === 0 || i === FORM.length - 1), c = (f: number): V3 => { const d = t.x + t.lean * f ** t.power; return [GATE[0] + X[0] * d, g + (t.h + .4) * f, GATE[1] + X[1] * d] }
    let last: number[] | null = null; ring.forEach(([f, r], i) => { const [x, y, z] = c(f), a = ring[Math.max(0, i - 1)], b = ring[Math.min(ring.length - 1, i + 1)], up = t.h * (b[0] - a[0]), slope = (a[1] - b[1]) * t.r / up, drift = t.lean * (b[0] ** t.power - a[0] ** t.power) / up; const row = Array.from({ length: sides + 1 }, (_, k) => { const w = -k / sides * Math.PI * 2, s = Math.cos(w), q = Math.sin(w), nx = X[0] * s - X[1] * q, nz = X[1] * s + X[0] * q; return m.v(x + nx * r * t.r, y, z + nz * r * t.r, nx, slope - drift * s, nz, k / sides * 2 * Math.PI * t.r, y - g, t.h * (1 - f)) })
      if (last) for (let k = 0; k < sides; k++) { m.tri(last[k], last[k + 1], row[k + 1]); if (r > 0) m.tri(last[k], row[k + 1], row[k]) } last = row }) }
}
/** The island's kerb: an oval, 0.6 m high, striped black and white. */
const RIM = (t: number, d = 0): Point => { const a = 8.6 + d, b = 14 + d, c = Math.cos(t), s = Math.sin(t), u = Math.sign(c) * Math.abs(c) ** .8 * b, v = Math.sign(s) * Math.abs(s) ** .8 * a; return [GATE[0] + L[0] * (u + 4.5) + W[0] * v, GATE[1] + L[1] * (u + 4.5) + W[1] * v] }
const POOL: Point = [GATE[0] + L[0] * 8.5, GATE[1] + L[1] * 8.5]
export function island(m: Mesher, ctx: Ctx, fine = true) {
  const n = fine ? 150 : 24, P = Array.from({ length: n }, (_, i) => RIM(-i / n * Math.PI * 2)), Q = Array.from({ length: n }, (_, i) => RIM(-i / n * Math.PI * 2, -.25)), y = P.map(p => ctx.ground.base(...p)), H = .6
  for (let i = 0; i < n; i++) { const j = (i + 1) % n, [a, b, c, d] = [P[i], P[j], Q[i], Q[j]]; m.look({ tex: TEX.plaster_clean, col: fine ? (i % 2 ? 0xe9e8e4 : 0x1f1f22) : 0x86868a, rough: .8, age: .3 }); m.quad([b[0], y[j] - .3, b[1]], [a[0], y[i] - .3, a[1]], [a[0], y[i] + H, a[1]], [b[0], y[j] + H, b[1]]); m.quad([a[0], y[i] + H, a[1]], [c[0], y[i] + H, c[1]], [d[0], y[j] + H, d[1]], [b[0], y[j] + H, b[1]]) }
  const mean = y.reduce((s, v) => s + v, 0) / n + H - .12; m.look({ tex: TEX.lawn, rough: .95, age: .2 }).cap(Q, mean)
  // The round pool with its jets behind the tusks. guess: its size, 7 m across, and 13 jets.
  m.look({ tex: TEX.granite_clad, col: 0x8f8a82, rough: .5, age: .3 }).lathe(POOL[0], mean - .05, POOL[1], [[3.6, 0], [3.6, .45], [3.3, .45], [3.3, .1]], fine ? 28 : 10); m.look({ col: 0x6f8f95, rough: .12, metal: .1, age: 0 }).lathe(POOL[0], mean + .25, POOL[1], [[3.32, 0], [0, .001]], fine ? 28 : 10); if (!fine) return
  m.look({ col: 0xf2f6f7, rough: .4, age: 0 }); for (let k = 0; k < 13; k++) { const t = k * 2.399, r = 2.6 * Math.sqrt(k / 13), h = 4.6 - r * .7 + (k % 3) * .3, x = POOL[0] + Math.cos(t) * r, z = POOL[1] + Math.sin(t) * r; m.bar([x, mean + .2, z], [x, mean + h * .8, z], .035, .05, 5).bar([x, mean + h * .8, z], [x + .06, mean + h, z], .05, .01, 5); for (let j = 0; j < 4; j++) { const a = j * 1.57 + t; m.bar([x, mean + h * .93, z], [x + Math.cos(a) * .22, mean + h * .45, z + Math.sin(a) * .22], .018, .03, 4) } }
}
/** Green flag poles in an arc north of the pool (13 in the picture of 2013), and the floodlight mast before the taller tusk. guess: their places. */
const POLES = Array.from({ length: 13 }, (_, k): Point => RIM(-1.05 + k * .175, -.9)), MAST: Point = [GATE[0] - X[0] * 2 - L[0] * 6, GATE[1] - X[1] * 2 - L[1] * 6]
export function poles(m: Mesher, ctx: Ctx) {
  for (const [x, z] of POLES) { const y = ctx.ground.base(x, z); m.look({ col: 0x1f5a45, rough: .5, metal: .3, age: .2 }).bar([x, y, z], [x, y + 8.5, z], .06, .045, 7); m.look({ col: 0xe8e8e2, rough: .4 }).bar([x, y + 8.5, z], [x, y + 8.62, z], .07, .05, 7, true) }
  const [x, z] = MAST, y = ctx.ground.base(x, z); m.look({ tex: TEX.galvanised, col: 0x9ea3a5, rough: .5, metal: .5 }).bar([x, y, z], [x, y + 10.6, z], .12, .07, 8); m.box(x, y + 10.4, z, 1.5, .08, .08, '').box(x, y + 10.4, z, .08, .08, 1.2, ''); for (const [a, b] of [[-.7, 0], [.7, 0], [0, .55], [0, -.55]] as const) { m.look({ col: 0x3b3e40, rough: .6 }).box(x + a, y + 10.45, z + b, .5, .42, .2, ''); m.look({ col: 0xf1f0e6, glow: 1, rough: .3 }).box(x + a, y + 10.49, z + b - .11, .42, .32, .02, 'snew') }
}
export function solids(s: Solids, ctx: Ctx) { const g = ground(ctx); for (const t of TUSKS) s.addCircle(GATE[0] + X[0] * t.x, GATE[1] + X[1] * t.x, t.r + .1, g - 1, g + 12); const n = 20; for (let i = 0; i < n; i++) { const a = RIM(i / n * Math.PI * 2), b = RIM((i + 1) / n * Math.PI * 2); s.addWall(...a, ...b, g - 1.5, g + .9) } }
