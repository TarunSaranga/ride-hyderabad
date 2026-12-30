// Two works of stone at Narsingi's crossing of the Outer Ring Road: the Kakatiya Kala Thoranam (a copy of the gateways of Warangal fort, set up by January 2021) and the Nandi on the round island.
// Only their places are known (OpenStreetMap). Size, direction and carving are guesses after the gateways of Warangal and the usual lying Nandi: docs/research/landmarks/kakatiya-arch.json
import type { Landmark } from '../index.ts'
import type { Look, Mesher } from '../../core/mesh.ts'
import { TEX } from '../../core/texindex.ts'
import type { Ctx } from '../../core/types.ts'
import type { Solids } from '../../core/solids.ts'

const stone: Look = { tex: TEX.granite_rock, tri: true, col: 0x9a8d7c, rough: .85, age: .45 }, dark: Look = { tex: TEX.granite_rock, tri: true, col: 0x7f7365, rough: .88, age: .5 }, base: Look = { tex: TEX.granite_clad, col: 0x8d8880, rough: .7, age: .4 }
const black: Look = { tex: TEX.granite_rock, tri: true, col: 0x5b5752, rough: .55, age: .25 }, trim: Look = { col: 0x7a736a, rough: .6, age: .3 }
const ARCH = { at: [-3316, 5676] as [number, number], turn: 82 }, BULL = { at: [-3419, 5702] as [number, number], turn: 20 }

