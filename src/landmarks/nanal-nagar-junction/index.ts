// The round island at Nanal Nagar between Tolichowki, Mehdipatnam and Langar Houz: a low wall of dark stone, a lawn, a ring of royal palms with clipped bushes (pipeline/langar-houz/streets.json) and in the middle people in gold round a column that
// ends in an open hand. Sizes: Mapillary 879589342899226 (23 July 2020), 33 m away, and 364272811668896 (23 November 2014), 31 m; +-.4 m. Facts: docs/research/landmarks/nanal-nagar-junction.json
// guess: how many people stand on the side that no photo shows, the hand's colour today, the size of the island (from the ring of the map).
import type { Landmark, Part } from '../index.ts'
import type { Mesher } from '../../core/mesh.ts'
import { TEX } from '../../core/texindex.ts'
const GOLD = { tex: TEX.plaster_clean, col: 0xc59a35, rough: .42, metal: .35, age: .35 }, RED = { tex: TEX.granite_clad, col: 0x5c2f2b, rough: .55, age: .3 }, CREAM = { tex: TEX.plaster_clean, col: 0xd2ab63, rough: .85, age: .5 }, STONE = { tex: TEX.stone_rubble, col: 0x55534f, rough: .92, age: .6, bump: .8 }
/** Island: wall 10.3 m from the middle, .45 m high. */
const R = 10.3, HIGH = .45, FEET = 1.6
type V = [number, number, number]
const eight = (m: Mesher, r: number, y0: number, y1: number, to = r) => { m.lathe(0, 0, 0, [[r, y0], [to, y1], [.02, y1]], 8) }
/** Someone in a long robe or sari, 2.7 m high: cloth in folds, shoulders, arms before the body, head. */
function person(m: Mesher, k: number, fine: boolean) {
  const n = fine ? 14 : 6, tall = 2.62 + .16 * ((k * 7) % 3) / 2, y = (t: number) => FEET + t * tall, woman = k % 2 === 0
  const prof: [number, number][] = woman ? [[.44, .0], [.4, .12], [.33, .38], [.28, .56], [.33, .72], [.31, .79], [.12, .845], [.1, .86]] : [[.36, .0], [.35, .2], [.31, .45], [.3, .6], [.37, .76], [.34, .81], [.12, .85], [.11, .865]]
  m.lathe(0, 0, 0, prof.map(([r, t]) => [r, y(t)]), n)
  if (fine) for (let i = 0; i < 9; i++) { const a = -1.25 + i * .31; m.bar([Math.sin(a) * .41, y(.01), Math.cos(a) * .41], [Math.sin(a) * .29, y(.56), Math.cos(a) * .29], .045, .02, 4) }      // folds of the cloth
  m.lathe(0, 0, .02, [[.02, y(.855)], [.13, y(.88)], [.155, y(.925)], [.13, y(.975)], [.02, y(1)]], fine ? 12 : 6)
  if (!fine) return
  if (woman) m.lathe(0, 0, -.13, [[.02, y(.88)], [.1, y(.91)], [.02, y(.95)]], 8).bar([-.32, y(.8), .1], [.22, y(.45), .3], .06, .045, 5); else m.lathe(0, 0, .02, [[.165, y(.945)], [.2, y(.965)], [.17, y(1)], [.02, y(1.03)]], 12)      // knot of hair and the end of the sari; a turban
  for (const s of [-1, 1]) { const e: V = [s * .42, y(.6), .1], h: V = woman ? [s * .1, y(.66), .38] : s < 0 ? [-.3, y(.5), .42] : [.36, y(.46), .2]; m.bar([s * .34, y(.785), 0], e, .095, .075, 7).bar(e, h, .075, .05, 7).lathe(h[0], h[1] - .05, h[2], [[.01, 0], [.065, .05], [.01, .1]], 6) }
}
/** An open hand on its wrist, fingers up and to the west: 2.7 m from the wrist to the finger tips. */
function hand(m: Mesher, y: number, fine: boolean) {
  const n = fine ? 10 : 5, chain = (p: V[], r: number[]) => { for (let i = 0; i + 1 < p.length; i++) m.bar(p[i], p[i + 1], r[i], r[i + 1], n, i + 2 === p.length) }
  m.lathe(0, y - .6, 0, [[.62, 0], [.5, .4], [.42, .9], [.4, 1.2]], fine ? 14 : 7)
  for (let i = 0; i < 4; i++) { const z = -.42 + i * .28, l = [.92, 1.06, 1, .8][i]; chain([[.05, y + .45, z * .75], [-.42, y + 1.02, z], [-.42 - .42 * l, y + 1.02 + .5 * l, z * 1.12], [-.42 - .66 * l, y + 1.02 + .98 * l, z * 1.15], [-.42 - .7 * l, y + 1.02 + 1.32 * l, z * 1.12]], [.24, .2, .15, .125, .07]) }
  chain([[.15, y + .5, .3], [.42, y + .95, .5], [.5, y + 1.35, .56], [.42, y + 1.72, .5]], [.24, .19, .15, .07])
}
const group = (fine: boolean): Part => m => {
  m.look(CREAM); eight(m, 2, -.5, .72); m.look(RED); eight(m, 1.95, .72, .8); eight(m, 1.6, .8, 1.05, 1.5); eight(m, 1.32, 1.05, 1.42); eight(m, 1.55, 1.42, FEET)
  m.look({ ...GOLD, col: 0x9a7a35, metal: .2 }).lathe(0, 0, 0, [[.75, FEET], [.6, 3.2], [.56, 4.6]], fine ? 12 : 6); m.look(GOLD); for (let k = 0; k < 5; k++) { m.push().turn(270 - k * 72).move(0, 0, .72); person(m, k, fine); m.pop() } hand(m, 4.7, fine)
}
const wall = (fine: boolean): Part => (m, ctx, y) => { const n = fine ? 44 : 14, p = Array.from({ length: n + 1 }, (_, i) => { const a = i / n * Math.PI * 2; return [Math.cos(a), Math.sin(a)] as const }), at = (i: number, r: number): V => [p[i][0] * r, ctx.ground.base(AT[0] + p[i][0] * (R + .5), AT[1] + p[i][1] * (R + .5)) - y, p[i][1] * r]
  m.look(STONE); for (let i = 0; i < n; i++) { const a = at(i, R), b = at(i + 1, R), c = at(i, R - .4), d = at(i + 1, R - .4), up = (q: V, h: number): V => [q[0], q[1] + h, q[2]]; m.quad(up(b, -.4), up(a, -.4), up(a, HIGH), up(b, HIGH)).quad(up(b, HIGH), up(a, HIGH), up(c, HIGH), up(d, HIGH)); if (fine) m.quad(up(c, -.3), up(d, -.3), up(d, HIGH), up(c, HIGH)) } }
