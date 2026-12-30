import type { Look } from '../../core/mesh'
import { along, boxSolid, run, stair, stairSolid, type Flight } from './access'
import { names, onSide, panel, stacked, type Lines } from './boards'
import { drum, endWall, type EndHole } from './ends'
import { SITES } from './line'
import { CREAM, plain } from './plain'
import { deck, slabOf, type Deck } from './rooms'
import { bx, LOOK, wa, wq, type P2 } from './shape'
import type { Pane, Spec } from './spec'
import type { Draw, Station } from './station'
/**
 * Begumpet on the Blue Line, beside the flyover and over the street that runs below it: the usual box, but its stairs go down under the box, to a gallery at the level of the road on the flyover and from there to the street.
 * Read on a drive that looks at its western side from the flyover, 15 June 2025 (746202184497393, 959862089481623, 747426301012759, 1391052602213845, 2387294498308716, 1488740955838822), and on 156887669707097 and 482101756371868 of
 * 6 March 2019. Bays counted on that side from the southern end: louvres 2.6 to 14, blue panels at 16.6, 36, 72.5, 104 and 124 m, +-1 m; whole box +-4 m. docs/research/landmarks/metro-begumpet.json.
 * guess: the eastern side, which no photo shows, is built like the western one; the stairs from the gallery to the street +-3 m; on the western side they come down beside the piers, because the street takes the rest.
 */
const H = 72, F = -7.3, G = -12.3, BLUE: Look = { col: 0x27479c, rough: 0.55, age: 0.3 }, WALL: Look = { ...LOOK.wall, col: 0xe3ddcf }, GREY: Look = { ...LOOK.concrete, col: 0xb9b7b0 }
const slot = (d: number, w: number): NonNullable<Pane['holes']>[number] => [d - H, d - H + w, -6.2, -2.9, 'louvre'], mirror = (P: Pane[]): Pane[] => P.map(p => ({ ...p, s0: -p.s1, s1: -p.s0, holes: p.holes?.map(h => [-h[1], -h[0], h[2], h[3], h[4]] as const) })).reverse()
const south: Pane[] = [{ s0: -H, s1: -55.4, kind: 'wall', holes: [slot(2.5, 1.2), ...[0, 1, 2, 3, 4, 5, 6].map(i => slot(5.3 + i * 1.32, 1.05))] }, { s0: -55.4, s1: -52.5, kind: 'blue' }, { s0: -52.5, s1: -36, kind: 'open' }, { s0: -36, s1: -32.3, kind: 'blue' }, { s0: -32.3, s1: -1.8, kind: 'open' }]
const WEST: Pane[] = [...south, { s0: -1.8, s1: 1.8, kind: 'blue' }, ...mirror(south).map((p): Pane => p.kind === 'wall' ? { ...p, holes: [[-H + 131, -H + 132.2, -2.6, -2, 'louvre'], [-H + 136, -H + 137.2, -5, -4.4, 'louvre']] } : p)]
/** Corner stairs: from the hall down to the gallery, then back towards the middle to the street. `d` -1 at the southern end. */
const corner = (S: Spec, k: 1 | -1, d: 1 | -1): [Flight, Flight] => { const low = S.f.low(d * 38, k * 5), t = (G - F) / (S.f.low(d * 53, k * 8) - F); return [{ k, v0: 6.5, v1: 9.7, way: [[d * 40.6, 0], [d * 41.8, 0], [d * 50.6, t], [d * 53.2, t]], roof: 'none', solidFoot: false }, { k, ...(k > 0 ? { v0: 3.3, v1: 6.2 } : { v0: 1.4, v1: 3.1 }), top: G, way: [[d * 53.4, 0], [d * 52.2, 0], [d * 47, 0.5], [d * 45.4, 0.5], [d * 40.2, low < G ? 1 : 0.9]], roof: 'none' }] }
const CORNERS = ([[-1, -1], [-1, 1], [1, -1], [1, 1]] as const), all = (S: Spec) => CORNERS.flatMap(([k, d]) => corner(S, k, d))
/** Cream sheet with advertising fields along the outer cheek of the upper stair. */
const apron = (S: Spec, A: Flight): ReturnType<Draw> => m => { const pts = run(S, A), v = A.v1 + 0.05, cut = (t: number): P2 => { const a = pts[1], b = pts[2]; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t] }; m.look({ tex: LOOK.sheet.tex, col: 0xefe9c9, rough: 0.6, age: 0.3 }); along(m, A.k, v, pts, -0.8, 1.05, true); along(m, A.k, v - 0.05, pts, -0.8, 1.05, false)
  for (const [a, b, bg] of [[0.02, 0.2, 0xe9b52c], [0.3, 0.52, 0x8a2f3f], [0.66, 0.9, 0x27479c]] as const) { m.look({ col: bg, rough: 0.5, age: 0.25, glow: 0.1 }); along(m, A.k, v + 0.015, [cut(a), cut(b)], -0.5, 0.75, true) } }
