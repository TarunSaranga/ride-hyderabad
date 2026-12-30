// The office of the National Fisheries Development Board on the Inner Ring Road, opened in April 2012 and built as a silver fish: head to the east, back fin over the middle, tail swung to the north. Its gate house and railing stand on the road.
// Measured from open street photos of 13 June 2020 (Mapillary, looked at only): crossing sight lines give the back fin, the band behind the head and the tip of the tail. Facts: docs/research/landmarks/nfdb-fish.json
// guess: the south side (as the north side), what stands under the belly, the fin over the entrance (known from texts only), depths.
import type { Landmark, Part } from '../index.ts'
import { BUCKET, PATTERN, type Mesher, type V3 } from '../../core/mesh.ts'
import type { Ctx } from '../../core/types.ts'
import type { Solids } from '../../core/solids.ts'
import { TEX } from '../../core/texindex.ts'
import { words, wordsWidth } from '../../build/letters.ts'
import { edge, type Point } from '../hitex/site.ts'

/** Middle of the fish on OpenStreetMap's outline 358108314, 2 m further north, where the sight lines have it; the head looks to 104.5 degrees. In its own frame the nose lies at z = -25.5, +x is south. */
const AT: Point = [3996.3, 10653.6], TURN = 104.5, A = TURN * Math.PI / 180, C = Math.cos(A), S = Math.sin(A), NOSE = -25.5
const world = (x: number, z: number): Point => [AT[0] + x * C - z * S, AT[1] + x * S + z * C]
const STEEL = { tex: TEX.acp_panel, col: 0xc6cacc, rough: .34, metal: .55, age: .3 }, BAND = { tex: TEX.acp_panel, col: 0x9aa0a4, rough: .4, metal: .5, age: .3 }, BLUE = { tex: TEX.acp_panel, col: 0x3a86bf, rough: .4, metal: .2, age: .3 }, DARK = { col: 0x15191d, rough: .15 }
const PALE = { tex: TEX.plaster_clean, col: 0xa9c8d8, rough: .8, age: .4 }, STONE = { tex: TEX.stone_rubble, col: 0x8a8880, rough: .95, bump: .7, age: .5 }, WHITE = { col: 0xe6e8ea, rough: .6 }, INK = { col: 0x23305f, rough: .5 }, IRON = { col: 0x17191b, rough: .5, metal: .4 }, GREY = { tex: TEX.concrete, col: 0xa8a6a0, rough: .9, age: .5 }

