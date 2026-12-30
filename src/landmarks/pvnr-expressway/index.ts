// What hangs on the piers of the P. V. Narasimha Rao Expressway: a blue plate with the pier's number on both faces, up at the left, and boards for posters on the piers south of the Musi. The piers themselves belong to the road
// (src/ground/deck.ts, `flare`). Places: piers.json, written by pipeline/section/expressway.py. Sizes read on Mapillary's drives of June 2020 (CC BY-SA 4.0, looked at only) against the head of a pier, 4.9 m wide; +-.1 m.
// guess: which piers have a board on both sides, and what is on them: plain colours and plain words, no real advertisement.
import type { Landmark, Part } from '../index.ts'
import type { Mesher } from '../../core/mesh.ts'
import { letters, textWidth } from '../../build/letters.ts'
import PIERS from './piers.json' with { type: 'json' }
/** [number, x, z, compass direction of the way south, height of the road above] */
type Pier = [string, number, number, number, number]
/** From the road down to the head of the pier, and from its middle to its face: SPINE and flare() in src/ground/deck.ts. */
const HEAD = 2.95, FACE = .85, WHITE = 0xf1f3f3
const POSTERS: readonly [ground: number, band: number, ink: number, lines: readonly string[]][] = [[0xd985a6, 0x2f5fa8, WHITE, ['ADMISSIONS', 'OPEN']], [0x2a7fb8, 0xe9e2c6, WHITE, ['NEW', 'FLATS']], [0xe3c13c, 0xb5342f, 0x2a2a2c, ['WEDDING', 'SAREES']], [0xb93a34, 0xf0ead8, WHITE, ['BIG', 'SALE']],
  [0xe8e6de, 0x2f7d58, 0x24503c, ['DENTAL', 'CARE']], [0x35406f, 0xd9a23a, WHITE, ['GOLD', 'LOANS']], [0x3f8f6b, 0xf0f0ea, WHITE, ['OPEN', 'PLOTS']], [0xe9e4d6, 0xc8622a, 0x5a2a1c, ['TIFFINS', 'MEALS']]]
/** Posters hang from the junction south of the river to the end of the photos. */
const poster = (n: string) => { const k = parseInt(n); return k >= 120 && k <= 152 && k % 7 !== 3 }
function face(m: Mesher, p: Pier, back: boolean, fine: boolean) {
  const n = parseInt(p[0]), side = back ? 1 : 0; m.push().move(p[1], p[4] - HEAD, p[2]).turn(p[3] + (back ? 180 : 0))
  const hung = poster(p[0]) && (n * 5 + side * 3) % 6 > 0, plate = hung ? -1.09 : -.71
  if (hung) { const [ground, band, ink, lines] = POSTERS[(n * 3 + side * 5) % POSTERS.length], z = FACE + .1
    m.look({ col: 0x4a4d50, rough: .6, metal: .4 }).box(.12, -3.74, z - .05, 1.92, 3.12, .1, 'n'); m.look({ col: ground, rough: .55, age: .35, glow: .12 }); m.quad([-.8, -3.7, z + .01], [1.04, -3.7, z + .01], [1.04, -.66, z + .01], [-.8, -.66, z + .01])
    if (fine) { m.look({ col: band, rough: .55, age: .35, glow: .12 }); m.quad([-.8, -3.4, z + .02], [1.04, -3.1, z + .02], [1.04, -2.3, z + .02], [-.8, -2.7, z + .02]); m.look({ col: ink, rough: .5 }); lines.forEach((t, i) => { const h = Math.min(.3, .3 * 1.6 / textWidth(t, .3)); letters(m, t, .12, -1.3 - i * .46, z + .02, h, .012, .2) }); m.look({ col: 0x3b3d40, rough: .7 }); for (const x of [-.5, .74]) m.box(x, -.62, z - .06, .05, .62, .05, 'tb') } }
  if (fine) { m.look({ col: 0x2456a4, rough: .45, age: .3 }).box(plate, -1.32, FACE + .01, .54, .29, .03, 'n'); m.look({ col: WHITE, rough: .4 }); letters(m, p[0], plate, -1.26, FACE + .025, .17, .008, .17) }
  m.pop()
}
const both = (at: Pier, list: readonly Pier[], fine: boolean): Part => (m, _, y) => { m.push().move(-at[1], -y, -at[2]); for (const p of list) for (const b of [false, true]) face(m, p, b, fine); m.pop() }
const ROW = 11, all = Object.values(PIERS as unknown as Record<string, Pier[]>)
/** Eleven piers at a time, some 380 m of road. */
export const each: Landmark[] = all.flatMap(L => Array.from({ length: Math.ceil(L.length / ROW) }, (_, k) => L.slice(k * ROW, k * ROW + ROW))).map(L => { const c = L[L.length >> 1], parts = [0, 4, 8].map(k => L.slice(k, k + 4)).filter(q => q.length).map(q => both(c, q, true))
  return { id: 'pvnr-' + L[0][0].toLowerCase(), name: `P. V. Narasimha Rao Expressway, piers ${+L[0][0] || L[0][0]} to ${+L[L.length - 1][0] || L[L.length - 1][0]}`, at: [c[1], c[2]], r: Math.max(...L.map(q => Math.hypot(q[1] - c[1], q[2] - c[2]))) + 4, reach: 190, near: parts[0], parts: parts.slice(1), far: both(c, L.filter(q => poster(q[0])), false) } })
export default each[0]
