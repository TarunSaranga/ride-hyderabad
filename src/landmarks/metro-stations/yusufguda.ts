import type { Mesher } from '../../core/mesh'
import { boxSolid, cover, even, stair, wallTo, type Flight } from './access'
import { across, lit, names, pierBoards, type Lines } from './boards'
import { end, generator, neck, room, type EndHole } from './ends'
import { farArm } from './far'
import { SITES } from './line'
import { bx, LOOK, p3, q4, railing, wa } from './shape'
import type { Spec } from './spec'
import type { Station } from './station'
import { armSolid, door, entrance, planter, type Arm } from './street'
import { hungName } from './small'
import { pierAt } from './under'
import { typical } from './walls'
/**
 * Yusufguda: the plain outfit of the line, cream walls without a sponsor's colours, ten piers C1533 to C1524. On the west side three stairs under dark sheet roofs hang on a long
 * passage that stands on its own row of square columns; on the east side two stairs. Read on street photos of 11 February 2020 (KartaView 2080250, pictures 226 to 246), places along the
 * box counted by the numbers on the piers, +-3 m; box from OpenStreetMap (way 635428048). docs/research/landmarks/metro-yusufguda.json.
 * guess: the west stairs' distance from the road +-1 m; the east stairs, seen only through the piers, +-5 m; the north-east end, as at the other stations; the way from the passage into the hall.
 */
