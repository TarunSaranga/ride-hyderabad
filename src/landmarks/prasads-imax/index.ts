// Prasads, the multiplex with the large screen beside NTR Marg, opened in 2003: a white hall whose roof falls in a quarter of an arch towards the west, blue letters on the north front, a lower house before it.
// Outline: OpenStreetMap way 357057597. Heights: open height map of mid 2023, +-3 m. North front: Wikimedia Commons, Prasada Imax, Hyderabad (CC BY-SA 4.0, looked at only).
// guess: the other three sides, the glass of the entrance. Facts: docs/research/landmarks/prasads-imax.json
import type { Landmark } from '../index.ts'
import { GLASS, type Look, type Mesher, type V3 } from '../../core/mesh.ts'
import { TEX } from '../../core/texindex.ts'
import { word } from '../metro-stations/boards.ts'
import words from './words.json' with { type: 'json' }
export const AT: [number, number] = [8800, 2791], TURN = 15.9
type W = Parameters<typeof word>[1]
const WHITE: Look = { tex: TEX.plaster_clean, col: 0xe3e2de, rough: .75, age: .45, glow: .04 }, GREY: Look = { tex: TEX.plaster_clean, col: 0xc9c8c5, rough: .8, age: .5 }, BLUE: Look = { col: 0x24408f, rough: .4, glow: .55 }, RED: Look = { col: 0xb5323a, rough: .4, glow: .5 }
/** Own frame: x east along the north front, z south, metres from AT. Hall 63 x 56 m, 40 m high in the east and 23 in the west; house before it 56 x 37 m. */
const HALL = { x0: -33, x1: 29.6, z0: -9, z1: 46.6 }, FRONT = { x0: -27, x1: 29, z0: -45.6, z1: -9 }
const top = (u: number) => 40 - 17 * Math.max(0, (.62 - u) / .62) ** 1.7
function body(m: Mesher, n: number, fine: boolean) {
  const { x0, x1, z0, z1 } = HALL, X = (i: number) => x0 + (x1 - x0) * i / n, H = (i: number) => top(i / n), q = (a: V3, b: V3, c: V3, d: V3, u: number, v: number) => m.quad(a, b, c, d, 0, 0, u, v)
  for (let i = 0; i < n; i++) { const a = X(i), b = X(i + 1), p = H(i), r = H(i + 1); m.look(WHITE); m.quad([b, -3, z0], [a, -3, z0], [a, p, z0], [b, r, z0], -b, 0, -a, p); m.quad([a, -3, z1], [b, -3, z1], [b, r, z1], [a, p, z1], a, 0, b, r); m.look(GREY); q([a, p, z1], [b, r, z1], [b, r, z0], [a, p, z0], b - a, z1 - z0); if (fine) { m.look(WHITE); m.quad([b, r - .2, z0 - .7], [a, p - .2, z0 - .7], [a, p + .9, z0 - .7], [b, r + .9, z0 - .7]); m.quad([a, p + .9, z0 - .7], [a, p + .9, z0 + .4], [b, r + .9, z0 + .4], [b, r + .9, z0 - .7]); m.quad([a, p - .2, z0], [a, p - .2, z0 - .7], [b, r - .2, z0 - .7], [b, r - .2, z0]) } }
  m.look(WHITE); q([x1, -3, z1], [x1, -3, z0], [x1, top(1), z0], [x1, top(1), z1], z1 - z0, 43); q([x0, -3, z0], [x0, -3, z1], [x0, top(0), z1], [x0, top(0), z0], z1 - z0, 25)
  const F = FRONT; m.look(WHITE).box((F.x0 + F.x1) / 2, -3, (F.z0 + F.z1) / 2, F.x1 - F.x0, 21, F.z1 - F.z0, 'b'); m.look(GREY); m.box((F.x0 + F.x1) / 2, 18, (F.z0 + F.z1) / 2, F.x1 - F.x0 + .8, .8, F.z1 - F.z0 + .8, 'b'); m.box(-34.6, -3, -14.5, 9, 15, 10, 'b')
  m.glass(...GLASS.blue, .6, 4); const z = F.z0 - .06; m.quad([17, .3, z], [-17, .3, z], [-17, 7.6, z], [17, 7.6, z], 0, 0, 10, 2); if (!fine) return; m.quad([17, 9.6, z], [-17, 9.6, z], [-17, 14.6, z], [17, 14.6, z], 0, 0, 10, 1)
  for (const s of [-1, 1]) for (const y of [2, 7, 12]) { const x = s > 0 ? F.x1 + .06 : F.x0 - .06, a: V3 = [x, y, F.z0 + 4], b: V3 = [x, y, F.z1 - 6]; if (s > 0) m.quad(b, a, [x, y + 2.4, a[2]], [x, y + 2.4, b[2]], 0, 0, 8, 1); else m.quad(a, b, [x, y + 2.4, b[2]], [x, y + 2.4, a[2]], 0, 0, 8, 1) }
  m.look(WHITE).box(0, 7.8, F.z0 - 3.4, 38, .9, 7, ''); for (const x of [-16, -5.5, 5.5, 16]) m.look(GREY).lathe(x, -1, F.z0 - 6, [[.6, 0], [.6, 8.8]], 14)
  // seam in an arc across the front of the hall, round windows along it, small holes in a row
  m.push().move(0, 0, z0).turn(180); const c = [31, 6], R = 29.5; m.look({ col: 0x9da3a6, rough: .5 }); for (let i = 0; i < 16; i++) { const p = (j: number, k: number): V3 => { const a = Math.PI * (.06 + .5 * j / 16); return [c[0] - Math.cos(Math.PI / 2 - a) * k - 0, c[1] + Math.sin(Math.PI / 2 - a) * k * .9, .05] }, v = [p(i, R), p(i, R + .5), p(i + 1, R + .5), p(i + 1, R)]; if (v.every(w => w[0] > -25 && w[0] < 31 && w[1] < top((31.5 - w[0]) / 57) - 1.5)) { m.quad(v[0], v[1], v[2], v[3]); m.quad(v[3], v[2], v[1], v[0]) } }
  m.glass(...GLASS.blue, .8, 2); for (const [x, y] of [[8.5, 21.5], [10.5, 24.5], [13.5, 27]]) { const n = 14, k = m.v(x, y, .1, 0, 0, 1, .5, .5), id = Array.from({ length: n }, (_, i) => m.v(x + Math.cos(i / n * 6.2832) * .8, y + Math.sin(i / n * 6.2832) * .8, .1, 0, 0, 1, .5, .5)); for (let i = 0; i < n; i++) m.tri(k, id[i], id[(i + 1) % n]) }
  const en = words.en as W, te = words.te as W, hi = words.hi as W; m.look(BLUE); word(m, en, -22.5, 33, .3, 21000 / en.w, .3, 'front'); word(m, en, -22.5, 33, .3, 21000 / en.w, .3, 'sides'); m.look(RED); word(m, te, -22.5, 29.6, .2, 7200 / te.w, .2, 'front'); m.look(BLUE); word(m, hi, -8.5, 29.6, .2, 6500 / hi.w, .2, 'front'); m.pop()
}
const l: Landmark = { id: 'prasads-imax', name: 'Prasads multiplex', at: AT, r: 62, reach: 900, far: m => { m.push().turn(TURN); body(m, 6, false); m.pop() }, near: m => { m.push().turn(TURN); body(m, 28, true); m.pop() },
  solids(s, _, y) { const t = -TURN * Math.PI / 180, P = (x: number, z: number) => [AT[0] + x * Math.cos(t) + z * Math.sin(t), AT[1] - x * Math.sin(t) + z * Math.cos(t)]; for (const [q, h] of [[HALL, 38], [FRONT, 18]] as const) { const c = [P(q.x0, q.z0), P(q.x1, q.z0), P(q.x1, q.z1), P(q.x0, q.z1)]; c.forEach((a, i) => { const b = c[(i + 1) % 4]; s.addWall(a[0], a[1], b[0], b[1], y - 3, y + h) }) } } }
export default l
