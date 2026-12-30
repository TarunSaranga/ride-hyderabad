import type { Mesher } from '../../core/mesh'
import { boxSolid, cover, type Flight } from './access'
import { across, lit, names, pierBoards, type Lines, type Name } from './boards'
import { adBoard, drum, end, generator, room, type EndHole } from './ends'
import { farArm } from './far'
import type { Site } from './line'
import { bx, LOOK, wa } from './shape'
import type { Spec } from './spec'
import type { Draw, Station } from './station'
import { planter } from './street'
import { hungName } from './small'
import { band, barrel, course, deck, gauge, hallAt, portal, portalFar, post, roomSolid, stepSolid, steps, type Deck, type Portal } from './rooms'
import { pierAt } from './under'
import { typical } from './walls'
/**
 * The plain type of the Red Line between KPHB Colony and Erragadda, built four times over: the box of JNTU College with bare concrete walls, two frames of two floors on columns on each side, from which stairs under a bent roof or
 * under a barrel go down to a low hall on the footpath, and a walkway out of the end wall over one carriageway. What differs is in kukatpally.ts, balanagar.ts, moosapet.ts and bharat.ts.
 * Read on street photos of 2018 to 2026 (docs/research/landmarks/metro-kukatpally.json and its neighbours); the feet of the stairs from OpenStreetMap.
 * guess: the inside of the frames and walkways; lengths of the stairs +-2 m.
 */
export interface Red { site: Site; key: 'kukatpally' | 'balanagar' | 'moosapet' | 'bharat'; words: string; /** number of the first pier */ pier: number; frames: readonly Portal[]; bent: readonly Flight[]; barrel: readonly Flight[]; walk?: Deck; /** columns under the walkway, along and across the line */ posts?: readonly (readonly [number, number])[]
  board: Lines; /** middle of the name on the first and on the last end wall, metres from the line, right positive */ at: readonly [number, number]; /** painted strip along the cheeks of the stairs */ band?: number; /** way through the first or the last end wall, on this side of the line */ gate?: { dir: 1 | -1; k: 1 | -1 }
  /** side doors of the ticket hall besides the frames */ doors?: readonly (readonly [number, number, number])[]; /** height gauges over the road: along the line, from and to across it, side from which the notice is read, place of the notice */ gauges?: readonly (readonly [number, number, number, 1 | -1, number])[]; /** the station stands in the median of a road: planters, generator, plant room */ median?: boolean; drums?: readonly (readonly [number, number, number])[] }
