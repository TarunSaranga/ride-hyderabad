import type { Lamp } from '../../props/lightgrid.ts'
import { LAMPS } from './site.ts'
/** The upper lantern hangs over the road, the lower one over the walk. guess: warm light, as on evening photos of the lake. */
export const lamps = (): Lamp[] => LAMPS.flatMap(([x, z, y, h]) => { const a = h * Math.PI / 180, s = Math.sin(a), c = -Math.cos(a); return [{ x: x + s, z: z + c, y: y + 7.7, h: 7.7, p: .85, rgb: [1, .84, .6] as [number, number, number] }, { x: x - s, z: z - c, y: y + 5.1, h: 5.1, p: .4, rgb: [1, .84, .6] as [number, number, number] }] })
