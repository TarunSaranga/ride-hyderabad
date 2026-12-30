// The new hall on HITEC City's side with its white portico over the drive, opened on 17 July 2026. Its frame and bare walls stand in two pictures of 23 February 2025 (Wikimedia Commons), from which the
// form was measured: a truss of tubes 75 m from foot to foot, 8.7 m high and 11 m deep, whose ends bend down and lean outwards; the opening of the doors 11 m right of the middle, two windows of 3.7 m
// on each side of it. How it was clad: newspaper pictures (Telangana Today, 11 July 2026; Deccan Chronicle, 17 July 2026): white frame, an arch in each leg, brown soffit, cream wall with brown slats
// leaning towards the doors, dark windows, red letters in four scripts, potted palms. +-10 % in size and +-6 m along the platform. guess: the plain rest of the hall behind.
import type { Mesher } from '../../core/mesh.ts'
import type { Solids } from '../../core/solids.ts'
import type { Ctx } from '../../core/types.ts'
import { TEX } from '../../core/texindex.ts'
import { word } from '../metro-stations/boards.ts'
import { base, world } from './site.ts'
import { NAMES } from './platforms.ts'

export const HALL = [4, 72, 10, 26] as const, PORCH = { u: 38, half: 27, foot: 37.4, top: 8.7, v0: 25.5, v1: 36.5 }, DOOR = 48.6, H = 8.1
const WHITE = { tex: TEX.acp_panel, col: 0xeef0f1, rough: .4, age: .12 }, BROWN = { tex: TEX.acp_panel, col: 0x5f3a2a, rough: .6, age: .15 }, CREAM = { tex: TEX.plaster_clean, col: 0xe0d6bf, rough: .85, age: .2 }
export const ground = (ctx: Ctx) => base(ctx, 38, 34)
/** The frame's outline, seen from the front, from the left foot over the roof to the right one: straight legs that lean outwards, then a bend; `d` moves it inwards by so many metres. */
function frame(d: number): [number, number][] {
  const L: [number, number][] = [[-PORCH.foot - .3, -.4], [-PORCH.foot, 0], [-36.5, 1.3], [-35.6, 2.5], [-34.9, 3.4], [-34.4, 4.1], [-34, 4.6], [-33.7, 5]]; for (let k = 1; k <= 7; k++) { const t = k / 7; L.push([(1 - t) ** 2 * -33.7 + 2 * t * (1 - t) * -31.2 + t * t * -PORCH.half, (1 - t) ** 2 * 5 + 2 * t * (1 - t) * PORCH.top + t * t * PORCH.top]) }
  const o = L.map(([x, y], i): [number, number] => { const p = L[Math.max(0, i - 1)], q = L[i + 1] ?? [x + 1, y], l = Math.hypot(q[0] - p[0], q[1] - p[1]); return [x + (q[1] - p[1]) / l * d, i ? y - (q[0] - p[0]) / l * d : y] })
  return [...o, ...o.map(([a, b]): [number, number] => [-a, b]).reverse()]
}
/** Half the width of the arch between the two legs at a height. */
const arch = (y: number) => y >= 5 ? 0 : 2.9 * Math.sqrt(1 - Math.max(0, y / 5) ** 2.6)
export function porch(m: Mesher, ctx: Ctx, fine = true) {
  const g = ground(ctx), { u, v0, v1 } = PORCH, vc = (v0 + v1) / 2, O = frame(0), I = frame(1.35), n = O.length
  const strip = (A: [number, number][], i: number, out: boolean, a0: number, a1: number, b0: number, b1: number) => { const [p, q] = [A[i - 1], A[i]]; if (out) m.quad([u + q[0], g + q[1], b0], [u + p[0], g + p[1], a0], [u + p[0], g + p[1], a1], [u + q[0], g + q[1], b1]); else m.quad([u + p[0], g + p[1], a0], [u + q[0], g + q[1], b0], [u + q[0], g + q[1], b1], [u + p[0], g + p[1], a1]) }
  for (const [A, out] of [[O, true], [I, false]] as const) { m.look(out ? WHITE : BROWN); for (let i = 1; i < n; i++) { const wa = arch(A[i - 1][1]), wb = arch(A[i][1]); if (!wa && !wb) strip(A, i, out, v0, v1, v0, v1); else { strip(A, i, out, v0, vc - wa, v0, vc - wb); strip(A, i, out, vc + wa, v1, vc + wb, v1) } } }
  m.look(WHITE); for (let i = 1; i < n; i++) { const [a, b, c, d] = [O[i - 1], O[i], I[i], I[i - 1]]; m.quad([u + d[0], g + d[1], v1], [u + c[0], g + c[1], v1], [u + b[0], g + b[1], v1], [u + a[0], g + a[1], v1]); m.quad([u + a[0], g + a[1], v0], [u + b[0], g + b[1], v0], [u + c[0], g + c[1], v0], [u + d[0], g + d[1], v0])
    const wa = arch(a[1]), wb = arch(b[1]), xa = arch(d[1]), xb = arch(c[1]); if (wa || wb) for (const s of [-1, 1]) { const P = [[u + a[0], g + a[1], vc + s * wa], [u + b[0], g + b[1], vc + s * wb], [u + c[0], g + c[1], vc + s * xb], [u + d[0], g + d[1], vc + s * xa]] as [number, number, number][]; if (s > 0) m.quad(P[0], P[1], P[2], P[3]); else m.quad(P[3], P[2], P[1], P[0]) } }
  if (!fine) return
  m.look({ tex: TEX.granite_clad, col: 0x2b2a2a, rough: .4, age: .2 }); for (const s of [-1, 1]) for (const [a, b] of [[v0, vc - 2.75], [vc + 2.75, v1]]) m.box(u + s * (PORCH.foot - .8), g - .3, (a + b) / 2, 2.4, .62, b - a + .3)
  m.look({ col: 0xfff2d8, glow: .9, rough: .5 }); for (let x = -25.2; x <= 25.2; x += 4.2) for (const v of [vc - 2.6, vc + 2.6]) m.box(u + x, g + PORCH.top - 1.35 - .05, v, .3, .05, .3, 't')
}
export function letters(m: Mesher, ctx: Ctx) {
  const g = ground(ctx), z = PORCH.v1; for (const part of ['front', 'sides'] as const) { m.look(part === 'front' ? { col: 0xd21f2a, rough: .45, glow: .55, age: .1 } : { col: 0x8f1620, rough: .5, age: .1 }); for (const [k, x, em] of [['te', -21.5, 1.85], ['hi', -10.4, 1.55], ['en', 4.6, 1.22], ['ur', 14.8, 1.3]] as const) { const w = NAMES[k], s = em / 1000; m.push().move(PORCH.u, g + PORCH.top - .68, z); word(m, w, x, -w.h * s / 2 + w.b * s, .02, em, .1, part); m.pop() } }
  // A plain round plate where the railway's wheel stands between the names.
  m.look({ col: 0xd21f2a, rough: .45, glow: .4, age: .1 }); m.bar([PORCH.u + .8, g + PORCH.top - .68, z], [PORCH.u + .8, g + PORCH.top - .68, z + .1], .62, .62, 20, true); m.look({ col: 0xf1f0ec, rough: .5 }); m.bar([PORCH.u + .8, g + PORCH.top - .68, z + .1], [PORCH.u + .8, g + PORCH.top - .68, z + .12], .5, .5, 20, true)
}
export function front(m: Mesher, ctx: Ctx) {
  const g = ground(ctx), z = HALL[3], [u0, u1] = HALL, h = 7.1
  m.look({ tex: TEX.granite_clad, col: 0x57504b, rough: .5, age: .3 }).box((u0 + u1) / 2, g - .4, z + .1, u1 - u0, .85, .25, 'b')
  // Slats in groups of four beside the windows, leaning towards the doors.
  m.look(BROWN); for (const x of [-38, -29.5, -22, 20.2]) for (let i = 0; i < 4; i++) { const d = x < 0 ? 1 : -1, a = DOOR + x + i * .5, b = a + d * 2.6, w = .15; const q = ([[a - w, .45], [a + w, .45], [b + w, h], [b - w, h]] as const).map(([p, y]): [number, number, number] => [p, g + y, z + .16]); m.quad(q[0], q[1], q[2], q[3]); m.box(b, g + h - .12, z + .08, .32, .1, .16, '') }
  const pane = (x: number, y: number, w: number, k: number, n: number) => { m.look({ col: 0x3c3f42, rough: .5, metal: .3, age: .2 }).box(x, y - .07, z + .05, w + .2, k + .14, .1, ''); m.glass(0x42525c, .55, .4, 2); m.quad([x - w / 2, y, z + .115], [x + w / 2, y, z + .115], [x + w / 2, y + k, z + .115], [x - w / 2, y + k, z + .115], 0, 0, n, 2) }
  for (const x of [-15, -9.7, 9.6, 14.6]) pane(DOOR + x, g + .75, 3.6, 3.7, 3); pane(DOOR, g + 3.1, 11.2, 1.8, 7)
  m.look({ tex: TEX.granite_clad, col: 0x6a625b, rough: .5, age: .2 }); for (const d of [-1, 1]) m.box(DOOR + d * 4.5, g, z + .1, 2.2, 3.05, .2, 'b'); pane(DOOR, g + .02, 6.6, 3, 6); m.look({ col: 0xc9cdd0, rough: .4, metal: .5 }); for (const x of [-3.3, -2.2, -1.1, 0, 1.1, 2.2, 3.3]) m.box(DOOR + x, g, z + .16, .07, 3, .07, 'b')
}
export function body(m: Mesher, ctx: Ctx) {
  const g = ground(ctx), [a, b, c, d] = HALL; m.look(CREAM); m.wall([[a, d], [a, c], [b, c], [b, d], [a, d]].reverse() as [number, number][], g - 3, g + H); m.look({ tex: TEX.concrete, col: 0xa9a59b, rough: .9, age: .5 }); m.quad([a, g + H - .7, d], [b, g + H - .7, d], [b, g + H - .7, c], [a, g + H - .7, c]); m.look({ ...CREAM, col: 0xd6cbb2 }); for (const v of [c, d]) m.box((a + b) / 2, g + H - .02, v, b - a + .3, .1, .3, ''); for (const x of [a, b]) m.box(x, g + H - .02, (c + d) / 2, .3, .1, d - c, '')
  m.look({ tex: TEX.plaster_clean, col: 0xe6e5df, rough: .8, age: .3 }).box(a + 12, g + H - .7, c + 6, 5, 2.6, 4).box(b - 14, g + H - .7, c + 7, 3, 2, 3)
}
/** Palms in pots of dark blocks before the porch. */
export function pots(m: Mesher, ctx: Ctx) {
  for (const [n, [u, v]] of ([[-2, 40], [30, 40], [40, 40.5], [57, 40.5], [78, 40]] as const).entries()) { const y = base(ctx, u, v), top = y + 3.7; m.look({ tex: TEX.granite_clad, col: 0x54565a, rough: .8, age: .3 }).box(u, y - .2, v, 1.9, .95, 1.9); m.look({ tex: TEX.bark_palm, col: 0xb9b0a2, rough: .95 }).bar([u, y + .7, v], [u + .1, top, v], .17, .12, 9); m.look({ col: 0x6f8a45, rough: .7, age: .1 }).bar([u + .1, top, v], [u + .1, top + .7, v], .11, .05, 7)
    for (let k = 0; k < 11; k++) { const t = k * 2.4 + n, e = ((k * 7 + n) % 5) / 4, c = Math.cos(t), z = Math.sin(t), P: [number, number, number][] = [0, .45, .95, 1.4, 1.75].map((r, i) => [u + .1 + c * r, top + .6 + [0, .55, .75, .5, -.1][i] * (.5 + e), v + z * r]); m.look({ col: [0x5d7a38, 0x6b8742, 0x4f6d33][k % 3], rough: .75, age: .1 }); for (let i = 1; i < P.length; i++) { const [p, q] = [P[i - 1], P[i]], w = [.03, .16, .2, .15, .02], a = w[i - 1], b = w[i], x = -z, h = c, d = .1; for (const s of [-1, 1]) { const A = [p[0] + x * a * s, p[1] - d * a * 4, p[2] + h * a * s] as const, B = [q[0] + x * b * s, q[1] - d * b * 4, q[2] + h * b * s] as const; if (s > 0) { m.quad(p, A, B, q); m.quad(q, B, A, p) } else { m.quad(q, B, A, p); m.quad(p, A, B, q) } } } } }
}
export function solids(s: Solids, ctx: Ctx) {
  const g = ground(ctx), [a, b, c, d] = HALL, P = [[a, c], [b, c], [b, d], [a, d]] as [number, number][]; P.forEach((p, i) => s.addWall(...world(p), ...world(P[(i + 1) % 4]), g - 3, g + H))
  const vc = (PORCH.v0 + PORCH.v1) / 2; for (const e of [-1, 1]) for (const [v0, v1] of [[PORCH.v0, vc - 2.75], [vc + 2.75, PORCH.v1]]) { const u = PORCH.u + e * (PORCH.foot - .8); s.addWall(...world([u, v0]), ...world([u, v1]), g - 1, g + 6) }
}
