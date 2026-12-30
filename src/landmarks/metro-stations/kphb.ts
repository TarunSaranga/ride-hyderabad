import type { Mesher } from '../../core/mesh'
import { boxSolid, cover, type Flight } from './access'
import { across, lit, names, onSide, panel, pierBoards, sign, word, type Lines } from './boards'
import { adBoard, drum, end, generator, room, type EndHole } from './ends'
import { farArm } from './far'
import { SITES } from './line'
import { NAMES } from './names'
import { bx, LOOK, wa, wq } from './shape'
import type { Spec } from './spec'
import type { Station } from './station'
import { planter } from './street'
import { hungName } from './small'
import { band, barrel, closed, course, deck, hallAt, link, post, roomFar, roomSolid, stepSolid, steps, type Deck, type Room } from './rooms'
import { pierAt } from './under'
import { typical } from './walls'
/**
 * KPHB Colony: pale walls with a red band along the foot, red pier heads with white plates, as painted for the sponsor of 2026; piers A746 to A755. Closed rooms on columns in the south-east and north-west, a walkway with a deep
 * red beam from the west end across the southern carriageway. Shapes from street photos of 2019 (Mapillary 1125016164687290 and 512361126779114: cameras solved on the end walls and the numbered piers, 4 pixels left over;
 * rooms +-2 m), colours from photos of June and July 2026 (1629837604762016, 2044698003085192, 1947320665953685); feet of the stairs from OpenStreetMap. docs/research/landmarks/metro-kphb.json.
 * guess: the inner edge of the walkway; the colours of the south side; the name on the east wall today.
 */
