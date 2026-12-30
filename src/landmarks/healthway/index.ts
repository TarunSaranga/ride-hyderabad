// The solar cycle track beside the Outer Ring Road ("Healthway"), opened on 1 October 2023: red lanes under a roof of solar panels. The line comes from pipeline/section/track.py, one file for each section.
// What is known and what is a guess: docs/research/landmarks/healthway.json
import type { Landmark } from '../index.ts'
import type { Look, Mesher, V3 } from '../../core/mesh.ts'
import { TEX } from '../../core/texindex.ts'
import type { Ctx } from '../../core/types.ts'
import type { Solids } from '../../core/solids.ts'
import { words } from '../../build/letters.ts'
import { world } from '../rail.ts'
import { PIECES as NARSINGI } from './narsingi.ts'
import { PIECES as FINANCIAL_DISTRICT } from './financial-district.ts'
import { PIECES as KOKAPET } from './kokapet.ts'

/** `roof`: under the solar roof; `end`: the last piece of its stretch; `side`: 1 when the service road lies to the right of the direction of the points; `p`: x, z of every pair of posts. */
export interface Piece { roof: number; end: number; side: number; p: number[][] }
const PIECES: Piece[] = [...NARSINGI, ...FINANCIAL_DISTRICT, ...KOKAPET]

// Metres from the middle of the track, plus is towards the service road. guess: heights and overhang, from photographs taken on a scooter (height of the roof beside the road 5.1 m +-.5).
const WIDE = 2.25, ROAD = 2.6, BACK = -2.6, EAVE = 3.15, REAR = -3.45, HIGH = 5.1, LOW = 3.6, LIFT = .035, SPLAY = .34
const steel: Look = { col: 0xa3acb6, metal: .35, rough: .5, age: .45 }, beam: Look = { col: 0x4a4e53, metal: .3, rough: .55, age: .5 }, sheet: Look = { tex: TEX.corrugated, col: 0x34363b, rough: .7, metal: .3, age: .5 }, cell: Look = { col: 0x141d30, rough: .16, metal: .35, age: .35 }, frame: Look = { col: 0xb3b7ba, rough: .45, metal: .4, age: .4 }
const red: Look = { tex: TEX.asphalt_worn, col: 0x7d4339, rough: .9, age: .75 }, white: Look = { col: 0xd9d6cc, rough: .7, age: .5 }, foot: Look = { tex: TEX.concrete, col: 0x9d9a92, rough: .9, age: .6 }
const roofAt = (v: number) => LOW + (HIGH - LOW) * (v - REAR) / (EAVE - REAR)

