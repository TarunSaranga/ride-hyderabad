// Taramati Baradari, the pavilion of twelve doors on a hill beside Gandipet Road, and the house of the tourism office at its foot. Facts, sources and what is guessed: docs/research/landmarks/taramati-baradari.json
import type { Landmark, Part } from '..'
import type { Mesher } from '../../core/mesh.ts'
import type { Ctx } from '../../core/types.ts'
import { A, AT, B, CREST, HALF, LEDGE, LOW, NORTH, PU, PV, STAIR, STRIP, TOP, TURN, WIDE, YARD, foot, gallery, hall, lamps, stairs, terrace, wall } from './hill.ts'
import { front } from './front.ts'

const a = TURN * Math.PI / 180, world = (u: number, v: number): [number, number] => [AT[0] + u * Math.cos(a) - v * Math.sin(a), AT[1] + u * Math.sin(a) + v * Math.cos(a)]
const ground = (c: Ctx) => (u: number, v: number) => c.ground.base(...world(u, v))
/** In the frame of the terrace, with heights of the map. */
const at = (f: (m: Mesher, c: Ctx) => void): Part => (m, c, y) => { m.push().move(0, -y, 0).turn(TURN); f(m, c); m.pop() }
const near: Part[] = [at(m => hall(m, true)), ...([0, 90, 180, 270] as const).map(h => at(m => wall(m, h, true))), at(m => gallery(m, true)), at(m => terrace(m, true)), at((m, c) => stairs(m, ground(c), true)), at(lamps)]

const hill: Landmark = {
  id: 'taramati-baradari', name: 'Taramati Baradari', at: AT, r: 40, reach: 330, near: near[0], parts: near.slice(1),
  far: at((m, c) => { terrace(m, false); gallery(m, false); hall(m, false); for (const h of [0, 90, 180, 270] as const) wall(m, h, false); stairs(m, ground(c), false) }),
  solids(s, c) {
    const wallTo = (p: [number, number], q: [number, number], lo: number, hi: number) => s.addWall(...world(...p), ...world(...q), lo, hi), H = HALF, N = NORTH, s0 = STAIR - WIDE / 2, s1 = STAIR + WIDE / 2, e = foot(ground(c))
    for (const [p, q, y] of [[[-H, N], [-H, H], TOP], [[-H, H], [STRIP, H], TOP], [[STRIP, H], [H, H], LOW], [[H, H], [H, s1], LOW], [[H, s0], [H, N], LOW], [[-H, N], [H, N], LEDGE], [[-H, -H], [H, -H], YARD + .7], [[H, -H], [H, N], YARD + .7], [[-H, -H], [-H, N], YARD + .7], [[STRIP, s0], [e, s0], TOP], [[STRIP, s1], [e, s1], TOP]] as [[number, number], [number, number], number][]) wallTo(p, q, -42, y + .8)
    for (const [p, q] of [[[PU - A, PV - B], [PU + A, PV - B]], [[PU + A, PV - B], [PU + A, PV + B]], [[PU + A, PV + B], [PU - A, PV + B]], [[PU - A, PV + B], [PU - A, PV - B]]] as [[number, number], [number, number]][]) wallTo(p, q, TOP, CREST)
  },
}
export const each: Landmark[] = [hill, ...front]
export default hill
