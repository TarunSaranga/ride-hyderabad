import type { Look, Mesher } from '../../core/mesh'
import { cover, stair, stairSolid } from './access'
import { across, lit, names, type Lines } from './boards'
import { columns, crossBeams, farRoofs, farRows, foot, head, joints, planters, plates, rowSolids, skirt, strings, way, ways, type Rows } from './box'
import { endWall, type EndHole } from './ends'
import { farArm } from './far'
import { SITES } from './line'
import { backRail, ends, furniture, hangings, slab, wells } from './platform'
import { arches, overhead, purlins, skin, tubes } from './roof'
import { barrel, hallAt } from './rooms'
import { bx, ex, LOOK, p3, q4, railing, wa, wq, type P2 } from './shape'
import type { Spec } from './spec'
import type { Draw, Station } from './station'
import { holed } from './walls'
/**
 * Ameerpet, where the Blue and the Red Line meet: one box on 24 columns (A1053 to A1060) over the whole road, the Blue Line on its south-western half, the Red Line one floor higher on the north-eastern one, each under a roof of its own.
 * Drawn in the frame of the Red Line: v is metres to its south-west, the Blue Line runs at 19.5. Both end walls are measured on street photos: north-west 755613325112754 and 333976698258733 (July 2020, December 2019), south-east
 * 2984159221865406 and 1881797288650624 (July 2020, September 2018), scaled by the distance of the two lines; +-.3 m. Beams from 462714558128164. docs/research/landmarks/metro-ameerpet.json.
 * guess: both side walls (no photo shows them), the stairs +-4 m, everything inside.
 */
