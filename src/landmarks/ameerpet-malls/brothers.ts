// R.S. Brothers in the Pavani Estates building at Ameerpet: maroon panels between thin silver lines, a bay of pale glass over a black way in, a carved sandstone arch of a silk shop beside it, broad steps down to the road.
// The front is read from two photos of 14 July 2025 (Mapillary 1626582231342444, 2220977498354456, CC BY-SA 4.0, looked at only), scaled by the mapped width of 37.3 m, +-7 %; a bus hides the lower right, which is made like the lower left.
// guess: height of the steps, the storey set back on the roof (the height map of 2023 has 27.5 m there), the other three sides, what the posters show. Facts: docs/research/landmarks/ameerpet-malls.json
import type { Landmark } from '../index.ts'
import type { Look, Mesher } from '../../core/mesh.ts'
import { TEX } from '../../core/texindex.ts'
import { inWorld, walls } from '../hitex/site.ts'
import { DARK, type Point, STEEL, W, wall, WHITE } from './kit.ts'

const L: Point = [6848.7, 607.5], R: Point = [6874.2, 634.7], RB: Point = [6911.8, 596.9], LB: Point = [6883.7, 571], RING = [L, R, RB, LB], AT: Point = [6880, 603], F = -27.9, DOWN = F - 1.6, P = F + 1.9, TOP = P + 17.9
const MAROON: Look = { tex: TEX.acp_panel, col: 0x6a2a36, rough: .5, age: .25 }, BLACK: Look = { tex: TEX.granite_clad, col: 0x26272a, rough: .35, age: .15 }, SAND: Look = { tex: TEX.plaster_clean, col: 0xd8c6a6, rough: .85, bump: .6, age: .3 }, CARVED: Look = { col: 0xc4ad87, rough: .9, age: .35 }, STEP: Look = { tex: TEX.granite_clad, col: 0x8a8781, rough: .75, age: .45 }, PLAIN: Look = { tex: TEX.plaster_clean, col: 0xb9b0a4, rough: .85, age: .5 }
const G0 = 14, G1 = 23.3
const front = (fine: boolean) => (m: Mesher) => wall(m, L, R, k => {
  const w = k.w; k.p(MAROON, 0, w, P + 4.5, TOP, 0); k.p(PLAIN, 0, w, DOWN, P + 4.5, -.05); k.b(WHITE, -.15, w + .15, TOP - .12, TOP + .15, .15, .5, 'b')
  for (const y of [7.1, 10.4, 13.7]) k.b(WHITE, 0, G0, P + y, P + y + .14, .06, .06, 'nb'); for (const y of [8.8, 12, 15.2]) k.b(WHITE, G1, w, P + y, P + y + .14, .06, .06, 'nb')
  // Bay of pale glass with the name, black granite and a tall lit way in under it.
  k.b(WHITE, G0, G1, P + 6.1, TOP + .7, .5, 1, ''); k.g(0xa7b3ad, G0 + .12, G1 - .12, P + 6.3, TOP + .5, .53, 7, 9, 71, { rooms: 0, spandrel: .05, joints: 1, mirror: .35, lit: .35 }); k.board(['R.S. BROTHERS', G0 + .5, G1 - .5, P + 11.1, P + 12.9, -1, 0xc8343f], .56, fine)
  k.b(BLACK, G0, G0 + 2.2, P, P + 6.1, .3, .3, 'nb'); k.b(BLACK, G1 - 2, G1, P, P + 6.1, .3, .3, 'nb'); k.b(BLACK, G0 + 2.2, G1 - 2, P + 5.4, P + 6.1, .3, .3, 'n'); k.g(0xc9b98f, G0 + 2.2, G1 - 2, P, P + 5.4, .02, 5, 2, 83, { rooms: 1, spandrel: .04, mirror: .15, lit: 1 })
  // Sandstone arch of the silk shop.
  k.b(SAND, 8.3, G0, P, P + 9.6, .4, .4, 'nb'); k.b(SAND, 8.1, G0 + .1, P + 9.1, P + 9.7, .65, .65, 'n'); k.p(CARVED, 9.1, 13.2, P + .1, P + 6.9, .42)
  if (fine) { const n = 9, c = 11.15; for (let i = 0; i < n; i++) { const a = Math.PI * i / n, b = Math.PI * (i + 1) / n; k.s(SAND, c - 1.95 * Math.cos(a), P + 6 + 1.9 * Math.sin(a), c - 1.95 * Math.cos(b), P + 6 + 1.9 * Math.sin(b), .3, .56, .16) } for (const u of [9, 13.3]) k.b(SAND, u - .16, u + .16, P, P + 6.1, .56, .16, 'nb'); for (let i = 0; i < 8; i++) k.b(CARVED, 8.6 + i * .68, 8.9 + i * .68, P + 8.3, P + 8.9, .46, .1, 'nb') }
  k.g(0x4a3a2a, 9.6, 12.8, P, P + 3.1, .45, 2, 1, 97, { rooms: 1, spandrel: 0, mirror: .1, lit: 1 }); k.board(['NARAYANI', 9.7, 12.6, P + 4.3, P + 5.2, -1, 0x5b3d28], .44, fine); k.board(['SILKS', 10.5, 11.8, P + 3.6, P + 4.15, -1, 0x5b3d28], .44, fine)
  // Shops at both sides with posters over them. guess: the fields of colour.
  const shops = (a: number, b: number, name: string, seed: number) => { k.g(0x8d8a7c, a, b, P, P + 3.1, .05, Math.round((b - a) / 1.7), 1, seed, { rooms: 2, spandrel: 0, mirror: .15, lit: 1 }); k.board([name, a, b, P + 3.1, P + 4.4, 0xc6a878, 0x5a3a24], .05, fine); k.g(0x6fa59c, a + 1.5, b, P + 4.7, P + 9.7, .06, Math.round((b - a) / 1.4), 3, seed + 3, { rooms: 0, spandrel: 0, mirror: .4, lit: .8 }); for (const [i, col] of [0x9b2436, 0x2f7f86, 0xc69a3e, 0x8f3d6e].entries()) if (a + 1.9 + i * 2.8 + 2.2 < b) k.p({ col, rough: .45, glow: .12 }, a + 1.9 + i * 2.8, a + 4.1 + i * 2.8, P + (i % 2 ? 5 : 7.4), P + (i % 2 ? 7 : 9.4), .1) }
  shops(.9, 7.9, 'KANCHI SAREES HOUSE', 101); shops(G1 + .6, w - .8, '', 121); k.board(['PAVANI ESTATES', 30.6, 36.4, P + 16.6, P + 17.6, -1, W], .03, fine)
  // Platform and steps along the whole front.
  k.b(STEP, .4, w - .2, DOWN, P, 4, 4, 'nb'); const n = fine ? 11 : 3; for (let i = 0; i < n; i++) k.b(STEP, .4, w - .2, DOWN, F + 1.9 * (i + .3) / n, 4 + (n - i) * 3.6 / n, 3.6 / n + .01, 'nb'); if (!fine) return
  for (const u of [.5, 12, 25, w - .4]) for (const y of [.5, .95]) k.b(STEEL, u - .03, u + .03, P + y - .05, P + y, 4, 3.8, ''); for (const u of [7.6, 28]) { k.b(DARK, u - .07, u + .07, F - .4, F + 9.2, 7.9, .14, 'b'); k.b(DARK, u - 1.1, u + 1.1, F + 9.1, F + 9.3, 8, .5, '') }
})
const rest = (fine: boolean) => (m: Mesher) => {
  for (const [a, b] of [[R, RB], [RB, LB], [LB, L]] as const) wall(m, a, b, k => { const side = a === R ? [0, 7] : b === L ? [k.w - 7, k.w] : null; k.p(PLAIN, 0, k.w, DOWN, TOP, 0); k.b(WHITE, 0, k.w, TOP - .12, TOP + .15, .1, .4, 'b'); if (side) k.b(MAROON, side[0], side[1], DOWN, TOP, .08, .08, 'nb'); if (!fine) return
    const u0 = side && !side[0] ? 8.5 : 1.5, u1 = side && side[0] ? k.w - 8.5 : k.w - 1.5, n = Math.round((u1 - u0) / 4.6), s = Math.round(k.w * 7); for (let f = 0; f < 5; f++) for (let i = 0; i < n; i++) { const u = u0 + (i + .5) * (u1 - u0) / n; k.g(0x59666a, u - 1.1, u + 1.1, P + 1 + f * 3.4, P + 2.5 + f * 3.4, .03, 2, 1, s + f * 11 + i, { rooms: 1, spandrel: 0, mirror: .4, lit: .4 }) } })
  const by = (q: Point, t: number): Point => [q[0] + (AT[0] - q[0]) * t, q[1] + (AT[1] - q[1]) * t], back = [by(L, .3), by(R, .3), by(RB, .12), by(LB, .12)]
  m.look({ tex: TEX.concrete, col: 0xa6a39c, rough: .9, age: .5 }).cap(RING, TOP - .3); m.look({ tex: TEX.corrugated, col: 0x9ea2a4, rough: .55, metal: .3, age: .3 }).prism(back, TOP - .3, 5)
  if (fine) wall(m, L, R, k => { for (const [u, d] of [[6, 3], [11, 3], [29, 4]] as const) k.b({ tex: TEX.galvanised, col: 0xb2b5b6, rough: .6 }, u, u + 3, TOP - .3, TOP + 1.7, -d, 2, 'b') })
}
export const brothers: Landmark = { id: 'rs-brothers-ameerpet', name: 'R.S. Brothers at Ameerpet', at: AT, r: 44, reach: 260, far: inWorld(AT, m => { front(false)(m); rest(false)(m) }), near: inWorld(AT, front(true)), parts: [inWorld(AT, rest(true))], solids: s => { walls(s, RING, DOWN, TOP); const n: Point = [-.729, .684], out = (q: Point, d: number): Point => [q[0] + n[0] * d, q[1] + n[1] * d]; walls(s, [L, out(L, 7), out(R, 7), R], DOWN, F + 1) } }
