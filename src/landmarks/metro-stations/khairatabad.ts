import type { Mesher } from '../../core/mesh'
import type { Solids } from '../../core/solids'
import { boxSolid, cover } from './access'
import { farArm } from './far'
import { SITES } from './line'
import { bend, DARK, down, red } from './red'
import { band, deck, hallAt, post, stepSolid, steps, type Deck } from './rooms'
import { LOOK, p3, type P2 } from './shape'
import type { Spec } from './spec'
import type { Draw, Station } from './station'
/**
 * Khairatabad, piers A1170 to A1179: the box of the plain Red Line stations, stairs under a barrel to a low hall on the western footpath, and at the northern end a walkway to a foot bridge over both carriageways of the crossroads.
 * Southern end: Mapillary 569382644496100 (8 March 2020), where the last pier has its number and the hall its blue board. Foot bridge, its stairs and lifts: OpenStreetMap ways 749677534, 209298782, 209298786, 749677539.
 * docs/research/landmarks/metro-khairatabad.json. guess: the eastern stairs, the look of the foot bridge (made like the one at Punjagutta), places along the line +-3 m.
 */
const base = red({ site: SITES.khairatabad, key: 'khairatabad', words: 'KHAIRATABAD METRO STATION', pier: 1170, median: true, at: [-7.6, 7.6], gate: { dir: -1, k: 1 },
  board: { left: [['khairatabad_te', 0.35, -3.5], ['khairatabad_hi', 0.45, -4.05]], right: [['khairatabad_en', 0.38, -3.5], ['khairatabad_ur', 0.3, -4.05]], bar: [-4.1, -3.2], badge: 0.52 },
  frames: [{ k: 1, s0: 33.4, s1: 38, v1: 20.6, cols: [15.4, 20.1], gaps: [['z', 14.6, 20.2]] }, { k: -1, s0: -41, s1: -37, v1: 19.7, cols: [15.4, 19.2], gaps: [['z', 15.8, 19]], ac: 'a' }],
  bent: [bend(down(-1, 15.8, 19, -37, -11))], barrel: [down(1, 14.6, 20.2, 38, 68, true)], drums: [[1, 35, 17]] })
/** The foot bridge: its middle at the western and at the eastern stairs, and lines beside it. */
const W: P2 = [-99.5, 23], E: P2 = [-116, -9.5], l = Math.hypot(W[0] - E[0], W[1] - E[1]), u: P2 = [(W[0] - E[0]) / l, (W[1] - E[1]) / l], on = (t: number, o: number): P2 => [E[0] + u[0] * t + u[1] * o, E[1] + u[1] * t - u[0] * o], cut = (v: number, o: number): P2 => { const t = (v - E[1] + u[0] * o) / u[1]; return on(t, o) }
const inn = 2, out = -2, H = SITES.khairatabad, L = Math.hypot(H.b[0] - H.a[0], H.b[1] - H.a[1]) / 2, a: P2 = [-L, 1.8], b: P2 = [-L, 6.2]
const BRIDGE: Deck = { deep: 1.05, roof: DARK, high: 3, parts: [[on(0, inn), on(l, inn), on(l, out), on(0, out)], [a, b, cut(12.6, inn), cut(8.2, inn)]], edges: [[on(l - 3.6, out), on(3.6, out)], [on(0, out), on(0, inn)], [on(0, inn), cut(8.2, inn), a], [b, cut(12.6, inn), on(l, inn)], [on(l, inn), on(l, out)]] }
/** The stairs leave the foot bridge along the kerbs, which bend 16.8 degrees away from the station: they are drawn beside the line and turned about the end of the bridge. */
const TURN = 16.8, C = Math.cos(TURN * Math.PI / 180), K = Math.sin(TURN * Math.PI / 180), SIDES = [{ p: [-101.2, 21.4] as P2, F: bend(down(1, 19.8, 23, -102.6, -141, false, 9)) }, { p: [-117.6, -8] as P2, F: bend(down(-1, 6.4, 9.6, -119, -153, false, 9)) }]
const spin = ([ps, pv]: P2, s: number, v: number): P2 => [ps + C * (s - ps) + K * (v - pv), pv - K * (s - ps) + C * (v - pv)]
const turned = (S: Spec, p: P2): Spec => { const f = Object.create(S.f) as Spec['f']; f.low = (s, v) => { const q = spin(p, s, v); return S.f.low(q[0], q[1]) }; f.ground0 = (s, v) => { const q = spin(p, s, v); return S.f.ground0(q[0], q[1]) }; f.at = (s, v) => { const q = spin(p, s, v); return S.f.at(q[0], q[1]) }; return { ...S, f } }
const wrap = (p: P2, g: (S: Spec) => (m: Mesher) => void): Draw => S => m => { m.push().move(p[1], 0, -p[0]).turn(TURN).move(-p[1], 0, p[0]); g(turned(S, p))(m); m.pop() }
const COLS: readonly P2[] = [on(l - 1.6, 0), on(1.6, 0), cut(5, 0)]
export const khairatabad: Station = { ...base,
  near: [...base.near, deck(BRIDGE), ...COLS.map(q => post(1, q[0], q[1], -8.3, 0.6)), ...SIDES.flatMap(({ p, F }) => [steps(F), (S: Spec) => cover(S, F), band(F, 0x2f5f9e)].map(g => wrap(p, g)))],
  close: [...base.close, ...SIDES.map(({ p, F }) => wrap(p, hallAt(F, 'KHAIRATABAD METRO STATION', false)))],
  far: [...base.far, S => m => { for (const P of BRIDGE.parts) { const q = (i: number, h: number) => p3(P[i][0], P[i][1], h); for (const [look, h0, h1] of [[S.wall ?? LOOK.wall, -8.4, -6.3], [DARK, -4.3, -4.15]] as const) { m.look(look); m.quad(q(3, h1), q(2, h1), q(1, h1), q(0, h1)); m.quad(q(0, h0), q(1, h0), q(2, h0), q(3, h0)); m.quad(q(3, h0), q(2, h0), q(2, h1), q(3, h1)); m.quad(q(1, h0), q(0, h0), q(0, h1), q(1, h1)) } } }, ...SIDES.map(({ p, F }) => wrap(p, S => farArm(S, F)))],
  solids(S, s: Solids) { base.solids?.(S, s); for (const { p, F } of SIDES) stepSolid(turned(S, p), s, F); for (const [q, v] of COLS) boxSolid(S, s, 1, q - 0.6, q + 0.6, v - 0.6, v + 0.6, S.f.y(q, -8.3)) } }
