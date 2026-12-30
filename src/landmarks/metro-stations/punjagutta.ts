import type { Look } from '../../core/mesh'
import { boxSolid, column, cover, stair, stairSolid, tower, type Tower } from './access'
import { across, lit, names, panel, stacked, type Lines } from './boards'
import { columns, crossBeams, farRoofs, farRows, joints, niche, planters, plates, rowSolids, skirt, strings, way, ways, type Rows } from './box'
import { end, endWall, type EndHole } from './ends'
import { farArm } from './far'
import { SITES } from './line'
import { backRail, ends, furniture, hall, hangings, slab, stairs, wells } from './platform'
import { arches, overhead, purlins, skin, tubes } from './roof'
import { band, deck, hallAt, post, slabOf, type Deck } from './rooms'
import { bx, LOOK, p3, q4, wa, wq, type P2 } from './shape'
import type { Spec } from './spec'
import type { Draw, Station } from './station'
import { holed, side, typical } from './walls'
/**
 * Punjagutta on the Red Line: a wide lower floor on three rows of eight columns (A1093 to A1100), the usual hall and platforms on top of it, a roofed foot bridge across the whole road at the north-western end.
 * Read on street photos: south-eastern wall 304699777908311 and 213855453620532, beams 1237348246735000 (11 July 2020), north-western end and bridge 746765988177125 and 1270643341424995 (27 August 2025), stairs along the footpaths
 * from two drives that look sideways, 1827249264887029 and others of 14 July 2025 (north-east) and 926553409946048 and others of 7 February 2026 (south-west). Places along the line +-4 m, across +-1 m, heights +-.4 m.
 * docs/research/landmarks/metro-punjagutta.json. guess: the walls of the lower floor along the road, everything inside.
 */
