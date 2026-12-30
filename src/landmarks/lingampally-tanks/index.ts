// Water tanks of the section. The large blue one of the water board on the Mumbai Highway at Ashok Nagar, Ramachandrapuram, 2.5 million litres on 32 columns with a stair tower beside it, from a photograph taken in front of it;
// two of the city's usual form at places the map and the height raster know. What is known and what is a guess: docs/research/landmarks/lingampally-tanks.json
import type { Look, Mesher } from '../../core/mesh.ts'
import { TEX } from '../../core/texindex.ts'
import type { Ctx } from '../../core/types.ts'
import type { Landmark } from '../index.ts'
import { letters, textWidth } from '../../build/letters.ts'
import { overhead } from '../masjid-banda-tanks/index.ts'
import { world } from '../rail.ts'

/** Middle from the outline 1082838908, radius from the photograph's camera; the letters look north-north-east at the road. */
const AT: [number, number] = [-8405, -7589], TURN = -144.7, C = Math.cos(TURN * Math.PI / 180), S = Math.sin(TURN * Math.PI / 180), R = 11.6, FLOOR = 15.2, TOP = 23.6, N = 21, IN = 10, RIN = 5.9, BEAMS = [4.9, 8.2, 11.5]
const STAIR = { x0: 10.9, x1: 15.3, z0: -1.7, z1: 1.5 }
const on = (x: number, z: number): [number, number] => [AT[0] + x * C - z * S, AT[1] + x * S + z * C]
const drum: Look = { tex: TEX.plaster_stained, col: 0x5b9fd2, rough: .7, age: .45 }, pale: Look = { tex: TEX.plaster_stained, col: 0xc3cfd8, rough: .85, age: .45 }, blue: Look = { tex: TEX.plaster_stained, col: 0x2c4b9b, rough: .75, age: .35 }, slab: Look = { tex: TEX.concrete, col: 0xb3b8b6, rough: .9, age: .6 }, white: Look = { col: 0xdfe3e2, rough: .5, age: .3 }
const ring = (n: number, f: (a: number, i: number) => void) => { for (let i = 0; i < n; i++) f(i / n * 360 - 8.4, i) }

