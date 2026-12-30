// Mir Alam's dam, 1804 to 1806: twenty-one upright arches of cut stone, up to 12 m high and bulging into the lake, with stepped buttresses where they meet, on the side of the zoo.
// The ends and the bulge of every arch are read off the shore that OpenStreetMap draws along them (way 27937632); the height comes from NASA's laser on the water and behind the wall. Facts: docs/research/landmarks/mir-alam-dam.json
// guess: thickness of the wall (2.6 m), size and steps of the buttresses, after an engraving of about 1890 (J. F. Hurst); the bulge of the first and the last arch, which stand in the bushes.
import type { Landmark, Part } from '../index.ts'
import type { Mesher, V3 } from '../../core/mesh.ts'
import { TEX } from '../../core/texindex.ts'

type P = readonly [number, number]
/** Where the arches meet, from the north-west to the south-east, and how far each one bulges into the lake. */
const MEET: readonly P[] = [[5927.1, 9613.7], [5939.1, 9665.3], [5951.6, 9695.9], [5978.4, 9740.7], [5999.5, 9780.9], [6026.8, 9818.9], [6057, 9853.4], [6083.2, 9887.4], [6113.4, 9924.3], [6144.2, 9957.7], [6182.4, 9987.2], [6219.4, 10009.8], [6257.6, 10037], [6298.1, 10062.5], [6337.9, 10081.8], [6382.4, 10099.4], [6431.4, 10120.3], [6474.7, 10129.4], [6507.7, 10138.5], [6551, 10137.9], [6588.1, 10139], [6621.7, 10141.3]]
const BULGE = [5, 7.9, 14, 12.3, 11.1, 14.5, 14, 12.7, 15.5, 12.6, 13.7, 14.6, 13.1, 13.4, 8, 7.3, 9.1, 7.3, 8.9, 7.4, 4]
const AT: P = [6274, 9960], LAKE = -41.75, TOP = LAKE + 1.35, FOOT = -55, THICK = 2.6
const STONE = { tex: TEX.stone_rubble, col: 0x8f897c, rough: .95, bump: .8, age: .8 }, WET = { tex: TEX.stone_rubble, col: 0x5f5b50, rough: .9, bump: .8, age: 1 }, CREST = { tex: TEX.stone_rubble, col: 0xa39c8c, rough: .95, bump: .5, age: .7 }
/** Points along one arch, `out` metres outside its water side, and the way outwards. */
function arch(i: number, n: number) {
  const a = MEET[i], b = MEET[i + 1], w = Math.hypot(b[0] - a[0], b[1] - a[1]), u: P = [(b[0] - a[0]) / w, (b[1] - a[1]) / w], v: P = [-u[1], u[0]], h = BULGE[i], r = (w * w / 4 + h * h) / 2 / h, half = Math.asin(Math.min(1, w / 2 / r)) * (h > w / 2 ? -1 : 1), t = h > w / 2 ? Math.PI + half : half, c: P = [(a[0] + b[0]) / 2 + v[0] * (h - r), (a[1] + b[1]) / 2 + v[1] * (h - r)]
  return Array.from({ length: n + 1 }, (_, k) => { const q = -t + 2 * t * k / n, d: P = [u[0] * Math.sin(q) + v[0] * Math.cos(q), u[1] * Math.sin(q) + v[1] * Math.cos(q)]; return { d, at: (o: number, y: number, base: number): V3 => [c[0] + d[0] * (r + o) - AT[0], y - base, c[1] + d[1] * (r + o) - AT[1]], s: r * (q + t) } })
}
const wall = (m: Mesher, y: number, i: number, n: number, fine: boolean) => {
  const A = arch(i, n); for (let k = 0; k < n; k++) { const p = A[k], q = A[k + 1]
    m.look(CREST).quad(p.at(-THICK, TOP, y), p.at(0, TOP, y), q.at(0, TOP, y), q.at(-THICK, TOP, y), p.s, 0, q.s, THICK)
    m.look(WET).quad(p.at(0, LAKE - 4, y), q.at(0, LAKE - 4, y), q.at(0, TOP, y), p.at(0, TOP, y), p.s, 0, q.s, 5.3)
    m.look(STONE).quad(q.at(-THICK, FOOT, y), p.at(-THICK, FOOT, y), p.at(-THICK, TOP, y), q.at(-THICK, TOP, y), q.s, 0, p.s, TOP - FOOT)
    if (fine) { m.look(CREST); for (const [o, e] of [[.12, 1], [-THICK - .12, -1]] as const) { const f = (r: typeof p, h: number) => r.at(o, TOP + h, y); e > 0 ? m.quad(f(p, -.32), f(q, -.32), f(q, .02), f(p, .02), p.s, 0, q.s, .34) : m.quad(f(q, -.32), f(p, -.32), f(p, .02), f(q, .02), q.s, 0, p.s, .34); m.quad(e > 0 ? p.at(-.3, TOP + .02, y) : p.at(o, TOP + .02, y), e > 0 ? p.at(o, TOP + .02, y) : p.at(-THICK + .3, TOP + .02, y), e > 0 ? q.at(o, TOP + .02, y) : q.at(-THICK + .3, TOP + .02, y), e > 0 ? q.at(-.3, TOP + .02, y) : q.at(o, TOP + .02, y), p.s, 0, q.s, .4) } } }
}
/** The buttress where two arches meet: a pier as wide as a cart, with steps down to the garden. */
const buttress = (m: Mesher, y: number, i: number, fine: boolean) => {
  const a = MEET[Math.max(0, i - 1)], b = MEET[Math.min(MEET.length - 1, i + 1)], p = MEET[i]; m.push().move(p[0] - AT[0], -y, p[1] - AT[1]).turn(Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI)      // -z towards the zoo, +x along the dam
  m.look(STONE); const n = fine ? 12 : 3, l = 8.4, drop = 7.6; m.box(0, FOOT, .6, 4.6, TOP - FOOT + .03, 4.4, 'b'); for (let k = 0; k < n; k++) m.box(0, FOOT, -1.6 - l * (k + .5) / n, 4.2 - .8 * k / n, TOP - FOOT - drop * (k + 1) / n, l / n + .01, 'bs'); m.pop()
}
const range = Array.from({ length: BULGE.length }, (_, i) => i), chunk = (from: number, to: number): Part => (m, _, y) => { for (let i = from; i < to; i++) { wall(m, y, i, 18, true); buttress(m, y, i + 1, true) } }
const PIECES = [0, 3, 6, 9, 12, 15, 18].map(i => chunk(i, i + 3))
const dam: Landmark = {
  id: 'mir-alam-dam', name: "Mir Alam's dam", at: [AT[0], AT[1]], r: 440, reach: 420,
  far: (m, _, y) => { for (const i of range) { wall(m, y, i, 5, false); buttress(m, y, i + 1, false) } },
  near: PIECES[0], parts: PIECES.slice(1),
  solids(s) { for (const i of range) { const A = arch(i, 6); for (let k = 0; k < 6; k++) for (const o of [0, -THICK]) { const p = A[k].at(o, 0, 0), q = A[k + 1].at(o, 0, 0); s.addWall(p[0] + AT[0], p[2] + AT[1], q[0] + AT[0], q[2] + AT[1], FOOT, TOP) } } },
}
export default dam
