// Sri Sita Ramalayam of old Kukatpally: gate tower in white with gilded figures, yard wall of grey stone with a row of niches on its coping, hall and sanctum behind.
// Seen on three Mapillary photos of 3 June 2025 (3927535127500262, 951996973591414, 1121827486633739, CC BY-SA 4.0, looked at only); place of the tower from the open height map of 2023. Facts and guesses: docs/research/landmarks/sita-ramalayam.json
import type { Landmark, Part } from '../index.ts'
import type { Mesher } from '../../core/mesh.ts'
import { TEX } from '../../core/texindex.ts'
import { gopuram, gopuramFar, type Gopuram } from '../gopuram.ts'

const AT: [number, number] = [3229.5, -5473], GOLD = 0xcf9f2e, WHITE = 0xe9e7e1
const plaster = (col: number, age = 0.3) => ({ tex: TEX.plaster_clean, col, rough: 0.7, age }), stone = { tex: TEX.granite_clad, col: 0x9d9c98, rough: 0.7, age: 0.4 }, tile = { col: 0xf1efea, rough: 0.5, age: 0.35 }
const PAINT = [GOLD, 0xe4e1d8, GOLD, 0xdad6ca], TOWER: Gopuram = { w: 10.6, d: 7, storeys: 5, base: 6.4, high: 22, way: [2.1, 4.6], wall: WHITE, trim: 0xf0eee8, paint: PAINT, stone: 0xa3a19b }, SHRINE: Gopuram = { w: 5.6, d: 5.6, storeys: 3, base: 1.2, high: 8.2, dome: true, wall: WHITE, trim: 0xf0eee8, paint: PAINT, stone: WHITE }
/** The yard wall, seen from the street: [from, to] in metres round the tower. */
const WALLS: [[number, number], [number, number]][] = [[[3, 6.2], [2.4, 18.6]], [[2.4, 18.6], [-5.2, 21.6]], [[3, -6.2], [3.4, -12]]], HIGH = 3.7
function yard(m: Mesher, k: number, fine: boolean) {
  const [[x0, z0], [x1, z1]] = WALLS[k], L = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(L / 2.3)); m.push().move((x0 + x1) / 2, 0, (z0 + z1) / 2).turn(Math.atan2(z1 - z0, x1 - x0) * 180 / Math.PI)
  m.look(stone).box(0, -0.8, 0, L, HIGH + 0.8, 0.5, 'b'); m.box(0, -0.8, 0, L + 0.3, 1.25, 0.8, 'b'); if (fine) { m.look({ ...stone, col: 0xb3b1ab }); for (const y of [0.9, 1.75, 2.6]) m.box(0, y, 0, L, 0.05, 0.54, '') }
  m.look(tile); for (const s of [-1, 1]) m.quad(...(s > 0 ? [[-L / 2, HIGH, 1.05], [L / 2, HIGH, 1.05], [L / 2, HIGH + 0.75, 0.15], [-L / 2, HIGH + 0.75, 0.15]] : [[L / 2, HIGH, -1.05], [-L / 2, HIGH, -1.05], [-L / 2, HIGH + 0.75, -0.15], [L / 2, HIGH + 0.75, -0.15]]) as [[number, number, number], [number, number, number], [number, number, number], [number, number, number]])
  m.look(plaster(0xdcd9d0)).box(0, HIGH - 0.12, 0, L, 0.13, 2.1, ''); m.look(tile).box(0, HIGH + 0.7, 0, L, 0.35, 0.36, 'b')
  if (fine) for (let i = 0; i < n; i++) {
    const x = -L / 2 + L * (i + 0.5) / n, y = HIGH + 1.05; m.look(plaster(WHITE)).box(x, y, 0, 1.1, 0.16, 0.5, 'b'); for (const s of [-1, 1]) m.box(x + s * 0.42, y + 0.16, 0, 0.16, 0.75, 0.36, 'b'); m.box(x, y + 0.16, 0, 0.7, 0.75, 0.12, 'b'); m.lathe(x, y + 0.9, 0, [[0.56, 0], [0.58, 0.12], [0.4, 0.36], [0.12, 0.52], [0.02, 0.7]], 9)
    m.look({ col: GOLD, rough: 0.4, metal: 0.55, age: 0.2 }); for (const s of [-1, 1]) { m.lathe(x, y + 0.16, s * 0.16, [[0.16, 0], [0.19, 0.12], [0.1, 0.34], [0.15, 0.46], [0.05, 0.54]], 7); m.lathe(x, y + 0.68, s * 0.16, [[0.04, 0], [0.09, 0.08], [0.02, 0.22]], 6) } m.look(plaster(0xf0eee8)).lathe(x + L / n / 2, y - 0.1, 0, [[0.2, 0], [0.26, 0.2], [0.12, 0.42], [0.02, 0.6]], 7)
  }
  m.pop()
}
/** Hall with an open front of pillars, sanctum tower over its west end. guess: everything of it but the outline. */
const H = 5.2, HALL = { x: -16.5, z: 5.4, w: 15, d: 13 }
const hall = (m: Mesher, fine: boolean) => {
  m.push().move(HALL.x, 0, HALL.z); m.look(stone).box(0, -0.8, 0, HALL.w + 1, 1.5, HALL.d + 1, 'b'); m.look(plaster(WHITE)); m.box(-3, 0.7, 0, HALL.w - 6, H - 0.7, HALL.d - 1, 'b'); m.box(0, H - 0.5, 0, HALL.w + 0.6, 0.5, HALL.d + 0.6, ''); m.box(0, H, 0, HALL.w, 0.6, HALL.d, 'b')
  if (fine) { m.look(plaster(0xe3ddcd)); for (const z of [-5.8, -2, 2, 5.8]) for (const x of [2.2, HALL.w / 2 - 0.5]) { m.box(x, 0.7, z, 0.5, H - 1.2, 0.5, 'bt'); m.box(x, H - 1.0, z, 0.9, 0.3, 0.9, '') } m.look(plaster(0xb9553c)).box(0, H + 0.6, 0, HALL.w + 0.1, 0.12, HALL.d + 0.1, '') } m.pop()
}
const shrine = (f: typeof gopuram) => (m: Mesher) => { m.push().move(HALL.x - 3.6, H, HALL.z).turn(90); f(m, SHRINE); m.pop() }, gate = (f: typeof gopuram) => (m: Mesher) => { m.push().turn(90); f(m, TOWER); m.pop() }
/** Doors shut, ledge and shade of split bamboo on red posts before them, saffron pennants from the tower to the first ledge. */
const door: Part = m => {
  m.look({ col: 0x6a3a20, rough: 0.6, age: 0.35 }).box(3.1, 0, 0, 0.16, 4.6, 2.1, 'b'); m.look({ col: 0x84512f, rough: 0.55, age: 0.3 }); for (const s of [-1, 1]) for (let i = 0; i < 6; i++) m.box(3.2, 0.2 + i * 0.72, s * 0.52, 0.06, 0.56, 0.8, ''); m.look({ col: GOLD, rough: 0.35, metal: 0.7 }); for (const s of [-1, 1]) for (let i = 0; i < 6; i++) m.box(3.24, 0.44 + i * 0.72, s * 0.52, 0.04, 0.09, 0.09, '')
  m.look({ col: 0xb8452a, rough: 0.6, age: 0.4 }); for (const x of [4.3, 8.3]) for (const z of [-5.4, -2.6, 0.4]) m.bar([x, -0.2, z], [x, 4.5 + (x > 5 ? 0.35 : 0), z], 0.05, 0.05, 6); m.look({ tex: TEX.plaster_stained, col: 0x7d5a3c, rough: 0.95, age: 0.9 }).box(6.3, 4.62, -2.5, 5, 0.09, 6.8, '')
  const C = 0xe8702a; m.look({ col: C, rough: 0.8, age: 0.2 }); for (const [z0, y0, x1, z1] of [[-2, 16, 4.5, 9], [2, 14, 4, 14], [-3, 15, 5, -8]] as const) for (let i = 1; i < 16; i++) { const t = i / 16, x = 2 + (x1 - 2) * t, y = y0 + (5.4 - y0) * t - Math.sin(Math.PI * t) * 0.9, z = z0 + (z1 - z0) * t; for (const d of [1, -1]) m.tri(m.v(x, y, z - 0.14 * d, d, 0, 0, 0, 0), m.v(x, y, z + 0.14 * d, d, 0, 0, 0.28, 0), m.v(x, y - 0.34, z, d, 0, 0, 0.14, 0.34)) }
}
const temple: Landmark = {
  id: 'sita-ramalayam', name: 'Sri Sita Ramalayam', at: AT, r: 30, reach: 320, near: gate(gopuram), parts: [m => hall(m, true), shrine(gopuram), m => yard(m, 0, true), m => yard(m, 1, true), m => yard(m, 2, true), door],
  far(m) { gate(gopuramFar)(m); hall(m, false); shrine(gopuramFar)(m); for (const k of [0, 1, 2]) yard(m, k, false) },
  solids(s, _, y) {
    const w = (x0: number, z0: number, x1: number, z1: number, h: number) => s.addWall(AT[0] + x0, AT[1] + z0, AT[0] + x1, AT[1] + z1, y - 1, y + h), box = (x: number, z: number, a: number, b: number, h: number) => { const c = [[-a, -b], [a, -b], [a, b], [-a, b]]; c.forEach((p, i) => { const q = c[(i + 1) % 4]; w(x + p[0], z + p[1], x + q[0], z + q[1], h) }) }
    box(0, 0, 3.6, 5.4, 20); box(HALL.x, HALL.z, HALL.w / 2, HALL.d / 2, H); for (const [a, b] of WALLS) w(a[0] + 0.3, a[1], b[0] + 0.3, b[1], HIGH); for (const x of [4.3, 8.3]) for (const z of [-5.4, -2.6, 0.4]) s.addCircle(AT[0] + x, AT[1] + z, 0.12, y - 1, y + 4)
  },
}
export default temple
