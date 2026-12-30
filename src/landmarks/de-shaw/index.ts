// D. E. Shaw & Co. beside KBR Park, at the corner of Roads No. 92 and 10. Outline: OpenStreetMap (way 645761790); roof 19.5 m above the ground on average: NASA ICESat-2, 2 March 2023. Mapillary's photos of October 2018
// and KartaView's of February 2020 show bronze glass with level joints, a thin roof that climbs to the north-east corner and reaches out over it, struts that lean against its edge, terraces cut into that corner,
// a glass porch, and the name in letters on the roof towards Road No. 92. guess: metres of roof edge, struts and terraces (+-1 m), the rear side, the inside. Facts: docs/research/landmarks/de-shaw.json
import type { Landmark } from '..'
import type { Look, Mesher, V3 } from '../../core/mesh'
import { PATTERN, BUCKET, ROOMS } from '../../core/mesh'
import type { Ctx } from '../../core/types'
import { TEX } from '../../core/texindex'
import { letters } from '../../build/letters'

type P = readonly [number, number]
/** Middle of the long south-east wall. x runs along it to the north-east, z out of it to the south-east. */
const AT: [number, number] = [3001.3, 1982.4], TURN = -49.9, C = Math.cos(TURN * Math.PI / 180), S = Math.sin(TURN * Math.PI / 180), w = (x: number, z: number): [number, number] => [AT[0] + C * x - S * z, AT[1] + S * x + C * z]
/** Corners from the south-west end round by the south-east wall. */
const RING: P[] = [[-44.1, 0], [44.1, 0], [43.2, -36.7], [38.7, -35.5], [-1.9, -29.1], [-46, -15.6]]
const FOOT = 4.4, STOREY = 3.7, FLOORS = 4, roof = (x: number) => 19.8 + (x + 46) * 0.058, BODY = FOOT + STOREY * FLOORS
const STEEL: Look = { col: 0xc9ccca, rough: 0.35, metal: 0.55, age: 0.25 }, PANEL: Look = { col: 0xb3a998, rough: 0.4, metal: 0.3, age: 0.3 }, STONE: Look = { tex: TEX.granite_clad, col: 0x8f8676, rough: 0.8, age: 0.5 }
/** Terraces in the wall that faces north-east: storey, from, to (shares of the wall, seen from outside). */
const TERRACE: [number, number, number][] = [[1, 0, 0.72], [2, 0, 0.6], [3, 0, 0.8]]
const walls = (far: boolean) => (m: Mesher) => {
  RING.forEach((a, i) => {
    const b = RING[(i + 1) % RING.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]), turn = Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI, main = i < 2
    m.push().move(a[0], 0, a[1]).turn(turn)
    m.glass(0x6f5c48, 0.6, 0.35, 40 + i, { rooms: ROOMS.lobby, spandrel: 0.05, joints: 1 }); m.quad([0, -3, -1.6], [L, -3, -1.6], [L, FOOT, -1.6], [0, FOOT, -1.6], 0, 0, Math.round(L / 3), 1.6)
    m.glass(0x7a6650, 0.62, 0.42, 50 + i, { rooms: ROOMS.office, spandrel: 0.12, joints: 1 }); const open = i === 1 ? TERRACE : []
    if (far || !open.length) m.quad([0, FOOT, 0], [L, FOOT, 0], [L, BODY, 0], [0, BODY, 0], 0, 0, Math.round(L / 1.5), FLOORS); else for (let f = 0; f < FLOORS; f++) {
      const t = open.find(q => q[0] === f), y = FOOT + f * STOREY, x0 = t ? L * t[2] : 0; m.glass(0x7a6650, 0.62, 0.42, 60 + f, { rooms: ROOMS.office, spandrel: 0.12, joints: 1 }); m.quad([x0, y, 0], [L, y, 0], [L, y + STOREY, 0], [x0, y + STOREY, 0], 0, 0, Math.round((L - x0) / 1.5), 1); if (!t) continue
      // terrace: floor, back wall that runs in towards the corner, rail of glass
      const d = -5.5; m.quad([0, y, d], [x0, y, -0.6], [x0, y + STOREY, -0.6], [0, y + STOREY, d], 0, 0, Math.round(x0 / 1.5), 1); m.look(PANEL); m.quad([0, y + 0.02, 0], [x0, y + 0.02, 0], [x0, y + 0.02, -0.6], [0, y + 0.02, d]); m.quad([0, y + STOREY - 0.3, d], [x0, y + STOREY - 0.3, -0.6], [x0, y + STOREY - 0.3, 0], [0, y + STOREY - 0.3, 0])
      m.box(x0 / 2, y - 0.35, 0.05, x0, 0.65, 0.2, ''); m.glass(0xbfcfc9, 0.2, 0, 1, { joints: 0, spandrel: 0, rooms: ROOMS.empty }); m.box(x0 / 2, y + 0.3, 0.02, x0, 0.85, 0.04, 'b'); m.look(STEEL); m.bar([0, y + 1.17, 0.02], [x0, y + 1.17, 0.02], 0.03, 0.03, 5)
    }
    // clerestory under the climbing roof
    m.glass(0x4d4438, 0.5, 0.3, 70 + i, { joints: 1, spandrel: 0 }); m.quad([0, BODY, -0.5], [L, BODY, -0.5], [L, roof(b[0]) - 0.45, -0.5], [0, roof(a[0]) - 0.45, -0.5], 0, 0, Math.round(L / 3), 1); m.look(PANEL); m.box(L / 2, FOOT - 0.5, -0.75, L + 0.3, 0.6, 1.9, ''); m.box(L / 2, BODY, -0.25, L + 0.2, 0.3, 0.7, '')
    if (!far) { m.look({ ...PANEL, col: 0x8f8474 }); for (let f = 1; f < FLOORS; f++) if (i !== 1) m.box(L / 2, FOOT + f * STOREY - 0.05, 0.03, L, 0.1, 0.08, 'n'); if (main) for (const h of [1 / 3, 2 / 3]) for (let f = 0; f < FLOORS; f++) if (i !== 1 || f === 0) m.box(L / 2, FOOT + (f + h) * STOREY, 0.02, L, 0.05, 0.05, 'n')
      m.look(STONE); for (let k = 0; k <= Math.round(L / 6); k++) m.box(Math.min(L - 0.4, 0.4 + k * L / Math.round(L / 6)), -3, -0.7, 0.6, FOOT + 2.6, 0.6, 'tb') }
    m.pop()
  })
}
/** Plate of the roof: reaches out over the walls, most at the north-east corner. */
const OUT: P[] = [[-46.5, 1.8], [50, 4.6], [49.2, -40.5], [38.5, -38.5], [-2.2, -31.4], [-48.2, -17.2]]
const plate = (far: boolean) => (m: Mesher) => {
  const n = OUT.length, y = (p: P, d = 0) => roof(p[0]) + d, tri = (a: P, b: P, c: P, d: number, up: boolean) => { const q = (p: P): V3 => [p[0], y(p, d), p[1]], L = up ? [a, b, c] : [a, c, b]; m.quad(q(L[0]), q(L[1]), q(L[2]), q(L[2])) }
  for (const [d, up, col] of [[0.35, true, 0xb9bab6], [-0.3, false, 0xc7c4bb]] as const) { m.look({ col, rough: 0.55, metal: 0.2, age: 0.5 }); const c: P = [5, -16]; OUT.forEach((a, i) => tri(a, c, OUT[(i + 1) % n], d, !up)) }
  m.look(STEEL); OUT.forEach((a, i) => { const b = OUT[(i + 1) % n], q = (p: P, d: number): V3 => [p[0], y(p, d), p[1]]; m.quad(q(a, -0.3), q(b, -0.3), q(b, 0.35), q(a, 0.35)) }); if (far) return
  // ribs under the overhang
  m.look({ ...STEEL, col: 0xa9aca8 }); for (let i = 0; i <= 14; i++) { const x = -44 + i * 6.6; m.bar([x, roof(x) - 0.45, -1], [x, roof(x) - 0.38, 1.6 + (x + 46) * 0.028], 0.12, 0.05, 4) } for (let i = 0; i <= 6; i++) { const z = -34 + i * 6; m.bar([42.5, roof(43) - 0.45, z], [49, roof(49) - 0.38, z], 0.12, 0.05, 4) }
}
const struts = (far: boolean) => (m: Mesher, ctx: Ctx, y0: number) => { m.look(STEEL); for (const [x0, x1] of [[-26, -31], [-6, -1], [12, 7], [30, 36]]) { const z = 3.2, g = ctx.ground.base(...w(x0, z)) - y0; m.bar([x0, g - 0.6, z], [x1, roof(x1) - 0.35, 1.2 + (x1 + 46) * 0.026], 0.26, 0.2, far ? 4 : 9) }
  for (const [a, b] of [[-28, -32], [-10, -5]]) { const g = ctx.ground.base(...w(46, a)) - y0; m.bar([45.6, g - 0.6, a], [48, roof(48) - 0.35, b], 0.24, 0.18, far ? 4 : 9) } }