const H = 69.45, at = (along: number) => along - H, HALL: [number, number] = [at(33), at(106)], WORDS = 'YUSUFGUDA METRO STATION'
const DARK = { tex: LOOK.sheet.tex, col: 0x565b5e, rough: 0.65, metal: 0.15, age: 0.55 }, CREAM = { ...LOOK.wall, col: 0xddd0a9 }
const flight = (k: 1 | -1, top: number, foot: number): Flight => ({ k, v0: 11.25, v1: 14.55, way: [...even(at(top), at(foot - Math.sign(foot - top) * 2.4), 2, 2).map(([s, t]) => [s, t * 0.94] as const), [at(foot), 1]], roof: 'bent', sheet: DARK, flat: true })
/** West side from the south: down to the south, down to the north, and at the far end of the passage down to the north again. */
const WS: Arm = { board: WORDS, F: flight(-1, 26, 2) }, WM: Arm = { board: WORDS, F: flight(-1, 32.6, 57.5) }, WN: Arm = { board: WORDS, F: flight(-1, 104, 128) }
const ES: Arm = { board: WORDS, F: flight(1, 88, 64) }, EN: Arm = { board: WORDS, F: flight(1, 101, 126) }
const ARMS = [WS, WM, WN, ES, EN], PASS = { s0: at(61), s1: at(100.8), v0: 11.45, v1: 14.35, h: -7.3 }
const arm = (A: Arm) => { const F = A.F, [s0, s1] = door(A), d = F.way[F.way.length - 1][0] < F.way[0][0]; return [(S: Spec) => stair(S, F), (S: Spec) => cover(S, F), (S: Spec) => neck(S, { k: F.k, s0, s1, v1: F.v1, open: d ? 'a' : 'z', from: F.v0 })] }
/** The passage beside the box: floor, parapets of railing, the edge beam, square columns 7 m apart. */
const passage = (S: Spec) => (m: Mesher) => {
  const { s0, s1, v0, v1, h } = PASS, n = Math.round((s1 - s0) / 6.7), k = -1; m.look({ ...LOOK.floor, col: 0x8b8f8e }); q4(m, k, p3(s0, v1, h), p3(s1, v1, h), p3(s1, v0, h), p3(s0, v0, h)); m.look(LOOK.concrete); bx(m, k, s0, s1, v0, v0 + 0.35, h - 0.75, h + 0.12, ''); bx(m, k, s0, s1, v1 - 0.35, v1, h - 0.75, h + 0.12, ''); m.look(LOOK.under); q4(m, k, p3(s0, v0, h - 0.4), p3(s1, v0, h - 0.4), p3(s1, v1, h - 0.4), p3(s0, v1, h - 0.4))
  for (const v of [v0 + 0.1, v1 - 0.1]) railing(m, [[s0, k * v, h + 0.1], [s1, k * v, h + 0.1]], 1.05, 2.2); m.look(LOOK.grey); for (let i = 0; i <= n; i++) { const s = s0 + 0.6 + (s1 - s0 - 1.2) * i / n, c = (v0 + v1) / 2; bx(m, k, s - 0.45, s + 0.45, c - 0.45, c + 0.45, S.f.low(s, k * c) - 0.5, h - 1.1, 'tb'); bx(m, k, s - 0.4, s + 0.4, v0, v1, h - 1.1, h - 0.4, 't') }
  m.look({ ...DARK, col: 0x6d7275 }); q4(m, k, p3(s0, v1 + 0.3, h + 2.75), p3(s1, v1 + 0.3, h + 2.75), p3(s1, v0 - 0.3, h + 3), p3(s0, v0 - 0.3, h + 3)); m.look(LOOK.lining); q4(m, k, p3(s0, v0 - 0.3, h + 2.96), p3(s1, v0 - 0.3, h + 2.96), p3(s1, v1 + 0.3, h + 2.71), p3(s0, v1 + 0.3, h + 2.71)); m.look(LOOK.steel); for (let s = s0 + 0.3; s < s1; s += 3.3) for (const v of [v0 + 0.1, v1 - 0.1]) bx(m, k, s - 0.05, s + 0.05, v - 0.05, v + 0.05, h, h + 2.75, 'tb')
}
/** Where the passage meets the box. */
const LINK = { k: -1, s0: PASS.s0, s1: PASS.s0 + 2.6, v1: PASS.v0, col: false } as const
const BOARD: Lines = { left: [['yusufguda_te', 0.33, -1.2], ['yusufguda_hi', 0.4, -1.95]], right: [['yusufguda_en', 0.34, -1.2], ['yusufguda_ur', 0.36, -2.0]], bar: [-2.2, -0.78], badge: 0.32 }
const nameAt = (part: 'front' | 'sides') => (S: Spec) => (m: Mesher) => { for (const d of [-1, 1] as const) { across(m, d * S.f.L / 2, d, d * 7.32, -0.3, () => names(m, BOARD, part)); if (part === 'front') across(m, d * S.f.L / 2, d, d * 7.35, 0, () => lit(m, S)) } }
const OPEN: EndHole[] = [[2.1, 5.1, -5.6, -3.85, 'open'], [5.5, 9.5, -5.6, -3.85, 'open']], SMALL: EndHole[] = [[2.65, 3.3, -5.25, -4.6, 'louvre'], [3.9, 4.55, -5.25, -4.6, 'louvre'], [5.15, 5.8, -5.25, -4.6, 'louvre']]
/** Railing on the kerb of the west footpath, open where the stairs come down and at the drive of the stadium; cabinets and a white room in the median behind the last piers. */
const FENCE: [number, number][] = [[at(6), at(37.6)], [at(44.6), at(52)], [at(61), at(121)]], GEN = [at(122.8), at(130.6)] as const, ROOM = [at(140.5), at(149)] as const
const fences = (S: Spec) => (m: Mesher) => { for (const [a, b] of FENCE) { const n = Math.round((b - a) / 6), P = Array.from({ length: n + 1 }, (_, i) => { const s = a + (b - a) * i / n; return [s, -9.55, S.f.low(s, -9.55)] as const }); railing(m, P, 1.1, 2) } }
export const yusufguda: Station = {
  site: SITES.yusufguda, ways: ARMS.map(a => a.F), drains: [[at(16), at(110)], [at(16), at(75)]],
  spec: f => ({ f, bays: 24, hall: HALL, wall: CREAM, sides: [typical(f.L / 2, HALL, [door(WS), door(WM), door(WN), [LINK.s0, LINK.s1]]), typical(f.L / 2, HALL, [door(ES), door(EN)])] }),
  near: [S => end(S, { dir: -1, left: OPEN, right: SMALL }), S => end(S, { dir: 1, left: OPEN, right: SMALL }), nameAt('front'), S => pierBoards(S, pierAt(S), 1533, -1, 'field'), ...ARMS.flatMap(arm), passage, S => neck(S, LINK), fences, S => generator(S, GEN[0], GEN[1]), S => room(S, ROOM[0], ROOM[1], 1.3, 3.6, { ...LOOK.concrete, col: 0xd8d6cd })],
  close: [nameAt('sides'), hungName(['yusufguda_te', 'yusufguda_hi', 'yusufguda_en', 'yusufguda_ur']), S => pierBoards(S, pierAt(S), 1533, -1, 'words'), ...ARMS.map(entrance), S => m => { const P = pierAt(S); for (const i of [1, 3, 5, 7]) planter(S, P[i] + 1.9, P[i + 1] - 1.9, i)(m) }],
  far: [S => m => { for (const A of ARMS) { farArm(S, A.F)(m); const [a, b] = door(A); m.look(CREAM); bx(m, A.F.k, a, b, 9.9, A.F.v1, -8.2, -6.35, 'i') } m.look(LOOK.grey); bx(m, -1, PASS.s0, PASS.s1, PASS.v0, PASS.v1, -8.05, -6.3, ''); for (let i = 0; i < 7; i++) { const s = PASS.s0 + 0.6 + (PASS.s1 - PASS.s0 - 1.2) * i / 6; bx(m, -1, s - 0.45, s + 0.45, 12.45, 13.35, S.f.low(s, -12.9) - 0.5, -8.05, 'tb') }
    m.look(LOOK.black); for (const d of [-1, 1] as const) wa(m, 1, d * (H + 0.04), d, d * 7.5 - 2, d * 7.5 + 2, -5.6, -3.85) }],
  solids(S, s) {
    for (const A of ARMS) armSolid(S, s, A); boxSolid(S, s, 1, GEN[0], GEN[1], -1.2, 1.2, S.f.ground0(GEN[0], 0) + 3); boxSolid(S, s, 1, ROOM[0], ROOM[1], -1.3, 1.3, S.f.ground0(ROOM[0], 0) + 3.6); const P = pierAt(S); for (const i of [1, 3, 5, 7]) boxSolid(S, s, 1, P[i] + 1.9, P[i + 1] - 1.9, -0.8, 0.8, S.f.ground0(P[i], 0) + 0.72)
    const n = Math.round((PASS.s1 - PASS.s0) / 6.7); for (let i = 0; i <= n; i++) { const c = PASS.s0 + 0.6 + (PASS.s1 - PASS.s0 - 1.2) * i / n; boxSolid(S, s, -1, c - 0.45, c + 0.45, 12.45, 13.35, S.f.y(c, -8.4)) }
    for (const [a, b] of FENCE) for (let q = a; q < b - 1; q += 8) { const e = Math.min(b, q + 8), g = Math.min(S.f.ground0(q, -9.55), S.f.ground0(e, -9.55)); wallTo(S, s, [q, -9.55], [e, -9.55], g - 0.5, g + 1.3) }
  },
}
