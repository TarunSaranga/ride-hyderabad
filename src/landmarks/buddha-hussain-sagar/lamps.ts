import type { Lamp } from '../../props/lightgrid.ts'
/** Lamps of the pier (index.ts) and the floodlights at the foot of the statue. */
export const lamps = (): Lamp[] => [[14, -8.4], [14, 8.4], [24, -8.6], [24, 8.4], [33, -8], [33, 8]].map(([x, z]) => ({ x: 9771.9 + x, z: 2482.6 + z, y: -40.7, h: 4, p: .7, rgb: [1, .88, .68] as [number, number, number] }))
