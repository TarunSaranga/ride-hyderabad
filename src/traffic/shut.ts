// Mapped lanes that nobody can drive: a wall, a closed gate, a post or a house stands on their middle line (tests/ride-solids.ts found them on 25 December; the lanes at Vega and Nexity are free since the 30th).
// The lane stays in the map and under the wheels of the player; vehicles leave it out, so that nothing drives out of a wall.
// Each place is where the thing stands, in world metres (x, z). It shuts the one road that runs through it: at most REACH from its middle line.
import type { RoadGraph } from '../core/roads.ts'
const REACH = 1.3
export const SHUT: readonly (readonly [x: number, z: number, why: string])[] = [
  [-1109.2, -951.8, 'Avance, west tower'], [-75.7, 231.3, 'Tech Park, gate posts'], [34.9, 317.1, 'Tech Park, gate posts'], [-388.4, -1644.3, 'Shilparamam, wall of the gate'], [-405.6, -1651.9, 'Shilparamam, posts'],
  [-370.1, 535.5, 'Knowledge City west, wall'], [-306, 581.2, 'Knowledge City west, post'], [-1884.7, -2042.3, 'east of Sarath City, building'], [-306.4, 769.5, 'Knowledge Park, wall'], [533.6, 200.4, 'Vega, gate posts'],
  [-281.5, 1077, 'Commerzone, post'], [-679.4, -532.7, 'north of Raidurg station, wall'], [-306.3, 346.6, 'T-Hub, building'], [-91.5, 215.7, 'offices at the flyover, wall'], [-68.6, 197.1, 'offices at the flyover, 1 m past the corner of a house'],
  [251.9, 92, 'Mindspace south, columns of the porch'], [-230, -620.5, 'Mindspace, wall of the yard'], [-2169.9, 41.5, 'tower w568476325']]
/** Grounds for walkers only, with paths that the map has as service roads: no vehicle but the player's goes there. */
export const PARKS: readonly { why: string; ring: readonly (readonly [x: number, z: number])[] }[] = [
  { why: 'Qutb Shahi tombs and Deccan Park', ring: [[1040, 4738], [1160, 4700], [1195, 4570], [1320, 4500], [1520, 4520], [1520, 4606], [1610, 4622], [1836, 4640], [1836, 4740], [1800, 4950], [1400, 4990], [1080, 4990]] },
  { why: 'Nehru Zoological Park', ring: [[7049, 8926], [7042, 8993], [6982, 9111], [6890, 9110], [6554, 9194], [6457, 9401], [6385, 9260], [6222, 9282], [6122, 9243], [6152, 9163], [5951, 9085], [5875, 9313], [5740, 9474], [5783, 9565], [5828, 9523], [5861, 9528], [5927, 9588], [6004, 9776],
    [6143, 9943], [6281, 10046], [6431, 10113], [6642, 10128], [6746, 10209], [7184, 10231], [7383, 9547], [7529, 9178], [7122, 9166], [7192, 8972]] }]
const inside = (r: readonly (readonly [number, number])[], x: number, z: number) => { let on = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) if (r[i][1] > z !== r[j][1] > z && x < (r[j][0] - r[i][0]) * (z - r[i][1]) / (r[j][1] - r[i][1]) + r[i][0]) on = !on; return on }
/** Which edges of the graph are shut. A place that fits no road any more (the map was baked anew) shuts nothing. */
export function shutEdges(g: RoadGraph, places = SHUT): Set<number> {
  const out = new Set<number>()
  if (places === SHUT) for (const { ring } of PARKS) { const X = ring.map(p => p[0]), Z = ring.map(p => p[1])
    for (const id of g.within(Math.min(...X), Math.min(...Z), Math.max(...X), Math.max(...Z))) { const e = g.edges[id], m = e.pts[e.pts.length >> 1]; if (e.cls === 'service' && inside(ring, m[0], m[2])) out.add(id) } }
  for (const [x, z] of places) { let best = REACH, id = -1
    for (const id0 of g.within(x - REACH, z - REACH, x + REACH, z + REACH)) { const e = g.edges[id0]; if (e.cls !== 'service' && e.cls !== 'residential') continue
      for (let k = 1; k < e.pts.length; k++) { const a = e.pts[k - 1], b = e.pts[k], dx = b[0] - a[0], dz = b[2] - a[2], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[2]) * dz) / (dx * dx + dz * dz || 1))), D = Math.hypot(a[0] + dx * t - x, a[2] + dz * t - z); if (D < best) { best = D; id = e.id } } }
    if (id >= 0) out.add(id) }
  return out
}
