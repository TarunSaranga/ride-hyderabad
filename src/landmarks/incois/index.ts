// Solar panels on the round main building of the Indian National Centre for Ocean Information Services and two houses beside it. The houses themselves come from the pipeline. Facts and guesses: docs/research/landmarks/incois.json
import type { Landmark } from '../index.ts'
import type { Mesher } from '../../core/mesh.ts'
import type { Ctx } from '../../core/types.ts'
import plan from './plan.json' with { type: 'json' }
const AT: [number, number] = [1858, -10000], DEEP = 1.7, TILT = 17 * Math.PI / 180, C = Math.cos(TILT) * DEEP / 2, S = Math.sin(TILT) * DEEP / 2
function panels(m: Mesher, ctx: Ctx, y: number, fine: boolean) {
  for (const f of plan.fields) for (const [x0, x1, z] of f.rows) {
    const a = x0 - AT[0], b = x1 - AT[0], c = z - AT[1], h = (f.roof ?? ctx.ground.base((x0 + x1) / 2, z)) - y + .55      // the low edge looks south
    m.look({ col: 0x1b2742, rough: .16, metal: .35, age: .3 }).quad([a, h - S, c + C], [b, h - S, c + C], [b, h + S, c - C], [a, h + S, c - C]); m.look({ col: 0x8f9498, rough: .6 }).quad([b, h - S - .04, c + C], [a, h - S - .04, c + C], [a, h + S - .04, c - C], [b, h + S - .04, c - C])
    if (!fine) continue
    m.look({ col: 0xaab0b4, rough: .4, metal: .6 }); for (let x = a; x <= b + .01; x += (b - a) / Math.max(1, Math.round((b - a) / 3))) { m.bar([x, h - .6, c - C * .8], [x, h + S * .8, c - C * .8], .03, .03, 4); m.bar([x, h - .6, c + C * .8], [x, h - S * .8, c + C * .8], .03, .03, 4); m.quad([x, h - S + .01, c + C], [x + .03, h - S + .01, c + C], [x + .03, h + S + .01, c - C], [x, h + S + .01, c - C]) }
  }
}
const incois: Landmark = { id: 'incois', name: 'Solar roofs, INCOIS', at: AT, r: 115, reach: 200, far: (m, c, y) => panels(m, c, y, false), near: (m, c, y) => panels(m, c, y, true) }
export default incois
