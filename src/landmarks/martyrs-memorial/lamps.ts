import type { Lamp } from '../../props/lightgrid.ts'
/** The golden flame and the lights along the forecourt. guess: number, colour, strength */
export const lamps = (): Lamp[] => [...[[9524, 3272], [9559, 3277], [9592, 3270], [9594, 3232], [9524, 3228]].map(([x, z]) => ({ x, z, y: -36, h: 5.5, p: .7, rgb: [1, .76, .42] as [number, number, number] })), ...[[9535, 3205], [9565, 3205], [9550, 3218]].map(([x, z]) => ({ x, z, y: -36.6, h: 4.5, p: .55, rgb: [1, .88, .68] as [number, number, number] }))]
