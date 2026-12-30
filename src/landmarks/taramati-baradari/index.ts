// Taramati Baradari, the pavilion of twelve doors on a hill beside Gandipet Road, and the house of the tourism office at its foot. Facts, sources and what is guessed: docs/research/landmarks/taramati-baradari.json
import type { Landmark, Part } from '..'
import type { Mesher } from '../../core/mesh.ts'
import type { Ctx } from '../../core/types.ts'
import { A, AT, B, CREST, CUT, HALF, LOW, PU, PV, STAIR, STRIP, TOP, TURN, WIDE, foot, gallery, hall, lamps, stairs, terrace, wall } from './hill.ts'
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
    const H = HALF, s0 = STAIR - WIDE / 2, s1 = STAIR + WIDE / 2, e = foot(ground(c)), line = (l: [number, number][], lo: number, hi: number) => { for (let i = 1; i < l.length; i++) s.addWall(...world(...l[i - 1]), ...world(...l[i]), lo, hi) }
    line([[H, s0], [H, CUT], [STRIP, CUT], [STRIP, -H], [-H, -H], [-H, H], [H, H], [H, s1]], -42, TOP + .6); line([[STRIP, -H], [H, -H], [H, CUT]], -42, LOW + .6); line([[H, s0], [e, s0]], -42, TOP + .4); line([[H, s1], [e, s1]], -42, TOP + .4)
    line([[PU - A, PV - B], [PU + A, PV - B], [PU + A, PV + B], [PU - A, PV + B], [PU - A, PV - B]], TOP - .3, CREST)
  },
}
export const each: Landmark[] = [hill, ...front]
export default hill
