// Walls and fences along Gandipet Road between the bridge over the Musi and Taramati Baradari: the plain red wall of the army land, a low wall of cut stone at the bend, and rows of concrete posts with wire before the trees.
// Places: lines.json (pipeline/neknampur/walls.py). Facts and guesses: docs/research/landmarks/gandipet-road.json
import type { Landmark, Part } from '..'
import type { Mesher, V3 } from '../../core/mesh.ts'
import type { Ctx } from '../../core/types.ts'
import { TEX } from '../../core/texindex.ts'
import data from './lines.json' with { type: 'json' }

type P = [number, number]
interface Piece { id: string; kind: 'red' | 'stone' | 'posts' | 'bent'; side: 'N' | 'S'; p: P[]; /** pieces of the line that a lane goes through */ gaps: number[] }
const NAME = { red: 'Red wall on Gandipet Road', stone: 'Stone wall on Gandipet Road', posts: 'Fence of posts on Gandipet Road', bent: 'Fence of bent posts on Gandipet Road' }, HIGH = { red: 2.15, stone: 1.55, posts: 1.6, bent: 2.2 }, THICK = .32
const rnd = (i: number, s: number) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v) }

/** A length of wall from a to b (feet on the ground), `h` high, its top level with the slope. */
function run(m: Mesher, a: V3, b: V3, h: number, t: number, paint: () => void, cope: (() => void) | null) {
  const L = Math.hypot(b[0] - a[0], b[2] - a[2]) || 1, nx = -(b[2] - a[2]) / L * t / 2, nz = (b[0] - a[0]) / L * t / 2, f = (v: V3, k: number, y: number, o = 1): V3 => [v[0] + k * nx * o, v[1] + y, v[2] + k * nz * o]
  paint(); m.quad(f(a, 1, -.5), f(b, 1, -.5), f(b, 1, h), f(a, 1, h), 0, 0, L, h + .5).quad(f(b, -1, -.5), f(a, -1, -.5), f(a, -1, h), f(b, -1, h), 0, 0, L, h + .5)
  if (!cope) { m.quad(f(a, 1, h), f(b, 1, h), f(b, -1, h), f(a, -1, h), 0, 0, L, t); return }
  cope(); m.quad(f(a, 1, h, 1.3), f(b, 1, h, 1.3), f(b, 1, h + .09, 1.3), f(a, 1, h + .09, 1.3)).quad(f(b, -1, h, 1.3), f(a, -1, h, 1.3), f(a, -1, h + .09, 1.3), f(b, -1, h + .09, 1.3)).quad(f(a, 1, h + .09, 1.3), f(b, 1, h + .09, 1.3), f(b, -1, h + .09, 1.3), f(a, -1, h + .09, 1.3))
}
const red = (m: Mesher) => m.look({ tex: TEX.plaster_stained, col: 0x844436, rough: .95, age: .9 }), coping = (m: Mesher) => m.look({ tex: TEX.plaster_stained, col: 0x6f3a2e, rough: .95, age: .95 }), blocks = (m: Mesher, k = 0) => m.look({ tex: TEX.granite_rock, col: [0x8f8478, 0x9b8f80, 0x857a70, 0xa2968a][k & 3], rough: .95, age: .7 })

