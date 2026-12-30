// Two gilded statues that everybody turns round: B.R. Ambedkar at Punjagutta crossing, right arm raised, on a plinth hung with marigolds before the former Hyderabad Central (node 13532195625 of OpenStreetMap; Mapillary
// 1108446451159989, 14 July 2025), and N.T. Rama Rao at Maitrivanam, left arm raised, right hand on the hip, on a plain round plinth (node 14524411436; Mapillary 1748175139675887, 7 June 2026). Photos CC BY-SA 4.0, looked at only,
// measured against people and an auto beside them. guess: folds, backs, faces; Ambedkar's place to 5 m. Facts: docs/research/landmarks/ameerpet-statue.json
import type { Landmark } from '../index.ts'
import type { Ctx } from '../../core/types.ts'
import type { Look, Mesher, V3 } from '../../core/mesh.ts'
import { TEX } from '../../core/texindex.ts'

const GOLD: Look = { col: 0xc9a13f, rough: .38, metal: .5, age: .25 }, DARK: Look = { tex: TEX.granite_clad, col: 0x5a3b33, rough: .55, age: .3 }, STEP: Look = { tex: TEX.granite_clad, col: 0x8a8580, rough: .7, age: .5 }, RAIL: Look = { col: 0x2a2624, rough: .6 }, CEMENT: Look = { tex: TEX.concrete, col: 0x86817e, rough: .9, age: .5 }
/** A standing figure 2.8 m times `k` high, feet at `y`, looking along +z. `up`: the raised arm, -1 its right one. The other hand rests on the hip or holds a book. */
function figure(m: Mesher, y: number, k: number, up: 1 | -1, hip: boolean, fine: boolean) {
  const n = fine ? 10 : 5, P = (x: number, v: number, z: number): V3 => [x * k, y + v * k, z * k], b = (a: V3, c: V3, r: number, q = r) => m.bar(a, c, r * k, q * k, fine ? 8 : 5), L = (v: number, z: number, p: [number, number][], s = n) => m.lathe(0, y + v * k, z * k, p.map(([r, h]) => [r * k, h * k] as const), s)
  m.look(GOLD); for (const s of [-1, 1]) { b(P(s * .2, 0, s * -.06), P(s * .17, 1.05, 0), hip ? .2 : .17, .2); if (fine) m.box(s * .2 * k, y, (.1 + s * -.06) * k, .2 * k, .12 * k, .46 * k, '') }
  L(hip ? .62 : .75, 0, hip ? [[.47, 0], [.43, .5], [.38, .85], [.43, 1.28], [.42, 1.49], [.16, 1.65], [.12, 1.73]] : [[.44, 0], [.41, .35], [.36, .7], [.43, 1.15], [.42, 1.36], [.16, 1.52], [.12, 1.6]]); L(2.3, .02, [[.09, 0], [.17, .1], [.2, .24], [.16, .4], [0, .5]])
  const f = up, o = -up; b(P(f * .4, 2, 0), P(f * .72, hip ? 2.1 : 2.45, .22), .13, .11); b(P(f * .72, hip ? 2.1 : 2.45, .22), P(f * (hip ? 1.02 : .82), hip ? 2.42 : 3.05, .42), .1, .07)
  if (hip) { b(P(o * .42, 2, 0), P(o * .74, 1.5, -.05), .13, .11); b(P(o * .74, 1.5, -.05), P(o * .42, 1.22, .2), .1, .08) } else { b(P(o * .42, 2, 0), P(o * .52, 1.45, .1), .13, .11); b(P(o * .52, 1.45, .1), P(o * .3, 1.3, .42), .1, .08) }
  if (!fine) return
  if (hip) { m.look(GOLD); for (const s of [-1, 0, 1]) m.box(s * .16 * k, y + .75 * k, .4 * k, .035 * k, 1.1 * k, .05 * k, '') } else { m.look({ col: 0x8f7230, rough: .45, metal: .4 }).box(o * .24 * k, y + 1.22 * k, .46 * k, .2 * k, .34 * k, .08 * k, ''); m.look(GOLD).box(0, y + .85 * k, .37 * k, .07 * k, 1.05 * k, .06 * k, '') }
}
const turned = (at: readonly [number, number], head: number, f: (m: Mesher, fine: boolean) => void, fine: boolean) => (m: Mesher, ctx: Ctx, y: number) => { m.push().move(0, ctx.ground.base(...at) - y, 0).turn(head - 180); f(m, fine); m.pop() }
function plinth(m: Mesher, fine: boolean) {
  m.look(STEP).box(0, -.6, 0, 3.4, .95, 3.4).box(0, .35, 0, 2.6, .3, 2.6); m.look(DARK).box(0, .65, 0, 1.6, 1.75, 1.6).box(0, 2.4, 0, 1.8, .1, 1.8); figure(m, 2.5, 1.05, -1, false, fine); if (!fine) return
  for (let s = 0; s < 4; s++) { m.push().turn(s * 90); for (let i = 0; i < 15; i++) { const x = -.77 + i * .11, l = .95 + .5 * Math.abs(Math.sin(i * 1.9)); m.look({ col: i % 3 ? 0xe08a1e : 0xe9b52a, rough: .95 }).box(x, 2.36 - l, .84, .07, l, .06, '') } m.look({ col: 0xb5672e, rough: .95 }).box(0, 2.26, .86, 1.75, .2, .1, ''); m.pop() }
  m.look(RAIL); for (const [x0, z0, x1, z1] of [[-3.2, 3, -1.1, 3], [1.1, 3, 3.2, 3], [-3.2, 3, -3.2, -2.4], [3.2, 3, 3.2, -2.4]]) { const l = Math.hypot(x1 - x0, z1 - z0), k = Math.round(l / .3); for (const h of [.15, .95]) m.bar([x0, h, z0], [x1, h, z1], .025, .025, 4); for (let i = 0; i <= k; i++) m.bar([x0 + (x1 - x0) * i / k, -.2, z0 + (z1 - z0) * i / k], [x0 + (x1 - x0) * i / k, .95, z0 + (z1 - z0) * i / k], .015, .015, 4) }
}
function drum(m: Mesher, fine: boolean) { m.look(CEMENT).lathe(0, -.6, 0, [[2.1, 0], [2.1, .8], [1.82, .8], [1.82, 4.2], [0, 4.2]], fine ? 24 : 10); figure(m, 3.6, 1.7, 1, true, fine) }
const make = (id: string, name: string, at: readonly [number, number], head: number, f: (m: Mesher, fine: boolean) => void, half: number, top: number): Landmark => ({ id, name, at: [...at], r: 6, reach: 180, far: turned(at, head, f, false), near: turned(at, head, f, true),
  solids: (s, ctx) => { const y = ctx.ground.base(...at), h = half; for (const [a, b, c, d] of [[-h, -h, h, -h], [h, -h, h, h], [h, h, -h, h], [-h, h, -h, -h]]) s.addWall(at[0] + a, at[1] + b, at[0] + c, at[1] + d, y - .5, y + top) } })
export const each: Landmark[] = [make('ambedkar-punjagutta', 'B.R. Ambedkar statue, Punjagutta', [7419, 1237.5], 268, plinth, 1.7, 2.4), make('ntr-maitrivanam', 'N.T. Rama Rao statue, Maitrivanam', [6424, 107], 118, drum, 1.6, 3.6)]
export default each[0]
