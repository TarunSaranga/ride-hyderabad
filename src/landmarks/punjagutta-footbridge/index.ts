// Foot bridge over the main road just south of Punjagutta crossing, under the Red Line at pier A1106: dark steel frames in bays of 3 m, frosted glass and red-brown slats as sides, a flat roof on trusses with a tube lamp in every bay,
// one concrete support in the divider, at each footpath a braced steel tower with an escalator and a stair
// under one roof. Read on Mapillary's street photos of 27 August 2025 and 7 February 2026 (CC BY-SA 4.0, looked at only); it stands in no open map, but both ways up show in the open height map of 2023.
// guess: all measures (+-15 %), taken from the photos against the pier and the road; the side towards the south; the eastern way up, made like the western one; the bridge can't be walked on. Facts: docs/research/landmarks/punjagutta-footbridge.json
import type { Landmark } from '../index.ts'
import type { Look, Mesher, V3 } from '../../core/mesh.ts'
import type { Ctx } from '../../core/types.ts'
import { TEX } from '../../core/texindex.ts'

/** Middle of the road; x runs along the bridge to the mall in the east, z along the road to the south-east. */
const AT: [number, number] = [7406.2, 1293.9], TURN = -28.95, X = [.875, -.484] as const, W0 = -19.5, W1 = 19.5, HALF = 1.6, FLOOR = 6, ROOF = 3.1, BAY = 3, N = 13, DIVIDER = -2.4
const w = (x: number, z: number): [number, number] => [AT[0] + X[0] * x - X[1] * z, AT[1] + X[1] * x + X[0] * z], g = (c: Ctx, x: number, z: number) => c.ground.base(...w(x, z))
const STEEL: Look = { col: 0x2b2f35, rough: .5, metal: .35, age: .3 }, GLASS: Look = { col: 0xc4d0cc, rough: .3, age: .2 }, LIT: Look = { col: 0xf1e2b4, rough: .3, glow: .5 }, SLAT: Look = { col: 0x8a4130, rough: .6, age: .3 },
  FRAME: Look = { col: 0x4d4843, rough: .55, metal: .3, age: .35 }, PANEL: Look = { tex: TEX.acp_panel, col: 0x988e7e, rough: .55, age: .3 }, SHEET: Look = { col: 0xdfe2dc, rough: .3, glow: .1, age: .3 }, GREY: Look = { tex: TEX.granite_clad, col: 0x8d8e8c, rough: .75, age: .4 }, RAIL: Look = { col: 0x17191c, rough: .4 },
  STONE: Look = { tex: TEX.granite_clad, col: 0x6d6257, rough: .7, age: .4 }, PALE: Look = { col: 0xdadcd8, rough: .6, age: .3 }, LAMP: Look = { col: 0xf6f8ff, rough: .4, glow: 1 }