function blueTank(m: Mesher, ctx: Ctx, near: boolean) {
  const g = ctx.ground.base(...AT), n = near ? 48 : 14; m.push().move(AT[0], g, AT[1]).turn(TURN)
  m.look(drum).lathe(0, 0, 0, [[R, FLOOR], [R, TOP - .02], [R - .3, TOP], [0, TOP + .5]], n)
  m.look(slab).lathe(0, 0, 0, [[0, FLOOR - .75], [R + .3, FLOOR - .75], [R + .75, FLOOR - .5], [R + .75, FLOOR + .02], [R, FLOOR + .03]], n)
  const post = (r: number, w: number, d: number, lit: boolean) => { m.look(blue).box(0, -.7, r - d / 2, w, FLOOR, d, 'tb'); if (lit) m.look(pale).box(0, 0, r + .015, w + .02, FLOOR - .72, .03, 'tb') }
  const beam = (r: number, k: number, y: number, h: number) => { const c = Math.cos(Math.PI / k) * r, l = 2 * Math.sin(Math.PI / k) * r; m.box(0, y, c - .2, l, h, .4, '') }
  ring(N, a => { m.push().turn(a); post(R - .1, .46, .72, near); m.pop(); m.push().turn(a + 180 / N).look(pale); for (const y of BEAMS) beam(R - .16, N, y - .5, .5); if (near) beam(R - .16, N, 1.1, .4); m.pop() })
  if (near) {
    ring(IN, a => { m.push().turn(a); post(RIN, .46, .5, true); m.look(pale); for (const y of BEAMS) m.box(0, y - .5, (R + RIN) / 2 - .3, .3, .45, R - RIN - .6, 'fk'); m.pop(); m.push().turn(a + 180 / IN).look(pale); for (const y of BEAMS) beam(RIN - .05, IN, y - .5, .45); m.pop() })
    m.look(blue).box(0, -.7, 0, .7, FLOOR, .7, 'tb'); m.look({ col: 0x6d4a3a, rough: .6, metal: .2, age: .6 }); for (const [x, z] of [[2.2, 1.4], [-1.9, 2.4], [1.1, -2.6]]) m.bar([x, -.5, z], [x, FLOOR - .7, z], .24, .24, 10)
    m.look({ col: 0x22345f, rough: .6, age: .4 }).push().turn(52).box(0, FLOOR - .4, R + .12, .5, TOP - FLOOR + .9, .22, 'b').pop()
    // raised letters round the wall, each turned to its place; a lamp in relief at both ends of the upper line
    m.look(white); for (const [s, y, h] of [['HMWS & SB 2.5 ML ELSR', TOP - 1.62, .46], ['ASHOK NAGAR RC PURAM', TOP - 2.36, .4]] as const) { const W = textWidth(s, h, .3); let x = -W / 2; for (const c of s) { const w = c === ' ' ? .45 * h : textWidth(c, h, .3) + .3 * .68 * h; if (c !== ' ') { m.push().turn(-(x + w / 2) / R * 180 / Math.PI); letters(m, c, 0, y, R, h, .05, .2, .3); m.pop() } x += w } }
    for (const s of [-1, 1]) { m.push().turn(s * 5.7 / R * 180 / Math.PI).move(0, TOP - 1.95, R); m.lathe(0, 0, 0, [[.04, 0], [.3, .12], [.34, .2], [.08, .24], [.1, .5], [.2, .62], [0, .95]], 8); m.pop() }
  }
  // stair tower: four columns, white balustrades of concrete at every landing, flights between them, a bridge to the roof
  const { x0, x1, z0, z1 } = STAIR, xm = (x0 + x1) / 2, L = [1.7, 5, 8.3, 11.6, 14.9, 18.2, 21.5, TOP + .3]
  m.look(blue); for (const x of [x0, x1]) for (const z of [z0, z1]) m.box(x, -.7, z, .42, TOP + 1.3, .42, 'b')
  m.look(pale); for (let i = 1; i < L.length; i++) { const left = i % 2 === 1, x = left ? x0 + .75 : x1 - .75, a = left ? x1 - 1.1 : x0 + 1.1, b = left ? x0 + 1.1 : x1 - 1.1
    m.box(x, L[i] - .2, (z0 + z1) / 2, 1.9, 1.15, z1 - z0 + .5, 't'); if (!near) continue; m.look(slab).box(x, L[i] - .18, (z0 + z1) / 2, 1.8, .16, z1 - z0 + .3, 'b')
    const z = left ? z0 + .85 : z1 - .85; m.quad([a, L[i - 1] - .25, z + .65], [b, L[i] - .25, z + .65], [b, L[i] + .75, z + .65], [a, L[i - 1] + .75, z + .65]); m.quad([b, L[i] - .25, z - .65], [a, L[i - 1] - .25, z - .65], [a, L[i - 1] + .75, z - .65], [b, L[i] + .75, z - .65]); m.quad([a, L[i - 1] - .25, z - .65], [b, L[i] - .25, z - .65], [b, L[i] - .25, z + .65], [a, L[i - 1] - .25, z + .65]); m.look(pale) }
  m.look(pale).box((R + x1) / 2 - .4, TOP + .05, .2, x1 - R + 1.6, 1.1, 1.5, ''); m.pop()
}
/** Blue fence, clear of the lane that passes in front. */
const FENCE = [[-13, 13.2], [4, 12.9], [16.2, 8.2], [16.2, -13], [-13, -13]] as const
export const each: Landmark[] = [
  { id: 'lingampally-tank-blue', name: 'Blue water tank of the water board, Ashok Nagar', at: AT, r: 21, reach: 420, far: world(AT, (m, ctx) => blueTank(m, ctx, false)), near: world(AT, (m, ctx) => blueTank(m, ctx, true)),
    close: world(AT, (m, ctx) => { m.look({ col: 0x274a9c, rough: .5, metal: .3, age: .4 }); FENCE.forEach((p, i) => { const q = FENCE[(i + 1) % FENCE.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]), k = Math.round(l / .5); for (let j = 0; j < k; j++) { const a = on(p[0] + (q[0] - p[0]) * j / k, p[1] + (q[1] - p[1]) * j / k), b = on(p[0] + (q[0] - p[0]) * (j + 1) / k, p[1] + (q[1] - p[1]) * (j + 1) / k), g = ctx.ground.base(...a), h = ctx.ground.base(...b); m.bar([a[0], g - .2, a[1]], [a[0], g + 1.7, a[1]], .02, .02, 4); for (const y of [.3, 1.55]) m.bar([a[0], g + y, a[1]], [b[0], h + y, b[1]], .018, .018, 4) } }) }), closeReach: 70,
    solids: (s, ctx) => { const g = ctx.ground.base(...AT), wall = (p: readonly (readonly [number, number])[], h: number) => p.forEach((a, i) => s.addWall(...on(...a), ...on(...p[(i + 1) % p.length]), g - 1.5, g + h)); wall(FENCE, 1.7)
      for (let i = 0; i < N; i++) { const a = (i / N * 360 - 8.4) * Math.PI / 180; s.addCircle(...on(-Math.sin(a) * (R - .4), Math.cos(a) * (R - .4)), .36, g - 1, g + FLOOR) } for (const x of [STAIR.x0, STAIR.x1]) for (const z of [STAIR.z0, STAIR.z1]) s.addCircle(...on(x, z), .28, g - 1, g + TOP) } },
  overhead({ id: 'lingampally-tank-north', name: 'Overhead water tank, Chandanagar side', at: [-6053, -6511], h: 20, r: 7, col: 0xcbbfa4 }),
  overhead({ id: 'lingampally-tank-papireddy', name: 'Overhead water tank, Papi Reddy Colony side', at: [-6417, -5907], h: 26, r: 8, col: 0xb9c6cf }),
]
export default each[0]
