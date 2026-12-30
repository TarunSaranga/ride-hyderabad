// The Buddha of Hussain Sagar: one block of white granite 17.7 m high, on a lotus and a carved plinth on a pier in the middle of the lake, where it was set up on 1 December 1992. Its right hand is raised, the left one holds the robe.
// Pier: OpenStreetMap way 211408794. Sizes: from the statue's height on photos of Wikimedia Commons (98220 of 2018, Monolithic Buddha statue, Massive Statue of Gautama Buddha; CC BY-SA 4.0, looked at only), +-6 %. guess: that it looks due east,
// at Tank Bund (photos from there show its front), what the reliefs show, the plants. Facts: docs/research/landmarks/buddha-hussain-sagar.json
import type { Landmark } from '../index.ts'
import { BUCKET, PATTERN, type Look, type Mesher, type V3 } from '../../core/mesh.ts'
import { TEX } from '../../core/texindex.ts'
import { egg, skin, tube, type Ring } from '../figure.ts'

/** Middle of the statue; water of the lake; floor of the pier. */
export const AT: [number, number] = [9771.9, 2482.6], WATER = -46.2, FLOOR = -44.5, HEAD = 90, PLINTH = 5.9, LOTUS = 2.3
const PIER = [[9750.6, 2473.2], [9750.8, 2494.9], [9759.7, 2494.8], [9759.7, 2497.1], [9785.1, 2497], [9785.1, 2495.3], [9805.4, 2494.1], [9807.3, 2492.7], [9816.4, 2492.7], [9816.2, 2472.2], [9809.9, 2472.3], [9809.9, 2474.8], [9808.1, 2474.8], [9808.1, 2471.3], [9785.3, 2471.4], [9785.2, 2468.2], [9759, 2468.4], [9759, 2473.1]].map(([x, z]) => [x - AT[0], z - AT[1]] as const)
/** Lit by floodlights after dark. */
const STONE: Look = { col: 0xcfcac2, rough: .8, age: .35, glow: .34 }, BASE: Look = { tex: TEX.plaster_clean, col: 0xc4b9a8, rough: .85, age: .6, glow: .22 }, CARVED: Look = { ...BASE, col: 0xa99c8a }, STEEL: Look = { tex: TEX.corrugated, col: 0x2f3437, rough: .7, age: .7 }, DECK: Look = { tex: TEX.footpath_tile, col: 0x9a948c, rough: .9, age: .5 }, RAIL: Look = { col: 0xd9dbd8, rough: .5, age: .3 }, TYRE: Look = { col: 0x161616, rough: .95 }, LEAF: Look = { col: 0x3f5a2c, rough: .95, age: .5 }

