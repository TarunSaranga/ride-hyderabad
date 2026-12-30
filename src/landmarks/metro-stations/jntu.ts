import type { Mesher } from '../../core/mesh'
import { boxSolid, cover, type Flight } from './access'
import { across, lit, names, onSide, pierBoards, sign, type Lines } from './boards'
import { adBoard, drum, end, generator, room, type EndHole } from './ends'
import { farArm } from './far'
import { SITES } from './line'
import { bx, LOOK, wa } from './shape'
import type { Spec } from './spec'
import type { Station } from './station'
import { planter } from './street'
import { hungName } from './small'
import { barrel, closed, course, gauge, hallAt, link, roomFar, roomSolid, stepSolid, steps, type Room } from './rooms'
import { pierAt } from './under'
import { typical } from './walls'
/**
 * JNTU College: plain grey concrete, piers A692 to A701, closed rooms on columns beside both ends of the box, five ways down. Read on street photos of December 2019 (Mapillary 471061090632213, 307027880908213,
 * 2991588027832671, 310065793891258): the camera was solved on the end wall and the numbered piers, rooms +-3 m along the line, +-1 m across; feet of the stairs from OpenStreetMap. docs/research/landmarks/metro-jntu.json.
 * guess: the west end, as the east one; the rooms in the north-west; what changed since 2020, for no later daylight photo was found.
 */
