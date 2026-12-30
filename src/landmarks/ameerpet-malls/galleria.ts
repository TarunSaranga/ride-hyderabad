// Next Galleria at Punjagutta station (opened 2018): a long front of grey tiles along the metro, on it an open terrace and three floors of blue glass that turn round the northern end in one curve.
// Heights and lengths of the front: Mapillary drives of 27 August 2025 and 7 February 2026 (CC BY-SA 4.0, looked at only), +-1 m. Facts and guesses: docs/research/landmarks/ameerpet-malls.json
import type { Landmark } from '../index.ts'
import type { Look, Mesher } from '../../core/mesh.ts'
import { BUCKET, PATTERN } from '../../core/mesh.ts'
import type { Ctx } from '../../core/types.ts'
import { TEX } from '../../core/texindex.ts'
import { letters } from '../../build/letters.ts'
import { inWorld, walls } from '../hitex/site.ts'
import { along, type Board, DARK, glaze, K, LIGHT, long, type Point, shelf, shift, SOFFIT, STEEL, W, wall } from './kit.ts'

const AT: Point = [7142, 1010], F = -28.7, DOWN = -33
/** Edge of the terrace and of the glass above it, from the southern end of the front to the back of the northern curve; the first 78 m are straight. */
const RIM: Point[] = [[7164.7, 999], [7154.9, 984.1], [7151.1, 978.4], [7145.4, 969.6], [7138.4, 959], [7130, 946.3], [7122, 934.2], [7117.4, 928.6], [7111.3, 922.8], [7105.4, 918.4], [7099.8, 915.7], [7095.6, 915], [7092.2, 916.4], [7090, 919.5], [7088.8, 924], [7088.3, 930], [7089.4, 938]]
const CURVE = RIM.slice(7), STRAIGHT = RIM.slice(0, 8), A = RIM[0], B = RIM[6], L = Math.hypot(B[0] - A[0], B[1] - A[1])
const SOUTH: Point[] = [[7206.4, 1072.8], [7209.3, 1071.3], [7211.1, 1064.4], [7193.7, 1040.4], [7188.9, 1044.3], [7171.5, 1018.6], [7164.7, 999]]
const BACK: Point[] = [[7089.4, 938], [7104.3, 965.1], [7107, 973.9], [7107.4, 986.1], [7095, 1001.8], [7096.1, 1005.1], [7130.2, 1050.3], [7142.2, 1074.1], [7148.4, 1073.5], [7149, 1081.7], [7171.8, 1080.9], [7172.4, 1075.5], [7206.4, 1072.8]]
/** guess: the halls of the cinema on the roof; the height map of 2023 has them 12 to 16 m above the front. */
const HALLS: Point[] = [[7118, 988], [7137, 981], [7168, 1027], [7164, 1050], [7152, 1064], [7139, 1052], [7112, 1014]]
const TILE: Look = { tex: TEX.granite_clad, col: 0x8f908c, rough: .8, bump: .4, age: .45 }, CONE: Look = { tex: TEX.acp_panel, col: 0x86888a, rough: .55, age: .4 }, RIB: Look = { col: 0x5e6163, rough: .7 }
const LEDGE = -15.9, FLOOR = -15.1, SOFF = -12.9, FOOT = -12, TOP = -6.5, EDGE = -5.3
/** u from the southern end of the straight front. Names in plain letters, without emblems; as they hung in August 2025 and February 2026. */
const BOARDS: Board[] = [['SHOPPERS STOP', 68.4, 76.6, -20, -18, 0x3a3836, 0xe2d6c0], ['PANTALOONS', 59.2, 66.6, -20, -18.2, 0x2fa9a6, W], ['MAX', 51.6, 57.6, -20.1, -18.2, -1, 0x33458f], ['TRENDS', 43.6, 50.4, -20.1, -18.4, 0x5b5c5b, W], ['R&B', 45, 50.6, -23, -21.1, 0xdfe1e1, 0x2f7fd0], ['THE SHOE STORE', 59.4, 66.8, -23.1, -21.4, 0xd4d3cf, 0x57544f]]
const EAST: Board[] = [['PVR', 11.6, 16.4, -20.8, -13.6, 0x3b3a38, 0xc79a4c], ['TACO BELL', 5.9, 10.6, -15.8, -13.6, 0x3d2c2c, W], ['PIZZA HUT', 5.9, 10.6, -18.6, -16.5, 0x2e2b2b, W]]

