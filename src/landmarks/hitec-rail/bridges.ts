// Two footbridges, from the pictures of February 2025. The old one, 2 m wide: a lattice of pale steel under a blue sheet roof, a white lift house at each end, stairs with landings on lattice towers under a
// bent blue roof. The new one, 12 m wide: a round roof in dark and white stripes over blue-grey ribs, long dark beams below, two rows of six columns at each end, and beside them level roofs on
// forked posts over ramps that go out and back. Measured there: floors 6.7 m (old) and 6.3 m (new) over the southern rails; the new one 43 m long, its middle at u 99 +-5 m.
// guess: that the ramp of platform 1, a bare frame in 2025, was finished like the one of platform 2; the new lifts and escalators of 2026 are left out, for no picture shows where they stand.
import type { Mesher, V3 } from '../../core/mesh.ts'
import type { Solids } from '../../core/solids.ts'
import { TEX } from '../../core/texindex.ts'
import { concrete, edgeAt, paint, steel, world, type Side } from './site.ts'
import { floor } from './platforms.ts'

const BLUE = paint(0x7d9dab, .4), PALE = paint(0xb9b5aa, .5), HOOD = { tex: TEX.corrugated, col: 0x6fa3c4, rough: .6, metal: .2, age: .6 }, DARK = { tex: TEX.corrugated, col: 0x7c746b, rough: .7, age: .4 }, LIGHT = { tex: TEX.corrugated, col: 0xd3cec1, rough: .6, age: .4 }, UNDER = { tex: TEX.corrugated, col: 0x8d8473, rough: .8, age: .4 }
/** Heights count from the southern rails. */
const railY = (u: number) => edgeAt(1, u).y - .76
export const OLD = { u: 20.2, v0: -26, v1: 2.6, up: 6.7 }, NEW = { u: 99, half: 6, v0: -30.8, v1: 12.9, up: 6.3 }
/** A rail of steel tubes with upright bars. */
function railing(m: Mesher, a: V3, b: V3, h = 1.15, bars = 1.5) { const L = Math.hypot(b[0] - a[0], b[2] - a[2]), n = Math.max(1, Math.round(L / bars)); for (const e of [h, h * .5, .12]) m.bar([a[0], a[1] + e, a[2]], [b[0], b[1] + e, b[2]], .028, .028, 5); for (let i = 0; i <= n; i++) { const t = i / n, x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t, z = a[2] + (b[2] - a[2]) * t; m.bar([x, y, z], [x, y + h, z], .024, .024, 4) } }
/** Round roof between two lines, striped across: `a`, `b` middle of its eaves; w half its width. */
function arch(m: Mesher, a: V3, b: V3, w: number, rise: number, n: number, looks: readonly (readonly [Parameters<Mesher['look']>[0], number])[], below: Parameters<Mesher['look']>[0]) {
  const L = Math.hypot(b[0] - a[0], b[2] - a[2]), dx = (b[0] - a[0]) / L, dz = (b[2] - a[2]) / L, P = (s: number, j: number, d = 0): V3 => { const t = Math.PI * j / n, r = -Math.cos(t) * (w - d), h = Math.sin(t) * (rise - d); return [a[0] + dx * s - dz * r, a[1] + (b[1] - a[1]) * s / L + h, a[2] + dz * s + dx * r] }
  for (let s = 0, k = 0; s < L - .01; k++) { const [look, d] = looks[k % looks.length], e = Math.min(L, s + d); m.look(look); for (let j = 0; j < n; j++) m.quad(P(e, j), P(s, j), P(s, j + 1), P(e, j + 1)); s = e }
  m.look(below); for (let j = 0; j < n; j++) m.quad(P(0, j, .06), P(L, j, .06), P(L, j + 1, .06), P(0, j + 1, .06))
}
/** Stairs along the platform with landings: from u0 (height top) to u1 (height foot). */
function flight(m: Mesher, u0: number, u1: number, v: number, w: number, top: number, foot: number, flights: number) {
  const d = Math.sign(u1 - u0), run = Math.abs(u1 - u0), n = Math.round((top - foot) / .16), land = 1.7, step = (run - land * (flights - 1)) / (n - flights), P: [number, number][] = [[u0, top]], rest = new Set(Array.from({ length: flights - 1 }, (_, k) => Math.round(n * (k + 1) / flights) - 1)), posts: [number, number][] = []; let u = u0, y = top
  m.look({ tex: TEX.granite_clad, col: 0x8f897f, rough: .7, age: .5 }); for (let i = 0; i < n; i++) { const x = u, l = rest.has(i) ? land : step; y -= (top - foot) / n; if (d > 0) m.quad([x, y, v + w], [x, y, v - w], [x, y + .16, v - w], [x, y + .16, v + w]); else m.quad([x, y, v - w], [x, y, v + w], [x, y + .16, v + w], [x, y + .16, v - w]); if (i < n - 1) { m.box(x + d * l / 2, y - .03, v, l, .03, 2 * w, 'b'); u += d * l } if (rest.has(i)) { P.push([x, y], [u, y]); posts.push([x + d * land / 2, y]) } } P.push([u, foot])
  for (const s of [-1, 1]) for (let i = 1; i < P.length; i++) { const [a, b] = [P[i - 1], P[i]]; m.look({ ...concrete, col: 0xa49e92, age: .6 }).bar([a[0], a[1] - .15, v + s * w], [b[0], b[1] - .15, v + s * w], .2, .2, 4); m.look(PALE); railing(m, [a[0], a[1], v + s * w], [b[0], b[1], v + s * w], 1.05) }
  // Lattice towers under the landings, on white feet.
  for (const [x, h] of posts) { const g = foot - .05, c = [[-.8, -w], [.8, -w], [.8, w], [-.8, w]] as const; m.look({ tex: TEX.plaster_clean, col: 0xe3e0d8, rough: .9 }); for (const [a, b] of c) m.box(x + a, g, v + b, .6, .35, .6); m.look(PALE); for (const [a, b] of c) m.box(x + a, g, v + b, .14, h - g - .2, .14, 'tb'); for (let k = 0; k < 4; k++) { const [a, b] = [c[k], c[(k + 1) % 4]], q = Math.max(1, Math.round((h - g) / 2.2)); for (let i = 0; i < q; i++) { const y0 = g + .3 + (h - g - .6) * i / q, y1 = g + .3 + (h - g - .6) * (i + 1) / q; m.bar([x + a[0], y0, v + a[1]], [x + b[0], y1, v + b[1]], .04, .04, 4).bar([x + b[0], y0, v + b[1]], [x + a[0], y1, v + a[1]], .04, .04, 4) } } }
}
/** White lift houses at both ends of the old bridge: u, u, v, v. */
const LIFTS: readonly (readonly [Side, number, number, number, number])[] = [[1, 17.2, 23.4, 3, 7.4], [-1, 17.2, 22.6, -31.6, -27.1]]
/** Stairs of the old bridge: side, from, to, middle line, flights. */
const OLD_STAIRS: readonly (readonly [Side, number, number, number, number])[] = [[1, 21.4, 38, .1, 2], [-1, 21.4, 44.5, -23.9, 3]]
export function old(m: Mesher, fine: boolean) {
  const { u, v0, v1 } = OLD, y = railY(u) + OLD.up, mid = (v0 + v1) / 2, L = v1 - v0, r = y + 2.65
  arch(m, [u, r, v0 - .5], [u, r, v1 + .4], 1.5, .35, 3, [[HOOD, 99]], UNDER); m.look({ ...concrete, col: 0xa7a49c }).box(u, y - .3, mid, 2.2, .3, L, ''); for (const s of [-1, 1]) m.look(PALE).box(u + s * 1.12, y - .5, mid, .16, .55, L, '')
  for (const [side, a, b, c, d] of LIFTS) { const f = floor(side, u).y; m.look({ tex: TEX.plaster_clean, col: 0xe2dfd4, rough: .85, age: .5 }).box((a + b) / 2, f - .3, (c + d) / 2, b - a, y + 3.6 - f, d - c).box((a + b) / 2, y + 3.3, (c + d) / 2, 3.2, 1.7, 2.8); m.look({ ...concrete, col: 0xb7b2a6 }).box((a + b) / 2, y + 3.25, (c + d) / 2, b - a + .3, .12, d - c + .3, '') }
  if (!fine) return
  m.glass(0x4c5a63, .5, .25, 4); for (const [, a, b, c, d] of LIFTS) for (const e of [0, 180]) for (const k of [-1.2, 1.2]) { m.push().move((a + b) / 2, y + .9, (c + d) / 2).turn(90 + e).move(k, 0, (b - a) / 2); m.quad([-.45, 0, .03], [.45, 0, .03], [.45, 1.4, .03], [-.45, 1.4, .03], 0, 0, 1, 1); m.pop() }
  m.look(PALE); const n = 11; for (const s of [-1, 1]) { const x = u + s * 1.12; m.box(x, r - .12, mid, .14, .14, L, ''); for (let i = 0; i <= n; i++) m.box(x, y, v0 + L * i / n, .12, 2.6, .12, 'tb'); for (let i = 0; i < n; i++) { const a = v0 + L * i / n, b = a + L / n; m.bar([x, y + .1, a], [x, y + 2.5, b], .035, .035, 4).bar([x, y + 2.5, a], [x, y + .1, b], .035, .035, 4) } railing(m, [x - s * .1, y, v0], [x - s * .1, y, v1], 1.1, 3) }
  for (const [side, v] of [[-1, -25], [-1, -20.6], [1, -3.4], [1, 1.6]] as const) { const f = floor(side, u).y; m.look(PALE); for (const s of [-1, 1]) m.box(u + s, f - .1, v, .25, y - .5 - f + .1, .25, 'tb'); for (let h = f + .4; h < y - 2; h += 2) m.bar([u - 1, h, v], [u + 1, h + 1.9, v], .04, .04, 4).bar([u + 1, h, v], [u - 1, h + 1.9, v], .04, .04, 4) }
  for (const [side, a, b, v, k] of OLD_STAIRS) { const f = floor(side, b).y; flight(m, a, b, v, 1.1, y, f, k); arch(m, [a - .4, r, v], [b + .4, f + 2.5, v], 1.5, .4, 4, [[HOOD, 99]], UNDER); m.look(PALE); for (let i = 0; i <= 8; i++) { const x = a + (b - a) * i / 8, h = r + (f + 2.5 - r) * i / 8, g = y + (f - y) * i / 8; for (const s of [-1, 1]) m.bar([x, g - .2, v + s * 1.1], [x, h + .12, v + s * 1.1], .045, .045, 6) } }
}
const EAVE = 3, RISE = 3
/** Ramps beside the new bridge: side of the tracks, the lane that goes out, the lane that comes back, from and to along the platform. */
const RAMPS: readonly (readonly [Side, number, number])[] = [[1, 7.9, 11.1], [-1, -28.6, -31.6]], R0 = NEW.u + NEW.half, R1 = R0 + 23, LAND = 2.6
export function far(m: Mesher) { old(m, false); const { u, v0, v1, half } = NEW, y = railY(u) + NEW.up; m.look(BLUE).box(u, y - .8, (v0 + v1) / 2, 2 * half, 1, v1 - v0, ''); arch(m, [u, y + EAVE, v0], [u, y + EAVE, v1], half + .3, RISE, 6, [[DARK, 2.4], [LIGHT, 1.5]], UNDER); for (const [, a, b] of RAMPS) { const v = (a + b) / 2; m.look(DARK).box((R0 + R1) / 2 + .6, y + EAVE - .1, v, R1 - R0 + 1.2, .25, 6.6, '') } for (const v of ROWS) for (const s of [-6, 0, 6]) m.look(BLUE).box(u + s * .98, floor(v < -10 ? -1 : 1, u).y, v, .45, y - .7 - floor(v < -10 ? -1 : 1, u).y, .45, 'tb') }
export function hall(m: Mesher) {
  const { u, v0, v1, half } = NEW, y = railY(u) + NEW.up, L = v1 - v0, mid = (v0 + v1) / 2, n = 11, at = (i: number) => v0 + .15 + (L - .3) * i / n
  arch(m, [u, y + EAVE, v0], [u, y + EAVE, v1], half + .3, RISE, 10, [[DARK, 2.4], [LIGHT, 1.5]], UNDER); m.look({ tex: TEX.footpath_tile, col: 0xaaa69c, rough: .8, age: .3 }).box(u, y - .16, mid, 2 * half, .16, L, ''); m.look(BLUE); for (const s of [-1, 1]) { m.box(u + s * half, y - .85, mid, .1, .85, L, ''); for (const e of [-.9, -.04]) m.box(u + s * half, y + e, mid, .34, .06, L, '') }
  m.look({ col: 0x3c4246, rough: .7, age: .4 }); for (let k = 1; k < 11; k++) m.box(u - half + 2 * half * k / 11, y - .72, mid, .16, .56, L, 't'); for (const v of [v0 + L * .28, v0 + L * .5, v0 + L * .72]) m.box(u, y - .66, v, 2 * half - .3, .3, .16, 't')
  // Arched ribs, posts below them, two lines of tubes between the posts.
  for (let i = 0; i <= n; i++) { const v = at(i), P = Array.from({ length: 11 }, (_, k): V3 => { const t = Math.PI * k / 10; return [u - Math.cos(t) * (half + .1), y + EAVE + Math.sin(t) * (RISE - .15), v] }); m.look(BLUE); for (let k = 1; k < P.length; k++) m.bar(P[k - 1], P[k], .09, .09, 4); for (const s of [-1, 1]) m.box(u + s * half, y - .1, v, .2, EAVE + .15, .2, 'b') }
  for (const s of [-1, 1]) m.box(u + s * half, y + 2.2, mid, .07, .07, L, ''); m.look(steel); railing(m, [u - half + .15, y, v0], [u - half + .15, y, v1], 1.2, 2); for (const [a, b] of [[v0, RAMPS[1][1] + 1.3], [RAMPS[1][1] + 1.4, RAMPS[1][1] + 1.5], [RAMPS[1][1] + 4.5, RAMPS[0][1] - 1.5], [RAMPS[0][1] + 1.5, v1]]) if (b - a > .5) railing(m, [u + half - .15, y, a], [u + half - .15, y, b], 1.2, 2); for (const v of [v0 + .1, v1 - .1]) railing(m, [u - half, y, v], [u + half, y, v], 1.2, 2); m.look({ col: 0xf4f1e4, glow: .8, rough: .5 }); for (let v = v0 + 3; v < v1; v += 6) for (const s of [-1, 1]) m.box(u + s * 3, y + EAVE + 1.6, v, .1, .06, 1.2, 't')
}
/** Rows of columns across the station; six in each. */
const ROWS = [-29.8, -23, 5.6, 12.2]
export function legs(m: Mesher) { const { u, half } = NEW, y = railY(u) + NEW.up; for (const v of ROWS) { const f = floor(v < -10 ? -1 : 1, u).y - .1; for (let k = 0; k < 6; k++) { const x = u - half + .25 + (2 * half - .5) * k / 5; m.look(BLUE).box(x, f, v, .42, y - .85 - f, .42, 'tb').box(x, y - 1.05, v, .6, .2, .6); m.look({ ...concrete, col: 0xb1ada4 }).box(x, f, v, .7, .35, .7) } m.look(BLUE).box(u, f + (y - f) * .52, v, 2 * half - .5, .28, .22, '').box(u, y - 1.2, v, 2 * half, .35, .3, '') } }
export function ramps(m: Mesher, k: number) {
  const [side, out, home] = RAMPS[k], y = railY(NEW.u) + NEW.up, f = floor(side, R0).y, half = (y + f) / 2, w = 1.35, turn = R1 - LAND, mid = (out + home) / 2, lane = (v: number, a: number, ya: number, b: number, yb: number) => { m.look({ tex: TEX.concrete, col: 0xa8a49a, rough: .85, age: .35 }); m.quad([a, ya, v + w], [b, yb, v + w], [b, yb, v - w], [a, ya, v - w]); m.look({ col: 0x6d7f88, rough: .7, age: .4 }); m.quad([a, ya - .12, v - w], [b, yb - .12, v - w], [b, yb - .12, v + w], [a, ya - .12, v + w]); for (const s of [-1, 1]) { m.look(BLUE).bar([a, ya - .15, v + s * w], [b, yb - .15, v + s * w], .16, .16, 4); m.look(steel); railing(m, [a, ya, v + s * w], [b, yb, v + s * w], 1.1, 1) } }
  lane(out, R0, y, turn, half); lane(home, R0 + .6, f, turn, half); m.look({ tex: TEX.concrete, col: 0xa8a49a, rough: .85, age: .35 }).box((turn + R1) / 2, half - .15, mid, LAND, .15, Math.abs(home - out) + 2 * w, ''); m.look(steel); railing(m, [R1, half, Math.min(out, home) - w], [R1, half, Math.max(out, home) + w], 1.1, 1); for (const v of [out, home]) { const z = v + Math.sign(v - mid) * w; railing(m, [turn, half, z], [R1, half, z], 1.1, 1) }
  // The level roof on forked posts.
  const top = y + EAVE, W = 3.4; for (let x = R0 + .4, i = 0; x < R1 + 1; i++) { const d = i % 2 ? 1.1 : 2.2, e = Math.min(R1 + 1, x + d); m.look(i % 2 ? LIGHT : DARK).box((x + e) / 2, top, mid, e - x, .12, 2 * W, 'ew'); x = e } m.look(BLUE); for (const s of [-1, 1]) m.box((R0 + R1) / 2 + .7, top - .1, mid + s * W, R1 - R0 + .7, .22, .12, '')
  const g = f - .3; for (let i = 0; i < 4; i++) { const u = R0 + 2 + i * 6.3; for (const s of [-1, 1]) { const z = mid + s * 3.1; m.look(BLUE).box(u, g, z, .3, top - .9 - g, .3, 'tb'); for (const e of [-1, 1]) m.bar([u, top - 1, z], [u + e * 1.1, top - .05, z], .08, .08, 5); m.look({ ...concrete, col: 0xb1ada4 }).box(u, g, z, .6, .4, .6) } m.look(BLUE).box(u, top - .14, mid, .14, .16, 2 * W, '') ; const h = y + (half - y) * Math.min(1, (u - R0) / (turn - R0)); m.box(u, h - .45, mid, .2, .22, 6.2, '') }
}
export function solids(s: Solids) {
  for (const v of ROWS) { const f = floor(v < -10 ? -1 : 1, NEW.u).y; for (let k = 0; k < 6; k++) s.addCircle(...world([NEW.u - 5.75 + 2.3 * k, v]), .4, f - 1, f + 6) }
  for (const [side, out, home] of RAMPS) { const f = floor(side, R0).y, a = Math.min(out, home) - 1.6, b = Math.max(out, home) + 1.6, c: [number, number][] = [[R0 + .5, a], [R1 + .5, a], [R1 + .5, b], [R0 + .5, b]]; for (const i of [0, 1, 2]) s.addWall(...world(c[i]), ...world(c[i + 1]), f - 1, f + 5) }
  for (const [side, a, b, c, d] of LIFTS) { const f = floor(side, 20).y, P: [number, number][] = [[a, c], [b, c], [b, d], [a, d]]; P.forEach((p, i) => s.addWall(...world(p), ...world(P[(i + 1) % 4]), f - 1, f + 9)) }
  for (const [side, a, b, v] of OLD_STAIRS) { const f = floor(side, b).y; for (const e of [-1.2, 1.2]) s.addWall(...world([a, v + e]), ...world([b, v + e]), f - 1, f + 2.5) }
}
export type { Side }
