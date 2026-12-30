// The low bridge over Old Bombay Road: red and white edge on both faces, gauges for the height of lorries before it, barriers of concrete between the two ways. Mapillary 252485733328003, 519838902357009, 1144145322679575 (15 September 2018).
// guess: height of the gauges, 3.4 m. The road has been divided since those photographs: the gauges stand across the carriageways of today, a few metres from where they were.
import type { Look } from '../../core/mesh.ts'
import { TEX } from '../../core/texindex.ts'
import type { Landmark } from '../index.ts'
import { world, type railway } from '../rail.ts'

const AT: [number, number] = [-6592, -5176], H = 3.4
const GAUGES: readonly { a: [number, number]; b: [number, number] }[] = [{ a: [-6613.7, -5183.8], b: [-6610.1, -5192.8] }, { a: [-6607.8, -5152.6], b: [-6602.4, -5143.6] }]
const steel: Look = { col: 0x6f7273, rough: .6, metal: .3, age: .7 }, dark: Look = { col: 0x2c2c2b, rough: .7, age: .5 }, white: Look = { col: 0xd8d8d2, rough: .7, age: .5 }, red: Look = { col: 0xb03a2e, rough: .7, age: .5 }
export function lowBridge(R: ReturnType<typeof railway>): Landmark {
  return { id: 'lingampally-underpass', name: 'Lingampally railway bridge', at: AT, r: 34, reach: 220, closeReach: 60,
    far: world(AT, () => { }), near: world(AT, (m, ctx) => {
      for (const c of R.cuts) for (const d of [-1, 1]) { const A = R.across(c.a - .3), B = R.across(c.b + .3), a = A.at((d < 0 ? A.lo : A.hi) + d * 2.83, A.p.y - 1.01), b = B.at((d < 0 ? B.lo : B.hi) + d * 2.83, B.p.y - 1.01), L = Math.hypot(b[0] - a[0], b[2] - a[2]), n = Math.round(L / .9), turn = Math.atan2(b[2] - a[2], b[0] - a[0]) * 180 / Math.PI
        m.push().move(a[0], a[1], a[2]).turn(turn); for (let i = 0; i < n; i++) m.look(i % 2 ? white : red).box((i + .5) * L / n, 0, 0, L / n, .42, .06, ''); m.pop() }
      for (const { a, b } of GAUGES) { const y = Math.max(ctx.ground.base(...a), ctx.ground.base(...b)), L = Math.hypot(b[0] - a[0], b[1] - a[1]); m.push().move(a[0], y, a[1]).turn(Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI)
        for (const x of [0, L]) { m.look(steel); for (const e of [-.2, .2]) m.box(x + e, -.4, 0, .1, H + 1, .12, 'b'); for (let h = .4; h < H + .4; h += .7) m.box(x, h, 0, .4, .1, .05, ''); m.look({ tex: TEX.concrete, col: 0xa9a498, rough: .95, age: .7 }).box(x, -.4, 0, .9, .7, .8, 'b') }
        const n = 8; for (let i = 0; i < n; i++) m.look(i % 2 ? white : dark).box((i + .5) * L / n, H, 0, L / n, .24, .16, ''); m.pop() }
    }),
    solids: (s, ctx) => { for (const g of GAUGES) for (const p of [g.a, g.b]) { const y = ctx.ground.base(...p); s.addCircle(p[0], p[1], .45, y - .5, y + H + .5) } } }
}
