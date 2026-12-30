// Statue of Dr. B. R. Ambedkar beside NTR Marg, unveiled on 14 April 2023: 38.1 m of bronze plates on a round building of 15.2 m, the right arm pointing, a book held to the chest with the left one. Circle: OpenStreetMap way 1177236843.
// Building, steps and pool: photos of the day of the unveiling (Wikimedia Commons, 125 feet Ambedkar Statue, CC BY-SA 4.0, looked at only) against the statue's height, +-7 %. guess: the back, folds of the suit, what stands between the columns.
// Facts: docs/research/landmarks/ambedkar-statue.json
import type { Landmark } from '../index.ts'
import { GLASS, type Look, type Mesher, type V3 } from '../../core/mesh.ts'
import { TEX } from '../../core/texindex.ts'
import { egg, figure, tube, type Ring } from '../figure.ts'

export const AT: [number, number] = [8965.9, 2737.6], HEAD = 9, R = 26.7, TERRACE = 10.6, FEET = 15.2
const SKIN: Look = { col: 0x6d5a48, rough: .42, metal: .45, age: .2, glow: .24 }, LINE: Look = { ...SKIN, col: 0x4f4134 }, SAND: Look = { tex: TEX.plaster_clean, col: 0xd3c2a6, rough: .8, age: .3, glow: .14 }, RED: Look = { tex: TEX.granite_clad, col: 0x9c5a44, rough: .6, age: .2 }, PAVE: Look = { tex: TEX.granite_clad, col: 0xb9b4ab, rough: .7, age: .3 }, DARK: Look = { tex: TEX.granite_clad, col: 0x5d5a57, rough: .6, age: .2 }, LAWN: Look = { tex: TEX.lawn, col: 0x5f7f3a, rough: .95 }