function draw(m: Mesher, w: Piece, a: P, b: P, i: number, put: (p: P) => V3, fine: boolean) {
  const A = put(a), B = put(b), L = Math.hypot(b[0] - a[0], b[1] - a[1]), h = HIGH[w.kind], at = (t: number): V3 => put([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]), dir = Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI, out = w.side === 'S' ? -1 : 1      // the road lies at own -z for walls on its southern side
  if (w.kind === 'red') { run(m, A, B, h, THICK, () => red(m), fine ? () => coping(m) : null); if (fine) for (let k = 0; k < 3; k++) { const p = at((k + .5) / 3); m.push().move(...p).turn(dir); red(m); m.box(0, -.4, 0, .42, h + .45, .44); m.pop() } return }
  if (w.kind === 'stone') {
    if (!fine) { run(m, A, B, h, .45, () => blocks(m), null); return }
    m.look({ tex: TEX.concrete, col: 0x6d665d, rough: .95, age: .8 }); run(m, A, B, h, .4, () => {}, null); const rows = 5, rh = h / rows      // rough blocks that stand a little before their mortar
    m.push().move((A[0] + B[0]) / 2, 0, (A[2] + B[2]) / 2).turn(dir); const y = (u: number) => A[1] + (B[1] - A[1]) * (u / L + .5)
    for (let r = 0; r < rows; r++) for (let u = -L / 2 + (r % 2) * .2, k = 0; u < L / 2 - .1; k++) { const q = Math.min(.34 + .26 * rnd(i * 40 + k, r), L / 2 - u); blocks(m, Math.floor(rnd(k + i * 7, r + 3) * 4)); const d = .03 + .035 * rnd(k, r + i); m.box(u + q / 2, y(u + q / 2) + r * rh + .02, 0, q - .045, rh - .045, .4 + 2 * d, ''); u += q } m.pop(); return
  }
  const n = Math.max(1, Math.round(L / 3)), tall = h; if (!fine) { m.look({ tex: TEX.concrete, col: 0x9a968c, rough: .95, age: .7 }); m.push().move(...A).turn(dir).box(0, -.3, 0, .12, tall + .3, .12).pop(); return }
  const top: V3[] = []; for (let k = 0; k <= n; k++) { const p = at(k / n), s = i * 10 + k; if (k === n) { top.push(p); continue } m.look({ tex: TEX.concrete, col: [0xa09b90, 0x8f8a80, 0xaaa598][s % 3], rough: .95, age: .75 }); m.push().move(...p).turn(dir).roll((rnd(s, 1) - .5) * 7).tilt((rnd(s, 2) - .5) * 6); m.box(0, -.4, 0, .11, tall + (w.kind === 'bent' ? -.25 : .4), .11)
    if (w.kind === 'bent') m.push().move(0, tall - .67, 0).tilt(out * 38).box(0, 0, 0, .1, .55, .1).pop(); m.pop(); top.push(p) }
  m.look({ col: 0x77736b, rough: .6, metal: .5, age: .8 }); for (let k = 1; k <= n; k++) for (const y of w.kind === 'bent' ? [.4, .85, 1.3, 1.62] : [.55, 1.05, 1.5]) { const c = at((k - .5) / n), g = (v: V3, d = 0): V3 => [v[0], v[1] + y - d, v[2]]; m.bar(g(top[k - 1]), g(c, .05), .007, .007, 3).bar(g(c, .05), g(top[k]), .007, .007, 3) }
}
function place(w: Piece): Landmark {
  const s0 = w.p[0], s1 = w.p[w.p.length - 1], at: P = [(s0[0] + s1[0]) / 2, (s0[1] + s1[1]) / 2], r = Math.max(...w.p.map(p => Math.hypot(p[0] - at[0], p[1] - at[1]))) + 2, put = (c: Ctx, y: number) => (p: P): V3 => [p[0] - at[0], c.ground.base(...p) - y, p[1] - at[1]]
  const open = new Set(w.gaps), all = w.p.slice(1).map((q, i) => ({ a: w.p[i], b: q, i })).filter(s => !open.has(s.i)), spans = all.map(({ a, b, i }): Part => (m, c, y) => draw(m, w, a, b, i, put(c, y), true)), step = 4, near: Part[] = []; for (let i = 0; i < spans.length; i += step) near.push((m, c, y) => { for (const f of spans.slice(i, i + step)) f(m, c, y) })
  return { id: w.id, name: NAME[w.kind], at, r, reach: r + 90, near: near[0], parts: near.slice(1), far: (m, c, y) => { for (const { a, b, i } of all) draw(m, w, a, b, i, put(c, y), false) },
    solids(s, c) { for (const { a, b } of all) { const y = c.ground.base(...b); s.addWall(...a, ...b, y - 1, y + HIGH[w.kind]) } } }
}
export const each: Landmark[] = (data.pieces as unknown as Piece[]).map(place)
export default each[0]
