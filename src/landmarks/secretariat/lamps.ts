import type { Lamp } from '../../props/lightgrid.ts'
import { AT, FENCE, FOUNTAINS, GATE } from './plan.ts'
/** Every second lamp of the fence (6.2 m apart), the light under the gate house, the fountains and the floodlit forecourt. Heights of the ground as baked, +-.2 m. guess: colour and strength */
const rgb = [1, .87, .66] as [number, number, number], ground = (z: number) => z < 3120 ? -43.6 - .25 * (z - 2985) / 135 : -43.85 + .9 * ((z - 3120) / 125) ** 2
export const lamps = (): Lamp[] => {
  const [a, b] = FENCE.runs[0], out: Lamp[] = []; for (let z = a + 6.2; z < b; z += 12.4) if (z < FENCE.gate[0] - 2 || z > FENCE.gate[1] + 2) out.push({ x: AT[0] + FENCE.x + .3, z: AT[1] + z, y: ground(AT[1] + z) + 5.6, h: 5.6, p: .5, rgb })
  for (const e of [-6, 6]) out.push({ x: AT[0] + GATE.x, z: AT[1] + GATE.z + e, y: ground(AT[1] + GATE.z) + 9, h: 9, p: .7, rgb }); for (const [x, z] of FOUNTAINS) out.push({ x: AT[0] + x, z: AT[1] + z, y: -36, h: 5, p: .5, rgb: [.8, .9, 1] })
  for (const z of [-60, -30, 30, 60]) out.push({ x: AT[0] + 60, z: AT[1] + z, y: -34, h: 6, p: .7, rgb }); return out
}
