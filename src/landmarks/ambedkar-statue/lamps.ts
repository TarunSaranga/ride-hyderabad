import type { Lamp } from '../../props/lightgrid.ts'
/** Floodlights round the hall, turned to the statue. guess: number, colour, strength */
export const lamps = (): Lamp[] => Array.from({ length: 8 }, (_, i) => { const a = (i + .5) / 8 * Math.PI * 2; return { x: 8965.9 + Math.cos(a) * 27, z: 2737.6 + Math.sin(a) * 27, y: -37.5, h: 4.5, p: .7, rgb: [1, .9, .72] as [number, number, number] } })