/** Gallery under each end of the box: closed towards the end, a railing towards the stair. */
const gallery = (k: 1 | -1, d: 1 | -1): Draw => S => m => {
  const a = Math.min(d * H, d * 53.2), b = Math.max(d * H, d * 53.2), q = slabOf(a, k > 0 ? 3.2 : -9.9, b, k > 0 ? 9.9 : -1.3, ''), o = k * 9.8, x = d * 61.5, D: Deck = { h: G, deep: 0.9, beam: GREY, parts: [q.part], edges: k > 0 ? [d < 0 ? [[d * 53.2, o], [x, o]] : [[x, o], [d * 53.2, o]]] : [d < 0 ? [[x, o], [d * 53.2, o]] : [[d * 53.2, o], [x, o]]] }
  deck(D)(S)(m); m.look(GREY); const e = Math.min(d * H, x), f = Math.max(d * H, x); wq(m, k, e, f, G - 0.95, -7.2, 9.95); wa(m, k, x, -d as 1 | -1, 9.3, 9.95, G - 0.95, -7.2); m.look(LOOK.inner); wq(m, k, a, b, G, -8.2, k > 0 ? 3.15 : 1.3)
  const L: EndHole[] = []; endWall(m, d * H, d, k > 0 ? 3.2 : -9.95, k > 0 ? 9.95 : -3.2, G - 0.95, -7.5, L, WALL)
  // blue lines round the wall: corner, floor of the hall, lower edge
  m.look(BLUE); const s = d * (H + 0.03); wa(m, k, s, d, 9.7, 9.98, G - 0.95, 0.03); wa(m, k, s, d, 4.7, 9.98, -7.5, -7.25); wa(m, k, s, d, 3.2, 9.98, G - 0.95, G - 0.7)
}
const END: Lines = { left: [['begumpet_te', 0.4, -9.9], ['begumpet_hi', 0.44, -10.5]], right: [['begumpet_en', 0.4, -9.9], ['begumpet_ur', 0.32, -10.45]], bar: [-10.6, -9.45], badge: 0.42 }
/** White board with the name on the long western wall near its northern end. */
const SIDE: Lines = { left: [['begumpet_te', 0.36, 0.16], ['begumpet_hi', 0.4, -0.38]], right: [['begumpet_en', 0.36, 0.16], ['begumpet_ur', 0.29, -0.32]], bar: [-0.45, 0.55], badge: 0 }
const field = (part: 'front' | 'sides'): Draw => () => m => onSide(m, -1, 57.2, 10.02, -5.9, () => { if (part === 'front') { m.look({ col: 0xe9ebea, rough: 0.5, age: 0.25 }); m.box(0, 0, 0.03, 6, 2.9, 0.06, ''); m.look(BLUE); m.box(0, 2.9, 0.03, 6, 1.3, 0.06, '') } m.push().move(0.9, 1.1, 0.07); names(m, SIDE, part); m.pop(); m.push().move(-1.9, 0, 0.07); stacked(m, [], 1.2, 0.62, part); m.pop() })
/** Walkway from the southern end, under the girder and round to the other side of the street. */
const WALK: Deck = { h: F, deep: 1.15, beam: CREAM, parts: [[[-H, -5.4], [-H, -2.2], [-91.5, -2.2], [-91.5, -5.4]], [[-88.2, -2.2], [-88.2, 13], [-91.5, 13], [-91.5, -2.2]]], edges: [[[-90, -5.4], [-H, -5.4]], [[-H, -2.2], [-88.2, -2.2], [-88.2, 13]], [[-88.2, 13], [-91.5, 13]], [[-91.5, 13], [-91.5, -4], [-90, -5.4]]] }
const POSTS: readonly P2[] = [[-79.6, -9.1], [-79.6, -0.6], [-91.1, -9.1], [-91.1, -0.6], [-89.1, 7], [-91, 7], [-88.8, 12.4], [-90.9, 12.4]]
/** Beams across the street, from post to post, that carry the walkway: the street under it is as wide as the gap between them. */
const BEAMS = [-79.6, -91.1] as const
// Tall hoarding on the north-western corner, the cream shaft behind it, two drums of the telephone networks
const SHAFT = { k: -1 as const, s0: 77.5, s1: 83.5, v0: 5.4, v1: 10.6, top: -2.4 }, sign = (part: 'field' | 'words'): Draw => S => m => { onSide(m, -1, 69.5, 10.75, -11.2, () => panel(m, 0, 0, 0.05, 14.5, 8.6, 6, 0.35, part)); if (part === 'words') return; m.look(LOOK.steelDark); for (const s of [63, 67.3, 71.7, 76]) { bx(m, -1, s - 0.12, s + 0.12, 10.35, 10.7, s > H ? S.f.low(s, -10.5) - 0.4 : -11.4, -2.4) } bx(m, -1, 62.3, 76.7, 10.3, 10.7, -11.3, -11.1); bx(m, -1, 62.3, 76.7, 10.3, 10.7, -2.7, -2.5) }
const shaft: Draw = S => m => { const { s0, s1, v0, v1, top } = SHAFT, g = S.f.low(80, -8) - 0.5; m.look(WALL); bx(m, -1, s0, s1, v0, v1, g, top, 'b'); m.look(LOOK.trim); bx(m, -1, s0 - 0.12, s1 + 0.12, v0 - 0.12, v1 + 0.12, top - 0.25, top + 0.1); m.look(LOOK.steelDark); wq(m, -1, 79, 80.4, -5.6, -4.4, v1 + 0.02, 1e9); wq(m, -1, 79, 80.4, -11.4, -10.2, v1 + 0.02, 1e9) }
const walls: Draw = S => m => { for (const p of POSTS) { m.look(CREAM); bx(m, 1, p[0] - 0.35, p[0] + 0.35, p[1] - 0.35, p[1] + 0.35, S.f.low(...p) - 0.5, F - (p[1] < 0 ? 1.7 : 1.1), 'tb') } for (const b of BEAMS) bx(m, 1, b - 0.36, b + 0.36, -9.5, -0.2, F - 1.75, F - 1.1, '') }
export const begumpet: Station = plain({
  site: SITES.begumpet, words: 'BEGUMPET METRO STATION', names: ['begumpet_te', 'begumpet_hi', 'begumpet_en', 'begumpet_ur'], hall: [19.5, 124.5], first: 1408, stairs: [], passages: [], wall: WALL, board: END,
  left: [[8, 9.1, -6.2, -3.8, 'louvre'], [6.5, 7.6, -6.2, -3.8, 'louvre'], [2.3, 5.2, -7.3, -4.5, 'door']], right: [[5.6, 6.3, -5.4, -4.7, 'louvre'], [7.2, 7.9, -5.4, -4.7, 'louvre']], more: { sides: [WEST, WEST], blue: [0x27479c, 0x203a82] },
  near: [...CORNERS.map(([k, d]) => gallery(k, d)), ...CORNERS.flatMap(([k, d]): Draw[] => [S => stair(S, corner(S, k, d)[0]), S => apron(S, corner(S, k, d)[0]), S => stair(S, corner(S, k, d)[1])]), deck(WALK), walls, shaft, sign('field'), field('front'), S => drum(S, -1, 79.4, 8, SHAFT.top), S => drum(S, -1, 73.8, 8.6, -0.3)],
  close: [field('sides'), sign('words')],
  far: [S => m => { for (const [k, d] of CORNERS) { const a = Math.min(d * H, d * 53.2), b = Math.max(d * H, d * 53.2); m.look(GREY); bx(m, k, a, b, 3.2, 9.9, G - 0.95, -7.2, 't') } m.look(CREAM); bx(m, 1, -91.5, -H, -5.4, -2.2, F - 1.1, F + 0.1); bx(m, 1, -91.5, -88.2, -2.2, 13, F - 1.1, F + 0.1); m.look({ col: 0xf4f4f0, rough: 0.6, age: 0.2, glow: 0.1 }); wq(m, -1, 62.3, 76.7, -11.2, -2.6, 10.75) }, walls, shaft],
  solids(S, s) { for (const A of all(S).filter((_, i) => i % 2)) stairSolid(S, s, A); boxSolid(S, s, -1, SHAFT.s0, SHAFT.s1, SHAFT.v0, SHAFT.v1, S.f.y(80, SHAFT.top)); for (const p of POSTS) boxSolid(S, s, 1, p[0] - 0.35, p[0] + 0.35, p[1] - 0.35, p[1] + 0.35, S.f.y(p[0], F - 1.1)); for (const q of [73.5, 76]) boxSolid(S, s, -1, q - 0.2, q + 0.2, 10.3, 10.75, S.f.y(q, -3)) },
})
