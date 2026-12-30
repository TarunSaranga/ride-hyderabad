import type { Lamp } from '../../props/lightgrid.ts'
import { LAMPS } from './site.ts'
/** The lantern hangs 1.2 m from its post over the road, 7 m up. guess: warm light, as on evening photos. */
export const lamps = (): Lamp[] => LAMPS.map(([x, z, y, h]) => { const a = h * Math.PI / 180; return { x: x + Math.sin(a) * 1.2, z: z - Math.cos(a) * 1.2, y: y + 7.05, h: 7, p: .85, rgb: [1, .84, .6] } })