/** The robe hangs in fine folds that run from the left shoulder down and round. */
function buddha(m: Mesher, fine: boolean) {
  const nu = fine ? 72 : 12, nv = fine ? 64 : 8, prof = [[0, 2.3, 1.75], [.5, 2.3, 1.72], [3, 2.22, 1.6], [7, 2.3, 1.62], [10, 2.42, 1.7], [12, 2.6, 1.68], [13, 2.55, 1.5], [13.6, 2.1, 1.25], [14.05, 1.25, 1.02], [14.4, .98, .95]], at = (y: number, i: number) => { for (let k = 0; k + 1 < prof.length; k++) if (y <= prof[k + 1][0]) { const t = (y - prof[k][0]) / (prof[k + 1][0] - prof[k][0]); return prof[k][i] + (prof[k + 1][i] - prof[k][i]) * t } return prof[prof.length - 1][i] }
  m.look(STONE); skin(m, (u, v): V3 => { const y = v * 14.4, t = -u * Math.PI * 2, c = Math.cos(t), s = Math.sin(t), q = ((y * 1.35 + (c * .5 + .5) * 5.2 * (s > -.2 ? 1 : .6)) % 1 + 1) % 1, f = fine && y > .8 && y < 13.4 ? 1 + .04 * (q < .7 ? q / .7 : (1 - q) / .3) * Math.min(1, (13.4 - y) / 1.2) : 1, w = Math.sign(c) * Math.abs(c) ** .82, e = Math.sign(s) * Math.abs(s) ** .9; return [w * at(y, 1) * f, y, e * at(y, 2) * f] }, nu, nv)
  const T = (R: Ring[], n = fine ? 18 : 6, fold?: readonly [number, number]) => tube(m, R, n, fine ? fold : undefined)
  // right arm bare, the palm to the front at the height of the chin; the left one under the robe, whose end hangs from it to the hem
  T([[-1.9, 13.05, 0, .7, .75], [-2.5, 12.5, .1, .74, .8], [-2.75, 11.4, .3, .66, .72], [-2.8, 10.5, .7, .58, .6], [-2.75, 10.6, 1.2, .5, .5], [-2.62, 11.8, 1.6, .45, .45], [-2.52, 13.1, 1.72, .36, .34], [-2.5, 13.45, 1.74, .4, .3], [-2.5, 14.1, 1.78, .58, .24], [-2.5, 14.7, 1.8, .57, .2]])
  for (let i = 0; i < 4; i++) T([[-2.93 + i * .285, 14.6, 1.8, .15, .15], [-2.96 + i * .3, 15.2, 1.82, .13, .13], [-2.96 + i * .3, 15.72 + (i % 3 ? .12 : 0) - (i === 3 ? .16 : 0), 1.8, .06, .06]], fine ? 8 : 4); T([[-2.02, 13.7, 1.85, .16, .16], [-1.8, 14.2, 1.95, .14, .14], [-1.76, 14.62, 1.95, .06, .06]], fine ? 8 : 4)
  T([[1.9, 13.05, 0, .72, .78], [2.6, 12.4, .1, .82, .92], [2.95, 11.2, .25, .78, .95], [2.85, 10.3, .75, .7, .8], [2.45, 10.9, 1.45, .56, .56], [1.95, 12.1, 1.9, .46, .46], [1.6, 13.0, 2.0, .38, .36]], fine ? 18 : 6, [9, .05]); egg(m, 1.45, 13.5, 1.98, .46, .52, .42, fine ? 12 : 6)
  T([[2.75, 10.9, .3, .66, 1.05], [2.6, 8.5, .1, .5, 1.25], [2.45, 5, 0, .42, 1.3], [2.35, 1.4, 0, .4, 1.3], [2.3, .5, 0, .34, 1.15]], fine ? 24 : 6, [9, .09])
  for (const s of [-1, 1]) T([[s * .75, .02, 1.5, .5, .5], [s * .8, .3, 2.1, .5, .32], [s * .85, .14, 2.75, .42, .16]], fine ? 10 : 5)
  // head: shell of curls with the knot, long ears, closed eyes
  T([[0, 14.1, .05, .92, .92], [0, 14.6, .08, .84, .86], [0, 15, .1, .86, .9]]); T([[0, 14.62, .32, .42, .5], [0, 14.9, .25, .84, .92], [0, 15.4, .15, 1.08, 1.16], [0, 16, .08, 1.16, 1.24], [0, 16.6, .02, 1.1, 1.2], [0, 17.1, -.05, .82, .9], [0, 17.32, -.08, .3, .3]], fine ? 24 : 8)
  T([[0, 15.35, -.42, 1.0, .82], [0, 16, -.14, 1.22, 1.18], [0, 16.5, -.02, 1.2, 1.24], [0, 16.95, -.06, 1.0, 1.05], [0, 17.2, -.1, .66, .68], [0, 17.36, -.1, .46, .46], [0, 17.62, -.1, .36, .36], [0, 17.72, -.1, .1, .1]], fine ? 28 : 8, [14, .025])
  if (!fine) return
  for (const s of [-1, 1]) { T([[s * 1.17, 16.35, .05, .1, .2], [s * 1.24, 16.1, .05, .12, .27], [s * 1.22, 15.5, .1, .1, .2], [s * 1.12, 14.85, .16, .09, .16]], 8); egg(m, s * .44, 15.98, 1.12, .27, .1, .14, 8); T([[s * .16, 16.2, 1.25, .05, .05], [s * .45, 16.32, 1.16, .05, .05], [s * .78, 16.2, .94, .03, .03]], 6) }
  T([[0, 16.2, 1.24, .11, .08], [0, 15.75, 1.4, .17, .16], [0, 15.6, 1.36, .22, .14], [0, 15.55, 1.24, .1, .06]], 8); egg(m, 0, 15.3, 1.18, .3, .065, .13, 8); egg(m, 0, 15.19, 1.15, .24, .06, .13, 8)
}
const ring = (h: number): [number, number][] => [[-h, -h], [-h, h], [h, h], [h, -h]]
function plinth(m: Mesher, near: boolean) {
  const b = (h: number, y: number, t: number, l = BASE) => m.look(l).box(0, y, 0, h * 2, t, h * 2); b(8.6, -.2, .75); b(8.2, .55, .35); b(7.7, .9, 2.5, near ? CARVED : BASE); b(8.15, 3.4, .3); b(8.5, 3.7, .3); b(6.9, 4, 1.2); b(7.25, 5.2, .35); b(6.4, 5.55, .35)
  m.look(BASE).lathe(0, PLINTH, 0, near ? [[5.5, 0], [5.6, .25], [4.6, .55], [4.4, .8], [4.9, 1.05], [5.5, 1.5], [5.55, 1.75], [5.2, 1.9], [3.4, 2.05], [3.3, LOTUS], [0, LOTUS]] : [[5.5, 0], [4.5, .7], [5.5, 1.6], [3.4, LOTUS], [0, LOTUS]], near ? 40 : 14)
  if (near) for (let s = 0; s < 4; s++) { m.push().turn(s * 90); for (let i = 0; i < 7; i++) { const x = -7.35 + i * 2.45; m.look(BASE); for (const q of [-.24, .24]) m.box(x + q * (Math.abs(i - 3) === 3 ? .5 : 1), .9, 7.75, .26, 2.5, .3, 'bnt'); m.box(x, 3.05, 7.78, .95, .35, .42, 'n') } m.pop() }
}
/** Reliefs between the pilasters, petals of the lotus, lions at the corners. */
function carving(m: Mesher) {
  for (let s = 0; s < 4; s++) {
    m.push().turn(s * 90); for (let i = 0; i < 6; i++) { const x = -6.125 + i * 2.45; m.look(BASE).box(x, 1.02, 7.72, 1.65, .12, .2, 'bn'); for (const [dx, k] of i % 2 ? [[0, 1]] : [[-.45, .8], [.45, .8]]) { egg(m, x + dx, 1.5, 7.72, .42 * k, .42 * k, .16, 8); egg(m, x + dx, 1.95, 7.72, .3 * k, .5 * k, .16, 8); egg(m, x + dx, 2.5 - (1 - k) * .5, 7.72, .15, .19, .16, 8) } m.quad([x - .75, 2.75, 7.74], [x + .75, 2.75, 7.74], [x + .55, 3.0, 7.86], [x - .55, 3.0, 7.86]) } m.pop()
    m.push().turn(s * 90 + 45).move(0, 4, 10.3); m.look(BASE).box(0, 0, 0, .8, .2, 1, ''); egg(m, 0, .62, -.12, .3, .48, .36, 8); egg(m, 0, 1.12, .16, .26, .28, .28, 8); for (const q of [-.17, .17]) m.box(q, .2, .3, .14, .5, .16, ''); m.pop()
    m.push().turn(s * 90 + 45).move(0, 5.55, 8.6); m.look(BASE); egg(m, 0, .4, -.08, .22, .4, .26, 8); egg(m, 0, .82, .12, .2, .22, .22, 8); m.pop()
  }
  m.look(BASE); for (let i = 0; i < 28; i++) { m.push().turn(i * 360 / 28).move(0, PLINTH + 1.3, 5.12).tilt(28); m.quad([-.5, -.25, .12], [.5, -.25, .12], [.56, .3, .3], [-.56, .3, .3]); m.tri(m.v(-.56, .3, .3, 0, .5, .8, 0, 0), m.v(.56, .3, .3, 0, .5, .8, 1, 0), m.v(0, .52, .26, 0, .7, .7, .5, 1)); m.pop() }
}
function pier(m: Mesher, near: boolean) {
  const w = FLOOR - WATER; m.look(STEEL).wall(PIER.map(p => p), -w - .8, 0, true); m.look(DECK).cap(PIER, 0); if (!near) return
  const each = (f: (x: number, z: number, u: readonly [number, number], n: number) => void, step: number) => { let n = 0; for (let i = 0; i < PIER.length; i++) { const a = PIER[i], b = PIER[(i + 1) % PIER.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]), c = Math.max(1, Math.round(L / step)); for (let k = 0; k < c; k++) f(a[0] + (b[0] - a[0]) * (k + .5) / c, a[1] + (b[1] - a[1]) * (k + .5) / c, [(b[0] - a[0]) / L, (b[1] - a[1]) / L], n++) } }
  for (let i = 0; i < PIER.length; i++) { const a = PIER[i], b = PIER[(i + 1) % PIER.length]; if (a[0] > 38 && b[0] > 38 && Math.abs(a[0] - b[0]) < .5) continue; const q = (p: readonly [number, number], y: number): V3 => [p[0] * .994, y, p[1] * .985]; m.look(RAIL); m.bar(q(a, 1.1), q(b, 1.1), .035, .035, 5); m.look({ tex: PATTERN.bars, col: 0xd9dbd8, rough: .5, pitch: .14, fill: .14 }, BUCKET.CUT); m.quad(q(a, .08), q(b, .08), q(b, 1.08), q(a, 1.08)); m.quad(q(b, .08), q(a, .08), q(a, 1.08), q(b, 1.08)) }
  each((x, z, [ux, uz], n) => { m.look(TYRE); const o = [uz * -1, ux]; for (let k = 0; k < 7; k++) { const a = k / 7 * 6.283, b = (k + 1) / 7 * 6.283, P = (t: number): V3 => [x * 1.004 + ux * Math.cos(t) * .42, -.75 + Math.sin(t) * .42, z * 1.012 + uz * Math.cos(t) * .42]; m.bar(P(a), P(b), .13, .13, 5) } void o; void n }, 3.4)
  // lamps, benches and beds with bushes before the statue. guess: which plants stand where
  for (const [x, z] of [[14, -8.4], [14, 8.4], [24, -8.6], [24, 8.4], [33, -8], [33, 8]]) { m.look({ col: 0x26282a, rough: .5 }).lathe(x, 0, z, [[.16, 0], [.16, .3], [.06, .5], [.05, 3.6]], 6); m.look({ col: 0xfff0d2, glow: 1, age: 0 }); egg(m, x, 3.8, z, .2, .22, .2, 6) }
  for (const [x, z, r, h] of [[-15, -5, 1.6, 1.7], [-15.5, 0, 1.4, 1.4], [-15, 5.5, 1.7, 1.9], [-12.4, -11, 1.3, 1.5], [-11, 11.6, 1.4, 1.6], [6, -11.5, 1.2, 1.3], [9.6, 11.4, 1.3, 1.4], [18.5, -9, 1.1, 1.2], [19, 9.3, 1.2, 1.2], [28.5, -8.8, 1.1, 1.1], [29, 8.7, 1, 1.2]] as const) { m.look(CARVED).box(x, 0, z, r * 1.7, .45, r * 1.7); m.look(LEAF); for (let k = 0; k < 4; k++) { const a = k * 1.9 + x, q = .38 * r; egg(m, x + Math.cos(a) * q, .5 + h * (.45 + .12 * (k % 2)), z + Math.sin(a) * q, r * .62, h * .55, r * .6, 7) } }
}
/** Launch of the ferry from Lumbini Park, tied up at the east end. guess: colours */
function boat(m: Mesher, near: boolean) {
  m.push().move(48.5, WATER - FLOOR, 2).turn(4); const H = [[-1.8, -6], [-1.9, 3], [-1.1, 6], [0, 7.2], [1.1, 6], [1.9, 3], [1.8, -6]] as const; m.look({ col: 0xe6e4dc, rough: .5, age: .4 }).prism(H, -.4, .9); m.look({ col: 0x2c6d9e, rough: .5 }).box(0, .9, -1, 3.5, .12, 9.6); m.look({ col: 0xe9e6dc, rough: .6, age: .3 }).box(0, 3, -1, 3.8, .12, 10); if (near) { m.look(RAIL); for (const z of [-5.6, -2.6, .4, 3.4]) for (const s of [-1.75, 1.75]) m.bar([s, .9, z], [s, 3.05, z], .04, .04, 5); m.look({ col: 0xc5552f, rough: .7 }); for (let i = 0; i < 6; i++) for (const s of [-.85, .85]) m.box(s, .95, -4.8 + i * 1.5, 1.3, .55, .5) } m.pop()
}
const all = (m: Mesher, y: number, f: () => void) => { m.push().move(0, FLOOR - y, 0); f(); m.pop() }, turned = (m: Mesher, h: number, f: () => void) => { m.push().move(0, h, 0).turn(HEAD - 180); f(); m.pop() }
const l: Landmark = { id: 'buddha-hussain-sagar', name: 'Buddha statue, Hussain Sagar', at: AT, r: 58, reach: 1100, closeReach: 260,
  far: (m, _, y) => all(m, y, () => { pier(m, false); plinth(m, false); turned(m, PLINTH + LOTUS, () => buddha(m, false)); boat(m, false) }),
  near: (m, _, y) => all(m, y, () => { pier(m, true); plinth(m, true); boat(m, true) }), parts: [(m, _, y) => all(m, y, () => turned(m, PLINTH + LOTUS, () => buddha(m, true)))],
  close: (m, _, y) => all(m, y, () => carving(m)),
  solids(s) { const R = ring(8.6); R.forEach((a, i) => { const b = R[(i + 1) % 4]; s.addWall(AT[0] + a[0], AT[1] + a[1], AT[0] + b[0], AT[1] + b[1], FLOOR - .5, FLOOR + 26) }); PIER.forEach((a, i) => { const b = PIER[(i + 1) % PIER.length]; s.addWall(AT[0] + a[0], AT[1] + a[1], AT[0] + b[0], AT[1] + b[1], WATER - 1, FLOOR + 1.1) }) } }
export default l
