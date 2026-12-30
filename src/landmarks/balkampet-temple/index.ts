import type { Landmark } from '../index.ts'
import type { Mesher, V3 } from '../../core/mesh.ts'
import { TEX } from '../../core/texindex.ts'
import { gopuram, gopuramFar } from '../gopuram.ts'
/**
 * Balkampet Yellamma Temple at the corner of Balkampet Road and BK Guda Road: the peach hall with two ledges full of painted figures along BK Guda Road, the prayer hall behind it with its small tower over the well in which the goddess stands,
 * the large seated figure on a turquoise block at the corner, roofs of dark sheet iron along Balkampet Road, stalls with garlands under tarpaulins. Seen on Mapillary photos of 9 and 11 February 2020 and 7 February 2021 (136011695236306,
 * 1123944271417684, 1056822398179865, 309139354127669, 939321676843832, CC BY-SA 4.0, looked at only). Measures and guesses: docs/research/landmarks/balkampet-temple.json.
 * Frames: x to the right of who looks at a front, +z towards the looker.
 */
const AT = [7012, -1048] as const
interface F { x: number; z: number; a: number }
/** Middle of the hall's front on BK Guda Road (faces south), of the prayer hall's front on Balkampet Road (faces east), the figure at the corner. Ground plans: OpenStreetMap ways 357098461 and 357098339. */
const HALL: F & { w: number; d: number; h: number } = { x: 7008, z: -1030.7, a: 16.6, w: 28, d: 8.6, h: 9.2 }, PRAYER: F & { w: number; d: number; h: number } = { x: 7027.7, z: -1054.2, a: -73, w: 18.3, d: 26.2, h: 5.2 }, FIGURE: F = { x: 7029.3, z: -1037.6, a: -18 }
const paint = (col: number, rough = .65) => ({ tex: TEX.plaster_clean, col, rough, age: .35 }), PEACH = 0xe3ad86, LILAC = 0x9b8fc4, TEAL = 0x3fa58c, PURPLE = 0x7a62a8, GOLD = 0xc99b3c, RED = 0xb23a30, SKIN = 0xd9a878, dark = { col: 0x2a2622, rough: .8 }, iron = { tex: TEX.corrugated, col: 0x4c4642, rough: .7, metal: .15, age: .7 }
const at = (f: F, m: Mesher, g: () => void) => { m.push().move(f.x - AT[0], 0, f.z - AT[1]).turn(f.a); g(); m.pop() }
const place = (f: F, x: number, z: number): [number, number] => { const a = f.a * Math.PI / 180, c = Math.cos(a), s = Math.sin(a); return [f.x + c * x - s * z, f.z + s * x + c * z] }
/** One figure of the ledges, a metre high, without a face: each has another colour, some hold an arm up. */
function doll(m: Mesher, x: number, y: number, z: number, i: number) {
  const C = [TEAL, PURPLE, GOLD, 0x4d86b8, RED, 0x5fae7a, LILAC], k = .85 + (i * 7 % 5) * .06; m.look(paint(C[i % 7])).lathe(x, y, z, [[.2 * k, 0], [.17 * k, .3 * k], [.1 * k, .5 * k], [.15 * k, .7 * k], [.05 * k, .78 * k]], 7); m.look(paint(i % 3 ? SKIN : 0x5b86a8)).lathe(x, y + .76 * k, z, [[.04, 0], [.085 * k, .08 * k], [.06 * k, .19 * k]], 7); m.look(paint(GOLD, .4)).lathe(x, y + .92 * k, z, [[.09 * k, 0], [.05 * k, .1 * k], [.01, .2 * k]], 6)
  m.look(paint(C[(i + 3) % 7])); if (i % 4 === 1) m.bar([x + .12, y + .62 * k, z], [x + .26, y + .92 * k, z + .05], .035, .03, 4); if (i % 4 !== 2) m.bar([x - .12, y + .62 * k, z], [x - .24, y + .4 * k, z + .08], .035, .03, 4)
}
/** A ledge on brackets with bands of colour and the row of figures on it: from x0 to x1, its top at y. */
function ledge(m: Mesher, x0: number, x1: number, y: number, z: number, n0: number, fine: boolean) {
  const L = x1 - x0, c = (x0 + x1) / 2; m.look(paint(PEACH)).box(c, y - .55, z + .45, L, .3, .9, ''); [[LILAC, .1], [0x5f9fc2, .08], [0xd8c25c, .1], [TEAL, .05]].reduce((h, [col, t]) => { m.look(paint(col)).box(c, h, z + .5, L + .04, t, 1, h > y - .06 ? '' : 'n'); return h + t }, y - .33)
  m.look(paint(TEAL)).box(c, y, z + .12, L, .12, .24, 'b'); if (!fine) { m.look(paint(0x6f8fa0)).box(c, y, z + .55, L, .75, .3, 'b'); return } for (let i = 0, n = Math.round(L / .62); i < n; i++) doll(m, x0 + (i + .5) * L / n, y, z + .62, i * 5 + n0 + (i % 3))
}
function hall(m: Mesher, fine: boolean) {
  const { w, d, h } = HALL, x = w / 2; m.look(paint(PEACH)).box(0, -1, -d / 2 - 1.2, w, h + 1, d - 2.4, 'b'); m.box(0, 3.35, -.6, w, h - 3.35, 1.2, 'n'); m.look(dark).box(0, 0, -1.21, w - .4, 3.3, .05, 'nb')
  m.look(paint(PEACH)); for (let i = 0; i < 7; i++) m.box(-x + .4 + i * (w - .8) / 6, -1, -.4, .6, 4.4, .8, 'bt'); ledge(m, -x, x, 4.1, 0, 0, fine); ledge(m, -x, x, 7.9, 0, 4, fine)
  m.look(paint(0xd79f7a)).box(0, h, -d / 2, w + .3, .16, d + .3); m.look(paint(PEACH)).box(0, h + .16, -d / 2, w, .7, .2, 'b'); if (!fine) return
  for (let i = 0; i < 6; i++) { const u = -x + 2.6 + i * 4.6; m.look(dark).box(u, 5.9, .01, 1.7, .9, .05, 'n'); m.look({ col: 0xb8bcbd, rough: .5, metal: .4 }); for (let k = 0; k < 5; k++) m.box(u - .7 + k * .35, 5.9, .05, .03, .9, .03, 'n'); if (i % 3 === 1) { m.look({ col: 0xd8d8d2, rough: .6 }).box(u + 2, 5.7, .3, .9, .65, .5, ''); m.look(dark).box(u + 2, 5.8, .56, .55, .45, .02, 'n') } }
}
const TOWER = { w: 5.2, d: 4.2, storeys: 2, base: .5, high: 4.2, dome: true, wall: 0xd9b48c, trim: GOLD }
function prayer(m: Mesher, fine: boolean) {
  const { w, d, h } = PRAYER; m.look(paint(PEACH)).box(0, -1, -d / 2, w, h + 1, d, 'b'); m.look(paint(LILAC)).box(0, h, -d / 2, w + .5, .2, d + .5, ''); m.look(paint(TEAL)).box(0, h + .2, -d / 2, w + .2, .16, d + .2, 'b'); ledge(m, -w / 2, w / 2, 4.4, 0, 2, false); m.push().move(-1, h + .3, -5); if (fine) gopuram(m, TOWER); else gopuramFar(m, TOWER); m.pop(); if (!fine) return
  for (let i = 0; i < 5; i++) { const x = -w / 2 + 2 + i * 3.6; m.look(dark).box(x, .1, .02, i === 2 ? 2.8 : 2.2, i === 2 ? 2.9 : 2.4, .05, 'nb'); m.look(paint(i % 2 ? TEAL : LILAC)); for (const s of [-1, 1]) m.box(x + s * (i === 2 ? 1.55 : 1.25), -.5, .1, .26, 3.6, .3, 'b') }
}
/** Roofs of dark sheet along Balkampet Road, one above and behind the other, on thin posts; the one over the queue leans to the street. */
const ROOFS = [[-9.6, 1.4, .3, 4.6, 3.5, 3.05], [1, 9.2, .3, 5.6, 3.9, 3.3]] as const
function roofs(m: Mesher, fine: boolean) {
  for (const [x0, x1, z0, z1, h0, h1] of ROOFS) { const P = (x: number, z: number, o = 0): V3 => [x, h0 + (h1 - h0) * (z - z0) / (z1 - z0) + o, z]; m.look(iron).quad(P(x0, z1), P(x1, z1), P(x1, z0), P(x0, z0)); m.look({ ...iron, col: 0x2f2b29 }).quad(P(x0, z0, -.04), P(x1, z0, -.04), P(x1, z1, -.04), P(x0, z1, -.04)); m.look({ col: 0x4a4440, rough: .7, metal: .3, age: .5 })
    const n = Math.round((x1 - x0) / 2.7); for (let i = 0; i <= n; i++) { const x = x0 + .2 + (x1 - x0 - .4) * i / n; m.bar([x, -.8, z1 - .3], P(x, z1 - .3), .045, .045, 6); if (!fine) continue; m.bar(P(x, z0, -.1), P(x, z1, -.1), .03, .03, 4); m.bar(P(x, z0, -.5), P(x, z1, -.12), .02, .02, 4) } if (fine) m.bar(P(x0, z1, -.06), P(x1, z1, -.06), .035, .035, 5) }
  if (fine) { m.look({ col: 0xeceae2, rough: .5 }).box(5.2, 2.75, 5.45, 1.7, .5, .04, ''); m.look({ col: 0x8e2f2a, rough: .5 }); for (const [x, y, w] of [[4.9, 3.02, .8], [5.75, 3.02, .4], [5.2, 2.85, 1.2]] as const) m.box(x, y, 5.48, w, .09, .01, 'n') }
}
/** The goddess, seated, 3.8 m high: red cloth with gold drops, green blouse, crown; on a pink lotus and a turquoise block that stands over the stalls. Without a face. */
function figure(m: Mesher, fine: boolean) {
  m.look(paint(0x8f7a6a)).box(0, -.8, 0, 3, 2.7, 3, 'b'); m.look(paint(TEAL)).box(0, 1.9, 0, 4, .22, 3.6, ''); m.box(0, 2.12, 0, 3.3, .28, 3, 'b'); m.look(paint(0x7fc7a8)).box(0, 2.4, 0, 2.9, .12, 2.6, 'b')
  m.look(paint(0xd98aa6)).lathe(0, 2.5, 0, [[1.25, 0], [1.1, .3], [.85, .5], [.8, .75], [1, .95], [.2, 1.1]], fine ? 16 : 8)
  const y = 3.5; m.look(paint(RED)).lathe(0, y - .1, -.1, [[.85, 0], [.95, .3], [.7, .62], [.4, .8]], fine ? 14 : 8); for (const s of [-1, 1]) { m.bar([s * .3, y + .32, .1], [s * .52, y + .3, .95], .3, .25, 8); m.bar([s * .52, y + .3, .95], [s * .45, y - .85, 1.02], .25, .17, 8) }
  m.look(paint(0x3f9a72)).lathe(0, y + .7, 0, [[.36, 0], [.42, .3], [.46, .62], [.14, .8]], fine ? 12 : 7); m.look(paint(SKIN)).lathe(0, y + 1.45, 0, [[.12, 0], [.13, .12], [.25, .28], [.26, .48], [.1, .66]], 10); m.look(paint(GOLD, .4)).lathe(0, y + 1.95, 0, [[.3, 0], [.33, .1], [.22, .34], [.16, .5], [.03, .78]], 10); if (!fine) return
  m.look(paint(GOLD, .4)); for (let i = 0; i < 26; i++) { const a = i * 2.4, r = .93 - (i % 4) * .08, h = y + .05 + (i % 4) * .17, x = Math.cos(a) * r, z = Math.sin(a) * r - .1; m.lathe(x, h, z, [[.01, 0], [.05, .05], [.01, .11]], 5) } m.lathe(0, y + 1.32, 0, [[.36, 0], [.38, .06], [.2, .12]], 12); m.lathe(0, 2.48, 0, [[1.3, 0], [1.3, .1], [1.2, .14]], 16)
  for (const s of [-1, 1]) for (const [ex, ey, hx, hy] of [[.72, .95, .62, 1.62], [.66, .8, .5, .72]] as const) { m.look(paint(SKIN)); m.bar([s * .42, y + 1.3, 0], [s * ex, y + ey, .25], .1, .08, 6); m.bar([s * ex, y + ey, .25], [s * hx, y + hy, .5], .08, .06, 6) }
  m.look({ col: 0x3f8f5a, rough: .5 }); m.bar([.62, y - .4, .52], [.64, y + 2.3, .5], .05, .05, 6); m.look(paint(GOLD, .4)); m.bar([-.62, y + 1.5, .52], [-.62, y + 2.4, .5], .025, .025, 5); for (const x of [-.18, 0, .18]) m.bar([-.62 + x * .6, y + 2.3, .5], [-.62 + x, y + 2.72, .5], .02, .01, 4)
}
/** Stalls before the hall: tables with garlands, coconuts and cloth below tarpaulins on poles. [middle, width, colour of the roof, height] */
const STALLS = [[-12.4, 3, 0x2f62ad, 2.5], [-9, 3.4, 0x8a8f93, 2.6], [-5.4, 3.2, 0x2c2f38, 2.7], [-2, 3.2, 0xc7a23a, 2.6], [1.6, 3.4, 0x8a8f93, 2.7], [5.6, 4, 0xe6e6e2, 2.8], [10, 3.8, 0x2f62ad, 2.6], [13, 2, 0x8f3b34, 2.4]] as const, OUT = 2.5
function stalls(m: Mesher, fine: boolean) {
  STALLS.forEach(([x, w, col, h], i) => { const a = x - w / 2, b = x + w / 2, sag = .16; m.look({ col, rough: .8, age: .5 }); const T = (u: number, z: number, o: number): V3 => [a + (b - a) * u, h - z * .22 - Math.sin(Math.PI * u) * sag + o, z]; for (let k = 0; k < 4; k++) { const u = k / 4, v = (k + 1) / 4; m.quad(T(u, OUT, 0), T(v, OUT, 0), T(v, -.3, 0), T(u, -.3, 0)); if (fine) m.quad(T(v, OUT, -.02), T(u, OUT, -.02), T(u, -.3, -.02), T(v, -.3, -.02)) }
    m.look({ col: 0x7a5d3f, rough: .9 }); for (const q of [a + .1, b - .1]) m.bar([q, -.6, OUT - .1], [q, h - .55, OUT - .1], .035, .03, 5); m.look({ tex: TEX.plywood, col: 0x8a6a48, rough: .9 }).box(x, .62, 1.5, w - .5, .07, 1.3, ''); if (!fine) return; for (const q of [a + .4, b - .4]) for (const z of [1, 2]) m.box(q, -.6, z, .07, 1.22, .07, 'bt')
    // garlands of marigold and jasmine, coconuts, small pots, cloth
    for (let k = 0, n = Math.round(w / .24); k < n; k++) { const q = a + .3 + (w - .6) * k / (n - 1), l = .55 + (k * 7 + i) % 4 * .14; m.look({ col: [0xe9a21f, 0xf2c417, 0xd9571f, 0xf0ead8, 0xc22f3a][(k + i) % 5], rough: .9 }).bar([q, h - .72, OUT - .22 - (k % 2) * .25], [q, h - .72 - l, OUT - .22 - (k % 2) * .25], .05, .05, 5) }
    for (let k = 0; k < 9; k++) { const q = a + .5 + (w - 1) * (k % 5) / 4, z = 1.1 + (k > 4 ? .5 : 0); if ((k + i) % 3) m.look({ col: 0x6b4a2e, rough: .95 }).lathe(q, .69, z, [[.02, 0], [.1, .07], [.09, .14], [.02, .19]], 6); else m.look({ col: [0xc22f3a, 0xe0b021, 0x3f8f5a][k % 3], rough: .8 }).box(q, .69, z, .3, .12, .24, 'b') } })
}
const landmark: Landmark = {
  id: 'balkampet-temple', name: 'Balkampet Yellamma Temple', at: [...AT], r: 34, reach: 240, closeReach: 90,
  far: m => { at(HALL, m, () => { hall(m, false); stalls(m, false) }); at(PRAYER, m, () => { prayer(m, false); roofs(m, false) }); at(FIGURE, m, () => figure(m, false)) },
  near: m => { at(HALL, m, () => hall(m, true)) }, parts: [m => at(PRAYER, m, () => { prayer(m, true); roofs(m, true) }), m => at(FIGURE, m, () => figure(m, true)), m => at(HALL, m, () => stalls(m, true))],
  solids(s, _, y) {
    const box = (f: F, x0: number, x1: number, z0: number, z1: number, h: number) => { const c = ([[x0, z1], [x1, z1], [x1, z0], [x0, z0]] as const).map(p => place(f, ...p)); c.forEach((p, i) => s.addWall(...p, ...c[(i + 1) % 4], y - 1, y + h)) }
    box(HALL, -HALL.w / 2, HALL.w / 2, -HALL.d, 0, HALL.h); box(PRAYER, -PRAYER.w / 2, PRAYER.w / 2, -PRAYER.d, 0, PRAYER.h); box(FIGURE, -1.5, 1.5, -1.5, 1.5, 6)
    for (const [x, w] of STALLS) box(HALL, x - w / 2 + .1, x + w / 2 - .1, .8, OUT - .1, 1.6); for (const [x0, x1, , z1] of ROOFS) { const n = Math.round((x1 - x0) / 2.7); for (let i = 0; i <= n; i++) s.addCircle(...place(PRAYER, x0 + .2 + (x1 - x0 - .4) * i / n, z1 - .3), .1, y - 1, y + 3) }
  },
}
export default landmark
