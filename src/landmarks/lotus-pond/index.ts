import type { Landmark, Part } from '..'
import type { Look, Mesher } from '../../core/mesh'
/**
 * The lotuses of Lotus Pond in Banjara Hills: beds of round leaves in the shallows, some flat on the water, some on stalks above it, with pink flowers between them. Water, shore and level come from the map (OpenStreetMap way 361685060);
 * the walk round the pond stands in pipeline/tolichowki/facts.py. That the pond is full of lotuses, large and small, that herons and waterhens stand on the leaves, and that a walk of over 1.2 km goes round it is written in the sources
 * in docs/research/landmarks/lotus-pond.json. guess: where the beds lie, how large they are, and every single leaf. They come and go with the season and with the cleaning of the pond.
 */
const AT: [number, number] = [3949, 2668], WATER = 17.5
type P = [number, number]
const RING: P[] = [[3877, 2603], [3875, 2609], [3880, 2632], [3870, 2657], [3876, 2665], [3884, 2667], [3892, 2672], [3919, 2703], [3914, 2724], [3916, 2736], [3928, 2743], [3948, 2748], [3963, 2754], [3995, 2771], [4027, 2752], [4030, 2728], [4036, 2722], [4044, 2718], [4049, 2712], [4047, 2680], [4044, 2672], [4008, 2657], [4000, 2650], [3984, 2626], [3974, 2616], [3940, 2599], [3924, 2583], [3904, 2582], [3884, 2600]]
/** Beds, each a few round lobes: middle and radius in metres. */
const BEDS: [number, number, number][][] = [
  [[3884, 2607, 6.5], [3889, 2617, 7.5], [3888, 2630, 7], [3884, 2645, 8], [3881, 2657, 7], [3894, 2662, 6]],
  [[3904, 2591, 7], [3917, 2593, 6.5], [3929, 2598, 5.5]],
  [[3921, 2719, 5.5], [3924, 2732, 8], [3937, 2738, 7], [3951, 2743, 5.5]],
  [[4041, 2706, 7.5], [4040, 2692, 6.5], [4038, 2680, 6], [4024, 2736, 6]],
  [[3984, 2638, 5], [3993, 2651, 5.5]],
]
const LEAF: Look[] = [0x5f8f45, 0x4f7f3d, 0x769c4d, 0x8a9a4c].map(col => ({ col, rough: 0.55, age: 0.25 })), PINK: Look = { col: 0xe79ab4, rough: 0.6, age: 0.1 }, PALE: Look = { col: 0xf3d3da, rough: 0.6, age: 0.1 }
const inside = (x: number, z: number) => { let a = false; for (let i = 0, j = RING.length - 1; i < RING.length; j = i++) { const [p, q] = RING[i], [r, s] = RING[j]; if (q > z !== s > z && x < (r - p) * (z - q) / (s - q) + p) a = !a } return a }
const rnd = (n: number) => { const v = Math.sin(n * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v) }
/** A leaf: a shallow bowl of six sides round its stalk. */
const leaf = (m: Mesher, x: number, y: number, z: number, r: number, a: number, bowl: number) => {
  const c = m.v(x, y, z, 0, 1, 0, 0, 0); let first = -1, last = -1
  for (let k = 0; k < 6; k++) { const b = a - k * Math.PI / 3, i = m.v(x + Math.cos(b) * r, y + bowl * (0.7 + 0.6 * rnd(x + k)), z + Math.sin(b) * r, -Math.cos(b) * 0.2, 0.96, -Math.sin(b) * 0.2, 0, 0); if (k) m.tri(c, last, i); else first = i; last = i } m.tri(c, last, first)
}
const flower = (m: Mesher, x: number, y: number, z: number, r: number) => { for (let k = 0; k < 6; k++) { const a = -k * Math.PI / 3 + x, b = a - 0.42, c = a + 0.42, i = m.v(x, y, z, 0, 1, 0, 0, 0), j = m.v(x + Math.cos(c) * r * 0.6, y + r * 0.55, z + Math.sin(c) * r * 0.6, 0, 1, 0, 0, 0), t = m.v(x + Math.cos(a) * r, y + r * 1.15, z + Math.sin(a) * r, 0, 1, 0, 0, 0), h = m.v(x + Math.cos(b) * r * 0.6, y + r * 0.55, z + Math.sin(b) * r * 0.6, 0, 1, 0, 0, 0); m.tri(i, j, t); m.tri(i, t, h); m.tri(i, t, j); m.tri(i, h, t) } }
/** Leaves on a jittered grid; the outermost ones stand wider apart. */
const bed = (B: [number, number, number][], seed: number, far: boolean): Part => (m, _, y) => {
  const step = far ? 2.6 : 0.82, x0 = Math.min(...B.map(b => b[0] - b[2])), x1 = Math.max(...B.map(b => b[0] + b[2])), z0 = Math.min(...B.map(b => b[1] - b[2])), z1 = Math.max(...B.map(b => b[1] + b[2])), T: [number, number, number, number][][] = [[], [], [], []], F: [number, number, number][] = []
  for (let i = 0, x = x0; x < x1; x += step, i++) for (let j = 0, z = z0; z < z1; z += step, j++) {
    const n = i * 57 + j * 131 + seed * 1009, px = x + (rnd(n) - 0.5) * step, pz = z + (rnd(n + 1) - 0.5) * step, d = Math.max(...B.map(b => b[2] - Math.hypot(px - b[0], pz - b[1])))
    if (d < 0 || !inside(px, pz) || rnd(n + 2) > 0.35 + d * 0.3) continue
    T[Math.floor(rnd(n + 3) * 3.3)].push([px, pz, far ? 1.7 : 0.28 + 0.26 * rnd(n + 4), far || rnd(n + 5) < 0.62 ? 0.03 + 0.03 * rnd(n + 6) : 0.15 + 0.45 * rnd(n + 6)])
    if (!far && rnd(n + 7) < 0.055) F.push([px + 0.3, pz, 0.45 + 0.35 * rnd(n + 8)])
  }
  const Y = WATER - y; T.forEach((t, k) => { if (t.length) { m.look(LEAF[k]); for (const [x, z, r, h] of t) leaf(m, x - AT[0], Y + h, z - AT[1], r, x * 7, h < 0.1 ? 0.012 : 0.07) } })
  F.forEach(([x, z, h], k) => { m.look(k % 3 ? PINK : PALE); flower(m, x - AT[0], Y + h, z - AT[1], 0.13) })
}
const pond: Landmark = { id: 'lotus-pond', name: 'Lotus Pond', at: AT, r: 105, reach: 260, near: bed(BEDS[0], 0, false), parts: BEDS.slice(1).map((b, k) => bed(b, k + 1, false)), far: (m, c, y) => BEDS.forEach((b, k) => bed(b, k, true)(m, c, y)) }
export default pond
