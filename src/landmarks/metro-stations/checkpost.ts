import type { Mesher } from '../../core/mesh'
import { boxSolid } from './access'
import type { EndHole } from './ends'
import { bx, LOOK, p3, q4, railing, wa } from './shape'
import type { Spec } from './spec'
import { SITES } from './line'
import { CREAM, plain } from './plain'
import { pierAt } from './under'
/**
 * Jubilee Hills Check Post, 184 m long over the crossing of Roads No. 36, 10, 1 and 2: portals of concrete with a column on each footpath carry the box beside the piers in the divider (C1620 in the north-west to C1608 in
 * the south-east), and a second floor of concrete hangs between them over the middle of the station. Read on street photos of 2018 (Mapillary s23I_GFf..., KartaView 1453318 of 19 May 2019), 2020 and 7 February 2026, +-4 m
 * along the box. docs/research/landmarks/metro-checkpost.json. guess: how deep the beams are, the north-west end wall, the stairs of the north-west half, what stands on the second floor.
 */
const L = Math.hypot(3325.18 - 3198.74, 1150.53 - 1017), at = (d: number) => d - L / 2, COL = 12.6, SLAB = [at(47), at(125)] as const, FRAME = { ...LOOK.concrete, col: 0xb7b1a3 }
/** Piers whose portal is left out on the right: the side road runs through there. */
const GAP = [2, 3], W = 0.62
const has = (i: number, k: number) => !(k > 0 && GAP.includes(i))
/** Portals: a square column beside each carriageway, a beam from one to the other through the head of the pier. */
const portals = (S: Spec) => (m: Mesher) => pierAt(S).forEach((s, i) => { m.look(FRAME); for (const k of [1, -1]) { if (has(i, k)) { bx(m, k, s - W, s + W, COL - W, COL + W, S.f.low(s, k * COL) - 0.6, -7.5, 'tb'); bx(m, k, s - W - 0.12, s + W + 0.12, COL - W - 0.12, COL + W + 0.12, S.f.low(s, k * COL) - 0.6, S.f.low(s, k * COL) + 0.35, 'b') } bx(m, k, s - 0.7, s + 0.7, 1.2, has(i, k) ? COL + W : 10.4, -9.25, -7.5, 'i') } })
/** The floor between the portals: long beams with a slab on them, a parapet with a railing at its edge. */
const floor = (S: Spec) => (m: Mesher) => { const [a, b] = SLAB; m.look(FRAME); for (const k of [1, -1]) { for (const v of [2.6, 5, 7.4, 9.8, 12.2]) bx(m, k, a, b, v - 0.24, v + 0.24, -8.75, -7.86, 't'); bx(m, k, a, b, 0, COL + W, -7.88, -7.62, 'i'); bx(m, k, a, b, COL + W - 0.18, COL + W, -7.62, -6.75, 'b'); m.look(LOOK.floor); q4(m, k, p3(a, COL + W, -7.6), p3(b, COL + W, -7.6), p3(b, 10, -7.6), p3(a, 10, -7.6)); railing(m, [[a, k * (COL + W - 0.09), -6.77], [b, k * (COL + W - 0.09), -6.77]], 0.5, 2.6); m.look(FRAME); for (const [s, d] of [[a, -1], [b, 1]] as const) wa(m, k, s, d, 0, COL + W, -7.88, -7.4) } }
/** Closed end walls: cream panels, the dark slot of a drain pipe in each half. */
const SLOT: EndHole[] = [[7.9, 8.25, -7.2, -3.8, 'dark']]
/** Stepped white roofs over the main stairs, lamps under the box. */
const WHITE = { tex: LOOK.sheet.tex, col: 0xdfe0dc, rough: 0.6, metal: 0.05, age: 0.45 }
export const checkpost = plain({
  site: SITES.checkpost, words: 'JUBILEE HILLS CHECK POST METRO', names: ['checkpost_te', 'checkpost_hi', 'checkpost_en', 'checkpost_ur'], hall: [46, 140], first: 1620, piers: 13, bays: 32, out: 13.45, kerb: 11.75, clean: true,
  stairs: [{ k: 1, top: 24, foot: 0, bare: true }, { k: 1, top: 63, foot: 91, roof: 'steps', sheet: WHITE }, { k: 1, top: 150, foot: 176, roof: 'steps', sheet: WHITE }, { k: -1, top: 118, foot: 146, roof: 'steps', sheet: WHITE }, { k: -1, top: 24, foot: -3, bare: true }],
  passages: [{ k: 1, s0: 24, s1: 59.8, link: [48, 51.4], cols: [25.5, 33, 48.5, 56] }, { k: -1, s0: 24, s1: 114.8, link: [60, 64] }],
  lifts: [{ k: 1, s0: 192, s1: 196, door: 'a', v: [13.4, 16.6], top: -6, look: { ...LOOK.wall, col: 0xe6e4dc }, grey: -9.5 }, { k: -1, s0: 20, s1: 24, door: 'a', look: { ...LOOK.wall, col: 0xe6e4dc } }],
  fences: [[1, 4, 37], [1, 50, 88], [1, 94, 173], [-1, 2, 60], [-1, 66, 143]], beds: [], wall: { ...CREAM, col: 0xddd3b8 }, more: { ribTo: -L / 2, pierIn: 2.6 },
  board: { v: 5.6, lines: [['jubilee_te', 0.42, -1.75], ['check_te', 0.42, -2.35], ['jubilee_en', 0.42, -2.95], ['check_en', 0.42, -3.45], ['checkpost_hi', 0.34, -4.1], ['checkpost_ur', 0.36, -4.85]], top: -0.8, badge: 0.42 }, left: SLOT, right: SLOT, drains: [[20, 120, 170], [30, 100, 165]],
  near: [portals, floor],
  far: [S => m => { m.look(FRAME); pierAt(S).forEach((s, i) => { for (const k of [1, -1]) { if (has(i, k)) bx(m, k, s - W, s + W, COL - W, COL + W, S.f.low(s, k * COL) - 0.6, -7.5, 'tb'); bx(m, k, s - 0.7, s + 0.7, 1.2, has(i, k) ? COL + W : 10.4, -9.25, -7.5, 'it') } }); for (const k of [1, -1]) bx(m, k, SLAB[0], SLAB[1], 0, COL + W, -8.3, -6.6, 'i') }],
  solids(S, s) { pierAt(S).forEach((p, i) => { for (const k of [1, -1]) if (has(i, k)) boxSolid(S, s, k, p - W, p + W, COL - W, COL + W, S.f.y(p, -7.5)) }) },
})
