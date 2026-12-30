import type { Landmark, Part } from '..'
import type { Mesher } from '../../core/mesh'
import { TEX } from '../../core/texindex'
import { gopuram, gopuramFar, type Gopuram } from '../gopuram'
/**
 * Peddamma Temple between Roads No. 55 and 36. Place, outline and height of the hall: OpenStreetMap (way 692916541) and the open height map of mid 2023 (6 to 7 m, with a narrow tail to the east where the gate tower stands,
 * too slim for that map). The gate tower was built after 1993 in the South Indian way (Telangana Tourism). No open photo of the temple could be found.
 * guess: number of storeys and height of both towers, all colours, pillars, wall and flag mast. Facts: docs/research/landmarks/peddamma-temple.json.
 * Frame: x to the east, z to the south, 0 in the middle of the hall; the hall is turned by -1.4 degrees.
 */
const AT: [number, number] = [2327.9, 817.4], TURN = -1.4, L = 57.5, B = 26.5, H = 6.4
/** Middle of the gate tower on the hall's axis: the height map of 2023 has a small roof there. The lane to the houses in the north passes beside it. */
const GX = L / 2 + 6.4, LANE = (z: number) => z > -14.9 && z < -9
const GATE: Gopuram = { w: 14, d: 8.5, storeys: 5, base: 5.6, high: 23, way: [3.4, 4.2] }, SHRINE: Gopuram = { w: 7.6, d: 7.6, storeys: 3, base: 2.2, high: 10.5, dome: true, stone: 0xdcc48a }
const plaster = (col: number) => ({ tex: TEX.plaster_clean, col, rough: 0.7, age: 0.4 }), STONE = { tex: TEX.granite_clad, col: 0xb7ab97, rough: 0.6, age: 0.4 }
const PX = Array.from({ length: 13 }, (_, i) => -L / 2 + 1 + (L - 2) * i / 12), PZ = [-B / 2 + 0.8, B / 2 - 0.8]
const inFrame = (f: (m: Mesher) => void): Part => m => { m.push().turn(TURN); f(m); m.pop() }
const hall = (m: Mesher) => {
  m.look(STONE); m.box(0, -1.2, 0, L + 2, 1.7, B + 2, 'b'); for (let i = 0; i < 3; i++) m.box(L / 2 + 1.3 + i * 0.35, -1.2, 0, 0.36, 1.7 - 0.16 * (i + 1), 9, 'bw')
  // closed rooms in the west half, an open hall of pillars in the east half
  m.look(plaster(0xe9d9ae)); m.box(-L / 4 - 1, 0.5, 0, L / 2 - 4, H - 1.2, B - 4.4, 'b'); m.look(plaster(0xb9563f)); m.box(-L / 4 - 1, 0.5, 0, L / 2 - 3.9, 0.9, B - 4.3, 'b')
  for (const z of PZ) for (const x of PX) pillar(m, x, z); for (const z of [-4.6, 4.6]) for (const x of PX.slice(7)) pillar(m, x, z)
  m.look(plaster(0xe2cd97)); m.box(0, H - 0.9, 0, L + 1.6, 0.34, B + 1.6, ''); m.look(plaster(0xb9563f)); m.box(0, H - 0.56, 0, L + 1.9, 0.12, B + 1.9, ''); m.look(plaster(0xe9d9ae)); m.box(0, H - 0.44, 0, L + 0.6, 0.5, B + 0.6, 'b')
}
const pillar = (m: Mesher, x: number, z: number) => { m.look(STONE); m.box(x, 0.5, z, 0.8, 0.7, 0.8, 'b'); m.box(x, 1.2, z, 0.5, H - 2.9, 0.5, 'b'); m.look(plaster(0xcfa44c)); m.box(x, H - 1.75, z, 0.72, 0.22, 0.72, ''); m.box(x, H - 1.53, z, 1.15, 0.3, 0.6, ''); m.box(x, H - 1.23, z, 0.6, 0.34, 1.15, '') }
/** Parapet with small niches, a lion over each corner. */
const parapet = (m: Mesher) => {
  const C = [0xb8503f, 0x4d7fb0, 0x4f9466, 0xd9a93f]; for (const k of [-1, 1]) { for (let i = 0; i < 24; i++) { const x = -L / 2 + L * (i + 0.5) / 24, z = k * (B / 2 + 0.05); m.look(plaster(i % 2 ? 0xe2cd97 : 0xcfa44c)); m.box(x, H + 0.06, z, L / 24 - 0.5, 0.75, 0.5, 'b'); m.look(plaster(C[i % 4])); m.lathe(x, H + 0.8, z, [[0.7, 0], [0.74, 0.14], [0.45, 0.45], [0.03, 0.68]], 7); if (i % 3 === 1) { m.lathe(x, H + 0.1, z + k * 0.32, [[0.1, 0], [0.26, 0.1], [0.16, 0.36], [0.2, 0.52], [0.03, 0.72]], 6) } }
    for (let i = 0; i < 11; i++) { const z = -B / 2 + B * (i + 0.5) / 11, x = k * (L / 2 + 0.05); m.look(plaster(i % 2 ? 0xe2cd97 : 0xcfa44c)); m.box(x, H + 0.06, z, 0.5, 0.75, B / 11 - 0.5, 'b'); m.look(plaster(C[i % 4])); m.lathe(x, H + 0.8, z, [[0.7, 0], [0.74, 0.14], [0.45, 0.45], [0.03, 0.68]], 7) }
    for (const e of [-1, 1]) { const x = k * (L / 2), z = e * (B / 2); m.look(plaster(0xd8a93a)); m.box(x, H + 0.06, z, 0.9, 0.5, 1.5, 'b'); m.lathe(x, H + 0.56, z, [[0.4, 0], [0.5, 0.4], [0.3, 0.8]], 8); m.lathe(x + k * 0.1, H + 1.2, z, [[0.1, 0], [0.42, 0.2], [0.4, 0.5], [0.05, 0.72]], 8) } }
}
const MX = GX + 8
const mast = (m: Mesher) => { m.look(STONE); m.box(MX, -1, 0, 2.2, 1.9, 2.2, 'b'); m.look({ col: 0xc9983a, rough: 0.35, metal: 0.75, age: 0.2 }); m.bar([MX, 0.9, 0], [MX, 11, 0], 0.17, 0.11, 10); for (let i = 0; i < 12; i++) m.lathe(MX, 1.2 + i * 0.8, 0, [[0.2, 0], [0.24, 0.08], [0.2, 0.16]], 10); for (let i = 0; i < 3; i++) m.box(MX, 11 - i * 0.42, 0.5, 0.1, 0.07, 1.3, ''); m.look(plaster(0xd9713a)); m.quad([MX, 11, 0.1], [MX, 11.1, 1.5], [MX, 11.6, 0.1], [MX, 11.6, 0.1]); m.quad([MX, 11.1, 1.5], [MX, 11, 0.1], [MX, 11.6, 0.1], [MX, 11.6, 0.1]) }
const tower = (f: typeof gopuram) => (m: Mesher) => { m.push().move(GX, 0, 0).turn(90); f(m, GATE); m.pop() }, shrine = (f: typeof gopuram) => (m: Mesher) => { m.push().move(-L / 2 + 11, H - 0.1, 0).turn(90); f(m, SHRINE); m.pop() }
/** Wall of the yard beside the gate tower, painted in the temple's red and white stripes. */
const wall = (m: Mesher) => { for (const k of [-1, 1]) for (let i = 0; i < 12; i++) { const z = k * (7.3 + 0.55 + i * 1.1); if (LANE(z)) continue; m.look(plaster(i % 2 ? 0xe8e2d2 : 0xb0452f)); m.box(GX, -1, z, 0.3, 3, 1.1, 'b') } }
const pieces = [hall, parapet, tower(gopuram), shrine(gopuram), mast, wall].map(inFrame)
const temple: Landmark = {
  id: 'peddamma-temple', name: 'Peddamma Temple', at: AT, r: 52, reach: 420, near: pieces[0], parts: pieces.slice(1),
  far: inFrame(m => { m.look(plaster(0xe2cd97)); m.box(0, -1, 0, L, H + 1.8, B, 'b'); tower(gopuramFar)(m); shrine(gopuramFar)(m) }),
  solids(s, c) { const a = TURN * Math.PI / 180, p = (x: number, z: number): [number, number] => [AT[0] + x * Math.cos(a) - z * Math.sin(a), AT[1] + x * Math.sin(a) + z * Math.cos(a)], y = c.ground.base(...AT), box = (x0: number, x1: number, z0: number, z1: number, h: number) => { const q = [p(x0, z0), p(x1, z0), p(x1, z1), p(x0, z1)]; q.forEach((a, i) => { const b = q[(i + 1) % 4]; s.addWall(a[0], a[1], b[0], b[1], y - 2, y + h) }) }
    box(-L / 2 - 1, L / 2 + 1, -B / 2 - 1, B / 2 + 1, H); const g = GX; for (const k of [-1, 1]) { box(g - 4.3, g + 4.3, k > 0 ? 1.7 : -7, k > 0 ? 7 : -1.7, 20); if (k > 0) box(g - 0.2, g + 0.2, 7, 20.5, 2); else { box(g - 0.2, g + 0.2, -8.4, -7, 2); box(g - 0.2, g + 0.2, -20.5, -15, 2) } } s.addCircle(...p(MX, 0), 1.2, y - 1, y + 11) },
}
export default temple
