import type { Lamp } from '../../props/lightgrid.ts'
/** Floodlights on the terraces, which make the marble shine at night. guess: number, colour, strength */
export const lamps = (): Lamp[] => [[9126, 3503], [9126, 3518], [9142, 3502], [9157, 3502], [9157, 3517], [9180, 3530], [9166, 3530], [9128, 3530]].map(([x, z]) => ({ x, z, y: -19, h: 3.6, p: .7, rgb: [1, .92, .8] as [number, number, number] }))