function man(m: Mesher, fine: boolean) {
  const k = 38.1 / 1.84, r = (x: number, y: number, z: number, a: number, b: number): Ring => [x * k, y * k, z * k, a * k, b * k], n = fine ? 32 : 10, T = (R: Ring[], c = n, f?: readonly [number, number]) => tube(m, R, c, fine ? f : undefined)
  figure(m, SKIN, k, { wear: 'trousers', hat: 'bald', right: [.3, 1.66, .5], left: [-.02, 1.2, .23] }, fine ? 28 : false)
  m.look(SKIN)      // the open jacket of a suit, its hem at the hips, over a waistcoat; hair combed back round a high brow
  T([r(0, .74, -.01, .205, .15), r(0, .78, -.01, .212, .155), r(0, .95, -.005, .202, .15), r(0, 1.09, 0, .188, .142), r(0, 1.22, .005, .2, .146), r(0, 1.33, .005, .22, .15), r(0, 1.41, 0, .222, .13), r(0, 1.462, -.01, .15, .1), r(0, 1.49, -.012, .09, .082)])
  T([r(0, 1.6, -.045, .078, .07), r(0, 1.67, -.03, .094, .102), r(0, 1.72, -.022, .093, .104), r(0, 1.765, -.02, .07, .08), r(0, 1.79, -.02, .03, .034)])
  if (!fine) return
  const Q = (a: V3, b: V3, c: V3, d: V3) => m.quad([a[0] * k, a[1] * k, a[2] * k], [b[0] * k, b[1] * k, b[2] * k], [c[0] * k, c[1] * k, c[2] * k], [d[0] * k, d[1] * k, d[2] * k]), B = (a: V3, b: V3, p: number, q = p) => m.bar([a[0] * k, a[1] * k, a[2] * k], [b[0] * k, b[1] * k, b[2] * k], p * k, q * k, 8, true)
  m.look(LINE); Q([-.05, .8, .146], [.05, .8, .146], [.012, 1.12, .15], [-.012, 1.12, .15])      // the gap below the button, shirt and tie above it
  m.look({ ...SKIN, col: 0x84705a }); Q([-.012, 1.14, .153], [.012, 1.14, .153], [.055, 1.46, .115], [-.055, 1.46, .115]); m.look(LINE); Q([-.014, 1.16, .16], [.014, 1.16, .16], [.02, 1.43, .142], [-.02, 1.43, .142]); m.box(0, 1.43 * k, .118 * k, .045 * k, .035 * k, .03 * k, '')
  m.look(SKIN); for (const s of [-1, 1]) { const a: V3[] = [[s * .008, 1.13, .16], [s * .105, 1.3, .152], [s * .118, 1.37, .138], [s * .062, 1.47, .1]]; s > 0 ? Q(a[0], a[1], a[2], a[3]) : Q(a[3], a[2], a[1], a[0]); B([s * .105, 1.3, .148], [s * .075, 1.325, .152], .006); B([s * .07, .8, .142], [s * .012, 1.12, .155], .006); m.box(s * .13 * k, .98 * k, .125 * k, .09 * k, .012 * k, .03 * k, '') } for (const y of [1.02, 1.1]) egg(m, .012 * k, y * k, .156 * k, .009 * k, .009 * k, .006 * k, 8)
  // spectacles
  m.look({ col: 0x2a2320, rough: .4, metal: .5 }); for (const s of [-1, 1]) { let a: V3 | null = null; for (let i = 0; i <= 14; i++) { const t = i / 14 * Math.PI * 2, b: V3 = [s * .034 + Math.cos(t) * .026, 1.668 + Math.sin(t) * .021, .106 - Math.abs(Math.cos(t) * .5 * s + .5) * .012]; if (a) B(a, b, .0035); a = b } B([s * .06, 1.67, .098], [s * .08, 1.672, .01], .003) } B([-.009, 1.67, .108], [.009, 1.67, .108], .003)
  m.look(SKIN); egg(m, 0, 1.592 * k, .1 * k, .026 * k, .006 * k, .012 * k, 10); egg(m, 0, 1.55 * k, .075 * k, .035 * k, .022 * k, .03 * k, 10)
  // the book of the Constitution in the bend of the left arm
  m.push().move(.1 * k, 1.27 * k, .2 * k).turn(-14).tilt(-8); m.look({ ...SKIN, col: 0x7c5a3c }).box(0, -.085 * k, 0, .15 * k, .2 * k, .035 * k, ''); m.look({ ...SKIN, col: 0xa8946f }).box(.004 * k, -.08 * k, .002 * k, .148 * k, .19 * k, .026 * k, ''); m.pop()
}
/** Two storeys of columns round a dark hall, a parapet, and the drum that narrows up to the feet. */
function hall(m: Mesher, near: boolean) {
  const n = near ? 72 : 28, L = (p: [number, number][], l: Look) => m.look(l).lathe(0, 0, 0, p, n); L([[R + .8, -1.2], [R + .8, .5], [R + .3, .5], [R + .3, .9], [R - 3.4, .9]], PAVE); m.glass(...GLASS.bronze, .5, 3); m.lathe(0, 0, 0, [[R - 3.6, .9], [R - 3.6, 8.6]], n)
  L([[R - 3.6, 8.4], [R - .3, 8.4], [R - .3, 8.7], [R, 8.8], [R, 9.7], [R + .55, 9.9], [R + .55, 10.2], [R + .1, 10.3], [R + .1, 11.3], [R - .3, 11.3], [R - .3, TERRACE], [12, TERRACE]], SAND)
  L([[12.2, TERRACE - .1], [12, TERRACE + .5], [10.6, TERRACE + .9], [10.1, TERRACE + 1.8], [8.7, FEET - .5], [8.9, FEET - .4], [8.9, FEET], [0, FEET]], { ...SAND, col: 0xc49a4c, metal: .2 })
  const c = 36; for (let i = 0; i < c; i++) { const a = (i + .5) / c * Math.PI * 2, x = Math.cos(a) * (R - .9), z = Math.sin(a) * (R - .9); m.look(SAND); if (near) m.lathe(x, 0, z, [[.75, .9], [.75, 1.5], [.55, 1.6], [.5, 7.4], [.62, 7.5], [.8, 8], [.8, 8.4]], 10); else m.bar([x, .9, z], [x, 8.4, z], .55, .55, 4) }
  if (near) { m.look({ ...SAND, col: 0xbfae93 }); for (let i = 0; i < 72; i++) { const a = i / 72 * Math.PI * 2; m.push().turn(i * 5).move(0, 0, R + .02); m.box(0, 9, 0, .9, .5, .1, 'bn'); m.pop(); void a } }
}
/** Steps, the long pool and the paving down to the road; looks along +z. */
function court(m: Mesher, near: boolean) {
  m.look(RED); for (let i = 0; i < 5; i++) m.box(0, -.6, R + .5 + (5 - i) * .7, 17 - i * .4, .6 + .18 * (i + 1), 1.4, 'b'); m.look(PAVE).box(0, -.6, R + 24, 24, .66, 40); if (!near) return
  m.look(DARK); for (let i = 0; i < 9; i++) for (const s of [-1, 1]) m.box(s * 8.7, .065, R + 7 + i * 4.2, 5, .012, 2, 'bnsew'); m.look(PAVE); for (const s of [-1, 1]) m.box(s * 4.6, .05, R + 23, .5, .45, 30); m.box(0, .05, R + 8, 9.7, .45, .5); m.box(0, .05, R + 38, 9.7, .45, .5); m.look({ col: 0x4fa3a0, rough: .08, age: 0 }); m.quad([-4.4, .36, R + 37.8], [4.4, .36, R + 37.8], [4.4, .36, R + 8.2], [-4.4, .36, R + 8.2])
  m.look({ col: 0xe7f2f4, rough: .3, glow: .15 }); for (let i = 0; i < 7; i++) m.lathe(0, .36, R + 11 + i * 4, [[.12, 0], [.05, .8], [.16, 1.3], [0, 1.5]], 6)
}
const go = (m: Mesher, f: () => void, h = 0) => { m.push().move(0, h, 0).turn(HEAD - 180); f(); m.pop() }
const l: Landmark = { id: 'ambedkar-statue', name: 'Dr. B. R. Ambedkar statue', at: AT, r: 78, reach: 900, closeReach: 260,
  far: m => { hall(m, false); go(m, () => court(m, false)); go(m, () => man(m, false), FEET) }, near: m => { hall(m, true); go(m, () => court(m, true)) }, parts: [m => go(m, () => man(m, true), FEET)],
  solids(s, _, y) { const n = 20; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, b = (i + 1) / n * Math.PI * 2; s.addWall(AT[0] + Math.cos(a) * R, AT[1] + Math.sin(a) * R, AT[0] + Math.cos(b) * R, AT[1] + Math.sin(b) * R, y - 1, y + 11) } const t = (180 - HEAD) * Math.PI / 180, P = (x: number, z: number) => [AT[0] + x * Math.cos(t) + z * Math.sin(t), AT[1] - x * Math.sin(t) + z * Math.cos(t)], C = [P(-4.8, R + 7.8), P(4.8, R + 7.8), P(4.8, R + 38.2), P(-4.8, R + 38.2)]; C.forEach((a, i) => { const b = C[(i + 1) % 4]; s.addWall(a[0], a[1], b[0], b[1], y - 1, y + .6) }) } }
export default l