const HALL: [number, number] = [-37.5, 36], WORDS = 'KPHB COLONY METRO STATION', RED = 0xb23a35, DARK = { tex: LOOK.sheet.tex, col: 0x565b5e, rough: 0.65, metal: 0.15, age: 0.55 }, PALE = { tex: LOOK.sheet.tex, col: 0xc6cac8, rough: 0.7, metal: 0.05, age: 0.45 }, WALL = { ...LOOK.wall, col: 0xddd6c7 }, BAND = { tex: LOOK.wall.tex, col: RED, rough: 0.8, age: 0.45 }
const SE: Room = { k: 1, s0: 33, s1: 50, v1: 29.3, cols: [16.0, 24.4, 28.8], vents: [['z', 14.8, -3.6], ['z', 16.8, -3.6], ['z', 27.6, -3.2]] }, NW: Room = { k: -1, s0: -54, s1: -37.7, v1: 20, cols: [16.6, 19.4], vents: [['a', 13.2, -4], ['a', 14.4, -4]] }
const LN: Room = { k: -1, s0: 32, s1: 35.6, v1: 20.2, cols: [16.6, 19.7], gaps: [['a', 16.3, 20.1], ['z', 16.8, 20.1]] }, LV: Room = { k: -1, s0: -37.7, s1: -34.3, v1: 20.0, cols: [16.6, 19.4], gaps: [['a', 10, 20], ['z', 16.8, 19.9]] }
/** South: from the big room down to the west. North: barrel roof down to the west, dark roofs down to the east from both passages. Far south-west: a wide stair under a barrel at the end of the walkway. */
const S1: Flight = { k: 1, v0: 26.0, v1: 29.2, way: course(33, -1.6), roof: 'bent', sheet: DARK, flat: true }, N1: Flight = { k: -1, v0: 16.4, v1: 20.0, way: course(32, 1.5), roof: 'none', esc: 1.3, escFrom: 1, escTo: 4 }, N2: Flight = { k: -1, v0: 16.9, v1: 20.0, way: course(35.6, 70.9), roof: 'bent', sheet: DARK, flat: true }, N3: Flight = { k: -1, v0: 16.9, v1: 20.0, way: course(-34.3, -5.8), roof: 'bent', sheet: DARK, flat: true }
const W0 = -82.6, W1 = -79.4, FW: Flight = { k: 1, v0: 32.2, v1: 36.2, way: course(W1, -32.5, 3, 7.5, 3.5), roof: 'none', esc: 1.4, escFrom: 1, escTo: 6 }
const BENT = [S1, N2, N3], BARREL = [N1, FW], WAYS = [...BENT, ...BARREL], SHUT = [SE, NW], OPEN = [LN, LV]
/** Walkway: out of the west wall under the viaduct, then across the southern carriageway; [s, v]. */
const WALK: Deck = { deep: 1.35, beam: BAND, roof: PALE, parts: [[[-69.65, -5.3], [-69.65, 6.2], [-79.4, 6.2], [-79.4, -2.1], [-74.3, -2.1]], [[W1, -2.1], [W1, 36.3], [W0, 36.3], [W0, -2.1]]], edges: [[[W0, -2.1], [-74.3, -2.1], [-69.65, -5.3]], [[-69.65, 6.2], [W1, 6.2], [W1, 32.1]], [[W1, 36.3], [W0, 36.3], [W0, -2.1]]] }
const POSTS: readonly (readonly [number, number])[] = [[-80.9, -0.9], [-81, 15.4], [-81, 24.6], [-81, 34.6]]
const BOARD: Lines = { left: [['kphb_te', 0.34, -3.12], ['kphb_hi', 0.457, -3.68]], right: [['kphb_en', 0.385, -3.12], ['kphb_ur', 0.32, -3.66]], bar: [-3.74, -2.9], badge: 0.52 }
const LEFT: EndHole[] = [[2.35, 5.25, -5.7, -3.93, 'door'], [5.74, 9.63, -5.7, -3.93, 'door']], RIGHT: EndHole[] = [[2.78, 6.1, -6.85, -3.83, 'open'], [6.36, 9.7, -6.85, -3.83, 'open']]
const shutters = (S: Spec) => (m: Mesher) => { for (const [d, a, b] of [[1, 2.9, 5.9], [1, 6.5, 9.2], [-1, 6.5, 9.2]] as const) { m.look({ tex: 26, col: 0x7d8382, rough: 0.6, metal: 0.35, age: 0.6 }); wa(m, -d, d * (S.f.L / 2 - 2.3), d, a, b, -6.8, -4.3) } }
/** West wall: sponsor and station in one column of letters each side of the bar, as put up by 2026; the badge over it. */
const west = (part: 'front' | 'sides') => (S: Spec) => (m: Mesher) => across(m, -S.f.L / 2, -1, -7.35, -0.1, () => { const N = { col: 0x2d3350, rough: 0.45, age: 0.15 }; names(m, { left: [['kphb_te', 0.3, -3.35], ['kphb_hi', 0.36, -4.05]], right: [['kphb_ur', 0.3, -4.1]], bar: [-4.3, -1.75], badge: 0.48 }, part); m.look(N); word(m, NAMES.kphb_en, 0.28, -3.35, 0, 0.36, 0.09, part); if (part === 'front') { const L = { col: 0xb03a3a, rough: 0.45, age: 0.15 }; m.look(L); sign(m, 1.32, -2.62, -0.09, 2.0, 0.85, [['SRAVANI', 0.3], ['HOSPITALS', 0.24]], WALL.col, 0x2d3350, 0.02, false) } })
const nameEast = (part: 'front' | 'sides') => (S: Spec) => (m: Mesher) => { across(m, S.f.L / 2, 1, 5.68, 0.62, () => names(m, BOARD, part)); if (part === 'front') { across(m, S.f.L / 2, 1, 6.6, -0.4, () => lit(m, S)); across(m, -S.f.L / 2, -1, -7.3, -0.2, () => lit(m, S)) } }
/** Red band along the lower edge of the box, all round. */
const foot = (S: Spec) => (m: Mesher) => { const H = S.f.L / 2; m.look(BAND); for (const k of [1, -1]) { wq(m, k, -H, H, -6.5, -5.95, 10.015, 1e9); wa(m, k, H + 0.015, 1, 4.6, 10, -7.5, -6.95, 1e9) } wa(m, -1, -H - 0.015, -1, 5.3, 10, -7.5, -6.95, 1e9); wa(m, 1, -H - 0.015, -1, 6.2, 10, -7.5, -6.95, 1e9); for (const R of [NW]) wa(m, R.k, R.s0 - 0.015, -1, 10, R.v1, -8.5, -8.0, 1e9) }
/** White plates of the sponsor on the red heads of the piers. */
const plates = (S: Spec) => (m: Mesher) => { for (const s of pierAt(S)) for (const d of [-1, 1] as const) across(m, s + d * 1.45, d, 0, 0, () => sign(m, 0, -11.05, 0, 1.7, 0.95, [['SRAVANI', 0.27], ['HOSPITALS', 0.2]], 0xe9e8e4, 0x6a4a4a, 0.15)) }
/** Hoarding across the west face of the north-western room: the advertisement itself is left out. */
const hoarding = (S: Spec) => (m: Mesher) => { void S; across(m, NW.s0 - 0.05, -1, -14.9, 0, () => panel(m, 0, -8.6, 0.05, 9.8, 7.1, 6, 0.45)) }
const GEN = [-28.5, -21.5] as const, ROOM = [-10.5, -5] as const
export const kphb: Station = {
  site: SITES.kphb, ways: WAYS, drains: [[-52, 12], [-10, 24]],
  spec: f => ({ f, bays: 24, hall: HALL, wall: WALL, plain: true, head: () => BAND, sides: [typical(f.L / 2, HALL, [[LN.s0, LN.s1], [LV.s0, LV.s1]]), typical(f.L / 2, HALL, [[33.4, 36]])] }),
  near: [S => end(S, { dir: -1, left: [[0.5, 5.1, -7.3, -3.9, 'open']], right: [[0.5, 5.6, -7.3, -3.9, 'open'], [6.36, 9.7, -6.85, -3.83, 'open']] }), S => end(S, { dir: 1, left: LEFT, right: RIGHT }), shutters, west('front'), nameEast('front'), foot, S => adBoard(S, 1, 0, 3.6, -8.3, -4.7, 6, 0), S => pierBoards(S, pierAt(S), 746, 1, 'field', 'A'),
    ...SHUT.map(closed), ...OPEN.map(link), ...WAYS.map(steps), ...BARREL.map(F => barrel(F)), ...BENT.map(F => (S: Spec) => cover(S, F)), band(N3, RED), band(N1, RED), deck(WALK), ...POSTS.map(([s, v]) => post(1, s, v, -7.7)), S => drum(S, 1, 40, 22, -1.8), S => drum(S, -1, -46, 14, -1.8), hoarding, S => generator(S, GEN[0], GEN[1]), S => room(S, ROOM[0], ROOM[1], 1.1, 3.4, { ...LOOK.concrete, col: 0x9d998e })],
  close: [west('sides'), nameEast('sides'), hungName(['kphb_te', 'kphb_hi', 'kphb_en', 'kphb_ur']), plates, S => pierBoards(S, pierAt(S), 746, 1, 'words', 'A'), ...WAYS.map(F => hallAt(F, WORDS, !BARREL.includes(F), F === N3 ? BAND : undefined)), S => m => { const P = pierAt(S); for (const i of [0, 1, 4, 5, 6, 7, 8]) planter(S, P[i] + 1.9, P[i + 1] - 1.9, i)(m) }, S => m => onSide(m, 1, -75, -2.13, 0, () => { void S; m.look({ col: 0xf2ece4, rough: 0.6, age: 0.3 }); m.box(0, -8.4, 0, 0.9, 0.6, 0.04, '') })],
  far: [S => m => { for (const F of WAYS) farArm(S, BARREL.includes(F) ? { ...F, roof: 'bent', sheet: { col: 0xc9cdcb, rough: 0.7 } } : F)(m); for (const R of SHUT) roomFar(R, true)(S)(m); for (const R of OPEN) roomFar(R, false)(S)(m); m.look(BAND); bx(m, 1, W0, W1, -2.1, 36.3, -8.65, -6.3); bx(m, 1, -79.4, -69.7, -3.4, 6.2, -8.65, -6.3, 'a'); m.look(PALE); bx(m, 1, W0, W1, -2.1, 36.3, -4.3, -4.1); bx(m, 1, -79.4, -69.7, -3.4, 6.2, -4.3, -4.1, 'a'); m.look(LOOK.grey); for (const [s, v] of POSTS) bx(m, 1, s - 0.55, s + 0.55, v - 0.55, v + 0.55, S.f.low(s, v) - 0.5, -8.6, 'tb')
    m.look(LOOK.black); wa(m, 1, S.f.L / 2 + 0.03, 1, 2.35, 9.63, -5.7, -3.93); wa(m, -1, S.f.L / 2 + 0.03, 1, 2.78, 9.7, -6.85, -3.83); m.look(BAND); wa(m, -1, -S.f.L / 2 - 0.02, -1, 5.3, 10, -7.5, -6.95) }],
  solids(S, s) { for (const F of WAYS) stepSolid(S, s, F); for (const R of [...SHUT, ...OPEN]) roomSolid(S, s, R); for (const [q, v] of POSTS) boxSolid(S, s, 1, q - 0.55, q + 0.55, v - 0.55, v + 0.55, S.f.y(q, -8)); boxSolid(S, s, 1, GEN[0], GEN[1], -1.2, 1.2, S.f.ground0(GEN[0], 0) + 3); boxSolid(S, s, 1, ROOM[0], ROOM[1], -1.1, 1.1, S.f.ground0(ROOM[0], 0) + 3.4); const P = pierAt(S); for (const i of [0, 1, 4, 5, 6, 7, 8]) boxSolid(S, s, 1, P[i] + 1.9, P[i + 1] - 1.9, -0.8, 0.8, S.f.ground0(P[i], 0) + 0.72) },
}