const top = (m: Mesher) => {
  // name on a frame at the north corner of the roof, towards Road No. 92
  const x = 24, z = -37.6; m.push().move(x, roof(x) + 0.5, z + 3.4).turn(180 + 9.5); m.look({ col: 0x6d7274, rough: 0.6, metal: 0.5 }); for (let i = 0; i < 7; i++) { m.bar([-9 + i * 3, 0, 0], [-9 + i * 3, 2.3, 0], 0.05, 0.05, 4); m.bar([-9 + i * 3, 2.1, 0], [-9 + i * 3, 0, -1.5], 0.04, 0.04, 4) } for (const y of [0.6, 2.1]) m.bar([-9.4, y, 0], [9.4, y, 0], 0.04, 0.04, 4)
  m.look({ col: 0xeef0ee, rough: 0.5, glow: 0.4, age: 0.15 }); letters(m, 'D E Shaw & Co', 0, 0.55, 0.06, 1.7, 0.12); m.pop()
  m.look({ tex: PATTERN.slats, pitch: 0.3, fill: 0.6, col: 0x9a9e9b, rough: 0.6, metal: 0.3 }, BUCKET.CUT); for (const [a, b] of [[-20, -9], [4, -14]]) { const y = roof(a) + 0.2; for (const k of [0, 90, 180, 270]) { m.push().move(a, y, b).turn(k); m.quad([-4, 0, 4], [4, 0, 4], [4, 2.4, 4], [-4, 2.4, 4], 0, 0, 8, 2.4); m.pop() } }
  m.look({ col: 0xb8bab5, rough: 0.7, metal: 0.2, age: 0.5 }); for (const [a, b] of [[-20, -9], [4, -14]]) for (const [i, j] of [[-1, -1], [1, 1], [-1, 1], [1, -1]]) m.box(a + i * 1.8, roof(a) + 0.2, b + j * 1.8, 2.2, 1.7, 2.2, 'b')
}
/** Floor plates that show behind the glass at the terraces, and the porch at the corner. */
const porch = (m: Mesher) => { m.look(STEEL); m.box(47.5, FOOT - 0.9, -10, 7, 0.22, 13, ''); for (const z of [-15.5, -4.5]) m.bar([50.3, -3, z], [50.3, FOOT - 0.9, z], 0.13, 0.13, 8); m.glass(0x9fb3ad, 0.3, 0.1, 5, { joints: 1, spandrel: 0, rooms: ROOMS.empty }); m.quad([44, FOOT - 0.66, -3.5], [51, FOOT - 0.66, -3.5], [51, FOOT - 0.66, -16.5], [44, FOOT - 0.66, -16.5]) }
const T = (f: (m: Mesher, c: Ctx, y: number) => void) => (m: Mesher, c: Ctx, y: number) => { m.push().turn(TURN); f(m, c, y); m.pop() }
const shaw: Landmark = {
  id: 'de-shaw', name: 'D. E. Shaw & Co.', at: AT, r: 62, reach: 520, near: T(walls(false)), parts: [T(plate(false)), T(struts(false)), T(top), T(porch)], far: T((m, c, y) => { walls(true)(m); plate(true)(m); struts(true)(m, c, y) }),
  solids(s, c) { const y = c.ground.base(...AT); RING.forEach((a, i) => s.addWall(...w(...a), ...w(...RING[(i + 1) % RING.length]), y - 6, y + 24)); for (const [x, z] of [[-26, 3.2], [-6, 3.2], [12, 3.2], [30, 3.2], [45.6, -28], [45.6, -10]] as const) { const q = [w(x - 0.3, z - 0.3), w(x + 0.3, z - 0.3), w(x + 0.3, z + 0.3), w(x - 0.3, z + 0.3)]; q.forEach((p, i) => s.addWall(...p, ...q[(i + 1) % 4], y - 6, y + 12)) } }
}
export default shaw
