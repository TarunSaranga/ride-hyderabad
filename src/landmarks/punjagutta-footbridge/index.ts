// Foot bridge over the main road just south of Punjagutta crossing, under the Red Line at pier A1106: dark steel frames in bays of 3 m, frosted glass and red-brown slats as sides, a flat roof on trusses with a tube lamp in every bay,
// one concrete support in the divider, a braced steel tower with a covered stair at each footpath. Read on Mapillary's street photos of 27 August 2025 (CC BY-SA 4.0, looked at only); it stands in no open map.
// guess: all measures (+-15 %), taken from the photos against the pier and the road; the side towards the south; the bridge can't be walked on. Facts: docs/research/landmarks/punjagutta-footbridge.json
import type { Landmark } from '../index.ts'
import type { Look, Mesher, V3 } from '../../core/mesh.ts'
import type { Ctx } from '../../core/types.ts'
import { TEX } from '../../core/texindex.ts'

/** Middle of the road; x runs along the bridge to the mall in the east, z along the road to the south-east. */
const AT: [number, number] = [7404, 1290], TURN = -28.95, X = [.875, -.484] as const, W0 = -19.5, W1 = 19.5, HALF = 1.6, FLOOR = 6, ROOF = 3.1, BAY = 3, N = 13, DIVIDER = -2.4
const w = (x: number, z: number): [number, number] => [AT[0] + X[0] * x - X[1] * z, AT[1] + X[1] * x + X[0] * z], g = (c: Ctx, x: number, z: number) => c.ground.base(...w(x, z))
const STEEL: Look = { col: 0x2b2f35, rough: .5, metal: .35, age: .3 }, GLASS: Look = { col: 0xc4d0cc, rough: .3, age: .2 }, LIT: Look = { col: 0xf1e2b4, rough: .3, glow: .5 }, SLAT: Look = { col: 0x8a4130, rough: .6, age: .3 },
  STONE: Look = { tex: TEX.granite_clad, col: 0x6d6257, rough: .7, age: .4 }, PALE: Look = { col: 0xdadcd8, rough: .6, age: .3 }, LAMP: Look = { col: 0xf6f8ff, rough: .4, glow: 1 }
