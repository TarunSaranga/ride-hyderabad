import type { Landmark } from '../index.ts'
import type { Mesher } from '../../core/mesh.ts'
import type { Ctx } from '../../core/types.ts'
import { panel, plate } from '../metro-stations/boards.ts'
import plan from './plan.json' with { type: 'json' }
/**
 * Lit boards and number plates on the metro's piers over National Highway 65 between KPHB Colony and Kukatpally, on both faces that the traffic comes towards. Place and number: pipeline/kukatpally/piers.py.
 * The advertisements are invented. Sources and guesses: docs/research/landmarks/kukatpally-piers.json.
 */
type Pier = readonly [x: number, z: number, turn: number, number: number]
const PIERS = plan.piers as unknown as readonly Pier[], OUT = 1.3, LOW = 1.75, WIDE = 1.5, TALL = 3.3, GROUP = 4, FIELD = [0xd8cfb8, 0x2f6f86, 0xc39a34, 0xb0563f, 0x3f447f]
const each_ = (m: Mesher, ctx: Ctx, y: number, at: readonly [number, number], list: readonly Pier[], f: (k: number, a: string) => void) => {
  for (const [x, z, turn, n] of list) for (const d of [0, 180]) { m.push().move(x - at[0], ctx.ground.base(x, z) - y, z - at[1]).turn(turn + d); m.move(0, 0, OUT); f(n * 3 + d / 180, `A ${n}`); m.pop() }
}
export const each: Landmark[] = Array.from({ length: Math.ceil(PIERS.length / GROUP) }, (_, i): Landmark => {
  const list = PIERS.slice(i * GROUP, (i + 1) * GROUP), at: [number, number] = [list.reduce((s, p) => s + p[0], 0) / list.length, list.reduce((s, p) => s + p[1], 0) / list.length]
  return {
    id: `kukatpally-piers-${i + 1}`, name: `Boards on the metro's piers A ${list[0][3]} to A ${list[list.length - 1][3]}`, at, r: Math.max(...list.map(p => Math.hypot(p[0] - at[0], p[1] - at[1]))) + 2, reach: 150, closeReach: 40,
    far: (m, ctx, y) => each_(m, ctx, y, at, list, k => { m.look({ col: FIELD[k % FIELD.length], glow: 0.4, rough: 0.5 }).quad([-WIDE / 2, LOW, 0.1], [WIDE / 2, LOW, 0.1], [WIDE / 2, LOW + TALL, 0.1], [-WIDE / 2, LOW + TALL, 0.1]) }),
    near: (m, ctx, y) => each_(m, ctx, y, at, list, k => panel(m, 0, LOW, 0, WIDE, TALL, k, 0.4, 'field')),
    close: (m, ctx, y) => each_(m, ctx, y, at, list, (k, a) => { panel(m, 0, LOW, 0, WIDE, TALL, k, 0.4, 'words'); plate(m, 0, LOW + TALL + 0.3, 0, a) }),
  }
})
export default each[0]
