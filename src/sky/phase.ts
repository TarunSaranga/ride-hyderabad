// How much light dust sends on in which direction: most of it straight ahead. The sky, the haze and the shafts of sunlight share it.
import { float, sqrt } from 'three/tsl'
const lobe = (c: any, g: number): any => { const x = float(1 + g * g).sub(c.mul(2 * g)).max(1e-4); return float((1 - g * g) / 12.566371).div(x.mul(sqrt(x))) }
/** `c` is the cosine of the angle between the line of sight and the way to the sun. */
export const dustPhase = (c: any): any => lobe(c, 0.8).mul(0.62).add(lobe(c, 0.2).mul(0.38))