const HALL: [number, number] = [-36.5, 38], WORDS = 'JNTU COLLEGE METRO STATION', DARK = { tex: LOOK.sheet.tex, col: 0x565b5e, rough: 0.65, metal: 0.15, age: 0.55 }, WALL = { ...LOOK.wall, col: 0xcfc9ba }
const SE: Room = { k: 1, s0: 20, s1: 38, v1: 21.3, cols: [16.1, 20.7], vents: [['a', 13.6, -4], ['a', 15.4, -4], ['z', 13.6, -3.2]] }, SW: Room = { k: 1, s0: -36, s1: -20, v1: 21.3, cols: [16.1, 20.7], vents: [['z', 13.4, -4], ['z', 15.6, -4]] }, NE: Room = { k: -1, s0: 38.6, s1: 53, v1: 20, cols: [15.3, 19.3], vents: [['z', 14.2, -4], ['z', 15.8, -4]] }
const LE: Room = { k: 1, s0: 38, s1: 41.6, v1: 21.3, cols: [16.1, 20.7], gaps: [['a', 10, 21.3], ['z', 17.0, 21.2]] }, LW: Room = { k: 1, s0: -39.6, s1: -36, v1: 21.6, cols: [16.1, 21.0], gaps: [['z', 10, 21.6], ['a', 18.2, 21.4]] }
const LN: Room = { k: -1, s0: 35.2, s1: 38.6, v1: 18.8, cols: [15.3, 18.3], gaps: [['z', 10, 18.8], ['a', 15.6, 18.7]] }, LV: Room = { k: -1, s0: -36.2, s1: -32.8, v1: 18.8, cols: [15.3, 18.3], gaps: [['a', 15.6, 18.7]] }
/** South: stair and escalator under a barrel of pale sheet, down to the east; stair down to the west. North: two stairs, both down to the west. */
const A: Flight = { k: 1, v0: 17.0, v1: 21.2, way: course(41.6, 71.7), roof: 'none', esc: 1.4, escFrom: 1, escTo: 4 }, B: Flight = { k: 1, v0: 18.3, v1: 21.4, way: course(-39.6, -76), roof: 'bent', sheet: DARK, flat: true }
const N1: Flight = { k: -1, v0: 15.6, v1: 18.7, way: course(35.2, 6.2), roof: 'bent', sheet: DARK, flat: true }, N2: Flight = { k: -1, v0: 15.6, v1: 18.7, way: course(-36.2, -76.6), roof: 'bent', sheet: DARK, flat: true }
const BENT = [B, N1, N2], WAYS = [A, ...BENT], SHUT = [SE, SW, NE], OPEN = [LE, LW, LN, LV]
const BOARD: Lines = { left: [['jntu_te', 0.35, -3.12], ['jntu_hi', 0.49, -3.68]], right: [['jntu_en', 0.4, -3.12], ['jntu_ur', 0.32, -3.66]], bar: [-3.74, -2.9], badge: 0.52 }
const LEFT: EndHole[] = [[2.35, 5.25, -5.7, -3.93, 'door'], [5.74, 9.63, -5.7, -3.93, 'door']], RIGHT: EndHole[] = [[2.78, 6.1, -6.85, -3.83, 'open'], [6.36, 9.7, -6.85, -3.83, 'open']]
/** Roller shutters behind the openings of the right half. */
const shutters = (S: Spec) => (m: Mesher) => { for (const d of [-1, 1] as const) for (const [a, b] of [[2.9, 5.9], [6.5, 9.2]]) { m.look({ tex: 26, col: 0x7d8382, rough: 0.6, metal: 0.35, age: 0.6 }); wa(m, -d, d * (S.f.L / 2 - 2.3), d, a, b, -6.8, -4.3) } }
const nameAt = (part: 'front' | 'sides') => (S: Spec) => (m: Mesher) => { for (const d of [-1, 1] as const) { across(m, d * S.f.L / 2, d, d * 5.68, 0.62, () => names(m, BOARD, part)); if (part === 'front') across(m, d * S.f.L / 2, d, d * 6.6, -0.4, () => lit(m, S)) } }
/** Red wall of a restaurant behind the passage in the south-east. */
const diner = (S: Spec) => (m: Mesher) => { void S; m.look({ col: 0xa32a26, rough: 0.6, age: 0.35 }); bx(m, 1, 38.0, 38.06, 10.4, 16.6, -7.2, -4.55, 'a'); across(m, 38.06, 1, 13.4, 0, () => sign(m, 0, -5.75, 0.02, 2.6, 0.9, [['KFC', 0.62]], 0xa32a26, 0xf3efe8, 0.35, false)) }
const GEN = [-30.5, -23] as const, ROOM = [-14.5, -9] as const
export const jntu: Station = {
  site: SITES.jntu, ways: WAYS, drains: [[-52, 12], [-10, 52]],
  spec: f => ({ f, bays: 24, hall: HALL, wall: WALL, plain: true, sides: [typical(f.L / 2, HALL, [[LN.s0, LN.s1], [LV.s0, LV.s1]]), typical(f.L / 2, HALL, [[LE.s0, LE.s1], [LW.s0, LW.s1]])] }),
  near: [S => end(S, { dir: -1, left: LEFT, right: RIGHT }), S => end(S, { dir: 1, left: LEFT, right: RIGHT }), shutters, nameAt('front'), ...[-1, 1].map(d => (S: Spec) => adBoard(S, d as 1 | -1, 0, 3.6, -8.3, -4.7, d > 0 ? 6 : 2, 0)), S => pierBoards(S, pierAt(S), 692, 1, 'field', 'A'),
    ...SHUT.map(closed), ...OPEN.map(link), ...WAYS.map(steps), barrel(A), ...BENT.map(F => (S: Spec) => cover(S, F)), S => drum(S, 1, 30, 18, -1.8), gauge(80, 1.0, 16.4, 1, 9.2), S => generator(S, GEN[0], GEN[1]), S => room(S, ROOM[0], ROOM[1], 1.1, 3.4, { ...LOOK.concrete, col: 0x9d998e })],
  close: [nameAt('sides'), hungName(['jntu_te', 'jntu_hi', 'jntu_en', 'jntu_ur']), S => pierBoards(S, pierAt(S), 692, 1, 'words', 'A'), diner, ...WAYS.map(F => hallAt(F, WORDS, F !== A)), S => m => { const P = pierAt(S); for (const i of [0, 1, 4, 5, 6, 7, 8]) planter(S, P[i] + 1.9, P[i + 1] - 1.9, i)(m) }, S => m => { onSide(m, 1, 29, 21.35, 0, () => { void S; m.look(LOOK.dark); m.box(0, -9.6, 0.05, 1.8, 0.4, 0.08, '') }) }],
  far: [S => m => { for (const F of WAYS) farArm(S, F === A ? { ...F, roof: 'bent', sheet: { col: 0xc9cdcb, rough: 0.7 } } : F)(m); for (const R of SHUT) roomFar(R, true)(S)(m); for (const R of OPEN) roomFar(R, false)(S)(m); m.look(LOOK.black); for (const d of [-1, 1] as const) { wa(m, d, d * (S.f.L / 2 + 0.03), d, 2.35, 9.63, -5.7, -3.93); wa(m, -d, d * (S.f.L / 2 + 0.03), d, 2.78, 9.7, -6.85, -3.83) } }],
  solids(S, s) { for (const F of WAYS) stepSolid(S, s, F); for (const R of [...SHUT, ...OPEN]) roomSolid(S, s, R); for (const v of [1.0, 16.4]) boxSolid(S, s, 1, 79.6, 80.4, v - 0.4, v + 0.4, S.f.ground0(80, v) + 6); boxSolid(S, s, 1, GEN[0], GEN[1], -1.2, 1.2, S.f.ground0(GEN[0], 0) + 3); boxSolid(S, s, 1, ROOM[0], ROOM[1], -1.1, 1.1, S.f.ground0(ROOM[0], 0) + 3.4); const P = pierAt(S); for (const i of [0, 1, 4, 5, 6, 7, 8]) boxSolid(S, s, 1, P[i] + 1.9, P[i + 1] - 1.9, -0.8, 0.8, S.f.ground0(P[i], 0) + 0.72) },
}