/** Two of the grey animals of stone on the lawn: body, legs, neck and head. */
const beasts: Part = (m, ctx, y) => { for (const [dx, dz, h] of [[4.6, 3.4, 200], [1.2, 6.2, 250]] as const) { m.push().move(dx, ctx.ground.base(AT[0] + dx, AT[1] + dz) - y, dz).turn(h).look({ tex: TEX.concrete, col: 0x807b72, rough: .9, age: .5 }); m.bar([0, .62, .5], [0, .66, -.45], .23, .21, 9, true).bar([0, .74, -.42], [0, 1, -.72], .13, .1, 8).bar([0, 1.02, -.66], [0, .9, -.98], .12, .07, 8, true); for (const [x, z] of [[-.13, .4], [.13, .4], [-.12, -.36], [.12, -.36]]) m.bar([x, -.1, z], [x, .6, z], .05, .07, 6); m.pop() } }
const AT = [4755.2, 4649.2] as const
const island: Landmark = { id: 'nanal-nagar-junction', name: 'Nanal Nagar junction', at: [AT[0], AT[1]], r: 11, reach: 200, near: group(true), parts: [wall(true), beasts], far: (m, ctx, y) => { group(false)(m, ctx, y); wall(false)(m, ctx, y) },
  solids: (s, ctx) => { const y = ctx.ground.base(AT[0], AT[1]); s.addCircle?.(AT[0], AT[1], 2.1, y - 1, y + 5); for (let i = 0; i < 20; i++) { const a = i / 20 * Math.PI * 2, b = (i + 1) / 20 * Math.PI * 2; s.addWall(AT[0] + Math.cos(a) * R, AT[1] + Math.sin(a) * R, AT[0] + Math.cos(b) * R, AT[1] + Math.sin(b) * R, y - 1, y + HIGH) } } }
export default island