/** The body: metres from the nose, half its width, belly, back. */
const BODY = [[0, .2, 10.4, 10.9], [1.2, 3.2, 7.6, 14.2], [3, 5.4, 5.6, 16.9], [6, 7.9, 4, 19.4], [9, 9.6, 3.1, 21.1], [12.5, 10.8, 2.7, 22.3], [17, 11.4, 2.5, 22.9], [22, 11.3, 2.5, 22.8], [27, 10.5, 2.7, 22], [32, 9.1, 3.1, 20.4], [36, 7.3, 3.9, 18.1], [40, 5.4, 4.8, 15.6], [43.5, 3.7, 5.6, 13.6], [46, 2.3, 6, 12.8]] as const
const at = (s: number, k: 1 | 2 | 3) => { let i = 1; while (i < BODY.length - 1 && BODY[i][0] < s) i++; const a = BODY[i - 1], b = BODY[i], t = Math.min(1, Math.max(0, (s - a[0]) / (b[0] - a[0]))), h = b[0] - a[0], m = (j: number) => { const p = BODY[Math.max(0, j - 1)], q = BODY[Math.min(BODY.length - 1, j + 1)]; return (q[k] - p[k]) / Math.max(1e-6, q[0] - p[0]) }, t2 = t * t, t3 = t2 * t; return a[k] * (2 * t3 - 3 * t2 + 1) + m(i - 1) * h * (t3 - 2 * t2 + t) + b[k] * (3 * t2 - 2 * t3) + m(i) * h * (t3 - t2) }
/** The back half bends to the north. */
const swing = (s: number) => -11 * Math.max(0, (s - 30) / 23) ** 2
/** A point of the skin: `a` radians from the back over the south side; `out` metres outside it. */
const skin = (s: number, a: number, out = 0): V3 => { const w = at(s, 1), lo = at(s, 2), hi = at(s, 3), f = (v: number) => Math.sign(v) * Math.abs(v) ** .92; return [swing(s) + (w + out) * f(Math.sin(a)), (lo + hi) / 2 + ((hi - lo) / 2 + out) * f(Math.cos(a)), NOSE + s] }
/** Smooth surface through a grid of points. */
function sheet(m: Mesher, P: (i: number, j: number) => V3, ni: number, nj: number, uv: (i: number, j: number) => [number, number], round = false) {
  const id: number[][] = [], cr = (a: V3, b: V3): V3 => { const x = a[1] * b[2] - a[2] * b[1], y = a[2] * b[0] - a[0] * b[2], z = a[0] * b[1] - a[1] * b[0], l = Math.hypot(x, y, z) || 1; return [x / l, y / l, z / l] }, d = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
  for (let i = 0; i <= ni; i++) { id.push([]); for (let j = 0; j <= nj; j++) { const p = P(i, j), n = cr(d(P(Math.min(ni, i + 1), j), P(Math.max(0, i - 1), j)), d(P(i, round ? j + 1 : Math.min(nj, j + 1)), P(i, round ? j - 1 : Math.max(0, j - 1)))), [u, v] = uv(i, j); id[i].push(m.v(p[0], p[1], p[2], n[0], n[1], n[2], u, v)) } }
  for (let i = 0; i < ni; i++) for (let j = 0; j < nj; j++) { const a = id[i][j], b = id[i + 1][j], c = id[i + 1][j + 1], e = id[i][j + 1]; m.tri(a, b, c).tri(a, c, e) }
}
const RINGS: readonly (readonly [number, number, typeof STEEL])[] = [[0, 11.2, STEEL], [11.2, 14.6, BAND], [14.6, 16.2, BLUE], [16.2, 37.8, STEEL], [37.8, 38.4, BLUE], [38.4, 46, STEEL]]
const body = (fine: boolean): Part => m => {
  const n = fine ? 32 : 12, step = fine ? 1.4 : 5
  for (const [a, b, look] of RINGS) { if (!fine && b - a < 1) continue; const k = Math.max(1, Math.round((b - a) / step)); m.look(look); sheet(m, (i, j) => skin(a + (b - a) * i / k, j / n * 2 * Math.PI, look === STEEL ? 0 : .05), k, n, (i, j) => [j / n * 32, a + (b - a) * i / k], true) }
}
/** Fins: half their thickness over the way from the front edge to the back edge. */
const blade = (m: Mesher, P: (u: number, v: number) => V3, half: (u: number, v: number) => number, side: V3, nu: number, nv: number) => { for (const s of [1, -1] as const) sheet(m, (i, j) => { const u = i / nu, v = (s > 0 ? j : nv - j) / nv, p = P(u, v), t = half(u, v) * s; return [p[0] + side[0] * t, p[1] + side[1] * t, p[2] + side[2] * t] }, nu, nv, (i, j) => [i / nu * 8, j / nv * 9]) }
const fins = (fine: boolean): Part => m => {
  const nu = fine ? 10 : 3, nv = fine ? 10 : 3; m.look(STEEL)
  // back fin: rises from the nape, its hollow back edge hangs over; as thick as a man is long, round on top
  blade(m, (u, v) => { const f = 14.8 + 9.4 * v ** .75, b = 26.6 + 2.6 * v * v - 1.6 * Math.sin(v * Math.PI) * (1 - v), s = f + (b - f) * u; return [swing(s), at(Math.min(27, s), 3) - .6 + v * (4.6 - .7 * (1 - u) ** 2), NOSE + s] }, (u, v) => 1.15 * Math.sqrt(Math.max(0, 1 - Math.max(0, v - .72) ** 2 / .0784)) * Math.sqrt(Math.min(1, u * 5)) , [1, 0, 0], nu, nv)
  m.look({ ...STEEL, col: 0xb4b9bc }); for (let j = 0; j < nv; j++) { const e = (v: number, s: number): V3 => [swing(27) + s * 1.15 * Math.sqrt(Math.max(0, 1 - Math.max(0, v - .72) ** 2 / .0784)), at(27, 3) - .6 + v * 4.6, NOSE + 26.6 + 2.6 * v * v - 1.6 * Math.sin(v * Math.PI) * (1 - v)], v0 = j / nv, v1 = (j + 1) / nv; m.quad(e(v0, -1), e(v0, 1), e(v1, 1), e(v1, -1)) }
  // tail fin: two lobes, hollow behind, the upper one up to 19 m
  m.look(STEEL); const T = (u: number, v: number): V3 => { const q = 2 * v - 1, b = 48 + 5 * Math.abs(q) ** 1.5, f = 42.5 + 7.6 * Math.abs(q) ** 1.2, s = f + (b - f) * u; return [swing(s) - .3 * Math.abs(q), 9.6 + (q > 0 ? 9.4 * q : 7.4 * q), NOSE + s] }
  blade(m, T, (u, v) => (2.1 - 1.2 * Math.abs(2 * v - 1)) * Math.sqrt(Math.max(0, Math.min(1, u * 4))) * (1 - .55 * u) * Math.sqrt(Math.max(0, 1 - Math.max(0, Math.abs(2 * v - 1) - .8) ** 2 / .04)), [.93, 0, .36], nu, fine ? 16 : 6)
  m.look({ ...STEEL, col: 0xb4b9bc }); const k = fine ? 16 : 6, h = (v: number) => (2.1 - 1.2 * Math.abs(2 * v - 1)) * .45 * Math.sqrt(Math.max(0, 1 - Math.max(0, Math.abs(2 * v - 1) - .8) ** 2 / .04)); for (let j = 0; j < k; j++) { const e = (v: number, s: number): V3 => { const p = T(1, v); return [p[0] + .93 * s * h(v), p[1], p[2] + .36 * s * h(v)] }; m.quad(e(j / k, -1), e(j / k, 1), e((j + 1) / k, 1), e((j + 1) / k, -1)) }
}
/** The angle at which the skin of one side has this height. */
const angle = (s: number, y: number, side: number) => { const lo = at(s, 2), hi = at(s, 3), c = Math.min(1, Math.max(-1, (y - (lo + hi) / 2) / ((hi - lo) / 2))); return side * Math.acos(Math.sign(c) * Math.abs(c) ** (1 / .92)) }
const patch = (m: Mesher, s0: number, s1: number, y0: number, y1: number, side: number, out: number, lean = 0) => { const p = (s: number, y: number) => skin(s, angle(s, y, side), out), a = p(s0 + lean, y0), b = p(s1 + lean, y0), c = p(s1, y1), d = p(s0, y1); side > 0 ? m.quad(b, a, d, c) : m.quad(a, b, c, d) }
const openings: Part = m => {
  for (const side of [1, -1]) {
    // three rows of slanting windows, six slotted fields of louvres above them
    for (const [y, a, b] of [[3.9, 18.2, 37], [7.2, 17.8, 38], [11.6, 17.6, 37]] as const) for (let s = a; s + 2.4 < b; s += 3.7) { m.look(DARK); patch(m, s, s + 2.7, y - .85, y + .85, side, .05, .5); m.look(WHITE); patch(m, s + 1.25, s + 1.33, y - .85, y + .85, side, .09, .5); patch(m, s - .06, s + 2.76, y - .93, y - .83, side, .1, .5); patch(m, s - .06, s + 2.76, y + .83, y + .93, side, .1, 0) }
    for (let s = 18.4; s < 35; s += 3.1) for (let k = 0; k < 7; k++) { m.look({ col: 0x767c80, rough: .5, metal: .4 }); patch(m, s, s + 2.5, at(s, 3) - 3.4 + k * .3, at(s, 3) - 3.26 + k * .3, side, .06) }
    // the eye: a blue ring round dark glass
    const s = 6.4, y = 14.6, a = angle(s, y, side), n = 20, R = (r: number, i: number, o: number): V3 => { const t = i / n * 2 * Math.PI * side, q = s + r * Math.cos(t); return skin(q, angle(q, y + r * Math.sin(t), side), o) }; void a
    for (let i = 0; i < n; i++) { m.look({ ...BLUE, tex: undefined }); m.quad(R(.78, i, .12), R(1.25, i, .1), R(1.25, i + 1, .1), R(.78, i + 1, .12)); m.look(DARK); m.quad(R(.78, i, .1), R(.78, i + 1, .1), R(0, i + 1, .1), R(0, i, .1)) }
    // the mouth
    m.look({ col: 0x4e5559, rough: .6 }); for (let k = 0; k < 6; k++) patch(m, 1.1 + k * .7, 1.82 + k * .7, 8.55 - k * .12, 8.7 - k * .12, side, .07, 0)
  }
}
const foot = (ctx: Ctx, y: number): Part => m => {
  // columns under the belly, a glazed ground floor set back between them, the stairs under the breast fin on the north side
  m.look(PALE); for (let s = 9; s < 42; s += 4.7) for (const e of [-1, 1]) m.bar([swing(s) + e * at(s, 1) * .55, -1.2, NOSE + s], [swing(s) + e * at(s, 1) * .55, at(s, 2) + 1.6, NOSE + s], .34, .34, 12)
  m.look(GREY).box(0, -1.2, NOSE + 22, 12.4, 1.45, 24, 'b'); m.glass(0x5d7f92, .5, .4, 3).box(0, .25, NOSE + 22, 9.6, 3.4, 21, 'tb')
  m.look(GREY); for (let i = 0; i < 7; i++) m.box(-9.6 - i * .32, -1.2, NOSE + 19.5, 5.6, 1.45 - i * .19 + .9, 5.4, 'b')
  m.look(STEEL); const F = (u: number, v: number): V3 => { const s = 15.6 + 8.6 * u, w = 1 - (2 * u - 1) ** 4 * .55; return [-10.4 - 6.8 * v * w, 7.6 + 1.1 * v - 2.6 * v * v, NOSE + s + 2.2 * v] }; for (const d of [0, -.35]) sheet(m, (i, j) => { const p = F((d ? 8 - i : i) / 8, j / 6); return [p[0], p[1] + d, p[2]] }, 8, 6, (i, j) => [i, j])
  void ctx; void y
}
/** Gate house, name board, railing along the road between both gates. */
const GATE: Point[] = [[4042, 10613.9], [4035.2, 10608.9]], RAIL: Point[] = [[3965.8, 10593.8], [3990, 10599.6], [4012, 10604.6], [4033.2, 10609.4]], NAME = 'NATIONAL FISHERIES DEVELOPMENT BOARD'
const local = (p: Point): Point => { const x = p[0] - AT[0], z = p[1] - AT[1]; return [x * C + z * S, z * C - x * S] }
const gate = (ctx: Ctx, y: number): Part => m => {
  const [a, b] = GATE.map(local), g = ctx.ground.base(...GATE[0]) - y
  edge(m, a, b, w => { m.push().move(0, g, 0)
    m.look(STONE).box(0, -1, 2.2, w - 1, 3.9, 4.2, 'b'); m.look(PALE).box(0, 2.9, 1.9, w + 1.4, .62, 5.6, ''); m.look(WHITE).box(0, 3.5, -.2, w + .2, .95, .22, '')
    m.look(INK); const h = .42, l = wordsWidth(NAME, h), k = Math.min(1, (w - .9) / l); m.push().turn(180); words(m, NAME, 0, 3.76, .33, h * k, { mid: true }); m.pop()
    m.look(DARK).box(-.6, .95, .04, 2.6, 1.7, .1, 'sb'); m.look(WHITE); for (const x of [-1.9, -1.05, -.15, .7]) m.box(x, .9, .02, .09, 1.8, .14, 'sb'); m.box(-.6, .86, .02, 2.7, .09, .16, 's').box(-.6, 2.62, .02, 2.7, .09, .16, 's')
    m.pop() })
  for (let i = 0; i + 1 < RAIL.length; i++) { const [p, q] = [RAIL[i + 1], RAIL[i]], n = Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / 6); for (let k = 0; k < n; k++) { const e = (t: number): Point => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t], u = e(k / n), v = e((k + 1) / n), h = Math.max(ctx.ground.base(...u), ctx.ground.base(...v)) - y
    edge(m, local(u), local(v), w => { m.push().move(0, h, 0); m.look(STONE).box(0, -1.2, 0, w, 1.7, .32, 'b'); m.look({ ...GREY, col: 0xb9b2a6 }).box(0, .5, 0, w, .08, .42, ''); m.look(IRON).box(w / 2 - .08, .58, 0, .14, 1.9, .14, 'b').box(0, 2.18, 0, w, .05, .05, '').box(0, .74, 0, w, .05, .05, ''); m.look({ tex: PATTERN.bars, pitch: .13, fill: .2, ...IRON }, BUCKET.CUT); m.quad([w / 2, .6, 0], [-w / 2, .6, 0], [-w / 2, 2.4, 0], [w / 2, 2.4, 0]).quad([-w / 2, .6, 0], [w / 2, .6, 0], [w / 2, 2.4, 0], [-w / 2, 2.4, 0]); m.pop() }) } }
  // two dark blue boards in three languages behind the railing: the English lines
  const s = local([4022, 10609]), t = local([4018.4, 10608.1]), d = ctx.ground.base(4020, 10608.5) - y
  edge(m, s, t, w => { m.push().move(0, d, 0); m.look(IRON).box(-w / 2 + .2, -1, .1, .1, 3.4, .1, 'b').box(w / 2 - .2, -1, .1, .1, 3.4, .1, 'b'); m.look({ col: 0x1f3f86, rough: .5 }).box(0, 2.3, 0, w, 1.5, .08, '').box(0, 1.55, 0, w, .6, .08, ''); m.look({ col: 0xe8ecf2, rough: .5 }); const line = (q: string, y: number, h: number) => { m.push().turn(180); words(m, q, 0, y, .06, Math.min(h, h * (w - .3) / wordsWidth(q, h)), { mid: true }); m.pop() }; line(NAME, 2.95, .2); line('MINISTRY OF AGRICULTURE, GOVERNMENT OF INDIA', 2.68, .13); line('RAJENDRANAGAR, HYDERABAD', 2.45, .13); m.pop() })
}
const inside = (f: Part): Part => (m, c, y) => { m.push().turn(TURN); f(m, c, y); m.pop() }
const PIECES: Part[] = [body(true), fins(true), openings, (m: Mesher, c: Ctx, y: number) => foot(c, y)(m, c, y), (m: Mesher, c: Ctx, y: number) => gate(c, y)(m, c, y)].map(inside)
const fish: Landmark = {
  id: 'nfdb-fish', name: 'National Fisheries Development Board', at: AT, r: 68, reach: 620,
  far: inside((m: Mesher, c: Ctx, y: number) => { body(false)(m, c, y); fins(false)(m, c, y); m.look(PALE).box(0, -1.2, NOSE + 22, 11, 5, 24, 'b') }),
  near: PIECES[0], parts: PIECES.slice(1),
  solids(s: Solids, ctx, y) {
    const n = 20, ring: Point[] = Array.from({ length: n }, (_, i) => { const t = i / n * 2 * Math.PI, q = 25 - 22 * Math.cos(t); return world(swing(q) + Math.sin(t) * 9.4, NOSE + q) })
    ring.forEach((p, i) => { const q = ring[(i + 1) % n]; s.addWall(p[0], p[1], q[0], q[1], y - 2, y + 22) })
    for (let i = 0; i + 1 < RAIL.length; i++) { const p = RAIL[i], q = RAIL[i + 1], h = ctx.ground.base(...p); s.addWall(p[0], p[1], q[0], q[1], h - 2, h + 2.4) }
    const g = ctx.ground.base(...GATE[0]), [a, b] = GATE, l = Math.hypot(b[0] - a[0], b[1] - a[1]), u: Point = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], k: Point = [a[0] + u[1] * 4.4, a[1] - u[0] * 4.4], e: Point = [b[0] + u[1] * 4.4, b[1] - u[0] * 4.4]
    for (const [p, q] of [[a, b], [b, e], [e, k], [k, a]] as const) s.addWall(p[0], p[1], q[0], q[1], g - 2, g + 3.5)
  },
}
export default fish
