import type { Lamp } from '../../props/lightgrid.ts'
import { LAMPS, ROOFS, at } from './site.ts'
/** Posts with two heads each, and tubes under the roofs of the platforms. */
export function lamps(): Lamp[] {
  const out: Lamp[] = [], put = (k: number, s: number, w: number, h: number, p: number, long: number) => { const q = at(k, s); out.push({ x: q.x + q.dx * w, z: q.z + q.dz * w, y: q.y + h, h, p, long, along: q.turn * Math.PI / 180, rgb: [.94, .97, 1] }) }
  for (const l of LAMPS) put(l.k, l.s, 5.4, 6.1, .8, 1.2)
  for (const r of ROOFS) for (let i = 0; i < 4; i++) put(r.k, r.from + r.long * (i + .5) / 4, r.w / 2 + 1, 3.6, .5, 1.8)
  return out
}
