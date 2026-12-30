// Deccan Park, the wooded front of the Qutb Shahi Heritage Park on Seven Tombs Road: its fence and its two gates. The grassy mount and the open basin are ground (pipeline/golconda/hill.py), the bougainvillea and
// the mast trees behind the fence are plants (pipeline/golconda/streets.json). Facts, sources and what is guessed: docs/research/landmarks/deccan-park.json
import type { Landmark, Part } from '..'
import type { V3 } from '../../core/mesh.ts'
import type { Ctx } from '../../core/types.ts'
import { FIRST, GATES, HALF, HIGH, LAST, at, fence, gate, runs, type P } from './fence.ts'

function stretch(id: string, name: string, a: number, b: number): Landmark {
  const mid = at((a + b) / 2), gates = GATES.filter(g => g > a && g < b), put = (c: Ctx, y: number) => (p: P): V3 => [p[0] - mid[0], c.ground.base(p[0], p[1]) - y, p[1] - mid[1]]
  const front = (g: number): [P, P] => [at(g - HALF), at(g + HALF)], turned = (g: number, arch: boolean, fine: boolean): Part => (m, c, y) => { const [n, s] = front(g), o = put(c, y)(at(g)); m.push().move(...o).turn(Math.atan2(s[1] - n[1], s[0] - n[0]) * 180 / Math.PI); gate(m, arch, fine); m.pop() }
  const cut = Array.from({ length: Math.ceil((b - a) / 40) }, (_, i): [number, number] => [a + i * 40, Math.min(b, a + (i + 1) * 40)]), R = runs(a, b), piece = ([u, v]: [number, number]): Part => (m, c, y) => { for (const [s, e] of R) if (Math.min(e, v) - Math.max(s, u) > 0.5) fence(m, put(c, y), Math.max(s, u), Math.min(e, v), true) }
  const near = [...cut.map(piece), ...gates.map(g => turned(g, g === GATES[0], true))]
  return {
    id, name, at: mid, r: (b - a) / 2 + 3, reach: 190, near: near[0], parts: near.slice(1),
    far(m, c, y) { fence(m, put(c, y), a, b, false); for (const g of gates) turned(g, g === GATES[0], false)(m, c, y) },
    solids(s, c) {
      for (const [u, v] of R) for (let k = u; k < v; k += 20) { const p = at(k), q = at(Math.min(v, k + 20)), y = c.ground.base(p[0], p[1]); s.addWall(p[0], p[1], q[0], q[1], y - 1, y + HIGH) }
      for (const g of gates) for (const e of [-HALF - 0.75, -HALF, HALF, HALF + 0.75]) { const p = at(g + e), y = c.ground.base(p[0], p[1]); s.addCircle(p[0], p[1], 0.12, y - 1, y + 2.7) }
    },
  }
}
export const each: Landmark[] = [stretch('deccan-park-north', 'Fence of Deccan Park, north', FIRST, 120), stretch('deccan-park', 'Gates of Deccan Park', 120, 290), stretch('deccan-park-south', 'Fence of Deccan Park, south', 290, LAST)]
export default each[1]
