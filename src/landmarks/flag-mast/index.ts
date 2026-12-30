// The national flag in Sanjeevaiah Park: a mast of 89 m, put up on 2 June 2016, with a flag of 33 x 22 m. Place and height: OpenStreetMap node 4415311799. Flag code of India: 3 to 2, saffron, white and green, a wheel of 24 spokes in navy.
// guess: the foot of the mast, the folds of the cloth, which way it blows (west to east). Facts: docs/research/landmarks/flag-mast.json
import type { Landmark } from '../index.ts'
import type { Mesher, V3 } from '../../core/mesh.ts'
import { TEX } from '../../core/texindex.ts'
export const AT: [number, number] = [9570.4, 941.4], H = 88.7
const W = 32.9, D = 21.9, TOP = 86.8, wave = (u: number, v: number): V3 => { const a = Math.sin(u * 7.2 + v * .9) * 1.6 * Math.min(1, u * 2.4) + Math.sin(u * 13 - v * 2) * .35 * u; return [.6 + W * (u - .035 * u * u) , TOP - D * v - 3.2 * u * u, a] }
function cloth(m: Mesher, nu: number, nv: number) {
  for (const s of [1, -1]) for (let j = 0; j < nv; j++) { const band = Math.floor(j * 3 / nv); m.look({ col: [0xf28a2e, 0xf2f1ec, 0x1c7a38][band], rough: .85, age: .05, glow: .12 }); for (let i = 0; i < nu; i++) { const a = wave(i / nu, j / nv), b = wave((i + 1) / nu, j / nv), c = wave((i + 1) / nu, (j + 1) / nv), d = wave(i / nu, (j + 1) / nv); if (s > 0) m.quad(d, c, b, a); else m.quad(a, b, c, d) } }
}
function wheel(m: Mesher) { m.look({ col: 0x1b2f6d, rough: .85, age: .05 }); const R = D * .15, at = (r: number, t: number, o: number): V3 => { const p = wave(.5 + Math.cos(t) * r / W, .5 - Math.sin(t) * r / D); return [p[0], p[1], p[2] + o] }
  for (const o of [.06, -.06]) for (let i = 0; i < 48; i++) { const a = i / 48 * Math.PI * 2, b = (i + 1) / 48 * Math.PI * 2, q = (r: number, s: number, x: number, y: number) => o > 0 ? m.quad(at(r, x, o), at(s, x, o), at(s, y, o), at(r, y, o)) : m.quad(at(r, y, o), at(s, y, o), at(s, x, o), at(r, x, o)); q(R * .89, R, a, b); if (i % 2) q(R * .16, R * .9, a - .016, a + .03) } }
const mast = (m: Mesher, n: number) => { m.look({ col: 0xd5d8da, rough: .4, metal: .5, age: .15 }).lathe(0, 0, 0, [[.95, 0], [.9, 20], [.7, 50], [.35, H - .8]], n); m.look({ col: 0xd8a83c, rough: .3, metal: .7 }).lathe(0, H - .9, 0, [[.35, 0], [.75, .35], [.6, .9], [0, 1.1]], Math.max(6, n / 2)) }
const l: Landmark = { id: 'flag-mast', name: 'National flag in Sanjeevaiah Park', at: AT, r: 34, reach: 900, far: m => { mast(m, 5); cloth(m, 8, 3) },
  near: m => { mast(m, 20); cloth(m, 40, 24); wheel(m); m.look({ tex: TEX.granite_clad, col: 0xb8aa98, rough: .7, age: .3 }).lathe(0, 0, 0, [[6.4, -1], [6.4, .35], [5, .35], [5, .7], [3.6, .7], [3.6, 1.05], [.9, 1.05]], 24); m.look({ col: 0xc9ccd0, rough: .35, metal: .6 }).lathe(0, 1, 0, [[1.7, 0], [1.7, .12], [1, .2]], 20) },
  solids(s, _, y) { s.addCircle(AT[0], AT[1], 5, y - 1, y + 1.1); s.addCircle(AT[0], AT[1], 1, y, y + H) } }
export default l
