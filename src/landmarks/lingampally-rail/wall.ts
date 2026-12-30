// Along Station Road: the station's white wall with round tops, blue fans of iron between them and a round plaque in each; then the stone wall behind platform 6, and a fence. In February 2021 (Mapillary 2969825187366626, 3035455946682995,
// 3603142966454153, 1159964091083244, 302118834795692). The tank for water stands on platform 6 behind the last of the round tops.
import type { Look, V3 } from '../../core/mesh.ts'
import type { Ctx } from '../../core/types.ts'
import { TEX } from '../../core/texindex.ts'
import type { Landmark } from '../index.ts'
import { world } from '../rail.ts'

type P = readonly [number, number]
const AT: [number, number] = [-6930, -5066]
const ROUND: readonly P[] = [[-7034, -5039.5], [-7000, -5046.5], [-6960, -5055.5], [-6927.5, -5063.6]], STONE: readonly P[] = [[-6927.5, -5063.6], [-6897, -5069.6], [-6880, -5075.5], [-6862, -5083.2]], FENCE: readonly P[] = [[-6862, -5083.2], [-6840, -5093.6], [-6805, -5110.4], [-6765, -5130.6], [-6722, -5148.6]]
const FLOOR = 1.93, BAY = 3.05
const white: Look = { tex: TEX.plaster_stained, col: 0xd9dad4, rough: .9, age: .75 }, blue: Look = { col: 0x2f6f96, rough: .5, age: .5 }, stone: Look = { tex: TEX.stone_rubble, col: 0x8d8b86, rough: .95, bump: .8, age: .4 }, cope: Look = { tex: TEX.concrete, col: 0xb8b3a8, rough: .9, age: .7 }, rust: Look = { col: 0x7a3f2e, rough: .8, age: .8 }
/** The path cut into pieces of about `step`. */
const pieces = (path: readonly P[], step: number) => path.slice(1).flatMap((b, i) => { const a = path[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(l / step)); return Array.from({ length: n }, (_, k) => ({ a: [a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n] as P, b: [a[0] + (b[0] - a[0]) * (k + 1) / n, a[1] + (b[1] - a[1]) * (k + 1) / n] as P, l: l / n })) })
const low = (ctx: Ctx, p: P, q: P) => Math.min(ctx.ground.base(...p), ctx.ground.base(...q)), high = (ctx: Ctx, p: P, q: P) => Math.max(ctx.ground.base(...p), ctx.ground.base(...q))
export const roadside: Landmark = {
  id: 'lingampally-station-wall', name: 'Wall of Lingampally station', at: AT, r: 118, reach: 200, closeReach: 70,
  far: world(AT, (m, ctx) => { for (const [path, top, l] of [[ROUND, 2.1, white], [STONE, 0, stone]] as const) for (const { a, b } of pieces(path, 40)) { m.push().move((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2).turn(Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI); const y = low(ctx, a, b) - .3, t = top ? high(ctx, a, b) + top : FLOOR; m.look(l).box(0, y, 0, Math.hypot(b[0] - a[0], b[1] - a[1]), t - y, .3); m.pop() } }),
  near: world(AT, (m, ctx) => {
    for (const { a, b, l } of pieces(ROUND, BAY)) { const y = low(ctx, a, b) - .3, g = high(ctx, a, b), N = 8, r = l / 2 - .38, base = g + 1.35 - y; m.push().move((a[0] + b[0]) / 2, y, (a[1] + b[1]) / 2).turn(Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI)
      m.look(white).box(0, 0, 0, l, base, .24); const at = (i: number, k: number, z: number): V3 => [-Math.cos(Math.PI * i / N) * r * k, base + Math.sin(Math.PI * i / N) * r * .92 * k, z]
      for (let i = 0; i < N; i++) { m.quad(at(i, 0, .12), at(i + 1, 0, .12), at(i + 1, 1, .12), at(i, 1, .12)); m.quad(at(i + 1, 0, -.12), at(i, 0, -.12), at(i, 1, -.12), at(i + 1, 1, -.12)); m.quad(at(i, 1, .12), at(i + 1, 1, .12), at(i + 1, 1, -.12), at(i, 1, -.12)) }
      m.box(l / 2, base - .2, 0, .3, .55, .3); m.look({ ...white, col: 0xb9b8b0 }); for (const d of [-1, 1]) for (let i = 0; i < 12; i++) { const p = (t: number, q: number): V3 => [Math.cos(t * Math.PI / 6) * q * d, base + r * .36 + Math.sin(t * Math.PI / 6) * q, d * .135]; m.quad(p(i, .2), p(i, .34), p(i + 1, .34), p(i + 1, .2)) }
      m.look(blue); for (let i = 0; i <= 6; i++) { const t = Math.PI * i / 6, c: V3 = [l / 2, base + .3, 0]; m.bar(c, [c[0] + Math.cos(t) * .62, c[1] + Math.sin(t) * .62, 0], .014, .014, 3); if (i) for (const q of [.4, .62]) m.bar([c[0] + Math.cos(t) * q, c[1] + Math.sin(t) * q, 0], [c[0] + Math.cos(t - Math.PI / 6) * q, c[1] + Math.sin(t - Math.PI / 6) * q, 0], .014, .014, 3) } m.pop() }
    for (const { a, b, l } of pieces(STONE, 6)) { const y = low(ctx, a, b) - .3; m.push().move((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2).turn(Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI); m.look(stone).box(0, y, 0, l, FLOOR - .08 - y, .4); m.look(cope).box(0, FLOOR - .08, 0, l, .1, .5); m.pop() }
    for (const { a, b } of pieces(FENCE, 2.6)) { const ya = ctx.ground.base(...a), yb = ctx.ground.base(...b); m.look(rust).bar([a[0], ya - .2, a[1]], [a[0], ya + 1.7, a[1]], .035, .035, 5); for (const h of [.35, 1, 1.6]) m.bar([a[0], ya + h, a[1]], [b[0], yb + h, b[1]], .018, .018, 4); for (let k = 1; k < 8; k++) { const f = k / 8, x = a[0] + (b[0] - a[0]) * f, z = a[1] + (b[1] - a[1]) * f, y = ya + (yb - ya) * f; m.bar([x, y + .1, z], [x, y + 1.7, z], .01, .01, 3) } }
    m.push().move(-6904, FLOOR, -5063.5).turn(-20); m.look(blue); for (const x of [-1.9, 1.9]) for (const z of [-1, 1]) m.box(x, 0, z, .14, 5, .14, 'b'); for (const y of [1.6, 3.3, 4.86]) { for (const z of [-1, 1]) m.box(0, y, z, 3.8, .12, .1, ''); for (const x of [-1.9, 1.9]) m.box(x, y, 0, .1, .12, 2, '') } for (const z of [-1, 1]) for (const d of [-1, 1]) m.bar([-1.9 * d, 1.7, z], [1.9 * d, 3.3, z], .03, .03, 4)
    m.look({ tex: TEX.galvanised, col: 0xc9cdcb, rough: .6, metal: .3, age: .7 }).box(0, 4.98, 0, 4.2, 1.25, 2.3, ''); m.look(blue); for (const y of [5.6, 6.2]) for (const z of [-1.17, 1.17]) m.box(0, y, z, 4.24, .06, .05, ''); m.pop()
  }),
  solids: (s, ctx) => { for (const [path, top] of [[ROUND, 2.4], [STONE, 0], [FENCE, 1.7]] as const) for (const { a, b } of pieces(path, 14)) s.addWall(...a, ...b, low(ctx, a, b) - .5, top ? high(ctx, a, b) + top : FLOOR) },
}
