// The wedding hall with the front of a palace at pier 243 of the expressway, Upperpally. Its name was not found.
// Front read off four Mapillary photos (13 June 2020 and 27 January 2025, CC BY-SA 4.0, looked at only): cream plaster, a high middle with a round gable, two corner pavilions with broken gables and urns, gilded bands, half-round windows, white gates. Outline: the open height map of 2023. Facts: docs/research/landmarks/palace-hall.json
// guess: the other sides, the ground floor behind the fence, depths of the relief.
import type { Landmark } from '../index.ts'
import { BUCKET, PATTERN, type Mesher, type V3 } from '../../core/mesh.ts'
import type { Ctx } from '../../core/types.ts'
import { TEX } from '../../core/texindex.ts'
import { edge, inWorld, panel, walls, type Point } from '../hitex/site.ts'
const P: Point[] = [[4365.5, 10656], [4386, 10703.5], [4411, 10696], [4420, 10672], [4415, 10653], [4402, 10643.5]], AT: Point = [4392, 10675]
const CREAM = { tex: TEX.plaster_clean, col: 0xe9dfc3, rough: .8, age: .35 }, TRIM = { tex: TEX.plaster_clean, col: 0xf0e9d5, rough: .7, age: .25 }, SAND = { tex: TEX.plaster_clean, col: 0xd9b27c, rough: .85, age: .3 }, GOLD = { col: 0xc79a45, rough: .5, metal: .2, age: .3 }, WHITE = { col: 0xf1eee4, rough: .5, age: .3 }
const EAVE = 11.2, WING = 13, MID = 15.4, W = Math.hypot(P[1][0] - P[0][0], P[1][1] - P[0][1])
const level = (ctx: Ctx) => { const g = P.map(q => ctx.ground.base(...q)); return { f: Math.max(...g) * .5 + Math.min(...g) * .5 + .3, low: Math.min(...g) - 1 } }
/** A flat shape of the given outline (seen from the front, to the right and up), thick towards the back. */
function plate(m: Mesher, z: number, d: number, o: readonly (readonly [number, number])[], mid: readonly [number, number]) {
  o.forEach((a, i) => { const b = o[(i + 1) % o.length]; m.quad([a[0], a[1], z], [b[0], b[1], z], [mid[0], mid[1], z], [mid[0], mid[1], z]); m.quad([b[0], b[1], z - d], [a[0], a[1], z - d], [mid[0], mid[1], z - d], [mid[0], mid[1], z - d]); m.quad([a[0], a[1], z], [a[0], a[1], z - d], [b[0], b[1], z - d], [b[0], b[1], z]) })
}
const arc = (x: number, y: number, rx: number, ry: number, a0: number, a1: number, n: number) => Array.from({ length: n + 1 }, (_, i): [number, number] => { const a = (a0 + (a1 - a0) * i / n) * Math.PI / 180; return [x + rx * Math.cos(a), y + ry * Math.sin(a)] })
/** Half-round window with its frame and glazing bars, its flat side at height y. */
function lunette(m: Mesher, x: number, y: number, z: number, r: number, fine: boolean) {
  const n = fine ? 14 : 6; m.look(TRIM); plate(m, z + .16, .16, [...arc(x, y, r + .42, r + .42, 0, 180, n)], [x, y]); m.look({ col: 0x2f3638, rough: .25 }); plate(m, z + .18, .02, arc(x, y, r, r, 0, 180, n), [x, y]); if (!fine) return
  m.look(WHITE); for (const a of [30, 60, 90, 120, 150]) m.bar([x, y, z + .21], [x + r * Math.cos(a * Math.PI / 180), y + r * Math.sin(a * Math.PI / 180), z + .21], .05, .05, 4); const q = arc(x, y, r * .45, r * .45, 0, 180, 8); for (let i = 0; i < 8; i++) m.bar([q[i][0], q[i][1], z + .21], [q[i + 1][0], q[i + 1][1], z + .21], .05, .05, 4)
}
/** Two horns that rise to the middle with an urn between them. */
function broken(m: Mesher, x: number, y: number, z: number, w: number, h: number, fine: boolean) {
  const n = fine ? 9 : 4; for (const s of [-1, 1]) { m.look(TRIM); const o = [...arc(0, 0, w / 2, h, 0, 66, n), ...arc(w * .19, h * .5, w * .075, h * .3, 90, 270, fine ? 6 : 3)].map(([u, v]): [number, number] => [x + s * u, y + v]); plate(m, z, .7, s > 0 ? o : o.reverse(), [x + s * w * .3, y + h * .3]) }
  m.look(TRIM).lathe(x, y, z - .35, [[.5, 0], [.5, .25], [.22, .45], [.62, 1.05], [.5, 1.45], [.2, 1.6], [.12, 2], [0, 2.1]], fine ? 12 : 6)
}
/** Ledge with dentils and a gilded band below. */
function ledge(m: Mesher, x: number, y: number, w: number, z: number, fine: boolean) { m.look(TRIM).box(x, y, z + .3, w + .9, .5, .9, '').box(x, y - .35, z + .16, w + .4, .35, .5, 'n'); m.look(GOLD); panel(m, x, y - 1.05, z + .05, w, .55); if (fine) { m.look(TRIM); for (let u = -w / 2 + .4; u < w / 2; u += .8) m.box(x + u, y - .3, z + .5, .3, .28, .3, 'n') } }
function pavilion(m: Mesher, x: number, w: number, f: number, low: number, fine: boolean) {
  m.look(CREAM).box(x, low, -2.4, w, f + WING - low, 6, 'b'); if (fine) { m.look({ col: 0xcfc5aa, rough: .9 }); for (let y = 1; y < EAVE - 1; y += .8) panel(m, x, f + y, .612, w, .05) }
  ledge(m, x, f + EAVE, w, .6, fine); ledge(m, x, f + WING, w, .6, fine); broken(m, x, f + WING + .5, .9, w * .86, 2.7, fine); lunette(m, x, f + 6.1, .6, 2, fine); m.look({ col: 0x343739, rough: .4 }); panel(m, x, f + .1, .62, 2.6, 3.4); m.look(TRIM); for (const s of [-1, 1]) m.box(x + s * (w / 2 - .7), low, .75, .9, f + 6 - low, .5, 'nb'); m.look(GOLD); for (const s of [-1, 1]) m.box(x + s * (w / 2 - .7), f + 6, .8, 1.2, .8, .7, 'n')
}
function front(m: Mesher, f: number, low: number, fine: boolean) {
  const l = -W / 2, c = 1.4; pavilion(m, l + 4.6, 9.2, f, low, fine); pavilion(m, -l - 4.6, 9.2, f, low, fine)
  // wings between them: a row of windows below, oval medallions above
  for (const s of [-1, 1]) { const x = s * 12.8; ledge(m, x, f + EAVE, 8, 0, fine); m.look({ col: 0x3a3d3f, rough: .35 }); for (const u of [-2.6, 0, 2.6]) panel(m, x + u, f + .6, .06, 1.7, 3.6); m.look(GOLD); plate(m, .22, .2, arc(x, f + 7, .8, 1.15, 0, 360, fine ? 14 : 6), [x, f + 7]); m.look(CREAM); plate(m, .26, .05, arc(x, f + 7, .5, .8, 0, 360, fine ? 14 : 6), [x, f + 7]); m.look(TRIM); for (const u of [-3.9, -1.3, 1.3, 3.9]) m.box(x + u, low, .2, .6, f + 5.2 - low, .45, 'nb') }
  // the middle: sand-coloured field, two half-round windows, a round gable between scrolls
  m.look(CREAM).box(0, low, -4, 17, f + MID - low, 8 + 2 * c, 'b'); const z = c; m.look(SAND); panel(m, 0, f + 8.7, z + .04, 15.4, 5); ledge(m, 0, f + MID, 17, z, fine); m.look(TRIM).box(0, f + 5.4, z + .2, 17.2, .45, .7, 'n')
  for (const x of [-3.6, 3.6]) lunette(m, x, f + 6.3, z + .04, 2.1, fine); m.look(TRIM); for (const x of [-7.6, -1, 1, 7.6]) m.lathe(x, low, z + .5, [[.42, 0], [.42, f + 4.7 - low]], fine ? 12 : 6); m.look(GOLD); for (const x of [-7.6, -1, 1, 7.6]) m.lathe(x, f + 4.7, z + .5, [[.42, 0], [.75, .7], [.75, .8]], fine ? 12 : 6); m.look({ col: 0x2e3032, rough: .4 }); for (const x of [-4.3, 4.3]) panel(m, x, f + .1, z + .03, 4.4, 4.2)
  const y = f + MID + .5, n = fine ? 12 : 5, g: [number, number][] = [[7.8, 0], [7.2, .5], ...arc(7.4, 3.1, 3, 2.6, 268, 184, fine ? 6 : 3), ...arc(0, 3, 4.2, 2.6, 0, 180, n), ...arc(-7.4, 3.1, 3, 2.6, -4, -88, fine ? 6 : 3), [-7.2, .5], [-7.8, 0]]; m.look(TRIM); plate(m, z, .8, g.map(([u, v]): [number, number] => [u, y + v]), [0, y + 1.6]); m.look(CREAM); plate(m, z + .05, .04, arc(0, y + 3, 3.5, 2.05, 0, 180, n), [0, y + 3]); m.look(GOLD); plate(m, z + .1, .1, arc(0, y + 2, .8, 1.15, 0, 360, n), [0, y + 2]); m.look(CREAM); plate(m, z + .13, .04, arc(0, y + 2, .5, .8, 0, 360, n), [0, y + 2])
}
/** White fence before the front with three gates like half wheels. It stands from `a` to `b`, metres along the front. */
const FENCE = [-3, 25.5, 9.5] as const
function fence(m: Mesher, f: number, low: number) {
  const [a, b, z] = FENCE, y = f - .4; m.look(WHITE); for (let x = a; x <= b + .1; x += 2.85) m.box(x, low, z, .35, y + 2.5 - low, .35, 'b'); for (const h of [.2, 1.1, 2.1]) m.box((a + b) / 2, y + h, z, b - a, .1, .1, ''); m.look({ tex: PATTERN.bars, pitch: .2, fill: .4, ...WHITE }, BUCKET.CUT); m.quad([a, y + .2, z], [b, y + .2, z], [b, y + 2.1, z], [a, y + 2.1, z]).quad([b, y + .2, z], [a, y + .2, z], [a, y + 2.1, z], [b, y + 2.1, z])
  for (const x of [2.7, 11.2, 19.8]) { m.look(WHITE); const R = 1.9, q = arc(x, y + 2.1, R, R, 0, 180, 12), at = ([u, v]: [number, number]): V3 => [u, v, z]; for (let i = 0; i < 12; i++) m.bar(at(q[i]), at(q[i + 1]), .09, .09, 5); for (const k of [2, 4, 6, 8, 10]) m.bar([x, y + 2.1, z], at(q[k]), .04, .04, 4); for (const s of [-1, 1]) m.box(x + s * 2.6, y, z, .45, 5.1, .45, 'b'); m.box(x, y + 5.1, z, 7.4, .28, .35, '').box(x, y + 5.1, z + 1.4, 7.4, .28, .35, ''); for (let u = -3.2; u <= 3.3; u += .8) m.box(x + u, y + 5.38, z + .7, .16, .16, 2.4, '') }
}
const hall = (fine: boolean) => (m: Mesher, ctx: Ctx) => {
  const { f, low } = level(ctx); edge(m, P[0], P[1], () => { front(m, f, low, fine); if (fine) fence(m, f, low) })
  P.forEach((a, i) => edge(m, a, P[(i + 1) % P.length], w => { m.look(CREAM); panel(m, 0, low, 0, w, f + EAVE + .9 - low); if (!i) return; ledge(m, 0, f + EAVE, w - .5, 0, fine && w > 20); m.look({ col: 0x3a3d3f, rough: .35 }); for (let u = -w / 2 + 3; u < w / 2 - 2; u += 5) { panel(m, u, f + 1, .05, 1.8, 2.6); panel(m, u, f + 6.4, .05, 1.8, 2.2) } if (i === 5) { pavilion(m, w / 2 - 4.6, 9.2, f, low, fine) } }))
  m.look({ tex: TEX.concrete, col: 0xb5b1a6, rough: .9, age: .6 }).cap(P, f + EAVE + .3); m.look({ tex: TEX.corrugated, col: 0x9aa3a6, rough: .6, metal: .3, age: .4 }); edge(m, P[0], P[1], () => { for (const s of [-1, 1]) m.quad([-15, f + EAVE + .3, -7], [15, f + EAVE + .3, -7], [15, f + 16, -20], [-15, f + 16, -20]).quad([15, f + EAVE + .3, -33], [-15, f + EAVE + .3, -33], [-15, f + 16, -20], [15, f + 16, -20]) })
}
const palace: Landmark = { id: 'palace-hall', name: 'Wedding hall at pier 243', at: AT, r: 42, reach: 300, near: inWorld(AT, hall(true)), far: inWorld(AT, hall(false)), solids: (s, ctx) => { const { f } = level(ctx); walls(s, P, f - 4, f + EAVE); const d = [(P[1][0] - P[0][0]) / W, (P[1][1] - P[0][1]) / W], at = (u: number): Point => [P[0][0] + d[0] * (W / 2 + u) - d[1] * FENCE[2], P[0][1] + d[1] * (W / 2 + u) + d[0] * FENCE[2]]; s.addWall(...at(FENCE[0]), ...at(FENCE[1]), f - 3, f + 2.2) } }
export default palace