const R: Rows = { v: [-12.8, 0, 12.8], a: -13.5, b: 13.5, n: 8, inset: 1.1, size: [1.5, 1.4], mid: [1.7, 2.4], clear: 6.2, rise: 0.75, slab: 1.9, cross: 0, strings: 4, plate: 1093, dark: 4.4 }
const WALL: Look = { ...LOOK.wall, col: 0xddd6c6 }, RED: Look = { tex: LOOK.wall.tex, col: 0xb5494a, rough: 0.8, age: 0.4 }, DARK: Look = { tex: LOOK.sheet.tex, col: 0x7b8388, rough: 0.65, metal: 0.15, age: 0.5 }, SOOT: Look = { ...LOOK.grey, col: 0x55524f }
const V = 13.5, LOW = -11.4, FLOOR = -10.9, HI = -5.7, LO = -7, H0 = 69.67
/** Top of the lower floor: higher in the left half of each end wall, as seen from outside. */
const lid = (s: number, k: number) => s * k > 0 ? HI : LO
const LEFT: EndHole[] = [[1.7, 4.8, -5.4, -3.7, 'open'], [5.4, 9.5, -5.4, -3.7, 'open']], RIGHT: EndHole[] = [[3.4, 6.7, -6.6, -3.7, 'open'], [7, 9.8, -6.6, -3.7, 'open']]
const BOARD: Lines = { left: [['punjagutta_te', 0.42, 0.2], ['punjagutta_hi', 0.46, -0.44]], right: [['punjagutta_en', 0.42, 0.2], ['punjagutta_ur', 0.34, -0.36]], bar: [-0.5, 0.66], badge: 0.42 }
const BIG: Lines = { left: [['punjagutta_te', 0.62, 0.22], ['punjagutta_hi', 0.68, -0.72]], right: [['punjagutta_en', 0.62, 0.22], ['punjagutta_ur', 0.5, -0.6]], bar: [-0.8, 0.95], badge: 0 }
/** End walls of the lower floor. */
const face = (d: 1 | -1): Draw => S => m => {
  const s = d * S.f.L / 2, sq = (v: number, k: EndHole[4] = 'dark'): EndHole => [v - 0.29, v + 0.29, -9.1, -8.5, k]
  for (const k of [-1, 1] as const) { const a = k > 0 ? 0 : -V, b = k > 0 ? V : 0, t = lid(s, k), L: EndHole[] = d > 0 ? (k > 0 ? [sq(1.5), sq(3.35), sq(5.4), sq(7.2), sq(8.3), sq(9.5), sq(10.6), sq(12.2, 'louvre')] : []) : k < 0 ? [[-6.4, 0, FLOOR, FLOOR + 2.9, 'door']] : [[0, 2.3, FLOOR, FLOOR + 2.9, 'door']]; endWall(m, s, d, a, b, LOW, t, L, WALL); m.look(LOOK.trim); bx(m, 1, s - 0.14, s + 0.14, k > 0 ? 9.9 : -V, k > 0 ? V : -9.9, t - 0.1, t + 0.04, '') }
  // step between the two halves, joints of the shuttering, shadow line over the beams
  m.look(WALL); wa(m, 1, s, d, d > 0 ? 0 : -9.9, d > 0 ? 9.9 : 0, HI - 0.02, HI + 0.02); joints(m, s, d, -V, V, d > 0 ? [-9.6] : [], d > 0 ? [-9, -4.5, 4.5, 9] : [6, 10], LOW, LO); m.look(SOOT); wa(m, 1, s - d * 0.55, d, -V, V, -12.6, LOW + 0.02); m.look(LOOK.under); const [x, y] = d > 0 ? [s - 0.55, s] : [s, s + 0.55]; m.quad(p3(y, -V, LOW), p3(y, V, LOW), p3(x, V, LOW), p3(x, -V, LOW))
}
/** The red frame round an advertising board on the north-western wall, 2025. */
const frame: Draw = S => m => { const s = -S.f.L / 2, o = s - 0.03, a = -V, b = -6.5; m.look(RED); wa(m, 1, o, -1, a, b, LOW, LOW + 0.3, 1e9); wa(m, 1, o, -1, a, a + 0.35, LOW, HI, 1e9); wa(m, 1, o, -1, a, b, HI - 0.35, HI, 1e9); wq(m, -1, s, s + 0.35, LOW, HI, V + 0.02, 1e9); across(m, s, -1, -10.1, 0, () => { panel(m, 0, -9.8, 0.05, 4.6, 2.2, 2, 0.5) }) }
/** Side walls of the lower floor, open at the heads of the stairs. */
const DOORS: Record<1 | -1, P2[]> = { [-1]: [[-46.2, -42.4], [6.2, 9.4]], 1: [[-40, -33], [34.2, 37.8]] }
const flank = (k: 1 | -1): Draw => S => m => {
  const H = S.f.L / 2; for (const [a, b] of [[-H, 0], [0, H]] as const) { const t = lid((a + b) / 2, k), D = DOORS[k].filter(d => d[0] >= a && d[1] <= b), cut = [a, ...D.flat(), b]; for (let i = 0; i < cut.length; i += 2) if (cut[i + 1] - cut[i] > 4) holed(m, k, cut[i], cut[i + 1], LOW, t, V, ways(cut[i] + 1.5, cut[i + 1] - 1.5, -9.3, -8.3, 1.5, 2.4, 'louvre'), WALL); else { m.look(WALL); wq(m, k, cut[i], cut[i + 1], LOW, t, V) }
    for (const [p, q] of D) { m.look(WALL); wq(m, k, p, q, LOW, FLOOR, V); wq(m, k, p, q, FLOOR + 2.8, t, V); niche(m, k, p, q, V, FLOOR, FLOOR + 2.8, 3) } m.look({ ...LOOK.trim, col: 0xb3ada0 }); q4(m, k, p3(a, V, t), p3(b, V, t), p3(b, 9.9, t), p3(a, 9.9, t)); if (t < -6.5) { m.look(WALL); wq(m, k, a, b, t, -6.5, 10) } }
  m.look(WALL); wa(m, k, 0, k > 0 ? -1 : 1, 9.9, V, LO, HI)
}
// Stairs along both footpaths: three flights each under arched sheets on slanting posts, one steep one in the north-east with the moving stair's slope
const SW = [way(FLOOR, 1, 14.4, 17.7, 38, 62, 'steps', DARK, 3), way(FLOOR, 1, 14.4, 17.7, -42, -64, 'steps', DARK, 3), way(FLOOR, 1, 14.4, 17.7, -31, -10, 'steps', DARK, 2)], NE = [way(FLOOR, -1, 14.4, 17.7, -46, -68, 'steps', DARK, 3), { ...way(FLOOR, -1, 14.4, 17.7, -42.4, -25.4, 'steps', DARK, 1), esc: 1.35 }, way(FLOOR, -1, 14.4, 17.7, 6, -18, 'steps', DARK, 3)]
/** Middle of the foot bridge at v: it crosses the road at a slant, further out on the north-eastern side. */
const mid = (v: number) => -87.5 + 5.5 * v / 17.7, out = (v: number): P2 => [mid(v) - 2, v], inn = (v: number): P2 => [mid(v) + 2, v], TILT = Math.atan(5.5 / 17.7) * 180 / Math.PI
const N = [way(FLOOR, 1, 14.4, 17.7, mid(16) - 2, -106, 'steps', DARK, 3), way(FLOOR, -1, 14.4, 17.7, mid(-16) - 2, -116, 'steps', DARK, 3)], WAYS = [...SW, ...NE, ...N]
const W = 17.7, BRIDGE: Deck = { h: FLOOR, deep: 1.05, beam: RED, roof: DARK, high: 3, parts: [[inn(-W), inn(W), out(W), out(-W)], [[-H0, -6.4], [-H0, 2.3], inn(2.3), inn(-2.4)]], edges: [[out(14.3), out(-14.3)], [out(-W), inn(-W)], [inn(-W), inn(-2.4), [-H0, -6.4]], [[-H0, 2.3], inn(2.3), inn(W)], [inn(W), out(W)]] }
const pad = (k: 1 | -1, a: number, b: number, sides: string): Deck => { const [v0, v1] = k > 0 ? [V, W] : [-W, -V], q = slabOf(a, v0, b, v1, sides); return { h: FLOOR, deep: 0.9, beam: WALL, roof: DARK, high: 2.8, parts: [q.part], edges: q.edges } }
const PADS = [pad(1, 33.9, 38, 'r'), pad(1, -42, -31, 'r'), pad(-1, -46, -42.4, 'l'), pad(-1, 6, 9.6, 'lz')], LIFT: Tower = { k: 1, s0: 29.7, s1: 33.9, v0: 14.4, v1: 17.6, top: -6.9, door: 'a', grey: -12.5 }
/** Closed rooms of dark render in the divider: under the way from the bridge to the hall, and a long one further out. */
const ROOMS = [[-80.5, -71.6, -1.2, 1.35, FLOOR - 0.95], [-113, -97.5, -3, 1.1, -13.3]] as const
const rooms: Draw = S => m => { for (const [a, b, v0, v1, top] of ROOMS) { const g = Math.min(...[a, b].flatMap(s => [S.f.low(s, v0), S.f.low(s, v1)])) - 0.4; m.look(SOOT); bx(m, 1, a, b, v0, v1, g, top, 'b'); m.look(LOOK.concrete); bx(m, 1, a - 0.08, b + 0.08, v0 - 0.08, v1 + 0.08, top - 0.16, top + 0.04, '') } const [a, b, v0] = ROOMS[1]; m.look({ ...LOOK.concrete, col: 0xb4aea2 }); wq(m, -1, a + 3.5, b - 3, -17, -14.4, -v0 + 0.03, 1e9); m.look(LOOK.steelDark); wa(m, 1, -71.57, 1, -1, 0, S.f.low(-71, 0) + 0.3, S.f.low(-71, 0) + 2.4, 1e9) }
/** Cream board with the name on the outer beam of the bridge, over the north-eastern carriageway. */
const board = (part: 'front' | 'sides'): Draw => S => m => { void S; const v = -8.3, p = out(v); m.push().move(v, FLOOR + 0.05, -p[0]).turn(-TILT); if (part === 'front') { m.look(WALL); m.box(0, 0.25, 0.1, 9, 2.4, 0.2, ''); m.look(RED); m.push().move(-5.6, 0, 0.12); stacked(m, [], -0.42, 0.5, part); m.pop() } m.push().move(0.2, 1.35, 0.2); names(m, BIG, part); m.pop().pop() }
const title = (part: 'front' | 'sides'): Draw => S => m => { across(m, S.f.L / 2, 1, 6.1, -7.25, () => names(m, BOARD, part)); if (part === 'front') across(m, S.f.L / 2, 1, 6.1, -5, () => lit(m, { ...S, wall: WALL })) }
const both = (g: (S: Spec, k: number) => (m: Parameters<ReturnType<Draw>>[0]) => void): Draw[] => [S => g(S, 1), S => g(S, -1)], posts: Draw[] = [post(1, mid(15.6) + 1.3, 15.6, FLOOR - 1, 0.65), post(-1, mid(-15.6), 15.6, FLOOR - 1, 0.65), ...[36, -36.5].map(s => post(1, s, 16, FLOOR - 0.85, 0.4)), ...[-44.2, 7.8].map(s => post(-1, s, 16, FLOOR - 0.85, 0.4))]
export const punjagutta: Station = {
  site: SITES.punjagutta, bare: true, ways: WAYS, spec: f => ({ f, bays: 24, hall: [-36, 36], sides: [typical(H0, [-36, 36], []), typical(H0, [-36, 36], [])], wall: WALL, plain: true }),
  near: [columns(R), ...[0, 1].map(i => crossBeams(R, i, 2)), strings(R), face(-1), face(1), frame, skirt(R, -1, V, LOW, WALL), skirt(R, 1, V, LOW, WALL), flank(-1), flank(1), S => end(S, { dir: -1, left: LEFT, right: RIGHT, foot: [HI, LO] }), S => end(S, { dir: 1, left: LEFT, right: RIGHT, foot: [HI, LO] }), title('front'), board('front'),
    ...both(side), hall, ...both(stairs), ...both(slab), ...both(backRail), ends, ...both(wells), ...[0, 1, 2, 3].map((i): Draw => S => arches(S, Math.floor((S.bays + 1) * i / 4), Math.floor((S.bays + 1) * (i + 1) / 4))), ...both(skin), ...both(purlins), tubes,
    deck(BRIDGE), ...PADS.map(deck), rooms, ...posts, S => column(S, 1, mid(0), 0, 2.6, 2, FLOOR - 1), S => tower(S, LIFT), ...WAYS.flatMap((F): Draw[] => [S => stair(S, F), S => cover(S, F)]), ...N.map(F => band(F, 0xb5494a))],
  close: [title('sides'), board('sides'), plates(R), planters(R), ...WAYS.map(F => hallAt(F, 'PUNJAGUTTA METRO STATION', false)), hangings, furniture, overhead],
  far: [farRows(R), farRoofs, S => m => { const H = S.f.L / 2; for (const d of [-1, 1] as const) for (const k of [-1, 1] as const) { const t = lid(d, k), a = d < 0 ? -H : 0; m.look(WALL); wa(m, k, d * H, d, 0, V, LOW - 0.8, t); wq(m, k, a, a + H, LOW - 0.8, t, V); wa(m, k, d * H, d, 4.62, 10, t, 0); wa(m, k, d * H, d, 0, 4.62, t, -3.62); wq(m, k, a, a + H, t, 0.1, 10); q4(m, k, p3(a, V, t), p3(a + H, V, t), p3(a + H, 9.9, t), p3(a, 9.9, t)); m.look(LOOK.floor); q4(m, k, p3(a, 10, 0), p3(a + H, 10, 0), p3(a + H, 3.55, 0), p3(a, 3.55, 0)); m.look({ col: 0x4a4b4c, rough: 0.9, glow: 0.16 }); wq(m, k, d < 0 ? -30 : 1, d < 0 ? -1 : 30, -6.2, -1.8, 10.04) }
    for (const [look, h0, h1] of [[RED, FLOOR - 1, FLOOR + 0.1], [DARK, FLOOR + 3, FLOOR + 3.15]] as const) { m.look(look); const c = [inn(-W), inn(W), out(W), out(-W)].map(q => p3(q[0], q[1], h1)), e = c.map(q => [q[0], h0, q[2]] as [number, number, number]); m.quad(c[3], c[2], c[1], c[0]); m.quad(e[0], e[1], e[2], e[3]); m.quad(e[3], e[2], c[2], c[3]); m.quad(e[1], e[0], c[0], c[1]) } }, rooms, ...WAYS.map((F): Draw => S => farArm(S, { ...F, roof: 'bent' }))],
  solids(S, s) { rowSolids(S, s, R); for (const F of WAYS) stairSolid(S, s, F); for (const [a, b, v0, v1, top] of ROOMS) boxSolid(S, s, 1, a, b, v0, v1, S.f.y(a, top)); boxSolid(S, s, 1, LIFT.s0, LIFT.s1, LIFT.v0, LIFT.v1, S.f.y(LIFT.s0, LIFT.top!)); for (const [k, q, v, w] of [[1, mid(15.6) + 1.3, 15.6, 0.65], [-1, mid(-15.6), 15.6, 0.65], [1, 36, 16, 0.4], [1, -36.5, 16, 0.4], [-1, -44.2, 16, 0.4], [-1, 7.8, 16, 0.4]] as const) boxSolid(S, s, k, q - w, q + w, v - w, v + w, S.f.y(q, FLOOR - 1)); boxSolid(S, s, 1, mid(0) - 1.3, mid(0) + 1.3, -1, 1, S.f.y(mid(0), FLOOR - 1)) },
}