function mall(m: Mesher, ctx: Ctx, fine: boolean) {
  const all = [...RIM, ...BACK.slice(1, -1), ...SOUTH.slice(0, -1)]; void ctx
  // Glass between the light bands, in one curve round the northern end; its southern end is cut off slanting.
  const G = RIM.slice(3), g0 = shift(RIM, -.35).slice(3); m.glass(0x4d7596, .62, .35, 11, { rooms: 2, spandrel: .06 }); glaze(m, g0, FOOT, TOP + .5, 1.55, 3)
  const [p, q] = [shift(RIM, -.35)[2], shift(RIM, -.35)[3]]; m.quad([p[0], TOP + .5, p[1]], [q[0], FOOT, q[1]], [q[0], TOP + .5, q[1]], [p[0], TOP + .5, p[1]], -4, 0, 0, 3)
  m.look(DARK).wall(shift(RIM, -.2), TOP, TOP + .5); m.look(LIGHT).wall(RIM, TOP + .4, EDGE); m.wall(G, SOFF, FOOT); shelf(m, G, shift(RIM, -.4).slice(3), FOOT); shelf(m, shift(RIM, 0), shift(RIM, -.4), TOP + .4, false)
  // Terrace: floor and kerb, soffit, wall and columns behind it.
  const T = RIM.slice(4), t0 = shift(RIM, -3.4).slice(4); m.look(LIGHT).wall(T, LEDGE, FLOOR); m.look({ tex: TEX.footpath_tile, col: 0x9b968c, rough: .85 }); shelf(m, T, t0, FLOOR - .02); m.look(SOFFIT); shelf(m, G, shift(RIM, -3.4).slice(3), SOFF, false); m.look({ ...TILE, col: 0x77756f }).wall(t0, FLOOR - .1, SOFF)
  // The front below it, straight, and the cone of sheet under the curve.
  const low = shift(CURVE, -.01).map((v, i, l) => { const k = i / (l.length - 1), s = shift(CURVE, -(1 + 4.2 * Math.min(1, k * 1.6)))[i]; void v; return s }) as Point[], yl = -20.7
  m.look(CONE); { let u = 0; for (let i = 0; i + 1 < CURVE.length; i++) { const a = low[i], b = low[i + 1], c = CURVE[i + 1], d = CURVE[i], w = Math.hypot(c[0] - d[0], c[1] - d[1]); m.quad([a[0], yl, a[1]], [b[0], yl, b[1]], [c[0], LEDGE, c[1]], [d[0], LEDGE, d[1]], u, 0, u + w, 5.2); u += w } }
  const g1 = shift(low, -1.2); m.look(DARK).wall(g1, DOWN, yl); m.look(SOFFIT); shelf(m, low, g1, yl, false); m.glass(0x4c5a60, .4, .9, 5, { rooms: 1, spandrel: .05 }); glaze(m, shift(low, -1.1), F + .3, F + 4, 2.4, 1)
  { const e: Point = [B[0] + (B[0] - A[0]) / L * 7.2, B[1] + (B[1] - A[1]) / L * 7.2], c = g1[0]; m.look(DARK).wall([e, c], DOWN, LEDGE).wall([c, e], DOWN, LEDGE) }   // closes the corner where the straight front meets the curve
  wall(m, A, B, k => {
    const e = L + 7.2; k.p(TILE, 0, e, F + 4.6, LEDGE, 0); k.p(LIGHT, 0, 47.8, LEDGE - .3, FLOOR, .02)
    // Shops of the ground floor behind a flat canopy.
    k.b(LIGHT, 0, L - 2, F + 4.1, F + 4.7, 1.1, 1.3, 'n'); k.p(DARK, 0, e, DOWN, F + 4.6, -.6); k.g(0x55666c, 1, L - 3, F + .3, F + 4, -.5, 24, 1, 3, { rooms: 1, spandrel: .05, lit: .95 }); k.b(TILE, 0, L, DOWN, F + .3, 0, .6, 'nb')
    // The two light bands that turn up like a pen's stroke, louvres between them.
    k.p(RIB, 10, 47.8, FLOOR, SOFF, -.5); k.b(LIGHT, 11.6, 47.8, FLOOR - .8, FLOOR, .5, .9, 'n'); k.b(LIGHT, 13.8, 36, SOFF, FOOT, .5, .9, 'n'); k.s(LIGHT, 3.2, -8.6, 12, FLOOR - .8, .95, .5, .9); k.s(LIGHT, 5.6, TOP - .1, 14.1, SOFF, .95, .5, .9)
    k.p({ ...TILE, col: 0x979893 }, 0, 24.7, SOFF, EDGE - .1, -.1); k.p(RIB, 3, 14, -15.6, -8, -.05); if (fine) for (let i = 0; i < 4; i++) k.b({ ...RIB, col: 0x74777a }, 12, 47.4, FLOOR + .1 + i * .52, FLOOR + .36 + i * .52, -.1, .4, 'n')
    for (const b of BOARDS) k.board(b, .05, fine)
    // The arch over the entrance at the northern end.
    k.p(DARK, L - 1, e, F + .2, F + 7.7, .03); const n = 8; for (let i = 0; i < n; i++) { const a = i / n, b = (i + 1) / n, h = (t: number) => F + 3.4 + 4.7 * Math.sin(t * Math.PI / 2); k.s(LIGHT, L - 1 + a * 8.2, h(a), L - 1 + b * 8.2, h(b), .7, .5, .55); k.s(TILE, L - 1 + a * 8.2, h(a) + .7, L - 1 + b * 8.2, h(b) + .7, 5 * (1 - a) + .3, .06, .1) }
    k.g(0xb9a27c, L, e, F + .3, F + 3.4, .08, 4, 1, 8, { rooms: 1, lit: 1, mirror: .2, spandrel: 0 }); k.board(['NEXT', 13.2, 18.6, -9.6, -7.9, -1, 0x3a6ea5], 0, fine)
    if (fine) { k.board(['HYDERABAD', 13.4, 18.4, -7.6, -6.9, -1, K], 0, fine); k.board(['GALLERIA', 13.4, 18.4, -10.6, -9.9, -1, K], 0, fine); k.board(['PUNJAGUTTA', 14, 17.8, -11.2, -10.85, -1, K], 0, fine) }
  })
  // The southern part: grey wall over the forecourt of the station, a lower wing at its end.
  for (let i = 0; i + 1 < SOUTH.length; i++) wall(m, SOUTH[i], SOUTH[i + 1], k => { const lower = i < 3, top = lower ? -7.4 : EDGE; k.p({ ...TILE, col: lower ? 0x7e8286 : 0x979893 }, 0, k.w, DOWN, top, 0); if (lower) k.b(LIGHT, 0, k.w, top - .7, top + .3, .3, .5, 'n')
    if (i === 2 && fine) for (let j = 0; j < 4; j++) k.p(j % 2 ? { col: 0x55595e, rough: .6 } : LIGHT, 5 + j * 6, 5.4 + j * 6 + (j % 2 ? 3 : 0), -20, -8.6, .03)
    if (i === 4) { k.b(LIGHT, 0, k.w, F + 4.1, F + 4.7, 1.2, 1.2, 'n'); k.g(0x55666c, 1, k.w - 1, F + .3, F + 4, .04, 9, 1, 17, { rooms: 1, spandrel: .05, lit: .9 }); k.s(LIGHT, 0, -11.6, 17, -7.6, .9, .4, .4); k.b(LIGHT, 17, k.w, -7.6, -6.7, .4, .4, 'n'); for (const b of EAST) k.board(b, .02, fine) } })
  // Back walls and roof. guess: plain, with rows of small windows.
  m.look({ tex: TEX.plaster_clean, col: 0x9d9c96, rough: .85, age: .5 }).wall(BACK, DOWN, EDGE); if (fine) for (let i = 1; i + 1 < BACK.length; i++) wall(m, BACK[i], BACK[i + 1], k => { if (k.w > 14) for (let f = 0; f < 4; f++) k.g(0x4a565c, 2, k.w - 2, F + 3 + f * 5, F + 4.3 + f * 5, .03, Math.round(k.w / 2), 1, i * 5 + f, { rooms: 0 }) })
  m.look({ tex: TEX.concrete, col: 0xa7a49c, rough: .9, age: .5 }).cap(all, EDGE - .6); m.look({ tex: TEX.corrugated, col: 0x8d9296, rough: .6, metal: .3, age: .4 }).prism(HALLS, EDGE - .6, 5.4)
  // Name board on a tall blue panel before the entrance.
  m.push().move(7122, 0, 926.7).turn(318); m.look({ col: 0x24498f, rough: .5, glow: .15 }).box(0, DOWN, 0, 2.3, F + 7 - DOWN, .5); m.look({ col: 0xc8443c, rough: .5 }).box(0, F + 7, 0, 2.3, .9, .5, ''); if (fine) for (const s of [0, 180]) { m.push().turn(s); m.look({ col: W, rough: .5, glow: .3 }); letters(m, 'NEXT', 0, F + 5.6, .26, .6, .03, .22, .3); letters(m, 'GALLERIA', 0, F + 5.05, .26, .27, .02, .2, .3); for (let i = 0; i < 4; i++) m.look({ col: 0xe2e0d8, rough: .6 }).box(0, F + 4.1 - i * .75, .26, 1.8, .5, .04, 'n'); m.pop() } m.pop()
  if (!fine) return
  // Railing and columns of the terrace, joints of the glass, mast on the roof.
  const R = shift(RIM, -.15).slice(4), n = Math.round(long(R) / 1.9); m.look({ tex: PATTERN.bars, pitch: .14, fill: .24, col: 0xb4b2aa, rough: .5, metal: .3 }, BUCKET.CUT); for (let i = 0; i + 1 < R.length; i++) m.quad([R[i][0], FLOOR, R[i][1]], [R[i + 1][0], FLOOR, R[i + 1][1]], [R[i + 1][0], FLOOR + 1, R[i + 1][1]], [R[i][0], FLOOR + 1, R[i][1]], 0, 0, Math.hypot(R[i + 1][0] - R[i][0], R[i + 1][1] - R[i][1]), 1)
  m.look({ ...STEEL, col: 0xc4c2ba }); for (let i = 0; i + 1 < R.length; i++) m.bar([R[i][0], FLOOR + 1.02, R[i][1]], [R[i + 1][0], FLOOR + 1.02, R[i + 1][1]], .045, .045, 5); for (let i = 0; i <= n; i++) { const [x, z] = along(R, long(R) * i / n); m.box(x, FLOOR, z, .07, 1, .07, 'tb') }
  const C = shift(RIM, -1.5).slice(4), c = Math.round(long(C) / 7.6); m.look({ tex: TEX.concrete, col: 0x9b988f, rough: .85, age: .4 }); for (let i = 0; i < c; i++) { const [x, z] = along(C, 1.2 + (long(C) - 3) * i / (c - 1)); m.lathe(x, FLOOR - .02, z, [[.62, 0], [.62, SOFF - FLOOR + .04]], 12) }
  m.look({ col: 0x8f918e, rough: .7 }); const J = shift(RIM, .015), j = Math.round(long(J) / 2.1); for (let i = 1; i < j; i++) { const [x, z] = along(J, long(J) * i / j), [x2, z2] = along(J, long(J) * i / j + .06); for (const [a, b] of [[TOP + .4, EDGE], [SOFF, FOOT], [LEDGE, FLOOR]] as const) if (a === TOP + .4 || i / j * long(J) > 49) m.quad([x, a, z], [x2, a, z2], [x2, b, z2], [x, b, z]) }
  m.look({ col: 0xb8b9b6, rough: .5, metal: .4 }); for (const [a, b] of [[0, 0], [.7, 0], [.35, .6]]) m.bar([7150 + a, EDGE - .6, 990 + b], [7150.3 + a * .3, 3.6, 990.2 + b * .3], .05, .04, 5); for (let i = 0; i < 3; i++) m.look({ col: 0xd9dad6, rough: .6 }).box(7150.3 + (i - 1) * .7, .6 + i * .8, 990.6, .28, 1.9, .14, '')
}
const ground = [...RIM.slice(0, 7), [7102.9, 920.6] as Point, [7094, 935.4] as Point, ...BACK.slice(1, -1), ...SOUTH.slice(0, -1)]
export const galleria: Landmark = { id: 'next-galleria', name: 'Next Galleria Mall', at: AT, r: 100, reach: 300, far: inWorld(AT, (m, c) => mall(m, c, false)), near: inWorld(AT, (m, c) => mall(m, c, true)), solids: s => { walls(s, ground, DOWN, EDGE); s.addWall(7120.9, 925.8, 7123.1, 927.6, DOWN, F + 7) } }