/** Way up: middle of its top, turn against the bridge (the eastern one follows the slip road), side of the road. */
const STAIRS = [[-18.9, 0, 1], [17.9, 27, -1]] as const, POSTS = [-19.4, -16.6, 16.6, 19.4]
/** Along the way up, from the hall's side to the north: end of the landing, where the escalator starts to fall and ends (30 degrees), end of the plinth, last step, outer posts of the porch. */
const Z0 = -1.5, ZA = -2.9, ZB = -11.6, ZC = -13.8, ZD = -15.4, ZE = -17.1, WIDE = 2.1, PLINTH = 1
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
/** An escalator between clad sides next to the road and a stair behind it, on a granite plinth, under one roof of clear sheets that falls with them; a porch of three posts at the foot. */
const stairs = (fine: boolean) => (m: Mesher, c: Ctx, y: number) => {
  for (const [x, turn, road] of STAIRS) {
    const a = turn * Math.PI / 180, foot = g(c, x - Math.sin(a) * ZD, -HALF + Math.cos(a) * ZD) - y, P = foot + PLINTH, xe = road * .95, xs = road * -.95, top = FLOOR + ROOF - .1, eaves = P + 2.8
    const two = (A: V3, B: V3, C: V3, D: V3) => m.quad(A, B, C, D).quad(D, C, B, A), at = (u: number, z: number, d = 0): V3 => [u, (z > ZA ? FLOOR : z < ZB ? P : FLOOR + (P - FLOOR) * (ZA - z) / (ZA - ZB)) + d, z], cover = (z: number) => z < ZC ? eaves : top + (eaves - top) * (Z0 - z) / (Z0 - ZC)
    m.push().move(x, 0, -HALF).turn(turn)
    m.look(GREY).box(0, foot - .6, (ZB + 3 + ZC) / 2, WIDE * 2, PLINTH + .6, ZB + 3 - ZC, ''); m.look(STEEL).box(0, FLOOR - .25, Z0 / 2, WIDE * 2, .25, -Z0, '')
    if (fine) for (let i = 0; i < 6; i++) m.look(GREY).box(0, foot - .4, ZC - (i + .5) * (ZC - ZD) / 6, WIDE * 2, .4 + PLINTH - (i + 1) * PLINTH / 7, (ZC - ZD) / 6, ''); else m.look(GREY).quad([-WIDE, P, ZC], [WIDE, P, ZC], [WIDE, foot, ZD], [-WIDE, foot, ZD])
    // the escalator: clad sides that turn level at both ends, dark steps, glass and a black handrail
    const K = [Z0, ZA, ZB, ZC + .3]
    for (const s of [-1, 1]) { const u = xe + s * .72; for (let i = 0; i < 3; i++) { m.look(PANEL); two(at(u, K[i], -.9), at(u, K[i], .12), at(u, K[i + 1], .12), at(u, K[i + 1], -.9)); if (fine) { m.look(GLASS); two(at(u, K[i], .12), at(u, K[i], .95), at(u, K[i + 1], .95), at(u, K[i + 1], .12)); m.look(RAIL); tube(m, at(u, K[i], .98), at(u, K[i + 1], .98), .045) } } }
    for (let i = 0; i < 3; i++) { m.look(PANEL).quad(at(xe - .72, K[i], -.9), at(xe - .72, K[i + 1], -.9), at(xe + .72, K[i + 1], -.9), at(xe + .72, K[i], -.9)); m.look({ col: 0x3b3e42, rough: .5, metal: .6 }).quad(at(xe - .7, K[i]), at(xe + .7, K[i]), at(xe + .7, K[i + 1]), at(xe - .7, K[i + 1])) }
    // the stair behind it: dark steel, a landing half-way, bars at both sides
    const n = 28, rise = (FLOOR - P) / n, L: [number, number, number][] = []; for (let i = 0, z = Z0; i < n; i++) { const d = (Z0 - ZC - 1.3) / n; L.push([z - d / 2, FLOOR - (i + 1) * rise, d]); z -= d; if (i === n / 2 - 1) { L.push([z - .65, FLOOR - (i + 1) * rise, 1.3]); z -= 1.3 } }
    m.look(STEEL); if (fine) for (const [z, v, d] of L) m.box(xs, v - .2, z, 1.7, .2, d + .02, ''); else two([xs - .85, FLOOR, Z0], [xs + .85, FLOOR, Z0], [xs + .85, P, ZC], [xs - .85, P, ZC])
    if (fine) for (const s of [-1, 1]) { const u = xs + s * .85, q = (z: number, h: number): V3 => [u, FLOOR + (P - FLOOR) * (Z0 - z) / (Z0 - ZC) + h, z]; for (const h of [.35, .7, 1.05, 1.9]) if (h < 1.5 || s === -road) tube(m, q(Z0, h), q(ZC, h), h > 1 ? .035 : .018); for (let i = 0; i <= 24; i++) tube(m, q(Z0 + (ZC - Z0) * i / 24, 0), q(Z0 + (ZC - Z0) * i / 24, s === -road ? 1.9 : 1.05), .018) }
    // roof: clear sheets on a grid of dark purlins; level over the porch
    const R = (u: number, z: number, d: number): V3 => [u * (WIDE + .25), cover(z) + d, z]; m.look(SHEET); two(R(-1, 0, .1), R(1, 0, .1), R(1, Z0, .1), R(-1, Z0, .1)); two(R(-1, Z0, .1), R(1, Z0, .1), R(1, ZC, .1), R(-1, ZC, .1)); two(R(-1, ZC, .1), R(1, ZC, .1), R(1, ZE - .3, .1), R(-1, ZE - .3, .1))
    m.look(FRAME); for (const u of fine ? [-.92, -.46, 0, .46, .92] : [-.92, .92]) { tube(m, R(u, Z0, 0), R(u, ZC, 0), .07); if (fine) tube(m, R(u, ZC, 0), R(u, ZE, 0), .07) } if (fine) for (let z = Z0; z > ZE; z -= 1.15) tube(m, R(-1, z, .04), R(1, z, .04), .04)
    for (const z of [ZA - .3, (ZA + ZB) / 2 - 1.2, ZC]) for (const s of [-1, 1]) m.look(FRAME).box(s * (WIDE - .1), Math.min(P, foot) - .4, z, .24, cover(z) - foot + .4, .24, '')
    m.look(PANEL); for (const u of [-1, 0, 1]) m.box(u * (WIDE - .1), foot - .4, ZE, .36, eaves - foot + .4, .36, ''); m.box(0, eaves - .35, ZE, WIDE * 2 + .2, .5, .4, ''); if (fine) { for (const s of [-1, 1]) m.box(s * (WIDE - .1), eaves - .3, (ZC + ZE) / 2, .3, .4, ZC - ZE, ''); m.look(FRAME).box(0, eaves - .75, ZC, WIDE * 2 - .4, .5, .45, ''); for (const u of [-1, 0, 1]) { tube(m, [u * (WIDE - .3), P + .95, ZC], [u * (WIDE - .3), foot + .95, ZD], .03); tube(m, [u * (WIDE - .3), foot, ZD], [u * (WIDE - .3), foot + .95, ZD], .03) } }
    m.pop()
  }
}
const bridge = (fine: boolean) => (m: Mesher, c: Ctx, y: number) => { const f = c.ground.base(...AT) - y; m.push().move(0, f, 0).turn(TURN); for (const p of [hall, legs, stairs]) p(fine)(m, c, y + f); m.pop() }
const model: Landmark = {
  id: 'punjagutta-footbridge', name: 'Punjagutta foot bridge', at: AT, r: 32, reach: 330, near: bridge(true), far: bridge(false),
  solids(s, c) {
    const box = (x: number, z: number, a: number, b: number, h: number) => { const y = g(c, x, z), P = [w(x - a, z - b), w(x + a, z - b), w(x + a, z + b), w(x - a, z + b)]; P.forEach((p, i) => s.addWall(...p, ...P[(i + 1) % 4], y - 1, y + h)) }
    box(DIVIDER, 0, .65, 1.1, 5.4); for (const x of POSTS) for (const z of [-HALF, HALF]) box(x, z, .15, .15, 5.4)
    // under the way up a rider's head meets the slope: closed on both sides and at the porch
    for (const [x, turn] of STAIRS) { const a = turn * Math.PI / 180, P = (u: number, v: number) => w(x + Math.cos(a) * u - Math.sin(a) * v, -HALF + Math.sin(a) * u + Math.cos(a) * v), C = [P(-WIDE, ZB + 3.6), P(WIDE, ZB + 3.6), P(WIDE, ZE), P(-WIDE, ZE)], y = c.ground.base(...C[2]); C.forEach((p, i) => s.addWall(...p, ...C[(i + 1) % 4], y - 1, y + 3)) }
  },
}
export default model
