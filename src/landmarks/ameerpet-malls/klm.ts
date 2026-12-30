// The KLM fashion mall beside R.S. Brothers at Ameerpet: dark panels with the name over a wall of posters, a doorway two storeys high in a frame of bright stripes, and to its right a front of dark slats folded like paper over a glazed shop floor.
// Read on two photos of 14 July 2025 (Mapillary 1281321326744414, 1450299469731574, CC BY-SA 4.0, looked at only); outline OpenStreetMap way 233497237, height 19.5 m from the height map of 2023.
// guess: measures along the front +-15 %, the storeys above the photos' edge, sides, back, roof. Facts: docs/research/landmarks/ameerpet-malls.json
import type { Look, Mesher } from '../../core/mesh.ts'
import { TEX } from '../../core/texindex.ts'
import { field, house, plain, ROOF } from './begumpet.ts'
import { DARK, type Point, wall } from './kit.ts'

const L: Point = [6872.1, 657.4], R: Point = [6898, 682.3], E: Point = [6910, 669.9], N: Point = [6884.1, 645.1], RING = [L, R, E, N], AT: Point = [6891, 663.6], Y = -28.3, TOP = Y + 19.5
const PANEL: Look = { tex: TEX.acp_panel, col: 0x34363b, rough: .5, metal: .1, age: .25 }, SLAT: Look = { col: 0x2b2c2f, rough: .55, metal: .2, age: .3 }, STONE: Look = { tex: TEX.granite_clad, col: 0x8b8882, rough: .6, age: .3 }
const front = (fine: boolean) => (m: Mesher) => {
  wall(m, L, R, k => {
    const w = k.w, C = 17, F = Y + 1; k.b(PANEL, 0, C, Y - 1.5, TOP + .6, .5, .6, 'b'); k.p(field(0x2f9fd0), .4, 13.2, Y + 3.4, Y + 6.3, .52); k.p(field(0xe0a03a), 2.6, 5.4, Y + 4, Y + 5.6, .53); k.p(field(0xe9eef2), 9.4, 12.8, Y + 3.7, Y + 6, .53)
    // The name in three colours, letters without a board.
    for (const [t, a, b, y, h, c] of [['K', 3, 4.6, 8.9, 1.7, 0xe8873a], ['L', 4.9, 6.2, 8.9, 1.7, 0x3fa9d8], ['M', 6.5, 8.6, 8.9, 1.7, 0xd84a9a], ['FASHION', 3, 9.6, 7.1, 1.4, 0xe6b84a], ['MALL', 10.2, 12.6, 7.4, .8, 0xe8743a]] as const) k.board([t, a, b, Y + y, Y + y + h, -1, c], .52, fine)
    // Doorway in its frame of stripes, steps before it.
    for (const [i, c] of [0xe8743a, 0x3f7fd0, 0xd84a9a].entries()) { const d = i * .16; k.b({ col: c, rough: .4, glow: .25 }, 13.5 + d, 13.66 + d, F, Y + 6.6 - d, .9 - d * .5, .6, 'nblrt'); k.b({ col: c, rough: .4, glow: .25 }, 16.7 - d, 16.86 - d, F, Y + 6.6 - d, .9 - d * .5, .6, 'nblrt'); k.b({ col: c, rough: .4, glow: .25 }, 13.5 + d, 16.86 - d, Y + 6.44 - d, Y + 6.6 - d, .9 - d * .5, .6, 'nblrt') }
    k.g(0x9fb0b4, 14, 16.4, F, Y + 6.1, .56, 2, 2, 11, { rooms: 2, spandrel: .05, joints: 1, mirror: .2, lit: 1 }); if (fine) for (let i = 0; i < 5; i++) k.b(STONE, 12.6, 17.6, Y - .2 + i * .24, Y + .04 + i * .24, 3 - i * .4, .5, 'nb'); k.b(STONE, 12.6, 17.6, Y - 1.5, F, 1.1, .8, 'nb')
    // Slats in folds of 3 m.
    k.p(DARK, C, w, Y + 4, TOP, .02); const folds = 6, s = (w - C) / folds, n = fine ? 34 : 9, h = (TOP + .4 - Y - 4) / n; m.look(SLAT)
    for (let f = 0; f < folds; f++) for (let i = 0; i < n; i++) { const a = C + f * s - k.w / 2, b = a + s, [p, q] = f % 2 ? [.95, .35] : [.35, .95], y = Y + 4 + i * h, t = y + h * (fine ? .68 : .82); m.quad([a, y, p], [b, y, q], [b, t, q], [a, t, p]); if (fine) m.quad([a, t, p], [b, t, q], [b, t, q - .3], [a, t, p - .3]) }
    k.b(DARK, C, w, Y + 3.5, Y + 4, .7, .7, ''); k.board(['KEEP LOVING MORE', C + 1, C + 7.6, Y + 3.55, Y + 3.95, -1, 0xd8d8d4], .72, fine); k.board(['KEEP LOVING MORE', C + 10, C + 16.6, Y + 3.55, Y + 3.95, -1, 0xd8d8d4], .72, fine)
    k.p(DARK, C, w, Y - 1.5, F, .02); k.g(0x6c6a5e, C + .3, w - .3, F, Y + 3.5, .04, 9, 1, 23, { rooms: 2, spandrel: .06, joints: 1, mirror: .2, lit: 1 }); for (const [u, c] of [[C + 1.2, 0x3aa6d6], [C + 4, 0x3aa6d6], [C + 9.4, 0xc99a4a]] as const) k.p(field(c), u, u + 1.4, F + .2, Y + 3.2, .07)
    if (fine) k.s({ col: 0x8f8a80, rough: .8 }, C + 5, Y + 3.3, w - 1, Y + 3.3, .06, 2, 1.9)
  })
  plain(m, R, E, Y - 1.5, TOP, fine, PANEL); plain(m, E, N, Y - 1.5, TOP, fine); plain(m, N, L, Y - 1.5, TOP, fine); m.look(ROOF).cap(RING, TOP - .3)
}
export const klm = house('klm-ameerpet', 'KLM fashion mall, Ameerpet', AT, 32, RING, Y - 1, TOP, front)
