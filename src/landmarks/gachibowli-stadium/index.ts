// GMC Balayogi Athletic Stadium in Gachibowli: the ring of stands under a rust-red roof held down by yellow ties, the white front in the west, four floodlight masts, track and pitch.
// Facts and what is guessed: docs/research/landmarks/gachibowli-stadium.json. Heights count from the ground in the middle of the ring.
import type { Landmark } from '../index.ts'
import { FIELD, grass, lanes, MASTS, masts, practice, track } from './field.ts'
import { AT, BAYS, foot, FRAMES, pt } from './ring.ts'
import { frames, gate, inner, outside, roof, rows, ties, trusses } from './stands.ts'
import { front, porch, sides } from './west.ts'

const stadium: Landmark = {
  id: 'gachibowli-stadium', name: 'GMC Balayogi Athletic Stadium', at: AT, r: 142, reach: 420, closeReach: 60,
  far(m, c, y) { for (const f of [roof(true), outside(true), frames(true), front(true), ties(3), masts(true), porch, gate]) f(m, c, y) },
  near: outside(false),
  parts: [front(false, 0, 0.42), front(false, 0.42, 0.5), front(false, 0.5, 0.58), front(false, 0.58, 1), sides, porch, frames(false), roof(false, 0, 0.5), roof(false, 0.5, 1), ties(7), trusses(0, 0.25), trusses(0.25, 0.5), trusses(0.5, 0.75), trusses(0.75, 1), rows(0, 0.25), rows(0.25, 0.5), rows(0.5, 0.75), rows(0.75, 1), inner, gate, ...MASTS.map(p => masts(false, [p])), track, grass, lanes],
  solids(s, c, y) {
    const w = (a: readonly number[], b: readonly number[], h: number) => { const p = [AT[0] + a[0], AT[1] + a[2]], q = [AT[0] + b[0], AT[1] + b[2]]; s.addWall(p[0], p[1], q[0], q[1], Math.min(c.ground.base(p[0], p[1]), c.ground.base(q[0], q[1])) - 0.6, y + h) }
    for (let i = 0; i < BAYS; i += 2) { const a = FRAMES[i], b = FRAMES[Math.min(BAYS, i + 2)]; w(pt(a, 5.5, 0), pt(b, 5.5, 0), 13.5); w(pt(a, 30, 0), pt(b, 30, 0), 3) }
    for (const i of [0, BAYS]) w(pt(FRAMES[i], 5.5, 0), pt(FRAMES[i], 30, 0), 9)
    for (const f of FRAMES) { const p = pt(f, -6.2, 0), g = y + foot(c, y, f, -6.2); s.addCircle(AT[0] + p[0], AT[1] + p[2], 0.22, g - 0.5, g + 2.4) }
    for (const [x, z] of MASTS) { const g = c.ground.base(AT[0] + x, AT[1] + z); s.addCircle(AT[0] + x, AT[1] + z, 0.65, g - 0.5, y + 43) }
  },
}
const training: Landmark = { id: 'gachibowli-practice-track', name: 'Practice track of the stadium', at: FIELD, r: 92, reach: 220, far() { /* nothing stands there */ }, near: practice[0], parts: [practice[1]] }
export const each: Landmark[] = [stadium, training]
export default stadium
