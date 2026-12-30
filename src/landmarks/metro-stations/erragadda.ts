import type { Mesher } from '../../core/mesh'
import { boxSolid, bridge, cover, escalator, even, level, run, stair, stairSolid, tower, wallTo, type Bridge, type Flight, type Tower } from './access'
import { across, lit, names, onSide, panel, plate, type Lines } from './boards'
import { drum, end, generator, type EndHole } from './ends'
import { farArm } from './far'
import { SITES } from './line'
import { bx, face, LOOK, p3, q4, railing, type P2 } from './shape'
import type { Spec } from './spec'
import type { Station } from './station'
import { entrance, planter, type Arm } from './street'
import { hungName } from './small'
import { pierAt } from './under'
import { typical } from './walls'
/**
 * Erragadda: a station of the Red Line over the highway. Unlike those of the Blue Line it has two foot bridges in frames of concrete, one behind the other, that reach over both carriageways to stairs,
 * escalators and lifts on the footpaths. Read on street photos of 2018 to 2020 and 2025 (Mapillary GZUyDJ8sSbG6xIOR_r2mzw, 3ds3VV3CRmKGBcmGYf-SQA, u3IXA6VDFQHhOY2xE8Jwbf); box, bridges, stairs and lifts from
 * OpenStreetMap (ways 635386181 and 1480572423 to 1480572438). docs/research/landmarks/metro-erragadda.json.
 * guess: how deep the beams are, the stairs' distance from the road +-1.5 m, the right half of the end walls, which stair has how many landings.
 */
