// Two foot bridges with lifts, stairs and escalators over National Highway 65, open since 24 March 2022. What is known and what is a guess: docs/research/landmarks/chandanagar-footbridges.json
import type { Landmark } from '../index.ts'
import type { Look, Mesher, V3 } from '../../core/mesh.ts'
import { TEX } from '../../core/texindex.ts'
import type { Ctx } from '../../core/types.ts'
import type { Solids } from '../../core/solids.ts'
import { world } from '../rail.ts'
import { BRIDGES, DECK, DOWN, type Arm, type Bridge } from './site.ts'

const W = DECK / 2, ROOF = 2.75
const steel: Look = { col: 0x8a9299, metal: .35, rough: .55, age: .5 }, sheet: Look = { tex: TEX.corrugated, col: 0x8fa0a8, rough: .55, metal: .35, age: .5 }, floor: Look = { tex: TEX.footpath_tile, col: 0x9d9a94, rough: .9, age: .5 }, concrete: Look = { tex: TEX.concrete, col: 0xa09b91, rough: .9, age: .6 }, glass: Look = { col: 0x6d8790, rough: .18, metal: .1, age: .2 }, dark: Look = { col: 0x2b2d30, rough: .6, age: .3 }
const road = (ctx: Ctx, b: Bridge) => Math.max(...[.25, .4, .5, .6, .75].map(f => ctx.ground.base(b.x, b.n + (b.s - b.n) * f)))
const top = (ctx: Ctx, b: Bridge) => road(ctx, b) + b.floor
/** Sheet roof with a flat arch, along x or along z, from a to b, with its edges at the height h(a), h(b). */
function vault(m: Mesher, along: 'x' | 'z', a: number, b: number, mid: number, w: number, ha: number, hb: number, n = 6) {
  const P = (s: number, t: number, h: number): V3 => { const v = w * (t * 2 - 1), y = h + .5 * (1 - (t * 2 - 1) ** 2); return along === 'x' ? [s, y, mid + v] : [mid - v, y, s] }
  for (const under of [false, true]) { m.look(under ? { ...sheet, col: 0x6f7c83 } : sheet); for (let i = 0; i < n; i++) { const t = i / n, u = (i + 1) / n, d = under ? .05 : 0, q = [P(a, u, ha - d), P(b, u, hb - d), P(b, t, hb - d), P(a, t, ha - d)] as [V3, V3, V3, V3]; if (!under) q.reverse(); m.quad(...q) } }
}
/** The deck over the road: a box of lattice girders. */
function deck(m: Mesher, b: Bridge, y: number, far: boolean) {
  const L = b.s - b.n, mid = (b.n + b.s) / 2; m.look(floor).box(b.x, y - .18, mid, W * 2, .18, L, ''); vault(m, 'z', b.n - W, b.s + W, b.x, W + .35, y + ROOF, y + ROOF, far ? 2 : 6)
  const n = Math.round(L / 3), B = far ? .16 : .11
  for (const v of [-W, W]) { const x = b.x + v; m.look(steel); m.box(x, y - .55, mid, .16, .5, L, ''); m.box(x, y + ROOF - .12, mid, .14, .16, L, ''); m.box(x, y + 1.15, mid, .07, .07, L, '')
    for (let i = 0; i <= n; i += far ? 2 : 1) { const z = b.n + L * i / n; m.box(x, y, z, B, ROOF, B, 'tb'); if (!far && i < n) { const q = b.n + L * (i + 1) / n; m.bar([x, y + (i % 2 ? .1 : ROOF - .1), z], [x, y + (i % 2 ? ROOF - .1 : .1), q], .045, .045, 5) } }
    if (!far) for (let i = 0; i < L / .16; i++) m.box(x, y + .08, b.n + .08 + i * .16, .018, 1.07, .018, 'tb') }
}
/** Landing on four columns with the glazed shaft of the lift outside it. */
function tower(m: Mesher, ctx: Ctx, b: Bridge, z: number, out: -1 | 1, y: number, far: boolean) {
  const g = ctx.ground.base(b.x, z); m.look(steel); for (const x of [-W + .1, W - .1]) for (const q of [-1.5, 1.5]) m.box(b.x + x, Math.min(g, ctx.ground.base(b.x + x, z + q)) - .4, z + q, .38, y - g + .3, .38, 'tb')
  m.look(floor).box(b.x, y - .2, z, W * 2 + .3, .2, 3.6, ''); const l = z + out * 3; m.look(concrete).box(b.x, ctx.ground.base(b.x, l) - .4, l, 2.5, .7, 2.5); m.look(glass).box(b.x, g + .3, l, 2.1, y - g + 3.2, 2.1); m.look(steel); for (const u of [-1.1, 1.1]) for (const v of [-1.1, 1.1]) m.box(b.x + u, g + .2, l + v, .14, y - g + 3.5, .14, 'tb'); m.box(b.x, y + 3.5, l, 2.5, .2, 2.5, '')
  if (!far) { for (let h = g + 2.6; h < y + 3; h += 1.6) for (const v of [-1.1, 1.1]) { m.box(b.x, h, l + v, 2.2, .08, .08); m.box(b.x + v, h, l, .08, .08, 2.2) } m.look(dark); for (const d of [-1, 1]) m.box(b.x + d * 1.09, g + .3, l, .05, 2.1, 1.1) }
}
/** Stairs or an escalator down along the highway, under a roof. */
function arm(m: Mesher, ctx: Ctx, b: Bridge, a: Arm, y: number, far: boolean) {
  const x0 = b.x + a.d * W, x1 = x0 + a.d * a.level, x2 = x1 + a.d * DOWN[a.kind], g = ctx.ground.base(x2, a.z), w = 1.25, X = (s: number) => x1 + a.d * s, run = Math.abs(x2 - x1), mid = (p: number, q: number) => (p + q) / 2
  if (a.level) { m.look(floor).box(mid(x0, x1), y - .2, a.z, a.level, .2, w * 2, ''); m.look(steel); for (const v of [-w, w]) { m.box(mid(x0, x1), y + 1.1, a.z + v, a.level, .06, .06, ''); m.box(mid(x0, x1), y - .5, a.z + v, a.level, .4, .12, ''); if (!far) for (let s = .1; s < a.level; s += .17) m.box(x0 + a.d * s, y, a.z + v, .018, 1.1, .018, 'tb') }; for (const v of [-w, w]) m.box(x1, g - .4, a.z + v, .3, y - g + ROOF + .4, .3, 'tb') }
  // The slope: a flat piece halfway for stairs, at both ends for an escalator.
  const H = y - g, line: [number, number][] = a.kind === 'stairs' ? [[0, y], [run / 2 - .75, g + H / 2], [run / 2 + .75, g + H / 2], [run, g]] : [[0, y], [1.4, y], [run - 1.2, g + .1], [run, g + .1]]
  for (let i = 1; i < line.length; i++) { const [s, p] = line[i - 1], [t, q] = line[i], k = Math.max(1, Math.round((p - q) / .165)), beam = (v: number, lo: number, hi: number, th: number) => { const f = (z: number, s: number): V3[] => { const o: V3[] = [[X(line[i - 1][0]), p + lo, z], [X(t), q + lo, z], [X(t), q + hi, z], [X(line[i - 1][0]), p + hi, z]]; return s * a.d > 0 ? o : o.reverse() }; for (const e of [1, -1]) { const r = f(a.z + v + e * th / 2, e); m.quad(r[0], r[1], r[2], r[3]) } const c = f(a.z + v + th / 2, 1), d = f(a.z + v - th / 2, 1), u = a.d > 0 ? [c, d] : [[c[3], c[2], c[1], c[0]], [d[3], d[2], d[1], d[0]]]; if (a.d > 0) m.quad(u[0][3], u[0][2], u[1][2], u[1][3]); else m.quad(u[1][0], u[1][1], u[0][1], u[0][0]) }
    if (a.kind === 'stairs') { m.look(steel); beam(-w, -.25, .15, .1); beam(w, -.25, .15, .1); beam(-w, 1, 1.07, .06); beam(w, 1, 1.07, .06) } else { m.look(steel); beam(-.95, -.7, .15, .1); beam(.95, -.7, .15, .1); m.look(glass); beam(-.62, .1, .85, .03); beam(.62, .1, .85, .03); m.look(dark); beam(-.62, .85, .95, .1); beam(.62, .85, .95, .1) }
    const half = a.kind === 'stairs' ? w : .55; m.look(a.kind === 'stairs' ? floor : { col: 0x55585b, metal: .4, rough: .5, age: .4 })
    if (far || k === 1) { const A: V3 = [X(s), p, a.z - half], B: V3 = [X(t), q, a.z - half], C: V3 = [X(t), q, a.z + half], D: V3 = [X(s), p, a.z + half]; if (a.d > 0) { m.quad(D, C, B, A); m.quad([A[0], p - .2, A[2]], [B[0], q - .2, B[2]], [C[0], q - .2, C[2]], [D[0], p - .2, D[2]]) } else { m.quad(A, B, C, D); m.quad([D[0], p - .2, D[2]], [C[0], q - .2, C[2]], [B[0], q - .2, B[2]], [A[0], p - .2, A[2]]) } }
    else for (let j = 0; j < k; j++) { const u = s + (t - s) * (j + .5) / k, h = p + (q - p) * (j + 1) / k; m.box(X(u), h - .04, a.z, (t - s) / k + .03, .05, half * 2, ''); if (a.kind === 'escalator') m.box(X(u) - a.d * (t - s) / k / 2, h, a.z, .02, .17, half * 2, 'tb') } }
  // Roof on posts, 2.6 m above the steps.
  if (a.level) vault(m, 'x', Math.min(x0, x1), Math.max(x0, x1), a.z, w + .3, y + ROOF - .3, y + ROOF - .3, far ? 2 : 6); const lo = a.d > 0 ? [X(0), X(run - 1.5)] : [X(run - 1.5), X(0)], hl = a.d > 0 ? [y + ROOF - .3, g + 3.1] : [g + 3.1, y + ROOF - .3]; vault(m, 'x', lo[0], lo[1], a.z, w + .3, hl[0], hl[1], far ? 2 : 6)
  m.look(steel); for (const f of [.02, .5, .97]) { const s = (run - 1.5) * f, h = y + ROOF - .3 + (g + 3.1 - y - ROOF + .3) * f; for (const v of [-w - .1, w + .1]) m.box(X(s), ctx.ground.base(X(s), a.z + v) - .3, a.z + v, .16, h - g + .3, .16, 'tb') }
}
function solids(s: Solids, ctx: Ctx, b: Bridge) {
  const y = top(ctx, b), box = (x0: number, z0: number, x1: number, z1: number, lo: number, hi: number) => { s.addWall(x0, z0, x1, z0, lo, hi); s.addWall(x1, z0, x1, z1, lo, hi); s.addWall(x1, z1, x0, z1, lo, hi); s.addWall(x0, z1, x0, z0, lo, hi) }
  for (const [z, o] of [[b.n, -1], [b.s, 1]] as const) { const g = ctx.ground.base(b.x, z); box(b.x - 1.25, z + o * 3 - 1.25, b.x + 1.25, z + o * 3 + 1.25, g - 1, y + 3); for (const x of [-W + .1, W - .1]) for (const q of [-1.5, 1.5]) s.addCircle(b.x + x, z + q, .27, g - 1, y) }
  for (const a of b.arms) { const x1 = b.x + a.d * (W + a.level), run = DOWN[a.kind], g = ctx.ground.base(x1 + a.d * run, a.z); if (a.level) for (const v of [-1.25, 1.25]) s.addCircle(x1, a.z + v, .22, g - 1, y); const p = x1 + a.d * run * .25, q = x1 + a.d * run; box(Math.min(p, q), a.z - 1.35, Math.max(p, q), a.z + 1.35, g - 1, g + 2.4); for (const f of [.02, .5]) for (const v of [-1.35, 1.35]) s.addCircle(x1 + a.d * (run - 1.5) * f, a.z + v, .12, g - 1, y) }
}
export const each: Landmark[] = BRIDGES.map(b => {
  const at: [number, number] = [Math.round(b.x), Math.round((b.n + b.s) / 2)], all = (far: boolean) => world(at, (m, ctx) => { const y = top(ctx, b); deck(m, b, y, far); tower(m, ctx, b, b.n, -1, y, far); tower(m, ctx, b, b.s, 1, y, far) })
  return { id: b.id, name: b.name, at, r: 34, reach: 260, far: (m, ctx, y) => { all(true)(m, ctx, y); world(at, (m, ctx) => { for (const a of b.arms) arm(m, ctx, b, a, top(ctx, b), true) })(m, ctx, y) }, near: all(false), parts: b.arms.map(a => world(at, (m, ctx) => arm(m, ctx, b, a, top(ctx, b), false))), solids: (s, ctx) => solids(s, ctx, b) }
})
