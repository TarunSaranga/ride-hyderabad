// Platforms 1 and 2 of HITEC City: slabs, shelters, name boards, lamps and walls. From the pictures of February 2025: a white kerb, 1.5 m of red tiles, a yellow strip, grey concrete; two shelters with
// blue columns in stone seats beside the old hall, whose roofs reach over the tracks, and long ones on pale H-shaped columns; the yellow boards on bent white pipes. Measured there, +-1 m: the shelters'
// lines and heights. guess: shelters on platform 1 east of the new footbridge, which the newspapers of 2026 speak of, are left out, for no picture shows where they stand.
import type { Mesher } from '../../core/mesh.ts'
import type { Solids } from '../../core/solids.ts'
import { TEX } from '../../core/texindex.ts'
import { word } from '../metro-stations/boards.ts'
import names from './words.json' with { type: 'json' }
import { back, block, concrete, edgeAt, paint, PLATFORM, steel, world, type Side } from './site.ts'

type Word = Parameters<typeof word>[1]
export const NAMES = names as unknown as Record<'te' | 'hi' | 'en' | 'ur', Word>
const SIDES: readonly Side[] = [-1, 1], RAMP = 9
export const floor = (side: Side, u: number) => { const [a, b] = PLATFORM[side].u, e = edgeAt(side, u); return { v: e.v, y: e.y - Math.max(0, 1 - Math.min(u - a, b - u) / RAMP) * .95 } }
const cuts = (side: Side) => { const [a, b] = PLATFORM[side].u, o = [a, a + RAMP]; for (let u = a + RAMP + 14; u < b - RAMP - 4; u += 14) o.push(u); return [...o, b - RAMP, b] }
const RED = { tex: TEX.footpath_tile, col: 0xa3574a, rough: .85, age: .45 }, FACE = { tex: TEX.plaster_clean, col: 0x9c4a3a, rough: .92, age: .6 }
/** Across a platform: from, to (metres from its edge) and look; the last strip ends at the back. */
const STRIPS = [[0, .3, { tex: TEX.concrete, col: 0xd9d4c8, rough: .9, age: .5 }], [.3, 1.8, RED], [1.8, 2.3, { tex: TEX.tactile_yellow, col: 0xc39a45, rough: .9, age: .4 }], [2.3, 99, { tex: TEX.concrete, col: 0xa7a299, rough: .9, age: .45 }]] as const, /** the same from afar */ BROAD = [[0, 99, STRIPS[3][2]]] as const
export function slabs(m: Mesher, lo: number, hi: number, flat = false) {
  for (const s of SIDES) { const c = cuts(s); for (let i = 1; i < c.length; i++) { if (c[i] <= lo || c[i] > hi) continue
    const [p, q] = [c[i - 1], c[i]], A = floor(s, p), B = floor(s, q), wa = back(s, p), wb = back(s, q), side = (y0: number, v0: number, y1: number, v1: number, d: number) => m.quad([p, y0 - d, v0], [q, y1 - d, v1], [q, y1, v1], [p, y0, v0]), rear = (y0: number, v0: number, y1: number, v1: number, d: number) => m.quad([q, y1 - d, v1], [p, y0 - d, v0], [p, y0, v0], [q, y1, v1])
    for (const [from, to, look] of flat ? BROAD : STRIPS) { const a0 = A.v + s * from, b0 = B.v + s * from, a1 = to > 9 ? wa : A.v + s * to, b1 = to > 9 ? wb : B.v + s * to; m.look(look); if (s < 0) m.quad([p, A.y, a0], [q, B.y, b0], [q, B.y, b1], [p, A.y, a1], p, 0, q, Math.abs(a1 - a0)); else m.quad([q, B.y, b0], [p, A.y, a0], [p, A.y, a1], [q, B.y, b1], -q, 0, -p, Math.abs(a1 - a0)) }
    m.look(FACE); if (s > 0) rear(A.y, A.v, B.y, B.v, 1.7); else side(A.y, A.v, B.y, B.v, 1.7); m.look({ ...concrete, col: 0x9c968b, age: .7 }); if (s > 0) side(A.y, wa, B.y, wb, 1.7); else rear(A.y, wa, B.y, wb, 1.7)
  } }
}
/** A shelter: side, from and to along the platform, its two edges across, the row of columns, how high its underside lies, and its kind. */
interface Shelter { side: Side; a: number; b: number; v0: number; v1: number; col: number; up: number; blue: boolean; first: number; step: number }
export const SHELTERS: Shelter[] = [
  { side: 1, a: 39, b: 75.5, v0: -6.7, v1: 2.7, col: -2, up: 5, blue: true, first: 41.5, step: 7.17 }, { side: -1, a: 49, b: 86, v0: -27, v1: -17.6, col: -21.7, up: 5, blue: true, first: 50.6, step: 7.5 },
  { side: 1, a: -58, b: 16, v0: -4.6, v1: 3.3, col: -.4, up: 4.2, blue: false, first: -55, step: 7.5 }, { side: -1, a: -44, b: 16, v0: -26, v1: -18.3, col: -22.2, up: 4.2, blue: false, first: -41, step: 7.5 },
  { side: 1, a: 77, b: 91.5, v0: -4.4, v1: 3.4, col: -.4, up: 4.2, blue: false, first: 80.5, step: 7.5 }, { side: 1, a: 106.5, b: 228, v0: -4.2, v1: 3.7, col: -.2, up: 4.2, blue: false, first: 109, step: 7.4 }]