const H = 70.95, HALL: [number, number] = [-31.4, 34.8], WORDS = 'ERRAGADDA METRO STATION', F0 = -7.3
const WALL = { ...LOOK.wall, col: 0xd3cbb6 }, SHEET = { tex: LOOK.sheet.tex, col: 0xaab0b3, rough: 0.55, metal: 0.3, age: 0.45 }, FRAME = { ...LOOK.concrete, col: 0xb9b3a4 }
const BR = [{ s0: -36.6, s1: -32.2 }, { s0: 35.4, s1: 39.8 }] as const
/** One side of a bridge: the column at the kerb, the outer end, where the stairs leave. */
interface Side extends Bridge { k: 1 | -1; b: 0 | 1; kerb: number; out: 'a' | 'z'; end: number }
const half = (k: 1 | -1, b: 0 | 1, kerb: number, end: number, open: Bridge['open']): Side => ({ ...BR[b], k, b, kerb, end, v0: k > 0 ? 9.9 : -end, v1: k > 0 ? end : -9.9, out: b ? 'z' : 'a', open })
const F = (k: 1 | -1, v0: number, v1: number, way: readonly P2[], roof: Flight['roof']): Flight => ({ k, v0, v1, way, roof, sheet: SHEET })
const WN: Arm = { board: WORDS, F: F(1, 16.2, 19.2, even(BR[0].s1, -2.4, 3), 'barrel') }, WS: Arm = { board: WORDS, F: F(1, 17.6, 20.6, even(BR[1].s1, 70.6, 3), 'barrel') }
const EN: Arm = { board: WORDS, F: F(-1, 18.6, 21.6, even(BR[0].s0, -64.6, 4), 'steps') }, ES: Arm = { board: WORDS, F: F(-1, 16.2, 19.2, even(BR[1].s1, 71, 3), 'barrel') }
/** Escalators, one straight slope each. */
const MW = F(1, 17.9, 19.5, [[BR[1].s0, 0], [6.2, 1]], 'barrel'), ME = F(-1, 16.5, 18.1, [[BR[1].s0, 0], [4.6, 1]], 'barrel')
const ARMS = [WN, WS, EN, ES], MOVING = [MW, ME], ways = [...ARMS.map(a => a.F), ...MOVING]
const SIDES: Side[] = [half(1, 0, 15.6, 19.5, [['z', 16.2, 19.2], ['a', 17.2, 19.2]]), half(1, 1, 17, 20.9, [['z', 17.6, 20.6], ['a', 17.9, 19.5]]), half(-1, 0, 17.4, 21.9, [['a', -21.6, -18.6], ['z', -21.2, -19.2]]), half(-1, 1, 15.6, 19.5, [['z', -19.2, -16.2], ['a', -18.1, -16.5]])]
const LIFTS: Tower[] = [{ k: 1, s0: -39.4, s1: -36.75, v0: 16.9, v1: 19.5, top: -2.6, door: 'a', look: FRAME }, { k: -1, s0: -32.05, s1: -29.4, v0: 18.9, v1: 21.5, top: -2.6, door: 'z', look: FRAME }]
const ROOF = F0 + 5, /** the middle of a beam is this much thinner than its ends */ HAUNCH = 0.55
/** Concrete frame round a bridge: columns at the kerb and at the outer end, on both edges, and the roof slab with its bowed underside. */
const frame = (B: Side) => (S: Spec) => (m: Mesher) => {
  const k = B.k, V = [10.05, B.kerb, B.end + 0.35], cols = [B.kerb, B.end + 0.05]
  m.look(FRAME); for (const v of cols) for (const s of [B.s0 + 0.35, B.s1 - 0.35]) bx(m, k, s - 0.35, s + 0.35, v - 0.45, v + 0.3, S.f.low(s, k * v) - 0.6, ROOF - 0.9, 'tb')
  for (const [a, b] of [[V[0], V[1] - 0.45], [V[1] + 0.3, V[2] - 0.75]]) { if (b - a < 0.6) continue; const n = b - a > 3 ? 6 : 3; for (let i = 0; i < n; i++) { const t0 = i / n, t1 = (i + 1) / n, v0 = a + (b - a) * t0, v1 = a + (b - a) * t1, y = (t: number) => ROOF - 0.62 - HAUNCH * (2 * t - 1) ** 2
      for (const [s, d] of [[B.s0 - 0.1, -1], [B.s1 + 0.1, 1]] as const) face(m, k, [[v0, y(t0)], [v1, y(t1)], [v1, ROOF], [v0, ROOF]], s, d); m.look(LOOK.inner); q4(m, k, p3(B.s0 - 0.1, v0, y(t0)), p3(B.s1 + 0.1, v0, y(t0)), p3(B.s1 + 0.1, v1, y(t1)), p3(B.s0 - 0.1, v1, y(t1))); m.look(FRAME) } }
  for (const v of [B.kerb - 0.08, B.end - 0.02]) bx(m, k, B.s0 - 0.1, B.s1 + 0.1, v - 0.42, v + 0.42, ROOF - 1.17, ROOF, 't')
  m.look(WALL); bx(m, k, B.s0 - 0.3, B.s1 + 0.3, V[0], V[2] + 0.25, ROOF, ROOF + 0.75)
}
const mover = (E: Flight) => [(S: Spec) => (m: Mesher) => { escalator(m, E.k, E.v0, E.v1, run(S, E)); const p = run(S, E), a = p[0], b = p[p.length - 1], c = (E.v0 + E.v1) / 2; m.look(FRAME); for (const t of [0.12, 0.45]) { const s = a[0] + (b[0] - a[0]) * t; bx(m, E.k, s - 0.35, s + 0.35, E.v0 + 0.1, E.v1 - 0.1, S.f.low(s, E.k * c) - 0.5, level(p, s) - 0.5, 'tb') } }, (S: Spec) => cover(S, E)]
const BOARD: Lines = { left: [['erragadda_te', 0.4, -1.15], ['erragadda_hi', 0.42, -1.85]], right: [['erragadda_en', 0.36, -1.1], ['erragadda_ur', 0.4, -1.95]], bar: [-2.1, -0.72], badge: 0.34 }
const nameAt = (part: 'front' | 'sides') => (S: Spec) => (m: Mesher) => { for (const d of [-1, 1] as const) { across(m, d * S.f.L / 2, d, d * 7.32, -0.35, () => names(m, BOARD, part)); if (part === 'front') across(m, d * S.f.L / 2, d, d * 7.35, 0, () => lit(m, S)) } }
const OPEN: EndHole[] = [[2.1, 5.2, -5.7, -3.95, 'open'], [5.6, 9.5, -5.7, -3.95, 'open']], SMALL: EndHole[] = [[5.9, 6.5, -3.0, -2.4, 'louvre'], [7.4, 8, -3.0, -2.4, 'louvre'], [2.65, 3.3, -5.25, -4.6, 'louvre'], [3.9, 4.55, -5.25, -4.6, 'louvre'], [8.6, 9.2, -5.25, -4.6, 'louvre']], SOUTH: EndHole[] = [[2.4, 5.6, -6.45, -3.75, 'shutter'], [6, 9.5, -6.45, -3.75, 'open']]
/** Tall board under the girder at both ends, as on the photos; the advertisement is invented. */
const poster = (S: Spec) => (m: Mesher) => { for (const d of [-1, 1] as const) across(m, d * S.f.L / 2, d, 0, 0, () => panel(m, 0, -8.7, 0.08, 3.5, 4.6, d > 0 ? 3 : 1)) }
/** Number plates on the sides of the piers that the traffic passes: A 949 in the north to A 958 in the south, read on A 950 and A 951. */
const plates = (S: Spec) => (m: Mesher) => pierAt(S).forEach((s, i) => { for (const k of [1, -1]) onSide(m, k, s, 1.0, 0, () => plate(m, 0, -12.6, 0.01, `A ${949 + i}`)) })
const GEN = [56.6, 62.6] as const, BEDS = [0, 1, 2, 3, 4, 5, 6, 7]
/** Railing between road and footpath, on the kerb, open where people come down: s from and to, and how far from the middle. */
const FENCE: [k: 1 | -1, from: number, to: number, v0: number, v1: number][] = [[1, -70, -57, 14, 14.1], [1, -45, -40, 14.2, 14.2], [1, -28, -5, 14.3, 15.1], [1, 12, 25.6, 15.6, 16], [1, 42, 66, 16.5, 17.3], [-1, -58, -38, 14.4, 14.5], [-1, -28, -12.8, 14.6, 14.8], [-1, -6, 0, 14.9, 15], [-1, 10, 33, 15.1, 15.3], [-1, 42, 67, 15.3, 15.4]]
const fences = (S: Spec) => (m: Mesher) => { for (const [k, a, b, v, w] of FENCE) { const n = Math.round((b - a) / 6), P = Array.from({ length: n + 1 }, (_, i) => { const s = a + (b - a) * i / n, q = k * (v + (w - v) * i / n); return [s, q, S.f.low(s, q)] as const }); railing(m, P, 1.1, 2) } }
export const erragadda: Station = {
  site: SITES.erragadda, ways, drains: [[-52, 50], [-52, 50]],
  spec: f => ({ f, bays: 24, hall: HALL, wall: WALL, sides: [typical(f.L / 2, HALL, BR.map(b => [b.s0 + 0.2, b.s1 - 0.2] as const)), typical(f.L / 2, HALL, BR.map(b => [b.s0 + 0.2, b.s1 - 0.2] as const))] }),
  near: [S => end(S, { dir: -1, left: OPEN, right: SMALL }), S => end(S, { dir: 1, left: OPEN, right: SOUTH }), nameAt('front'), poster, ...SIDES.flatMap(B => [(S: Spec) => bridge(S, B), frame(B)]), ...ARMS.flatMap(A => [(S: Spec) => stair(S, A.F), (S: Spec) => cover(S, A.F)]), ...MOVING.flatMap(mover), ...LIFTS.map(T => (S: Spec) => tower(S, T)), S => drum(S, 1, -34.4, 12.6, ROOF + 0.75), fences, S => generator(S, GEN[0], GEN[1])],
  close: [nameAt('sides'), hungName(['erragadda_te', 'erragadda_hi', 'erragadda_en', 'erragadda_ur']), plates, ...ARMS.map(entrance), ...BEDS.map(i => (S: Spec) => { const P = pierAt(S); return planter(S, P[i] + 1.9, P[i + 1] - 1.9, i) })],
  far: [S => m => { for (const A of [...ARMS.map(a => a.F), ...MOVING]) farArm(S, A)(m); for (const B of SIDES) { m.look(WALL); bx(m, B.k, B.s0, B.s1, 9.9, B.end, F0 - 1.5, F0 + 0.2, 'i'); bx(m, B.k, B.s0 - 0.3, B.s1 + 0.3, 9.9, B.end + 0.6, ROOF - 0.7, ROOF + 0.75, 'i'); m.look(FRAME); for (const v of [B.kerb, B.end]) bx(m, B.k, B.s0, B.s1, v - 0.4, v + 0.35, S.f.low(B.s0, B.k * v) - 0.6, ROOF - 0.7, 'tb') }
    m.look(FRAME); for (const T of LIFTS) bx(m, T.k, T.s0, T.s1, T.v0, T.v1, S.f.low(T.s0, T.k * T.v0) - 0.5, T.top ?? 0, 'b') }],
  solids(S, s) {
    for (const w of ways) stairSolid(S, s, w); for (const T of LIFTS) boxSolid(S, s, T.k, T.s0, T.s1, T.v0, T.v1, S.f.y(T.s0, T.top ?? 0)); boxSolid(S, s, 1, GEN[0], GEN[1], -1.2, 1.2, S.f.ground0(GEN[0], 0) + 3); const P = pierAt(S); for (const i of BEDS) boxSolid(S, s, 1, P[i] + 1.9, P[i + 1] - 1.9, -0.8, 0.8, S.f.ground0(P[i], 0) + 0.72)
    for (const B of SIDES) for (const v of [B.kerb, B.end + 0.05]) for (const c of [B.s0 + 0.35, B.s1 - 0.35]) boxSolid(S, s, B.k, c - 0.35, c + 0.35, v - 0.45, v + 0.3, S.f.y(c, ROOF))
    for (const [k, a, b, v, w] of FENCE) for (let q = a; q < b - 1; q += 8) { const e = Math.min(b, q + 8), at = (t: number) => k * (v + (w - v) * (t - a) / (b - a)), g = Math.min(S.f.ground0(q, at(q)), S.f.ground0(e, at(e))); wallTo(S, s, [q, at(q)], [e, at(e)], g - 0.5, g + 1.3) }
  },
}