/** Ellipsoid with half sizes a, b, c. */
function egg(m: Mesher, x: number, y: number, z: number, a: number, b: number, c: number, n = 12, k = 7) {
  const g: number[][] = []; for (let j = 0; j <= k; j++) { const t = Math.PI * j / k, s = Math.sin(t), h = Math.cos(t), row: number[] = []; for (let i = 0; i <= n; i++) { const w = i / n * Math.PI * 2, p = Math.cos(w) * s, q = Math.sin(w) * s; row.push(m.v(x + p * a, y + h * b, z + q * c, p / a, h / b, q / c, i / n * 6.28 * a, j / k * 3.14 * b)) } g.push(row) }
  for (let j = 0; j < k; j++) for (let i = 0; i < n; i++) { if (j) m.tri(g[j][i], g[j][i + 1], g[j + 1][i + 1]); if (j < k - 1) m.tri(g[j][i], g[j + 1][i + 1], g[j + 1][i]) }
}
/** Bud of a lotus on a neck. */
const bud = (m: Mesher, x: number, y: number, r: number, n: number) => m.lathe(x, y, 0, [[r * .7, 0], [r * .55, r * .35], [r, r * .9], [r * .95, r * 1.3], [r * .45, r * 1.9], [0, r * 2.4]], n)
function pillar(m: Mesher, x: number, w: number, top: number, fine: boolean) {
  m.look(stone).box(x, 0, 0, w * 1.5, .55, w * 1.5); m.box(x, .55, 0, w, top - .55, w, 'tb'); if (!fine) return
  for (const [y, h, f] of [[.55, .16, 1.32], [.95, .1, 1.14], [1.5, .34, 1.16], [2.35, .1, 1.14], [2.6, .1, 1.14], [3.25, .3, 1.18]]) if (y + h < top - .3) m.look(dark).box(x, y, 0, w * f, h, w * f, '')
  m.look(stone).box(x, top - .34, 0, w * 1.3, .16, w * 1.3, ''); m.box(x, top - .18, 0, w * 1.6, .18, w * 1.6, '')
  for (const d of [-1, 1]) for (let i = 0; i < 3; i++) m.look(dark).box(x + (i - 1) * w * .3, 1.95, d * w * .53, w * .2, .3, .05, '')      // small niches
}
function arch(m: Mesher, ctx: Ctx, y: number, fine: boolean) {
  const n = fine ? 12 : 5; m.push().turn(ARCH.turn); m.look(base).box(0, -.8, 0, 6.6, 1.05, 2.4); m.box(0, .25, 0, 6.1, .2, 1.9); m.push().move(0, .45, 0)
  for (const s of [-1, 1]) { pillar(m, s * 1.5, .5, 4.1, fine); pillar(m, s * 2.45, .42, 3.5, fine)
    m.look(stone); m.box(s * 1.98, 2.7, 0, .5, .22, .3, ''); m.box(s * 2.0, 3.5, 0, 1.5, .24, .5, '')      // ties between the two pillars of a side
    // Bracket that rises from the pillar to the middle of the beam, in three steps.
    const P: [number, number][] = [[1.28, 2.55], [.98, 3.0], [.78, 3.5], [.72, 4.1]]; for (let i = 0; i < 3; i++) m.bar([s * P[i][0], P[i][1], 0], [s * P[i + 1][0], P[i + 1][1], 0], .16 - i * .015, .16 - i * .02, fine ? 8 : 3)
    if (fine) { m.look(dark); m.bar([s * 1.28, 2.45, 0], [s * 1.12, 2.62, 0], .2, .2, 8, true); bud(m, s * .98, 2.72, .1, 8) } }
  m.look(stone); m.box(0, 4.1, 0, 5.6, .42, .62, ''); m.look(dark).box(0, 4.52, 0, 6, .12, .8, ''); m.look(stone).box(0, 4.64, 0, 4.9, .34, .5, ''); m.box(0, 4.98, 0, 5.3, .1, .66, '')
  if (fine) for (const d of [-1, 1]) for (let i = 0; i < 17; i++) { m.look(dark); m.box(-2.4 + i * .3, 4.18, d * .32, .17, .24, .05, ''); if (i % 2) m.box(-2.4 + i * .3, 4.72, d * .26, .2, .18, .05, '') }
  // Ends of the beam: a goose on each, and buds along the top with a taller one in the middle.
  for (const s of [-1, 1]) { m.look(stone); m.bar([s * 2.8, 4.3, 0], [s * 3.05, 4.05, 0], .17, .1, n); if (fine) { egg(m, s * 2.62, 5.28, 0, .3, .19, .15); m.bar([s * 2.8, 5.32, 0], [s * 2.94, 5.66, 0], .07, .05, 8); egg(m, s * 2.98, 5.7, 0, .1, .07, .06, 8, 5); m.look(dark).bar([s * 2.4, 5.34, 0], [s * 2.2, 5.6, 0], .1, .02, 6) } else m.box(s * 2.65, 5.08, 0, .6, .5, .25, '') }
  m.look(stone).box(0, 5.08, 0, 1.5, .2, .44, ''); m.box(0, 5.28, 0, .9, .16, .36, ''); bud(m, 0, 5.44, .24, n); if (fine) for (const x of [-1.55, -.62, .62, 1.55]) bud(m, x, x * x > 1 ? 5.08 : 5.28, .14, n); m.pop(); m.pop()
}
function bull(m: Mesher, ctx: Ctx, y: number, fine: boolean) {
  const n = fine ? 16 : 6, k = fine ? 10 : 4; m.push().turn(BULL.turn); m.look(base).box(0, -.5, 0, 2.3, 1.3, 3.7); m.look({ ...base, col: 0x6d6862 }).box(0, .8, 0, 2.6, .14, 4, ''); m.box(0, .94, 0, 1.9, .16, 3.3, ''); m.push().move(0, 1.1, 0)
  // Lying with its head to the front (-z), the near foreleg stretched out.
  m.look(black); egg(m, 0, .62, .2, .7, .66, 1.25, n, k); egg(m, 0, .6, .95, .72, .62, .66, n, k); egg(m, 0, .72, -.62, .52, .66, .6, n, k); egg(m, 0, 1.3, -.5, .3, .3, .42, n, k)
  m.bar([0, .9, -.72], [0, 1.52, -1.16], .52, .27, n); egg(m, 0, 1.66, -1.26, .24, .25, .3, n, k); m.bar([0, 1.62, -1.35], [0, 1.44, -1.72], .19, .13, n); egg(m, 0, 1.43, -1.72, .14, .12, .1, n, k)
  if (fine) for (const s of [-1, 1]) { m.bar([s * .15, 1.84, -1.2], [s * .34, 1.95, -1.2], .065, .055, 8); m.bar([s * .34, 1.95, -1.2], [s * .39, 2.12, -1.24], .055, .02, 8, true); egg(m, s * .4, 1.68, -1.12, .2, .08, .06, 8, 5)
    m.bar([s * .5, .35, -.75], [s * .52, .14, -1.35], .17, .11, 8, true); m.bar([s * .52, .14, -1.35], [s * .46, .1, s > 0 ? -1.62 : -.95], .11, .09, 8, true); egg(m, s * .58, .36, 1.05, .26, .36, .5, n, k); m.bar([s * .66, .14, 1.2], [s * .7, .1, .45], .13, .08, 8, true) }
  if (fine) { m.look(trim); for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2; egg(m, Math.sin(a) * .43, 1.1 + Math.cos(a) * .32, -.88 - Math.cos(a) * .22, .05, .05, .05, 6, 4) } m.bar([0, .72, -1.18], [0, .56, -1.2], .09, .11, 8, true)
    for (const x of [-.45, -.15, .15, .45]) m.bar([x, 1.27 - x * x * .9, .1], [x * 1.45, .75 - x * x * .6, .1 + .001], .02, .02, 5); m.look(black).bar([.1, .9, 1.55], [.42, .2, 1.5], .05, .03, 8); egg(m, .45, .16, 1.42, .08, .1, .12, 8, 5) }
  m.pop(); m.pop()
}
const place = (id: string, name: string, at: [number, number], f: typeof arch, solids: Landmark['solids']): Landmark => ({ id, name, at, r: 5, reach: 170, far: (m, c, y) => f(m, c, y, false), near: (m, c, y) => f(m, c, y, true), solids })
const block = (s: Solids, at: [number, number], turn: number, w: number, d: number, lo: number, hi: number) => { const a = turn * Math.PI / 180, p = [[-w, -d], [w, -d], [w, d], [-w, d]].map(([x, z]) => [at[0] + x * Math.cos(a) - z * Math.sin(a), at[1] + x * Math.sin(a) + z * Math.cos(a)]); p.forEach((q, i) => { const r = p[(i + 1) % 4]; s.addWall(q[0], q[1], r[0], r[1], lo, hi) }) }
export const each: Landmark[] = [
  place('kakatiya-arch', 'Kakatiya Kala Thoranam, Narsingi', ARCH.at, arch, (s, _, y) => block(s, ARCH.at, ARCH.turn, 3.3, 1.2, y - 1, y + 5)),
  place('narsingi-nandi', 'Nandi, Narsingi Circle', BULL.at, bull, (s, _, y) => block(s, BULL.at, BULL.turn, 1.3, 2, y - 1, y + 3)),
]
