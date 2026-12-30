// Value Zone with the Platinum Cinemas on the road from Punjagutta to Ameerpet: a box of silver sheet, before it a red one of ribbed sheet with a glass hall as high as three floors in its middle, steps along the whole front.
// The front is read from six photos of 7 February 2026 taken straight at it (Mapillary 26114919228138728, 1262834665708363, 1256882092968867, 4399636083689073, 1356843452828122) and one of 27 August 2025 (1262061311895387),
// CC BY-SA 4.0, looked at only; scaled by the mapped width of 42.5 m and the way between two photos. The side to Ameerpet is seen slantwise (940441635176206, 911425568047864). guess: its posters, the other two sides, the roof, what lies behind the glass. Facts: docs/research/landmarks/ameerpet-malls.json
import type { Landmark } from '../index.ts'
import type { Look, Mesher } from '../../core/mesh.ts'
import { TEX } from '../../core/texindex.ts'
import { inWorld, walls } from '../hitex/site.ts'
import { DARK, type Point, STEEL, W, wall } from './kit.ts'

const E: Point = [7002.5, 828.1], N: Point = [6968.2, 802.9], WEST: Point = [6917, 870.3], S: Point = [6949.8, 894.3], RING = [E, N, WEST, S], AT: Point = [6960, 849], F = -29.1, DOWN = F - 2.6, FLOOR = F + 2, TOP = F + 26.8
const RED: Look = { tex: TEX.corrugated, col: 0xc3202e, rough: .5, metal: .1, age: .12 }, FRAME: Look = { col: 0xb81d2b, rough: .5, age: .12 }, SILVER: Look = { tex: TEX.corrugated, col: 0xa9acae, rough: .5, metal: .3, age: .3 }, TRIM: Look = { tex: TEX.acp_panel, col: 0xa8abab, rough: .45, metal: .2, age: .2 }
const STONE: Look = { tex: TEX.granite_clad, col: 0x55575a, rough: .6, age: .35 }, PAVED: Look = { tex: TEX.granite_clad, col: 0x9a9893, rough: .7, age: .4 }
/** Edges of the glass hall along the front. */
const A = 17, B = 27.4
const front = (fine: boolean) => (m: Mesher) => wall(m, E, N, k => {
  const w = k.w; k.p(SILVER, 0, w, F + 18, TOP, 0); k.b(TRIM, -.2, w + .2, TOP - .35, TOP + .1, .15, .5, 'b')
  // The red box, open in the middle, with a frame round its edge.
  for (const [a, b] of [[0, A], [B, w]]) { k.b(RED, a, b, F + 6.8, F + 18.8, .7, 3.2, 'nb'); k.p(TRIM, a, b, DOWN, F + 6.8, 0); k.b(TRIM, a - (a ? 0 : .3), b + (a ? .3 : 0), F + 6, F + 6.9, 2.3, 2.3, '') }
  k.b(RED, A, B, F + 15.6, F + 18.8, .7, 3.2, 'nb'); k.b(FRAME, -.15, w + .15, F + 18.6, F + 19.1, 1, 1, ''); for (const u of [.12, w - .12]) k.b(FRAME, u - .27, u + .27, F + 6.8, F + 18.6, .95, .5, 'tb')
  // Glass hall under a thick slab that stands out.
  k.g(0x6f7a78, A, B, FLOOR, F + 14.4, -2.2, 6, 4, 33, { rooms: 3, spandrel: 0, mirror: .35, lit: .9 }); k.b(TRIM, A - .5, B + .5, F + 14.4, F + 15.8, 3.6, 5.8, ''); k.b(TRIM, A - .3, B + .3, F + 5.4, F + 5.8, 2.6, 4.8, ''); for (const u of [A, B]) k.b(FRAME, u - .25, u + .25, FLOOR, F + 14.4, .8, 3, 'tb')
  // Left: a poster and the way in with its shutter. Right: shop windows. guess: the posters' fields of colour.
  k.p({ col: 0x9d7a5e, rough: .5, glow: .1 }, 2.9, 8.3, F + 2.9, F + 5.5, .06); k.b(FRAME, 9.3, 16, FLOOR, F + 5.9, .35, .35, 'nb'); k.p({ tex: TEX.shutter, col: 0x8e9294, rough: .5, metal: .3 }, 10.2, 15.1, FLOOR, F + 5, .37); k.board(['ENTRY', 11.4, 14, F + 5.05, F + 5.75, -1, W], .37, fine)
  k.g(0x8d9896, B + 1.2, w - 1, FLOOR + .5, F + 5.7, .06, 6, 1, 47, { rooms: 2, spandrel: 0, mirror: .2, lit: 1 }); k.p(DARK, .8, 7.6, DOWN, F + 1.7, .03)
  const poster = [0x3b2f86, 0x5a3f9e, 0xb4543a, 0xd98a4a], P0 = 4.1, P1 = 13.6; k.b(FRAME, P0 - .15, P1 + .15, F + 10.2, F + 15.2, .85, .2, 'nb'); poster.forEach((col, i) => k.p({ col, rough: .5, glow: .12 }, P0 + (P1 - P0) * i / 4, P0 + (P1 - P0) * (i + 1) / 4, F + 10.35, F + 15.05, .87))
  k.board(['VALUE ZONE', B + 2.6, w - 1.4, F + 13.6, F + 15.8, -1, W], .72, fine); k.board(['FASHION MART   HYPER MART', B + 2.8, w - 1.6, F + 12.6, F + 13.4, -1, W], .72, fine); k.board(['VALUE ZONE', 4, 14.5, F + 20.8, F + 23.6, -1, W], .03, fine)
  // Steps along the front, the ramp to the basement on the left.
  k.b(PAVED, 8.4, w, DOWN, FLOOR, 4, 4, 'nb'); const n = fine ? 10 : 3; for (let i = 0; i < n; i++) k.b(STONE, 8.4, w - .6, DOWN, F + 2 * (i + .4) / n, 4 + (n - i) * 3.4 / n, 3.6 / n, 'nb'); if (!fine) return
  for (const u of [8.6, 16.4, B + .8, w - .8]) for (const y of [.55, 1]) k.b(STEEL, u - .03, u + .03, FLOOR + y - .05, FLOOR + y, 4, 3.8, ''); for (const u of [6.4, 16.6, 28.6, 38.4]) { k.b(STEEL, u - .07, u + .07, F - .5, F + 6.6, 8.2, .14, 'b'); k.b(DARK, u - .45, u + .45, F + 6.5, F + 6.7, 8.35, .5, '') }
  for (let i = 1; i < 14; i++) k.b(DARK, A + i * (B - A) / 14 - .04, A + i * (B - A) / 14 + .04, F + 14.3, F + 14.4, 3.4, 5.4, 'tsn')
})
const rest = (fine: boolean) => (m: Mesher) => {
  for (const [a, b] of [[N, WEST], [WEST, S], [S, E]] as const) wall(m, a, b, k => { k.p(TRIM, 0, k.w, DOWN, F + 6.4, 0); k.p(SILVER, 0, k.w, F + 6.4, TOP, 0); k.b(TRIM, 0, k.w, F + 6.2, F + 6.6, .12, .12, 'n'); k.b(TRIM, 0, k.w, TOP - .35, TOP + .1, .15, .5, 'b')
    if (a === N) { k.b(RED, 0, 11, F + .6, F + 18.8, .5, .5, 'nb'); k.b(RED, 11, 58, F + .6, F + 12.2, .5, .5, 'nb'); for (const u of [15, 26, 37, 48]) k.p({ col: 0xd9d4cf, rough: .5, glow: .06 }, u, u + 5.5, F + 3.4, F + 9.4, .53) } })
  // The stair of steel on the side to Punjagutta.
  if (fine) wall(m, S, E, k => { const w = k.w; for (let i = 0; i < 6; i++) { const y = F + 3 + i * 3.4; k.b(STEEL, w - 11, w - 4, y, y + .12, 1.7, 1.6, ''); k.s(STEEL, i % 2 ? w - 10.4 : w - 4.6, y - 3.4, i % 2 ? w - 4.6 : w - 10.4, y, .25, 1.6, .7) } for (const u of [w - 11, w - 4]) k.b(STEEL, u - .08, u + .08, DOWN, F + 21, 1.75, .16, 'b') })
  m.look({ tex: TEX.concrete, col: 0xa3a19b, rough: .9, age: .5 }).cap(RING, TOP - .3); if (!fine) return
  wall(m, E, N, k => { for (const [u, d] of [[6, 20], [14, 20], [24, 46], [32, 46], [10, 66]] as const) k.b({ tex: TEX.galvanised, col: 0xb2b5b6, rough: .6 }, u, u + 5, TOP - .3, TOP + 1.8, -d, 3, 'b') })
}
export const platinum: Landmark = { id: 'value-zone-platinum', name: 'Value Zone with the Platinum Cinemas', at: AT, r: 56, reach: 280, far: inWorld(AT, m => { front(false)(m); rest(false)(m) }), near: inWorld(AT, front(true)), parts: [inWorld(AT, rest(true))], solids: s => walls(s, RING, DOWN, TOP) }
