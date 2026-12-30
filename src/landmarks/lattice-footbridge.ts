// Foot bridge of steel lattice between two tiled lift towers, as the city built them over its wide roads from 2019 on: cream tiles with brown bands, stairs behind the towers, a banded pier in the median where the road is wide.
// No measures of a place stand here; the KPHB bridge met by NASA's laser gave the heights (docs/research/landmarks/kphb-footbridge.json).
import type { Landmark } from './index.ts'
import type { Look, Mesher, V3 } from '../core/mesh.ts'
import type { Ctx } from '../core/types.ts'
import type { Solids } from '../core/solids.ts'
import { BUCKET, PATTERN } from '../core/mesh.ts'
import { TEX } from '../core/texindex.ts'

/** `at` middle of the axis, `along` the road as x, z; `c` runs across it, to the right of `along`. Towers at c = `north` and `south`, a pier in the median at `pier`; `down`: which way along the road the stairs of each tower go. */
export interface FootBridge { id: string; name: string; at: [number, number]; along: readonly [number, number]; turn: number; north: number; south: number; pier?: number; roof?: boolean; /** deck over the highest point of the road, lower where it passes under a viaduct */ floor?: number; down: readonly [1 | -1, 1 | -1]; r: number }
const HALF = 1.45, T = 1.8, HIGH = 2.65, TOWER = 12.4
const CREAM: Look = { tex: TEX.ceramic_tile, col: 0xcfc8ba, rough: .6, bump: .5, age: .5 }, BROWN: Look = { tex: TEX.ceramic_tile, col: 0x5a3d3c, rough: .6, bump: .5, age: .4 }, STEEL: Look = { col: 0x4b5560, rough: .55, metal: .3, age: .45 }, FLOORS: Look = { tex: TEX.concrete, col: 0x8f8d87, rough: .9, age: .5 }, SHEET: Look = { tex: TEX.corrugated, col: 0x5d6468, rough: .6, metal: .3, age: .5 }
export function footBridge({ id, name, at: AT, along: U, turn: TURN, north: NORTH, south: SOUTH, pier: PIER, roof = true, floor: FLOOR = 6.25, down, r }: FootBridge): Landmark {
  const w = (a: number, c: number): [number, number] => [AT[0] + U[0] * a - U[1] * c, AT[1] + U[1] * a + U[0] * c]
  const g = (ctx: Ctx, a: number, c: number) => ctx.ground.base(...w(a, c))
  const floor = (ctx: Ctx) => Math.max(...[.103, .245, .363, .648, .767, .886].map(t => g(ctx, 0, Math.round(NORTH + (SOUTH - NORTH) * t)))) + FLOOR
  /** Tiled shaft with a brown band every three metres and a brown cap. */
  function shaft(m: Mesher, c: number, wa: number, wc: number, y0: number, y1: number, cap: boolean, far: boolean) {
    m.look(CREAM).box(0, y0, c, wa, y1 - y0, wc, cap ? 'bt' : 'bt'); if (!far) { m.look(BROWN); for (let y = y1 - (cap ? 2.9 : 1.4); y > y0 + 1; y -= 2.9) m.box(0, y, c, wa + .03, .5, wc + .03, '') }
    if (cap) m.look({ ...BROWN, tex: TEX.plaster_clean }).box(0, y1, c, wa + .5, .5, wc + .5, '')
  }
  function deck(m: Mesher, y: number, far: boolean) {
    const n = NORTH + T, s = SOUTH - T, L = s - n, mid = (n + s) / 2, k = Math.round(L / 2.6); m.look(FLOORS).box(0, y - .2, mid, HALF * 2, .2, L, 'ns'); if (roof) m.look(SHEET).box(0, y + HIGH, mid, HALF * 2 + .3, .08, L, 'ns')
    for (const e of [-HALF, HALF]) { m.look(STEEL).box(e, y - .62, mid, .18, .6, L, 'ns').box(e, y + HIGH - .2, mid, .16, .2, L, 'ns'); if (far) { m.look({ ...STEEL, col: 0x68717a }); m.box(e, y + .1, mid, .05, 1, L, 'nstb') }
      for (let i = 0; i <= k; i += far ? 3 : 1) { const z = n + L * i / k; m.look(STEEL).box(e, y, z, .12, HIGH, .12, 'tb'); if (!far && i < k) m.bar([e, y + (i % 2 ? HIGH - .15 : .1), z], [e, y + (i % 2 ? .1 : HIGH - .15), n + L * (i + 1) / k], .055, .055, 4) }
      if (!far) { const x = e * .93; m.look({ tex: PATTERN.bars, pitch: .13, fill: .2, col: 0x59636c, rough: .5, metal: .4 }, BUCKET.CUT).quad([x, y + .1, n], [x, y + .1, s], [x, y + 1.15, s], [x, y + 1.15, n], 0, 0, L, 1.05); m.look(STEEL).bar([x, y + 1.17, n], [x, y + 1.17, s], .03, .03, 5) } }
    if (!far) { m.look({ col: 0xfff3dc, glow: .9, age: 0 }); for (let i = 1; i < k; i += 3) m.box(0, y + HIGH - .06, n + L * i / k, .12, .05, 1.2, 't') }
  }
  /** Two flights with a landing beside the tower, down along the highway: `d` 1 east, -1 west; `out` which side of the deck the tower stands. */
  function stairs(m: Mesher, ctx: Ctx, c: number, d: 1 | -1, y: number, far: boolean) {
    const x0 = d * (T + .1), run = 5.4, land = 1.5, w2 = 1.15, foot = x0 + d * (2 * run + land), lo = g(ctx, foot, c), h = y - lo, P: [number, number][] = [[x0, y], [x0 + d * run, lo + h / 2], [x0 + d * (run + land), lo + h / 2], [foot, lo]]
    for (let i = 0; i + 1 < P.length; i++) { const [xa, ya] = P[i], [xb, yb] = P[i + 1], q = (x: number, y: number, z: number): V3 => [x, y, z], face = (a: V3, b: V3, c: V3, e: V3) => { m.quad(a, b, c, e); m.quad(b, a, e, c) }
      m.look(STEEL); for (const e of [-w2, w2]) face(q(xa, ya - .32, c + e), q(xb, yb - .32, c + e), q(xb, yb + .12, c + e), q(xa, ya + .12, c + e)); m.look({ ...FLOORS, col: 0x7d7b76 }); const flat = ya === yb, n = far || flat ? 1 : Math.round((ya - yb) / .17)
      if (n === 1) face(q(xa, ya, c - w2), q(xb, yb, c - w2), q(xb, yb, c + w2), q(xa, ya, c + w2)); else for (let j = 0; j < n; j++) { const s = xa + (xb - xa) * (j + .5) / n, v = ya + (yb - ya) * (j + 1) / n; m.box(s, v - .05, c, Math.abs(xb - xa) / n + .03, .05, w2 * 2, ''); m.box(s - d * Math.abs(xb - xa) / n / 2, v, c, .02, (ya - yb) / n, w2 * 2, 'tb') }
      if (!far) for (const e of [-w2, w2]) { const l = Math.hypot(xb - xa, yb - ya); m.look({ tex: PATTERN.bars, pitch: .14, fill: .18, col: 0x59636c, rough: .5, metal: .4 }, BUCKET.CUT); face(q(xa, ya + .12, c + e), q(xb, yb + .12, c + e), q(xb, yb + 1.05, c + e), q(xa, ya + 1.05, c + e)); void l; m.look(STEEL).bar([xa, ya + 1.07, c + e], [xb, yb + 1.07, c + e], .03, .03, 5) } }
    m.look(STEEL); for (const x of [P[1][0], P[2][0]]) for (const e of [-w2, w2]) { const b = g(ctx, x, c + e) - .3; m.box(x, b, c + e, .16, P[1][1] - b, .16, 'tb') }
  }
  const all = (far: boolean) => (m: Mesher, ctx: Ctx, y0: number) => {
    m.push().move(0, -y0, 0).turn(TURN); const y = floor(ctx); deck(m, y, far); for (const c of [NORTH, SOUTH]) { const b = Math.min(g(ctx, -T, c - T), g(ctx, T, c + T), g(ctx, T, c - T), g(ctx, -T, c + T)) - .4; shaft(m, c, T * 2, T * 2, b, y - FLOOR + TOWER, true, far) } if (PIER !== undefined) shaft(m, PIER, 2.3, 1.5, g(ctx, 0, PIER) - .4, y - .6, false, far)
    stairs(m, ctx, NORTH, down[0], y, far); stairs(m, ctx, SOUTH + .4, down[1], y, far)
    if (!far) for (const [c, i] of [[NORTH, 1], [SOUTH, -1]] as const) { const b = g(ctx, 0, c); m.look({ col: 0x2b2d30, rough: .5, age: .2 }).box(0, b, c - i * (T + .01), 1.5, 2.3, .05, 'b').box(0, y, c + i * (T + .01), HALF * 1.7, 2.3, .05, 'b'); m.look({ col: 0x8c9499, rough: .4, metal: .7, age: .2 }).box(0, b, c - i * (T + .03), 1.1, 2.1, .04, 'b') }
    m.pop()
  }
  const box = (s: Solids, a0: number, c0: number, a1: number, c1: number, lo: number, hi: number) => { const P = [w(a0, c0), w(a1, c0), w(a1, c1), w(a0, c1)]; P.forEach((p, i) => { const q = P[(i + 1) % 4]; s.addWall(...p, ...q, lo, hi) }) }
  return {
    id, name, at: AT, r, reach: 260, far: all(true), near: all(false),
    solids(s, ctx) { const y = floor(ctx); for (const c of [NORTH, SOUTH]) box(s, -T, c - T, T, c + T, g(ctx, 0, c) - 1, y + 6); if (PIER !== undefined) box(s, -1.15, PIER - .75, 1.15, PIER + .75, g(ctx, 0, PIER) - 1, y); for (const [c, d] of [[NORTH, down[0]], [SOUTH + .4, down[1]]] as const) { const f = T + .1 + 12.3; box(s, Math.min(d * (f - 7.5), d * f), c - 1.2, Math.max(d * (f - 7.5), d * f), c + 1.2, g(ctx, d * f, c) - 1, g(ctx, d * f, c) + 3.3) } },
  }
}