interface Post { x: number; z: number; y: number; /** along the track */ u: number[]; /** towards the service road */ v: number[] }
const posts = (ctx: Ctx, p: Piece): Post[] => p.p.map(([x, z], i) => {
  const a = p.p[Math.max(0, i - 1)], b = p.p[Math.min(p.p.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]
  return { x, z, y: ctx.ground.base(x, z), u, v: [-u[1] * p.side, u[0] * p.side] }
})
const at = (q: Post, v: number, y: number, u = 0): V3 => [q.x + q.v[0] * v + q.u[0] * u, y, q.z + q.v[1] * v + q.u[1] * u]
const mix = (a: Post, b: Post, f: number): Post => { const m = (p: number, q: number) => p + (q - p) * f; return { x: m(a.x, b.x), z: m(a.z, b.z), y: m(a.y, b.y), u: [m(a.u[0], b.u[0]), m(a.u[1], b.u[1])], v: [m(a.v[0], b.v[0]), m(a.v[1], b.v[1])] } }
/** A strip lying on the ground between v0 and v1, `up` above it, in steps of about 2.5 m. */
function strip(m: Mesher, ctx: Ctx, side: number, a: Post, b: Post, v0: number, v1: number, up: number, n: number, cut = 1) {
  const on = (q: Post, v: number): V3 => { const p = at(q, v, 0); return [p[0], ctx.ground.base(p[0], p[2]) + up, p[2]] }
  for (let i = 0; i < n; i++) for (let k = 0; k < cut; k++) { const p = mix(a, b, i / n), q = mix(a, b, (i + 1) / n), l = v0 + (v1 - v0) * k / cut, r = v0 + (v1 - v0) * (k + 1) / cut; if (side > 0) m.quad(on(p, l), on(p, r), on(q, r), on(q, l)); else m.quad(on(p, r), on(p, l), on(q, l), on(q, r)) }
}
function lanes(m: Mesher, ctx: Ctx, s: number, a: Post, b: Post, far: boolean) {
  const l = Math.hypot(b.x - a.x, b.z - a.z), n = Math.max(1, Math.round(l / 2.5)); m.look(red); strip(m, ctx, s, a, b, -WIDE, WIDE, far ? .12 : LIFT, far ? 1 : n, far ? 1 : 2); if (far) return
  m.look(white); for (const v of [-WIDE + .12, WIDE - .22]) strip(m, ctx, s, a, b, v, v + .1, LIFT + .008, n)
  const d = Math.max(1, Math.round(l / 5)); for (let i = 0; i < d; i++) for (const v of [-.8, .7]) strip(m, ctx, s, mix(a, b, (i + .2) / d), mix(a, b, (i + .7) / d), v, v + .1, LIFT + .008, 1)
}
/** One bay of the roof. The panels lie on sheets of galvanised iron, three rows of them, seen from below as the sheets. */
function bay(m: Mesher, s: number, a: Post, b: Post, far: boolean) {
  const P = (f: number, v: number, d = 0): V3 => { const q = mix(a, b, f); return at(q, v, q.y + roofAt(v) + d) }, face = (p: V3, q: V3, r: V3, t: V3) => { if (s > 0) m.quad(p, q, r, t); else m.quad(q, p, t, r) }
  m.look(cell); face(P(0, REAR), P(0, EAVE), P(1, EAVE), P(1, REAR)); m.look(sheet); face(P(0, EAVE, -.09), P(0, REAR, -.09), P(1, REAR, -.09), P(1, EAVE, -.09))
  m.look(frame); face(P(0, EAVE, -.3), P(1, EAVE, -.3), P(1, EAVE), P(0, EAVE)); face(P(1, REAR, -.16), P(0, REAR, -.16), P(0, REAR), P(1, REAR)); if (far) return
  face(P(1, EAVE - .03, -.3), P(0, EAVE - .03, -.3), P(0, EAVE - .03, -.09), P(1, EAVE - .03, -.09))
  const w = EAVE - REAR; for (let i = 1; i < 3; i++) { const v = REAR + w * i / 3; face(P(0, v - .025, .012), P(0, v + .025, .012), P(1, v + .025, .012), P(1, v - .025, .012)) }
  for (let i = 0; i < 9; i++) { const f = i / 9, e = .003; face(P(f, REAR, .012), P(f, EAVE, .012), P(f + e, EAVE, .012), P(f + e, REAR, .012)) }
  m.look(beam); for (const v of [REAR + .3, -1.9, -.4, 1.1, EAVE - .35]) m.bar(P(0, v, -.17), P(1, v, -.17), .075, .075, 4)      // purlins
  m.look({ col: 0xffd9a0, rough: .5, glow: .75 }).bar(P(.38, 0, -.2), P(.62, 0, -.2), .045, .045, 4)                          // the golden lamps of the night pictures
}
/** One frame: a pair of posts that part towards the top beside the road, one post behind, a beam over the lanes. */
function stand(m: Mesher, ctx: Ctx, q: Post) {
  const g = (v: number) => { const p = at(q, v, 0); return Math.min(q.y, ctx.ground.base(p[0], p[2])) }, n = 4, top = (v: number) => q.y + roofAt(v) - .22, r = .1, y = g(ROAD)
  m.look(steel); for (const d of [-1, 1]) m.bar(at(q, ROAD, y - .1, d * .1), at(q, ROAD, top(ROAD), d * SPLAY), r, r, n); for (const d of [-1, 1]) m.bar(at(q, BACK, g(BACK) - .1, d * .1), at(q, BACK, top(BACK), d * SPLAY), r * .85, r * .85, n)
  m.look(beam); m.bar(at(q, REAR + .1, top(REAR + .1)), at(q, EAVE - .1, top(EAVE - .1)), .13, .13, 4); for (const v of [ROAD, BACK]) m.bar(at(q, v, top(v), -SPLAY - .2), at(q, v, top(v), SPLAY + .2), .09, .09, 4)
  m.look(foot); for (const v of [ROAD, BACK]) { const p = at(q, v, g(v) - .3); m.box(p[0], p[1], p[2], .5, .42, .5) }
}
/** Warning sign at the end of a roof: a bicycle in a red triangle and GO SLOW on a post in black and white. */
function sign(m: Mesher, ctx: Ctx, q: Post, out: number) {
  const p = at(q, ROAD + .1, 0, out * 1.6), y = ctx.ground.base(p[0], p[2]), h = Math.atan2(q.u[0] * out, -q.u[1] * out) * 180 / Math.PI; m.push().move(p[0], y, p[2]).turn(h + 180)
  for (let i = 0; i < 7; i++) { m.look({ col: i % 2 ? 0xe6e4dc : 0x1d1d1d, rough: .6 }); m.bar([0, i * .3 - (i ? 0 : .2), 0], [0, i * .3 + .3, 0], .04, .04, 8) }
  const tri = (r: number, z: number, c: number) => { m.look({ col: c, rough: .45, age: .3 }); const a: V3 = [-r * .866, 2.05 - r * .5, z], b: V3 = [r * .866, 2.05 - r * .5, z], t: V3 = [0, 2.05 + r, z]; m.tri(m.v(...a, 0, 0, 1, 0, 0), m.v(...b, 0, 0, 1, 1, 0), m.v(...t, 0, 0, 1, .5, 1)); if (z < .05) m.tri(m.v(...b, 0, 0, -1, 1, 0), m.v(...a, 0, 0, -1, 0, 0), m.v(...t, 0, 0, -1, .5, 1)) }
  tri(.42, .045, 0xb3221c); tri(.3, .05, 0xeceae2); m.look({ col: 0x1a1a1a, rough: .6 }); for (const x of [-.09, .09]) for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, b = a + Math.PI / 4; m.bar([x + .055 * Math.cos(a), 1.96 + .055 * Math.sin(a), .056], [x + .055 * Math.cos(b), 1.96 + .055 * Math.sin(b), .056], .008, .008, 3) }
  for (const [a, b, c, d] of [[-.09, 1.96, -.03, 2.05], [-.03, 2.05, .07, 2.05], [-.03, 2.05, 0, 1.96], [0, 1.96, .07, 2.05], [.09, 1.96, .06, 2.09]]) m.bar([a, b, .056], [c, d, .056], .008, .008, 3)
  m.look({ col: 0xe9e7df, rough: .5 }).box(0, 1.5, .03, .62, .2, .03, ''); m.look({ col: 0xb3221c, rough: .5 }); words(m, 'GO SLOW', 0, 1.55, .047, .1, { mid: true }); m.pop()
}
/** Not at a border with a section that is not built yet (Kokapet, Neknampur's south, Nallagandla), where the roof will go on. */
const inland = (p: number[]) => p[1] < 7674 && p[0] > -5882 && !(p[0] < -3846 && p[1] > 3578)
/** The roof goes on over the border between two sections: their pieces meet there, and only one of them has the posts. */
const meets = (a: number[], b: number[]) => Math.hypot(a[0] - b[0], a[1] - b[1]) < 1.5, tail = (p: Piece) => p.p[p.p.length - 1]
export const each: Landmark[] = PIECES.map((p, i) => {
  const c = p.p[p.p.length >> 1], a: [number, number] = [Math.round(c[0]), Math.round(c[1])], r = Math.ceil(Math.max(...p.p.map(q => Math.hypot(q[0] - a[0], q[1] - a[1]))) + 5), N = p.p.length - 1
  const others = PIECES.filter(q => q !== p && q.roof), before = (q: Piece) => PIECES.indexOf(q) < i, first = p.roof > 0 && !others.some(q => meets(tail(q), p.p[0]) || meets(q.p[0], p.p[0])), last = p.end > 0 && !others.some(q => meets(q.p[0], tail(p)) || meets(tail(q), tail(p)))
  const from0 = others.some(q => before(q) && meets(q.p[0], p.p[0])) ? 1 : 0, posted = p.end > 0 && !others.some(q => meets(q.p[0], tail(p)) || before(q) && meets(tail(q), tail(p)))      // which of its own ends has posts
  // From afar: the roof and the lanes in lengths of four bays, every post one leaf seen from both sides. This stands in the picture from everywhere, so it is kept to about 80 triangles.
  const afar = world(a, (m, ctx) => { const Q = posts(ctx, p); for (let k = 0; k < N; k += 4) { const e = Math.min(N, k + 4); lanes(m, ctx, p.side, Q[k], Q[e], true); if (p.roof) bay(m, p.side, Q[k], Q[e], true) }
    if (p.roof) { m.look(steel); Q.forEach((q, k) => { if (k < N ? k >= from0 : posted) { const A = at(q, ROAD, q.y - .3, -.2), B = at(q, ROAD, q.y - .3, .2), C = at(q, ROAD, q.y + roofAt(ROAD), .3), D = at(q, ROAD, q.y + roofAt(ROAD), -.3); m.quad(A, B, C, D); m.quad(B, A, D, C) } }) } })
  const some = (from: number, to: number) => world(a, (m, ctx) => { const Q = posts(ctx, p); for (let k = from; k < to; k++) { lanes(m, ctx, p.side, Q[k], Q[k + 1], false); if (p.roof) { bay(m, p.side, Q[k], Q[k + 1], false); if (k >= from0) stand(m, ctx, Q[k]) } } if (to === N && p.roof && posted) stand(m, ctx, Q[N]); if (p.roof) { if (!from && first && inland(p.p[0])) sign(m, ctx, Q[0], -1); if (to === N && last && inland(p.p[N])) sign(m, ctx, Q[N], 1) } })
  const STEP = 4, near = Array.from({ length: Math.ceil(N / STEP) }, (_, k) => some(k * STEP, Math.min(N, (k + 1) * STEP)))
  return {
    id: `healthway-${i + 1}`, name: 'Healthway, the solar cycle track', at: a, r, reach: 260, far: afar, near: near[0], parts: near.slice(1),
    solids(s: Solids, ctx: Ctx) { if (p.roof) posts(ctx, p).forEach((q, k) => { if ((k < N ? k >= from0 : posted) && inland(p.p[k])) for (const v of [ROAD, BACK]) { const t = at(q, v, 0); s.addCircle(t[0], t[2], .16, q.y - .4, q.y + 3.4) } }) },
  }
})
