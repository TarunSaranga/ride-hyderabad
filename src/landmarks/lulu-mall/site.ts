// Lulu Mall and Manjeera Trinity Corporate stand in one line along the JNTU - Malaysian Township flyover. Both were measured from street photos taken on the flyover: each camera was solved from points that several photos
// share, its height from the deck of the flyover, the scale from the length of the mall on OpenStreetMap. All of their dimensions are metres in one frame: `u` along the street to the north from the mall's mapped
// south-west corner, `d` out of the front to the west, heights in metres of the map.
import type { Mesher } from '../../core/mesh.ts'
import type { Ctx } from '../../core/types.ts'
import type { Point } from '../hitex/site.ts'

const P: Point = [1020, -5730], U: Point = [.37907, -.92537], N: Point = [-.92537, -.37907]
export const at = (u: number, d: number): Point => [P[0] + U[0] * u + N[0] * d, P[1] + U[1] * u + N[1] * d]
/** Turns so that local x runs to the right for somebody who looks at that side from outside and z towards them. On the west side x = -u, on the south side x = -d, on the north side x = d, on the east side x = u. */
const TURN = { w: 112.276, s: 22.276, n: 202.276, e: 292.276 } as const
export type Side = keyof typeof TURN
/** Draws one side of a house, from outside; the frame starts at u = 0, d = 0 in that side's plane (`plane`: u for south and north, d for west and east). */
export const side = (m: Mesher, s: Side, plane: number, f: () => void) => { const p = s === 'w' || s === 'e' ? at(0, plane) : at(plane, 0); m.push().move(p[0], 0, p[1]).turn(TURN[s]); f(); m.pop() }
export const rect = (u0: number, d0: number, u1: number, d1: number): Point[] => [at(u0, d0), at(u1, d0), at(u1, d1), at(u0, d1)]
export const low = (ctx: Ctx, p: readonly Point[]) => Math.min(...p.map(q => ctx.ground.base(...q))) - .6