export const APART = 19.5, STEP = 6.2
const R: Rows = { v: [-5.5, 10.6, 26.5], a: -12, b: 27.9, n: 8, inset: 1.1, size: [1.7, 1.7], clear: 6.45, rise: 1.1, slab: 2.3, cross: 2, strings: 3, plate: 1053 }
const WALL: Look = { ...LOOK.wall, col: 0xd9d0bd }, NE = -12, SPLIT = 11.8, SW = 27.9, OUT = 29.6, RED = -3.62, BLUE = RED - STEP, LEDGE = -2.8 - STEP, FLOOR = -7.3 - STEP
const SHEET: Look = { tex: LOOK.sheet.tex, col: 0xd6dadb, rough: 0.65, metal: 0.1, age: 0.35 }, DARK: Look = { tex: LOOK.sheet.tex, col: 0x6d7780, rough: 0.65, metal: 0.15, age: 0.5 }
const BOARD: Lines = { left: [['ameerpet_te', 0.47, 0.2], ['ameerpet_hi', 0.5, -0.47]], right: [['ameerpet_en', 0.47, 0.2], ['ameerpet_ur', 0.38, -0.4]], bar: [-0.55, 0.72], badge: 0.62 }
/** Wall with an opening for the girder of each line, drawn from the lower edge of the box; `h0` is its level at this end. */
const face = (dir: 1 | -1) => (S: Spec) => (m: Mesher) => {
  const s = dir * S.f.L / 2, h0 = foot(S, R)(s), up = (h: number) => h0 + h, W = (a: number, b: number, lo: number, hi: number, holes: readonly EndHole[] = []) => endWall(m, s, dir, a, b, lo, hi, holes, WALL)
  const at = (v0: number, v1: number, a: number, b: number, k: EndHole[4]): EndHole => [v0, v1, up(a), up(b), k]
  // north-east: from the beams to the platform of the Red Line; south-west: to the platform of the Blue Line, over the footpath its ledge
  if (dir < 0) { W(NE, SPLIT, h0, RED, [at(-11, -6.9, 6.5, 7.6, 'louvre'), at(-3.8, -0.7, 2.2, 4.8, 'shutter'), at(6.3, 9.7, 2.1, 4.75, 'open')].sort((a, b) => a[0] - b[0])); W(SPLIT, SW, h0, BLUE, [at(12, 14.8, 2, 4.6, 'open'), at(15.8, 18.2, 2.4, 3.2, 'louvre'), at(18.9, 20, 2.4, 3.2, 'louvre')]) }
  else { const sq = (v: number): EndHole => [v - 0.28, v + 0.28, BLUE - 2.25, BLUE - 1.7, 'dark'], win = (a: number, b: number): EndHole => [a, b, BLUE + 3.6, BLUE + 4.5, 'dark']
    W(SPLIT, SW, h0, BLUE, [[11.95, 12.45, BLUE - 1.75, BLUE - 1.25, 'dark']]); const mid = BLUE + 0.4, low = BLUE - 1; W(NE, SPLIT, h0, low, [-7.4, -6.4, 1.9, 2.8, 6.1, 7.25, 8.3, 9.4].map(sq)); W(NE, SPLIT, low, mid, [[-2.4, 0.9, low + 0.35, low + 1.2, 'louvre'], [1.2, 4.5, low + 0.35, low + 1.2, 'louvre'], [-10.6, -8.2, low + 0.35, low + 1.2, 'louvre']]); W(NE, SPLIT, mid, RED, [win(-9.8, -8.3), win(-6.6, -5.1), win(5.1, 6.7), win(8, 9.7)]) }
  W(NE, -4.6, RED, 0); W(4.6, SPLIT, RED, 0); W(SPLIT, APART - 4.6, BLUE, -STEP); W(APART + 4.6, SW, BLUE, -STEP); W(SW, OUT, LEDGE, -STEP)
  // set-back wall behind the girders, the shelves they rest on, copings
  m.look(WALL); wa(m, 1, s - dir * 0.9, dir, -4.6, 4.6, RED, -0.9); wa(m, 1, s - dir * 0.9, dir, APART - 4.6, APART + 4.6, BLUE, -STEP - 0.9); for (const [v, h] of [[0, RED], [APART, BLUE]] as const) { m.look(WALL); wq(m, -1, Math.min(s, s - dir * 0.9), Math.max(s, s - dir * 0.9), h, h + 2.7, -(v - 4.6)); wq(m, 1, Math.min(s, s - dir * 0.9), Math.max(s, s - dir * 0.9), h, h + 2.7, v - 4.6); wq(m, -1, Math.min(s, s - dir * 0.9), Math.max(s, s - dir * 0.9), h, h + 2.7, -(v + 4.6)); bx(m, 1, Math.min(s, s + dir * 0.55), Math.max(s, s + dir * 0.55), v - 2.6, v + 2.6, h - 1, h, dir > 0 ? 'a' : 'z') }
  m.look(LOOK.trim); for (const [a, b, h] of [[NE, -4.6, 0], [4.6, SPLIT, 0], [SPLIT, APART - 4.6, -STEP], [APART + 4.6, OUT, -STEP]] as const) bx(m, 1, s - 0.14, s + 0.14, a, b, h - 0.12, h + 0.03, '')
  joints(m, s, dir, NE, SPLIT, [up(1.7), up(5.4), BLUE + 2.9], dir < 0 ? [-4.9, 5.3] : [-3.6, 10.4], h0, RED - 1.05); joints(m, s, dir, SPLIT, SW, [up(1.7)], [16, 23], h0, BLUE - 1.05)
}
/** Names: low in the north corner of the north-west wall, under the girder of the Blue Line in the south-east. */
const title = (part: 'front' | 'sides'): Draw => S => m => { const lo = foot(S, R), H = S.f.L / 2; for (const [d, v, h] of [[-1, -9.1, 2.9], [1, APART, 1.9]] as const) { across(m, d * H, d, v, lo(d * H) + h, () => names(m, BOARD, part)); if (part === 'front') across(m, d * H, d, v, lo(d * H) + h + 2.6, () => lit(m, { ...S, wall: WALL })) } }
/** Side wall from above the beams to the platform: louvres low, the ticket hall behind railings in the middle. */
const flank = (k: 1 | -1, v: number, top: number, part: 0 | 1 | 2) => (S: Spec) => (m: Mesher) => {
  const H = S.f.L / 2, x = [-H, -H / 2.4, H / 2.4, H], a = x[part], b = x[part + 1], h0 = FLOOR + 0.4, h1 = FLOOR + 3.9; if (part !== 1) { holed(m, k, a, b, h0, h1, v, ways(a + 3, b - 3, h0 + 0.5, h1 - 0.8, 1.1, part ? 1.9 : 0.5, 'louvre'), WALL); if (top > h1) { const mid = (h1 + top) / 2; m.look(WALL); if (k < 0) { holed(m, k, a, b, h1, mid, v, [], WALL); holed(m, k, a, b, mid, top, v, ways(a + 4, b - 4, mid + 0.6, mid + 1.5, 1.6, 2.6, 'glass'), WALL) } else wq(m, k, a, b, h1, top, v) } }
  else { m.look(LOOK.inner); wq(m, k, a, b, FLOOR, h1, v - 5); m.look({ ...LOOK.floor, col: 0x8b8f8e }); q4(m, k, p3(a, v, FLOOR), p3(b, v, FLOOR), p3(b, v - 5, FLOOR), p3(a, v - 5, FLOOR)); m.look(LOOK.lining); q4(m, k, p3(a, v - 5, h1), p3(b, v - 5, h1), p3(b, v, h1), p3(a, v, h1)); m.look({ col: 0xfafaf2, glow: 1, rough: 0.5, age: 0 }); for (let s = a + 2; s < b; s += 5) q4(m, k, p3(s - 0.6, v - 2.6, h1 - 0.02), p3(s + 0.6, v - 2.6, h1 - 0.02), p3(s + 0.6, v - 2.4, h1 - 0.02), p3(s - 0.6, v - 2.4, h1 - 0.02))
    m.look(WALL); wq(m, k, a, b, h0 - 0.5, FLOOR + 0.12, v); if (top > h1) wq(m, k, a, b, h1, top, v); const n = Math.round((b - a) / 6.8); for (let i = 0; i <= n; i++) { const s = a + (b - a) * i / n; bx(m, k, s - 0.3, s + 0.3, v - 0.55, v, FLOOR, h1, 'tb') } railing(m, [[a, k * (v - 0.1), FLOOR + 0.1], [b, k * (v - 0.1), FLOOR + 0.1]], 1.15, 2.3) }
}
/** What lies on top of the box: the ledge of the Blue Line's platform over the footpath, the wall between the two floors, strips that close the platforms to the walls. */
const top: Draw = S => m => {
  const H = S.f.L / 2; m.look(WALL); ex(m, 1, [[SW, LEDGE], [OUT, LEDGE], [OUT, -STEP]], -H, H); m.look({ ...WALL, col: 0xc9c0ae }); const n = 24; for (let i = 0; i < n; i++) { const a = -H + 2 * H * i / n, b = a + 2 * H / n; wq(m, 1, a + 0.35, b - 0.35, -STEP - 1.35, -STEP - 0.35, OUT + 0.02) }
  m.look(WALL); wq(m, 1, -H, H, -STEP, 0, SPLIT); m.look(LOOK.floor); ex(m, 1, [[SPLIT, 0], [9.95, 0]], -H, H); ex(m, -1, [[-NE, 0], [9.95, 0]], -H, H); m.look(LOOK.trim); bx(m, 1, -H, H, SPLIT - 0.3, SPLIT + 0.03, -0.02, 0.1, 'b'); bx(m, -1, -H, H, -NE - 0.3, -NE + 0.03, -0.02, 0.1, 'b')
  // a pale band and lamps on the wall over the Blue Line's platform
  m.look({ col: 0x2f5f9f, rough: 0.5, age: 0.2, glow: 0.12 }); wq(m, 1, -H + 2, H - 2, -STEP + 2.5, -STEP + 2.85, SPLIT + 0.02)
}
// Stairs at the four corners: A south-west by the hospital, B south-west by the studios, C north-east at Maitrivanam, D north-east at Balkampet Road.
const A = way(FLOOR, 1, 29.9, 33.3, 40, 71, 'bent', DARK), B = way(FLOOR, 1, 29.9, 33.3, -42, -70, 'bent', DARK), C = way(FLOOR, -1, 12.5, 16, -44, -73, 'none', SHEET), D = way(FLOOR, -1, 12.5, 16, 44, 71, 'bent', DARK), WAYS = [A, B, C, D]
const spec = (f: Spec['f']): Spec => ({ f, bays: 24, hall: [-36, 36], sides: [[], []], wall: WALL, steel: { ...LOOK.steel, col: 0xc3c8c9 }, plain: true })
const both = (g: (S: Spec, k: number) => (m: Mesher) => void): Draw[] => [S => g(S, 1), S => g(S, -1)], quarter = (i: number): Draw => S => arches(S, Math.floor((S.bays + 1) * i / 4), Math.floor((S.bays + 1) * (i + 1) / 4))
/** The upper floor with the Red Line, and all that both share. */
export const ameerpet: Station = {
  site: SITES.ameerpet, bare: true, ways: WAYS, spec,
  near: [columns(R), ...[0, 1, 2, 3].map(i => crossBeams(R, i, 4)), strings(R), face(-1), face(1), title('front'), skirt(R, -1, -12, FLOOR + 0.4, WALL), skirt(R, 1, SW, FLOOR + 0.4, WALL), ...([0, 1, 2] as const).flatMap((p): Draw[] => [flank(-1, -NE, 0, p), flank(1, SW, LEDGE, p)]), top,
    ...both(slab), ...both(backRail), ends, ...both(wells), ...[0, 1, 2, 3].map(quarter), ...both(skin), ...both(purlins), tubes, ...WAYS.flatMap((F): Draw[] => [S => stair(S, F), F.roof === 'none' ? barrel(F) : S => cover(S, F), head(F, F.k > 0 ? SW - 0.2 : -NE - 0.2, WALL)])],
  close: [title('sides'), plates(R), planters(R), ...WAYS.map(F => hallAt(F, 'AMEERPET METRO STATION', F.roof !== 'none')), hangings, furniture, overhead],
  far: [farRows(R), S => m => { const H = S.f.L / 2; m.look(WALL); for (const d of [-1, 1] as const) { const s = d * H, h = foot(S, R)(s); wa(m, 1, s, d, NE, SPLIT, h, RED); wa(m, 1, s, d, NE, -4.6, RED, 0); wa(m, 1, s, d, 4.6, SPLIT, RED, 0); wa(m, 1, s, d, SPLIT, SW, h, BLUE); wa(m, 1, s, d, SPLIT, APART - 4.6, BLUE, -STEP); wa(m, 1, s, d, APART + 4.6, OUT, BLUE + 0.8, -STEP) }
    wq(m, 1, -H, H, -STEP, 0, SPLIT); ex(m, 1, [[SW, LEDGE], [OUT, LEDGE], [OUT, -STEP]], -H, H); m.look(LOOK.floor); ex(m, 1, [[SPLIT, 0], [3.55, 0]], -H, H); ex(m, -1, [[-NE, 0], [3.55, 0]], -H, H); ex(m, 1, [[OUT, -STEP], [SPLIT, -STEP]], -H, H); m.look({ col: 0x4a4b4c, rough: 0.9, glow: 0.16 }); for (const [k, v] of [[1, SW + 0.03], [-1, -NE + 0.03]] as const) wq(m, k, -H / 2.4, H / 2.4, FLOOR + 0.9, FLOOR + 3.9, v) },
    skirt(R, -1, -12, 0, WALL), skirt(R, 1, SW, LEDGE, WALL), farRoofs, ...WAYS.map((F): Draw => S => farArm(S, F.roof === 'none' ? { ...F, roof: 'bent' } : F))],
  solids(S, s) { rowSolids(S, s, R); for (const F of WAYS) stairSolid(S, s, F) },
}
/** The lower floor with the Blue Line, which passes 1.8 m from the wall under the Red Line's platform. */
export const ameerpetBlue: Station = {
  site: SITES.ameerpetBlue, bare: true, spec, near: [...both(slab), S => backRail(S, 1), ends, S => wells(S, 1), ...[0, 1, 2, 3].map(quarter), ...both(skin), ...both(purlins), tubes], close: [hangings, furniture, overhead], far: [farRoofs], solids() { /* all of it belongs to the box */ },
}
export type { P2 }
