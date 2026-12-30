// My Home Tycoon at Begumpet with the Lifestyle store in its two lower floors: white stucco with pilasters, windows with sills and by turns pointed and round gables, a middle bay of glass between white fins, a closed base of grey sheet.
// The west front is read from photos of 15 June 2025 (Mapillary 1410267463512948, 2160789331103836, 1894519351335644, CC BY-SA 4.0, looked at only), scaled by the mapped width of 47 m; the metro hides its upper half.
// guess: the four upper rows, taken like the three seen, the other sides, the ground floor in the north, where the shop names are those of Overture. Facts: docs/research/landmarks/ameerpet-malls.json
import type { Landmark } from '../index.ts'
import type { Look, Mesher } from '../../core/mesh.ts'
import { TEX } from '../../core/texindex.ts'
import { inWorld, walls } from '../hitex/site.ts'
import { type Board, DARK, type Point, W, type Wall, wall } from './kit.ts'

const NW: Point = [7822.4, 159.9], SW: Point = [7805.2, 203.9], SE: Point = [7911.3, 245], NE: Point = [7928.6, 195.6], N1: Point = [7890.6, 181.7], N2: Point = [7888.5, 186.9], RING = [NW, SW, SE, NE, N1, N2], AT: Point = [7867, 202]
const F = -35.2, DOWN = F - 2.2, TOP = F + 31.8, BASE = F + 10, ROW = 2.95, ROWS = 7
const STUCCO: Look = { tex: TEX.plaster_clean, col: 0xecebe5, rough: .75, age: .35 }, TRIM: Look = { col: 0xf3f2ee, rough: .7, age: .3 }, SHEET: Look = { tex: TEX.acp_panel, col: 0x77797a, rough: .55, metal: .15, age: .3 }, SIGN: Look = { tex: TEX.acp_panel, col: 0xa3a4a4, rough: .5, age: .25 }, RED: Look = { col: 0xa02a30, rough: .6, glow: .05 }
/** Windows of all rows from u0 to u1, about 3.2 m apart; every second row from the second on has gables. */
const windows = (k: Wall, u0: number, u1: number, seed: number, fine: boolean) => {
  const n = Math.max(1, Math.round((u1 - u0) / 3.22)), p = (u1 - u0) / n
  for (let r = 0; r < ROWS; r++) { const y = BASE + r * ROW + .75; for (let i = 0; i < n; i++) {
    const u = u0 + (i + .5) * p; k.g(r % 2 ? 0x7f8f8d : 0x3d4547, u - .62, u + .62, y, y + 1.75, .03, 2, r % 2 ? 2 : 4, seed + r * 41 + i, { rooms: 0, spandrel: 0, joints: 2, mirror: .35, lit: .4 }); if (!fine) continue
    k.b(TRIM, u - .95, u + .95, y - .28, y - .1, .3, .3, 'n'); if (r % 2 === 0) { k.b(TRIM, u - .78, u + .78, y + 1.75, y + 1.88, .12, .12, 'nb'); continue }
    if (i % 2) { k.s(TRIM, u - 1.05, y + 2, u, y + 2.32, .17, .28, .28); k.s(TRIM, u, y + 2.32, u + 1.05, y + 2, .17, .28, .28) } else for (const [a, b, c, d] of [[-1.05, 2, -.5, 2.24], [-.5, 2.24, .5, 2.24], [.5, 2.24, 1.05, 2]]) k.s(TRIM, u + a, y + b, u + c, y + d, .17, .28, .28)
    k.b(TRIM, u - 1.05, u + 1.05, y + 1.88, y + 2, .24, .24, 'nb')
  } }
  if (fine) for (let i = 0; i <= n; i++) { const u = u0 + i * p; k.b(STUCCO, u - .3, u + .3, BASE + .35, TOP - 1.3, .13, .13, 'nbt') }
}
const body = (k: Wall, base: Look = SHEET) => { k.p(base, 0, k.w, DOWN, BASE, 0); k.p(STUCCO, 0, k.w, BASE, TOP, 0); k.b(TRIM, -.3, k.w + .3, BASE - .1, BASE + .35, .3, .3, 'n'); k.b(TRIM, -.4, k.w + .4, TOP - 1.3, TOP - .85, .5, .5, 'n'); k.b(TRIM, -.15, k.w + .15, TOP - .2, TOP, .15, .45, '') }
/** Shops on the ground floor: glass and a board over it. */
const shop = (k: Wall, a: number, b: number, t: string, board: number, ink: number, seed: number, fine: boolean) => { const u0 = a * k.w + .2, u1 = b * k.w - .2; k.g(0x7c8a8e, u0, u1, F + .4, F + 3.5, .05, Math.max(2, Math.round((u1 - u0) / 1.8)), 1, seed, { rooms: 2, spandrel: 0, mirror: .3, lit: .95 }); k.board([t, u0, u1, F + 3.6, F + 4.7, board, ink] satisfies Board, .06, fine) }
const west = (fine: boolean) => (m: Mesher) => wall(m, NW, SW, k => {
  body(k); const a = 19.7, b = 26.6, c = (a + b) / 2; windows(k, .7, a - .5, 5, fine); windows(k, b + .5, k.w - .7, 305, fine)
  // Middle bay: grey glass behind five fins, the name under it, then the store's sign over a deep dark way in.
  k.g(0x6d787b, a, b, BASE + 3.6, TOP - 1.4, .06, 8, 8, 91, { rooms: 0, spandrel: .1, mirror: .5 }); for (let i = 0; i <= 5; i++) { const u = a + i * (b - a) / 5; k.b(TRIM, u - .24, u + .24, BASE + 3.5, TOP - 1.3, .5, .5, 'n') }
  k.b(TRIM, a - .2, b + .2, BASE + .75, BASE + 3.55, .7, .7, ''); if (fine) { k.board(['MY HOME', a + .4, b - .4, BASE + 2.05, BASE + 3.4, -1, 0x8a2a2c], .72, true); k.board(['TYCOON', a + .4, b - .4, BASE + .85, BASE + 2.2, -1, 0x8a2a2c], .72, true) }
  k.b(SIGN, c - 4.1, c + 4.1, F + 7.3, F + 9.85, .55, .55, ''); if (fine) k.board(['LIFESTYLE', c - 3.6, c + 3.6, F + 7.4, F + 9.75, -1, 0x2c2d30], .57, true); k.b(DARK, c - 4.1, c + 4.1, F + 6.2, F + 7, 2.2, 2.2, ''); k.g(0x59635f, c - 3.7, c + 3.7, F - .1, F + 6.2, .08, 6, 2, 17, { rooms: 3, spandrel: 0, mirror: .25, lit: 1 })
  for (const [u0, u1] of [[a - 8.4, a - 5.4], [b + 5.2, b + 8]]) k.b(DARK, u0, u1, F + 6.6, F + 9.4, .2, .2, 'nb'); k.b(RED, a - 5.3, a - 3.1, F + 6.6, F + 9.4, .2, .2, 'nb'); k.b({ col: 0x57323c, rough: .6 }, a - 3, a - .8, F + 6.6, F + 9.4, .2, .2, 'nb')
  if (fine) { for (let u = 2.4; u < k.w; u += 2.4) if (Math.abs(u - c) > 4.4) k.p(DARK, u - .02, u + .02, DOWN, BASE - .1, .012); for (const y of [F + 3.2, F + 6.4]) for (const [p, q] of [[0, c - 4.2], [c + 4.2, k.w]]) k.p(DARK, p, q, y - .02, y + .02, .014) }
})
const south = (fine: boolean) => (m: Mesher) => wall(m, SW, SE, k => { body(k); windows(k, .7, k.w - .7, 511, fine); shop(k, .566, .614, 'CAFE COFFEE DAY', 0x7a1f2b, W, 23, fine); if (fine) for (let u = 2.4; u < k.w; u += 2.4) if (u < k.w * .56 || u > k.w * .62) k.p(DARK, u - .02, u + .02, DOWN, BASE - .1, .012) })
const north = (fine: boolean) => (m: Mesher) => {
  wall(m, N2, NW, k => { body(k); windows(k, .7, k.w - .7, 907, fine)
    for (const [a, b, t, c, i] of [[.006, .104, 'CLUB 8', 0x1f2226, 0xd8b25a], [.104, .202, 'JBL STUDIO', 0xc8511f, W], [.202, .286, 'RAREISM', 0xe7e4dc, 0x22252a], [.584, .668, 'BENETTON', 0x2f7a45, W], [.802, .86, 'SUBWAY', 0x1f6b3a, 0xf0c52e]] as const) shop(k, a, b, t, c, i, Math.round(a * 900), fine) })
  wall(m, N1, N2, k => body(k)); wall(m, NE, N1, k => { body(k); windows(k, .7, k.w - .7, 1301, fine) })
}
const east = (fine: boolean) => (m: Mesher) => {
  wall(m, SE, NE, k => { body(k); windows(k, .7, k.w - .7, 1501, fine) }); m.look({ tex: TEX.concrete, col: 0xa9a69e, rough: .9, age: .5 }).cap(RING, TOP - .7); if (!fine) return
  wall(m, NW, SW, k => { for (const [u, d] of [[9, 24], [24, 40], [32, 78]] as const) { k.b(STUCCO, u, u + 5, TOP - .8, TOP + 2.6, -d, 5, 'b'); k.b({ tex: TEX.galvanised, col: 0xb2b5b6, rough: .6 }, u + 7, u + 11, TOP - .8, TOP + 1.1, -d - 4, 3, 'b') } })
}
const near = (f: (fine: boolean) => (m: Mesher) => void) => inWorld(AT, f(true))
export const tycoon: Landmark = { id: 'my-home-tycoon', name: 'My Home Tycoon with Lifestyle', at: AT, r: 68, reach: 300, far: inWorld(AT, m => { for (const f of [west, south, north, east]) f(false)(m) }), near: near(west), parts: [near(south), near(north), near(east)], solids: s => walls(s, RING, DOWN, TOP) }