export const DARK = { tex: LOOK.sheet.tex, col: 0x565b5e, rough: 0.65, metal: 0.15, age: 0.55 }, ZINC = { tex: LOOK.sheet.tex, col: 0xb9bdba, rough: 0.6, metal: 0.2, age: 0.5 }
const HALL: [number, number] = [-38, 38], WALL = { ...LOOK.wall, col: 0xd3ccba }, GEN = [-30.5, -23] as const, ROOM = [-14.5, -9] as const
const LEFT: EndHole[] = [[2.35, 5.25, -5.7, -3.93, 'door'], [5.74, 9.63, -5.7, -3.93, 'door']], RIGHT: EndHole[] = [[2.78, 6.1, -6.85, -3.83, 'open'], [6.36, 9.7, -6.85, -3.83, 'open']], WAY: EndHole[] = [[2.78, 6.1, -7.3, -3.83, 'door'], [6.36, 9.7, -6.85, -3.83, 'open']]
/** Stair or stair with escalator from the frame or walkway at `from` to its foot at `to`; long flights, as steep as an escalator. */
export const down = (k: 1 | -1, v0: number, v1: number, from: number, to: number, esc = false, run = 7.2): Flight => ({ k, v0, v1, way: course(from, to, 2, Math.min(run, (Math.abs(to - from) - 6.5) / 2)), roof: 'none', ...(esc ? { esc: 1.4, escFrom: 1, escTo: 4 } : {}) })
export const bend = (F: Flight, sheet = DARK): Flight => ({ ...F, roof: 'bent', sheet, flat: true })
/** Roller shutters behind the openings of the right half. */
const shutters = (R: Red) => (S: Spec) => (m: Mesher) => { for (const d of [-1, 1] as const) { if (R.gate?.dir === d) continue; for (const [a, b] of [[2.9, 5.9], [6.5, 9.2]]) { m.look({ tex: 26, col: 0x7d8382, rough: 0.6, metal: 0.35, age: 0.6 }); wa(m, -d, d * (S.f.L / 2 - 2.3), d, a, b, -6.8, -4.3) } } }
const title = (R: Red, part: 'front' | 'sides') => (S: Spec) => (m: Mesher) => { for (const [d, v] of [[-1, R.at[0]], [1, R.at[1]]] as const) { across(m, d * S.f.L / 2, d, v, 0.62, () => names(m, R.board, part)); if (part === 'front') across(m, d * S.f.L / 2, d, v, -0.4, () => lit(m, S)) } }
export const red = (R: Red): Station => {
  const all = [...R.bent, ...R.barrel], P = [0, 1, 4, 5, 6, 7, 8], near: Draw[] = [], close: Draw[] = [], K = (n: 'te' | 'hi' | 'en' | 'ur') => `${R.key}_${n}` as Name, doors = (k: number) => [...R.frames.filter(F => F.k === k && F.s0 > -60 && F.s1 < 60).map(F => [F.s0, F.s1] as const), ...(R.doors ?? []).filter(d => d[0] === k).map(d => [d[1], d[2]] as const)].sort((a, b) => a[0] - b[0])
  for (const d of [-1, 1] as const) { const g = R.gate?.dir === d ? R.gate.k : 0; near.push(S => end(S, { dir: d, left: g === d ? WAY : LEFT, right: g === -d ? WAY : RIGHT }), S => adBoard(S, d, 0, 3.6, -8.3, -4.7, d > 0 ? 6 : 2, 0)) }
  near.push(shutters(R), title(R, 'front'), S => pierBoards(S, pierAt(S), R.pier, 1, 'field', 'A'), ...R.frames.map(portal), ...all.map(steps), ...R.barrel.map(F => barrel(F)), ...R.bent.map(F => (S: Spec) => cover(S, F)))
  if (R.walk) near.push(deck(R.walk)); for (const [s, v] of R.posts ?? []) near.push(post(1, s, v, -7.7)); if (R.band) for (const F of all) near.push(band(F, R.band)); for (const g of R.gauges ?? []) near.push(gauge(...g)); for (const [k, s, v] of R.drums ?? []) near.push(S => drum(S, k, s, v, 0))
  if (R.median) near.push(S => generator(S, GEN[0], GEN[1]), S => room(S, ROOM[0], ROOM[1], 1.1, 3.4, { ...LOOK.concrete, col: 0x9d998e }))
  close.push(title(R, 'sides'), hungName([K('te'), K('hi'), K('en'), K('ur')], R.key === 'balanagar' ? 0.11 : 0.19), S => pierBoards(S, pierAt(S), R.pier, 1, 'words', 'A'), ...R.bent.map(F => hallAt(F, R.words)), ...R.barrel.map(F => hallAt(F, R.words, false))); if (R.median) close.push(S => m => { const p = pierAt(S); for (const i of P) planter(S, p[i] + 1.9, p[i + 1] - 1.9, i)(m) })
  return { site: R.site, ways: all, drains: [[-52, 12], [-10, 52]], near, close,
    spec: f => ({ f, bays: 24, hall: HALL, wall: WALL, plain: true, sides: [typical(f.L / 2, HALL, doors(-1)), typical(f.L / 2, HALL, doors(1))] }),
    far: [S => m => { for (const F of R.bent) farArm(S, F)(m); for (const F of R.barrel) farArm(S, { ...F, roof: 'bent', sheet: { col: 0xc9cdcb, rough: 0.7 } })(m); for (const F of R.frames) portalFar(F)(S)(m); m.look(LOOK.black); for (const d of [-1, 1] as const) { wa(m, d, d * (S.f.L / 2 + 0.03), d, 2.35, 9.63, -5.7, -3.93); wa(m, -d, d * (S.f.L / 2 + 0.03), d, 2.78, 9.7, -6.85, -3.83) }
      m.look(WALL); for (const p of R.walk?.parts ?? []) { const s = p.map(q => q[0]), v = p.map(q => q[1]); bx(m, 1, Math.min(...s), Math.max(...s), Math.min(...v), Math.max(...v), -8.6, -6.3); bx(m, 1, Math.min(...s), Math.max(...s), Math.min(...v), Math.max(...v), -4.3, -4.1) } m.look(LOOK.grey); for (const [s, v] of R.posts ?? []) bx(m, 1, s - 0.55, s + 0.55, v - 0.55, v + 0.55, S.f.low(s, v) - 0.5, -8.6, 'tb') }],
    solids(S, s) { for (const F of all) stepSolid(S, s, F); for (const F of R.frames) roomSolid(S, s, F); for (const [q, v] of R.posts ?? []) boxSolid(S, s, 1, q - 0.55, q + 0.55, v - 0.55, v + 0.55, S.f.y(q, -8)); for (const [q, a, b] of R.gauges ?? []) for (const v of [a, b]) boxSolid(S, s, 1, q - 0.4, q + 0.4, v - 0.4, v + 0.4, S.f.ground0(q, v) + 6)
      if (!R.median) return; boxSolid(S, s, 1, GEN[0], GEN[1], -1.2, 1.2, S.f.ground0(GEN[0], 0) + 3); boxSolid(S, s, 1, ROOM[0], ROOM[1], -1.1, 1.1, S.f.ground0(ROOM[0], 0) + 3.4); const p = pierAt(S); for (const i of P) boxSolid(S, s, 1, p[i] + 1.9, p[i + 1] - 1.9, -0.8, 0.8, S.f.ground0(p[i], 0) + 0.72) },
  }
}