/** Stairs: foot of the tower, turn against the bridge (the eastern one follows the slip road). */
const STAIRS = [[-18, 0], [18, 27]] as const, POSTS = [-19.4, -16.6, 16.6, 19.4], RUN = 10.4
const tube = (m: Mesher, a: V3, b: V3, r: number) => m.bar(a, b, r, r, 4)
const hall = (fine: boolean) => (m: Mesher) => {
  const L = W1 - W0; m.look(STEEL).box(0, FLOOR - .55, 0, L, .5, HALF * 2, ''); m.look(PALE).box(0, FLOOR + ROOF, 0, L + .8, .1, HALF * 2 + .9, '')
  for (const s of [-1, 1]) {
    m.look(STEEL).box(0, FLOOR + ROOF - .3, s * HALF, L, .16, .14, '').box(0, FLOOR - .1, s * HALF, L, .2, .16, '')
    for (let i = 0; i <= N; i++) m.box(W0 + i * BAY, FLOOR, s * HALF, .2, ROOF, .2, '')
    for (let i = 0; i < N; i++) {
      const x = W0 + (i + .5) * BAY, k = (i + (s > 0 ? 1 : 0)) % 3
      if (k !== 2) { m.look(i % 4 === 1 ? LIT : GLASS).box(x, FLOOR + .15, s * HALF, BAY - .4, 1.25, .05, ''); if (fine) { m.look(STEEL); tube(m, [x - 1.3, FLOOR + 1.45, s * HALF], [x + 1.3, FLOOR + 1.45, s * HALF], .03); for (const e of [-1, 1]) tube(m, [x + e * 1.4, FLOOR + 2.3, s * HALF], [x + e * .9, FLOOR + 2.75, s * HALF], .05) } } else if (fine) { m.look(SLAT); for (let j = 0; j < 14; j++) m.box(x - 1.26 + j * .194, FLOOR + .1, s * HALF, .07, 2.6, .1, ''); m.box(x, FLOOR + 1.4, s * HALF, 2.6, .06, .06, '') } else m.look(SLAT).box(x, FLOOR + .1, s * HALF, 2.6, 2.6, .06, '')
    }
  }
  if (fine) for (let i = 0; i < N; i++) { const x = W0 + i * BAY; m.look(STEEL); tube(m, [x, FLOOR + ROOF - .1, -HALF - .4], [x, FLOOR + ROOF - .1, HALF + .4], .05); tube(m, [x, FLOOR + ROOF - .15, -HALF], [x + BAY, FLOOR + ROOF - .15, HALF], .035); tube(m, [x, FLOOR - .5, -HALF], [x + BAY, FLOOR - .5, HALF], .05); m.look(LAMP).box(x + BAY / 2, FLOOR + ROOF - .28, 0, .08, .06, 1.2, '') }
}
const legs = (fine: boolean) => (m: Mesher, c: Ctx, y: number) => {
  const b = g(c, DIVIDER, 0) - y - .5; m.look(STONE).box(DIVIDER, b, 0, 1.3, FLOOR - .55 - b, 2.2, '')
  for (let i = 0; i < 4; i += 2) {
    const p = POSTS[i], q = POSTS[i + 1], f = g(c, (p + q) / 2, 0) - y - .4, top = FLOOR - .5; m.look(STEEL); for (const x of [p, q]) for (const z of [-HALF, HALF]) m.box(x, f, z, .28, top - f, .28, '')
    if (fine) for (let k = 0; k < 2; k++) { const y0 = f + .7 + k * 2.6, y1 = y0 + 2.6; for (const z of [-HALF, HALF]) { tube(m, [p, y0, z], [q, y1, z], .06); tube(m, [q, y0, z], [p, y1, z], .06); tube(m, [p, y1, z], [q, y1, z], .06) } for (const x of [p, q]) { tube(m, [x, y0, -HALF], [x, y1, HALF], .06); tube(m, [x, y1, -HALF], [x, y1, HALF], .06) } }
  }
}
const stairs = (fine: boolean) => (m: Mesher, c: Ctx, y: number) => {
  for (const [x, turn] of STAIRS) {
    const a = turn * Math.PI / 180, foot = g(c, x + Math.sin(a) * (RUN + 2), -HALF - Math.cos(a) * (RUN + 2)) - y, n = 36, rise = (FLOOR - foot) / n, run = RUN / n, z0 = -1.4
    m.push().move(x, 0, -HALF).turn(turn); m.look(STONE); for (const s of [-1, 1]) { const at = (z: number, v: number): V3 => [s * 1.15, v, z], P = [at(0, FLOOR - .7), at(0, FLOOR + .1), at(z0, FLOOR + .1), at(z0 - RUN, foot + .25), at(z0 - RUN, foot - .4), at(z0 - RUN + 1.1, foot - .4), at(z0, FLOOR - .7)]; for (const [i, j, k, l] of [[0, 1, 2, 6], [6, 2, 3, 5], [5, 3, 4, 4]]) { m.quad(P[i], P[j], P[k], P[l]); m.quad(P[l], P[k], P[j], P[i]) } }
    m.box(0, FLOOR - .2, z0 / 2, 2.2, .2, -z0, ''); if (fine) for (let i = 0; i < n; i++) m.box(0, FLOOR - (i + 1) * rise - .12, z0 - (i + .5) * run, 2.2, .14, run + .02, ''); else m.quad([-1.1, FLOOR, z0], [1.1, FLOOR, z0], [1.1, foot, z0 - RUN], [-1.1, foot, z0 - RUN])
    // roof along the stair on thin posts, glass and handrail at the sides
    m.look(PALE); const R = (s: number, z: number, v: number): V3 => [s * 1.6, v, z], r0 = FLOOR + ROOF - .1, r1 = foot + 3; for (const d of [0, .08]) { m.quad(R(-1, z0, r0 + d), R(1, z0, r0 + d), R(1, z0 - RUN - .6, r1 + d), R(-1, z0 - RUN - .6, r1 + d)); m.quad(R(-1, z0 - RUN - .6, r1 + d), R(1, z0 - RUN - .6, r1 + d), R(1, z0, r0 + d), R(-1, z0, r0 + d)) } m.box(0, r0, z0 / 2, 3.2, .1, -z0, '')
    for (const s of [-1, 1]) for (let i = 0; i <= 3; i++) { const z = z0 - i * RUN / 3, v = r0 + (r1 - r0) * i / 3.17; m.look(STEEL).box(s * 1.35, foot - .4, z, .16, v - foot + .4, .16, '') }
    if (fine) for (const s of [-1, 1]) { const A: V3 = [s * 1.15, FLOOR + .12, z0], B: V3 = [s * 1.15, foot + .27, z0 - RUN], up = (p: V3, h: number): V3 => [p[0], p[1] + h, p[2]]; m.look(GLASS).quad(A, B, up(B, .8), up(A, .8)); m.quad(up(A, .8), up(B, .8), B, A); m.look({ col: 0xb8bcc0, rough: .3, metal: .8 }); tube(m, up(A, .9), up(B, .9), .03) }
    m.pop()
  }
}
const bridge = (fine: boolean) => (m: Mesher, c: Ctx, y: number) => { const f = c.ground.base(...AT) - y; m.push().move(0, f, 0).turn(TURN); for (const p of [hall, legs, stairs]) p(fine)(m, c, y + f); m.pop() }
const model: Landmark = {
  id: 'punjagutta-footbridge', name: 'Punjagutta foot bridge', at: AT, r: 27, reach: 330, near: bridge(true), far: bridge(false),
  solids(s, c) {
    const box = (x: number, z: number, a: number, b: number, h: number) => { const y = g(c, x, z), P = [w(x - a, z - b), w(x + a, z - b), w(x + a, z + b), w(x - a, z + b)]; P.forEach((p, i) => s.addWall(...p, ...P[(i + 1) % 4], y - 1, y + h)) }
    box(DIVIDER, 0, .65, 1.1, 5.4); for (const x of POSTS) for (const z of [-HALF, HALF]) box(x, z, .15, .15, 5.4)
    // under the stairs a rider's head meets the slope: closed on both sides and at the foot
    for (const [x, turn] of STAIRS) { const a = turn * Math.PI / 180, P = (u: number, v: number) => w(x + Math.cos(a) * u + Math.sin(a) * v, -HALF + Math.sin(a) * u - Math.cos(a) * v), C = [P(-1.4, 6), P(1.4, 6), P(1.4, 11.9), P(-1.4, 11.9)], y = c.ground.base(...C[2]); C.forEach((p, i) => s.addWall(...p, ...C[(i + 1) % 4], y - 1, y + 3)) }
  },
}
export default model
