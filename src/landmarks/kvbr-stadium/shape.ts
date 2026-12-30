import type { V3 } from '../../core/mesh.ts'
import { frame, type Point } from '../../areas/miyapur/geometry.ts'

/**
 * Kotla Vijaya Bhaskara Reddy indoor stadium. Everything stands in the building's own frame: `u` metres from the north end towards the south along the
 * long side (87 m), `v` metres from the west side towards the road in the east (60 m), `h` metres above the ground at the middle. Outline: OpenStreetMap way 417154055.
 * Heights of the roof: open height map of 2023, moved by the 5 m it lies off here, and a street photo of 11 February 2020 (KartaView 2080250, picture 231) whose camera was
 * fitted to the piers of the metro: east side +-1 m, the rest +-2 m. Facts: docs/research/landmarks/kvbr-stadium.json.
 */
export const LONG = 87.07, WIDE = 60.39, AT: Point = [4624.7, 327.65], HEAD = 21.7
export const { world, align } = frame(AT, HEAD)
/** Point of the model from u, v, h. */
export const P = (u: number, v: number, h: number): V3 => [v - WIDE / 2, h, u - LONG / 2]
export const W = (u: number, v: number): [number, number] => world([v - WIDE / 2, u - LONG / 2])
/** Edge of the roof on the road side, north to south: the point that sticks out, the fold, the level ridge, the south wing. */
export const TIP: Row = [-0.5, 68.6, 13.1], FOLD: Row = [9, 60.6, 19.8], EAST: Row[] = [TIP, FOLD, [21.4, 60.6, 25], [41, 60.6, 24.4], [49, 60.6, 20.6], [LONG, 60.4, 19.6]]
export type Row = [u: number, v: number, h: number]
export const MID: Row[] = [[0, 30, 18], [8, 30, 19], [20, 30, 21.5], [41, 30, 21.8], [50, 30, 20], [LONG, 30, 17]], WEST: Row[] = [[0, 0, 17.5], [8, 0, 17.8], [20, 0, 18], [41, 0, 18], [50, 0, 17.4], [LONG, 0, 15.8]]
/** Height of the roof edge over a place on the road side. */
export const eave = (u: number) => { for (let i = 1; i < EAST.length; i++) { const a = EAST[i - 1], b = EAST[i]; if (u <= b[0]) return a[2] + (b[2] - a[2]) * Math.max(0, (u - a[0]) / (b[0] - a[0])) } return EAST[EAST.length - 1][2] }
/** The white beam that runs down from the fold; ribs stand south of it, the white wall north of it. */
export const FOOT: Row = [18.5, 60.4, 8.6]
/** The white wall: its upright corner under the fold, and its end under the point. */
export const CORNER: Row = [11.3, 61.4, 9.2], END: Row = [-0.2, 67.5, 9.9]
export const beam = (u: number) => u >= FOOT[0] ? FOOT[2] : FOOT[2] + (FOLD[2] - FOOT[2]) * (FOOT[0] - u) / (FOOT[0] - FOLD[0])
/** The ribbed wall leans out by 1.6 m on its way up. */
export const lean = (h: number) => 59 + (h - 7) * 0.085
/** Map place seen from the model's own frame, the way back from world(). */
export const local = (x: number, z: number): [number, number] => { const a = HEAD * Math.PI / 180, dx = x - AT[0], dz = z - AT[1]; return [dx * Math.cos(a) + dz * Math.sin(a), dz * Math.cos(a) - dx * Math.sin(a)] }
