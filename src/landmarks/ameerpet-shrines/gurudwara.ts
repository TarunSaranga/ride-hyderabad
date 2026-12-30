// Gurudwara of Ameerpet on the road from the station to the crossing with the mall: shops on the street, above them two white arcades with lobed arches and a row of round medals on every parapet, small ribbed domes on the roof.
// Outline: OpenStreetMap way 331357069; height 10 to 12 m: open height map of 2023; west front: Mapillary drive of 7 June 2026 (1637798393943141, 4472184526436269, 1040718788913355; CC BY-SA 4.0, looked at only).
// guess: number of arches (12), the other sides, the middle dome. Facts: docs/research/landmarks/ameerpet-shrines.json
import type { Landmark } from '../index.ts'
import type { Look, Mesher, V3 } from '../../core/mesh.ts'
import { TEX } from '../../core/texindex.ts'
import { inWorld, walls } from '../hitex/site.ts'
import { type Board, DARK, type Point, W, type Wall, wall } from '../ameerpet-malls/kit.ts'

const N: Point = [6916.2, 214.9], S: Point = [6906.3, 261.1], REST: Point[] = [S, [6925.5, 263.6], [6929.1, 212.5], [6917.9, 210.7], N], AT: Point = [6918, 237], F = -32.2, DOWN = -34, TOP = F + 11.6
const LIME: Look = { tex: TEX.plaster_clean, col: 0xe2e0d8, rough: .8, age: .4 }, LINE: Look = { col: 0x4b4a4a, rough: .8 }, INNER: Look = { tex: TEX.plaster_clean, col: 0xa9a69c, rough: .9, age: .4 }
/** Names over the shops as they hung in June 2026, from the northern end, in plain letters; shutters and goods are the shops' own business. */
const SHOPS: Board[] = [['MARUDHAR JEWELLERS', .6, 6.2, F + 3, F + 4.2, 0x3a3128, 0xe0b956], ['NAKODA METALS', 6.4, 11, F + 2.9, F + 4.2, 0xb8332f, W], ['SIGNORA', 11.2, 15.4, F + 3, F + 4, 0xdfa98c, 0x7a3a2a], ['STEEL PALACE', 17, 22.4, F + 2.9, F + 4, 0x2f3b66, W], ['LAMSA', 22.8, 27.2, F + 3, F + 4.1, 0xdadce2, 0x2f3fc0], ['SWADESHI', 28, 33.6, F + 2.9, F + 4.2, 0xe6e2cf, 0xc79a2f], ['', 34, 39.4, F + 2.7, F + 4.2, 0x3fa3b4, W], ['SIDHI VINAYAKA', 39.8, 46.6, F + 2.8, F + 4.3, 0xe4e2dc, 0x7a2a2c]]
/** Half of a lobed arch: x from the middle, y above the spring, both as shares of the half width. */
const LOBES: [number, number][] = (() => { const o: [number, number][] = [], n = 4; for (let i = 0; i < n; i++) for (let k = 0; k < 4; k++) { const t = (i + k / 4) / n * Math.PI / 2, r = 1 + .1 * Math.sin(k / 4 * Math.PI) - .06; o.push([Math.cos(t) * r, Math.sin(t) * r * 1.12]) } o.push([0, 1.12]); return o })()
/** One floor of the arcade: piers, wall over the arches, the dark line that follows them, a parapet with medals. */
function arcade(m: Mesher, k: Wall, y: number, h: number, n: number, fine: boolean) {
  const s = k.w / n, r = s / 2 - .3, spring = y + h - r * 1.12 - .45, H = k.w / 2; k.p(INNER, 0, k.w, y - .2, y + h, -2.1); k.b(LIME, 0, k.w, y - .3, y, .06, 2.2, 'n')
  for (let i = 0; i <= n; i++) { const u = i * s, w = i % n ? .3 : .45; if (fine) { m.look(LIME).lathe(u - H, y, -.24, [[.27, 0], [.27, .2], [.2, .3], [.2, spring - y - .3], [.28, spring - y]], 10) } else k.b(LIME, u - w / 1.6, u + w / 1.6, y, spring, .02, .4, 'nb') }
  for (let i = 0; i < n; i++) { const c = (i + .5) * s - H, L = fine ? LOBES : LOBES.filter((_, j) => j % 4 === 0); for (const d of [-1, 1]) { const p = L.map(([a, b]) => [c + d * a * r, spring + b * r] as const), q = [[c + d * s / 2, spring] as const, ...p]
    for (let j = 0; j + 1 < q.length; j++) { const [a, b] = d < 0 ? [q[j], q[j + 1]] : [q[j + 1], q[j]]; if (Math.abs(a[0] - b[0]) < 1e-3) continue; m.look(LIME).quad([a[0], a[1], 0], [b[0], b[1], 0], [b[0], y + h, 0], [a[0], y + h, 0]); if (fine && j) m.look(LINE).quad([a[0], a[1], .015], [b[0], b[1], .015], [b[0], b[1] + .09, .015], [a[0], a[1] + .09, .015]) } } }
  // Parapet: merlons with round medals, gold and blue in turn.
  k.b(LIME, 0, k.w, y - .1, y + .5, .1, .24, 'nb'); if (!fine) { k.p(LIME, 0, k.w, y + .5, y + .95, .1); return } const c = Math.round(k.w / .82); for (let i = 0; i < c; i++) { const u = (i + .5) * k.w / c; k.b(LIME, u - .3, u + .3, y + .5, y + 1.02, .12, .2, 'nb'); m.look({ col: i % 2 ? 0xc79a4a : 0x4d5b73, rough: .6 }).quad([u - H - .2, y + .56, .13], [u - H + .2, y + .56, .13], [u - H + .2, y + .96, .13], [u - H - .2, y + .96, .13]) }
}
const dome = (m: Mesher, x: number, y: number, z: number, r: number, sides: number) => { m.look(LIME).lathe(x, y, z, [[r * .9, 0], [r * .9, r * .5], [r * 1.02, r * .55], [r * 1.12, r * 1.05], [r * .98, r * 1.6], [r * .5, r * 2.1], [r * .12, r * 2.35], [r * .06, r * 2.5]], sides); m.look({ col: 0xc99a3e, rough: .35, metal: .7 }).lathe(x, y + r * 2.45, z, [[.02, 0], [.1, .12], [.03, .3], [.02, .6]], 6) }
function house(m: Mesher, fine: boolean) {
  const sides: [Point, Point, number][] = [[N, S, 12], [S, REST[1], 5], [REST[3], N, 1]]
  for (const [a, b, n] of sides) wall(m, a, b, k => { k.p(DARK, 0, k.w, DOWN, F + 4.2, -.5); k.b(LIME, 0, k.w, F + 4, F + 4.5, .35, 1, 'n'); for (let i = 0; i <= n; i += n > 1 ? 2 : 1) k.b(LIME, i * k.w / n - .22, i * k.w / n + .22, DOWN, F + 4.1, .02, .6, 'nb'); arcade(m, k, F + 4.5, 3.6, n, fine); arcade(m, k, F + 8.1, 3.4, n, fine); k.b(LIME, 0, k.w, TOP - .1, TOP + .5, .14, .3, 'nb')
    if (n < 12) return; k.g(0xa8a08c, .5, k.w - .5, F + .25, F + 2.9, -.45, 12, 1, 7, { rooms: 1, lit: 1, spandrel: 0, mirror: .15 }); for (const s of SHOPS) k.board(s, .36, fine) })
  wall(m, REST[1], REST[2], k => { k.p({ ...LIME, col: 0xcfccc1 }, 0, k.w, DOWN, TOP + .5, 0); if (fine) for (let f = 0; f < 3; f++) k.g(0x4b565b, 2, k.w - 2, F + 1.4 + f * 3.7, F + 2.7 + f * 3.7, .03, 14, 1, f * 5, { rooms: 0 }) }); wall(m, REST[2], REST[3], k => k.p({ ...LIME, col: 0xcfccc1 }, 0, k.w, DOWN, TOP + .5, 0))
  m.look({ tex: TEX.concrete, col: 0xb7b3a8, rough: .9, age: .5 }).cap(REST, TOP); const seg = fine ? 14 : 8
  // Small domed pavilions over the corners of the front, one bigger dome behind.
  for (const [x, z] of [[6917.6, 216.6], [6908.4, 258.9]] as const) { for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]] as const) m.look(LIME).box(x + a * .8, TOP, z + b * .8, .2, 1.7, .2, 'tb'); m.box(x, TOP + 1.7, z, 2.1, .2, 2.1, ''); dome(m, x, TOP + 1.9, z, .85, seg) }
  m.look(LIME).box(6918.4, TOP, 237.5, 5, 2.2, 5); dome(m, 6918.4, TOP + 2.2, 237.5, 2.1, seg + 4); m.look({ col: 0xd98a2e, rough: .8 }); m.bar([6912.8, TOP, 238], [6912.8, TOP + 8, 238], .08, .05, 6); m.look({ tex: TEX.fabric, col: 0xe08a25, rough: .9 }); const q = ([[6912.8, TOP + 7.9, 238], [6912.8, TOP + 6.7, 238], [6911.2, TOP + 7.2, 239]] as V3[]).map(p => m.v(p[0], p[1], p[2], 1, 0, 1, 0, 0)); m.tri(q[0], q[1], q[2]).tri(q[0], q[2], q[1])
}
export const gurudwara: Landmark = { id: 'ameerpet-gurudwara', name: 'Gurudwara, Ameerpet', at: AT, r: 30, reach: 220, far: inWorld(AT, m => house(m, false)), near: inWorld(AT, m => house(m, true)), solids: s => walls(s, REST, DOWN, TOP) }
