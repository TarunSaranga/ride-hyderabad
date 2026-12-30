// A small made-up town for tests of the crowd: no files, no browser.
import type { Crowd, Rider, SimWorld } from '../src/people/sim.ts'
import type { NetEdge } from '../src/people/net.ts'
import { PLACE } from '../src/people/day.ts'
/** A made-up town: a grid of streets 100 m apart. Every other street is 14 m wide with footpaths, the rest 7 m with dusty shoulders. */
export function town(n = 5, step = 100) {
  const nodes: number[][] = [], edges: NetEdge[] = [], id = (i: number, j: number) => i * n + j, big = (k: number) => k % 2 === 0, half = (k: number) => big(k) ? 7 : 3.5
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) nodes.push([i * step, 0, j * step, 0])
  const add = (a: number, b: number, w: number) => { const p = nodes[a], q = nodes[b], pts: [number, number, number][] = []; for (let k = 0; k <= 10; k++) pts.push([p[0] + (q[0] - p[0]) * k / 10, 0, p[2] + (q[2] - p[2]) * k / 10]); edges.push({ id: edges.length, a, b, pts, w, oneway: false, cls: w > 10 ? 'primary' : 'residential', len: step, cum: Float32Array.from(pts.map((_, k) => step * k / 10)), bridge: false, tunnel: false, layer: 0, lanes: w > 10 ? 4 : 2 }) }
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { if (i + 1 < n) add(id(i, j), id(i + 1, j), half(j) * 2); if (j + 1 < n) add(id(i, j), id(i, j + 1), half(i) * 2) }
  const surf = (x: number, z: number) => {
    let s = 14
    for (let k = 0; k < n; k++) { const dx = Math.abs(x - k * step), dz = Math.abs(z - k * step), h = half(k), inX = z > -h && z < (n - 1) * step + h, inZ = x > -h && x < (n - 1) * step + h; if (dx < h && inX || dz < h && inZ) return 1; if (dx < h + (big(k) ? 3 : 1.5) && inX || dz < h + (big(k) ? 3 : 1.5) && inZ) s = big(k) ? 6 : 5 }
    return s
  }
  const w: SimWorld = { nodes, edges, surf, height: () => 0, deck: () => -1, deckWalk: () => [0, 0, 0], under: (x, _y, z) => surf(x, z), push: () => false, signal: () => 0, feel: (_x, _z, _c, _b, out) => { out.fill(0); out[PLACE.ROAD] = 1; out[PLACE.OFFICE] = 0.8; out[PLACE.FOOD] = 0.5 } }
  return w
}
export const rider = (x = 200, z = 200): Rider => ({ x, y: 0, z, vx: 0, vz: 0, speed: 0, heading: 0, crash: false, free: false, cx: x, cz: z, fx: 0, fz: -1 })
export const run = (c: Crowd, r: Rider, secs: number, hour = 13, rain = 0, each?: () => void) => { for (let t = 0; t < secs; t += 1 / 60) { r.x += r.vx / 60; r.z += r.vz / 60; r.cx = r.x; r.cz = r.z; c.update(1 / 60, r, hour, rain); each?.() } }