const columns = (r: Shelter) => { const o: number[] = []; for (let u = r.first; u < r.b - 1; u += r.step) o.push(u); return o }
const SHEET = { tex: TEX.corrugated, col: 0x4b82bd, rough: .6, metal: .2, age: .4 }, DUST = { tex: TEX.corrugated, col: 0xad9e84, rough: .8, metal: .05, age: .5 }, FASCIA = { tex: TEX.corrugated, col: 0x2a5fae, rough: .55, metal: .15, age: .3 }, PALE = { tex: TEX.corrugated, col: 0xcabfa9, rough: .75, age: .3 }, DARK = { tex: TEX.corrugated, col: 0x6b645d, rough: .8, age: .4 }, BLUE = { col: 0x2374b5, rough: .5, metal: .15, age: .55 }, STONE = { col: 0xb4aea2, rough: .8, age: .45 }
/** What stands from `lo` to `hi` along the platforms, for the station is two models. */
export function roofs(m: Mesher, lo: number, hi: number, flat = false) {
  for (const r of SHELTERS) { const { side, a, b, v0, v1, up } = r, n = Math.max(1, Math.round((b - a) / (flat ? 40 : r.step))), mid = (v0 + v1) / 2, Y = (u: number) => floor(side, u).y + up, F = r.blue ? .75 : .45, e = .32
    for (let i = 0; i < n; i++) { const p = a + (b - a) * i / n, q = a + (b - a) * (i + 1) / n, P = Y(p), Q = Y(q); if (q <= lo || q > hi) continue
      m.look(r.blue ? DUST : SHEET); m.quad([p, P + F, v1], [q, Q + F, v1], [q, Q + F + e, mid], [p, P + F + e, mid]); m.quad([q, Q + F, v0], [p, P + F, v0], [p, P + F + e, mid], [q, Q + F + e, mid])
      m.look(FASCIA); m.quad([p, P, v1], [q, Q, v1], [q, Q + F, v1], [p, P + F, v1]); m.quad([q, Q, v0], [p, P, v0], [p, P + F, v0], [q, Q + F, v0]); m.look(r.blue ? DARK : PALE); m.quad([p, P, v0], [q, Q, v0], [q, Q, v1], [p, P, v1])
      if (!flat) { m.look({ col: 0xf4f1e4, glow: .8, rough: .5 }); for (const v of [v0 + 1.6, v1 - 1.6]) m.box((p + q) / 2, (P + Q) / 2 - .07, v, 1.2, .06, .12, 't') } }
    for (const [u, d] of [[a, -1], [b, 1]] as const) { if (u <= lo || u > hi) continue; const y = Y(u), c: [number, number, number][] = [[u, y, v0], [u, y, v1], [u, y + F, v1], [u, y + F + e, mid], [u, y + F, v0]]; m.look(FASCIA); const [A, B, C, D, E] = d < 0 ? c : [c[1], c[0], c[4], c[3], c[2]]; m.quad(A, B, C, E); const i = m.v(...E, d, 0, 0, 0, 0), j = m.v(...C, d, 0, 0, 1, 0), k = m.v(...D, d, 0, 0, .5, .3); m.tri(i, j, k) }
    for (const [i, u] of columns(r).entries()) { if (u <= lo || u > hi) continue; const f = floor(side, u).y, top = Y(u), v = r.col
      if (flat) { m.look(r.blue ? BLUE : STONE).box(u, f, v, .5, top - f, .8, 'tb'); continue }
      if (r.blue) { m.look({ tex: TEX.granite_clad, col: 0x8d8a80, rough: .5, age: .35 }).box(u, f, v, 1.5, .5, 2, 'b'); m.look({ tex: TEX.granite_clad, col: 0x2e2b2b, rough: .4, age: .3 }).box(u, f, v, 1.54, .14, 2.04, 'tb'); m.look(BLUE).box(u, f + .5, v, .5, top - f - .5, .85, 'tb'); m.look({ ...BLUE, col: 0x1f66a2 }); for (const d of [-1, 1]) m.box(u, f + .5, v + d * .46, .62, top - f - .5, .1, 'tb')
        // Advertisements hang at the columns. guess: their colours; what they say is left out.
        for (const d of [-1, 1]) m.look({ col: [0xc9b06a, 0x2a2a2d, 0x96534a][(i + (d > 0 ? 1 : 0)) % 3], rough: .5, age: .2 }).box(u + d * .42, f + 2.7, v, .1, 1.9, 1.25, '') }
      else { m.look(STONE).box(u, f + .1, v, .1, top - f - .1, .62, 'tb'); for (const d of [-1, 1]) m.box(u, f + .1, v + d * .33, .46, top - f - .1, .06, 'tb'); m.look({ ...concrete, col: 0xb3aea4 }).box(u, f, v, .9, .1, 1.1, 'b'); m.look({ col: 0x274f8c, rough: .7, age: .3 }).box(u, top - .03, (v0 + v1) / 2, .55, .05, v1 - v0 - .05, 't') } }
  }
}
/** Red benches between the columns; stone blocks stand where there is no roof. */
const benchesAt = (r: Shelter) => columns(r).slice(0, -1).map(u => u + r.step / 2)
/** The yellow boards at the ends: side, along, across. guess: the western one of platform 1 is left out. */
const BOARDS = [[1, -122, -.6], [1, 389, 2.4], [-1, 386, -21.8]] as const
export function boards(m: Mesher, lo: number, hi: number) {
  for (const letters of [false, true]) for (const [side, u, v] of BOARDS) for (const d of [-1, 1]) { if (u <= lo || u > hi) continue; const y = floor(side, u).y; m.push().move(u, y, v).turn(d * 90)
    if (!letters) { if (d > 0) { m.look(paint(0xd9d7d0, .5)); for (const s of [-1, 1]) { m.bar([s * 1.75, 0, 0], [s * 1.75, 2.75, 0], .07, .07, 8); let a: [number, number, number] = [s * 1.75, 2.75, 0]; for (let k = 1; k <= 4; k++) { const t = Math.PI / 2 * k / 4, b: [number, number, number] = [s * (1.75 - .4 * (1 - Math.cos(t))), 2.75 + .4 * Math.sin(t), 0]; m.bar(a, b, .07, .07, 8); a = b } m.look({ tex: TEX.plaster_clean, col: 0xdcd9d2, rough: .9 }).box(s * 1.75, -.05, 0, .4, .3, .4); m.look(paint(0xd9d7d0, .5)) } } m.look({ col: 0xe59a12, rough: .5, age: .25 }); m.quad([-1.4, 1.95, .05], [1.4, 1.95, .05], [1.4, 3.85, .05], [-1.4, 3.85, .05]); m.look({ col: 0x1b1b1d, rough: .6 }).box(0, 1.9, 0, 2.9, 2, .08, 'ns') }
    else { m.look({ col: 0x17171a, rough: .6, age: .2 }); ([['te', 3.55], ['hi', 3.06], ['en', 2.6], ['ur', 2.18]] as const).forEach(([k, cy]) => { const w = NAMES[k], em = Math.min(.42, 2.5 / w.w * 1000), s = em / 1000; word(m, w, -w.w * s / 2, cy - w.h * s / 2 + w.b * s, .055, em, 0, 'front') }) }
    m.pop() }
}
/** Lamp posts every 22 m. guess: their number. */
const lampsAt = (side: Side) => { const [a, b] = PLATFORM[side].u, o: number[] = []; for (let u = a + 14; u < b - 8; u += 22) if (!SHELTERS.some(r => r.side === side && u > r.a - 3 && u < r.b + 3) && Math.abs(u - 20) > 5 && Math.abs(u - 99) > 9 && Math.abs(u - 333) > 48) o.push(u); return o }
/** The white wall behind the platforms stands open at the halls, the ramps and the lift houses. */
const GAPS: Record<Side, readonly (readonly [number, number])[]> = { [-1]: [[16, 90], [92, 132]], [1]: [[-6, 86], [92, 132]] }
const backs = (side: Side) => { const [a, b] = PLATFORM[side].u, o: [number, number][] = []; let u = a + RAMP; for (const [p, q] of GAPS[side]) { o.push([u, p]); u = q } o.push([u, b - RAMP]); return o }
const WALL = { tex: TEX.plaster_clean, col: 0xdedad0, rough: .92, age: .6 }, CAP = { col: 0x6d9bb8, rough: .7, age: .4 }
export function furniture(m: Mesher, lo: number, hi: number) {
  for (const side of SIDES) {
    lampsAt(side).forEach(u => { if (u <= lo || u > hi) return; const y = floor(side, u).y, w = edgeAt(side, u).v + side * 5; m.look(steel).bar([u, y - .05, w], [u, y + 5.2, w], .07, .05, 8).bar([u, y + 5.15, w], [u, y + 5.35, w - side * 1.2], .03, .03, 5); m.look({ col: 0xe9edf0, rough: .5, glow: .9 }).box(u, y + 5.3, w - side * 1.4, .16, .06, .5, '') })
    for (const [a, b] of backs(side)) for (let u = a; u < b - .1; u += 14) { if (u <= lo || u > hi) continue; const q = Math.min(b, u + 14), y = Math.min(floor(side, u).y, floor(side, q).y), v = back(side, (u + q) / 2) + side * .12; m.look(WALL).box((u + q) / 2, y - .1, v, q - u, 1.75, .2, 'bew'); m.look(CAP).box((u + q) / 2, y + 1.65, v, q - u, .1, .28, 'ew') }
    // The wall across the eastern end, behind the board.
    const e = PLATFORM[side].u[1] - RAMP + 4; if (e > hi) continue; const y = floor(side, e).y, v0 = edgeAt(side, e).v + side * 1.9, v1 = back(side, e), mid = (v0 + v1) / 2, w = Math.abs(v1 - v0); m.look(WALL).box(e, y - .4, mid, .22, 2, w); m.look(CAP).box(e, y + 1.6, mid, .3, .1, w)
  }
  const seat = { tex: TEX.granite_clad, col: 0x8c3b31, rough: .5, age: .3 }; for (const r of SHELTERS) for (const u of benchesAt(r)) { if (u <= lo || u > hi) continue; const y = floor(r.side, u).y, v = r.col + r.side * .5, d = r.side; m.look(seat).box(u, y + .4, v, 1.7, .06, .42, ''); m.box(u, y + .62, v + d * .26, 1.7, .32, .05, ''); m.look({ ...block, col: 0xd9d5cb }); for (const s of [-.6, .6]) m.box(u + s, y, v, .12, .42, .4, 'tb').box(u + s, y + .42, v + d * .3, .1, .5, .05, 'b') }
}
export function solids(s: Solids) {
  const line = (u0: number, v0: number, u1: number, v1: number, lo: number, hi: number) => s.addWall(...world([u0, v0]), ...world([u1, v1]), lo, hi)
  for (const side of SIDES) { const c = cuts(side); for (let i = 1; i < c.length; i++) { const A = floor(side, c[i - 1]), B = floor(side, c[i]); line(c[i - 1], A.v, c[i], B.v, A.y - 1.8, Math.max(A.y, B.y)) } for (const [a, b] of backs(side)) line(a, back(side, a), b, back(side, b), floor(side, a).y - 2, floor(side, a).y + 1.6)
    for (const u of [c[0], c[c.length - 1]]) { const f = floor(side, u); line(u, f.v, u, back(side, u), f.y - 1.5, f.y + .3) } }
  for (const r of SHELTERS) for (const u of columns(r)) s.addCircle(...world([u, r.col]), r.blue ? .9 : .5, floor(r.side, u).y - 1, floor(r.side, u).y + r.up)
}
