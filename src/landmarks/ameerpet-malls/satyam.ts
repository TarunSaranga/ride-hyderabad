// Asian Satyam Mall with the AAA Cinemas at the crossing south of Ameerpet, opened on 15 June 2023. The west front is read from a photo of 17 February 2024 (Mapillary 612347864389738, CC BY-SA 4.0,
// looked at only), its scale from the laser height of the roof. guess: south and east side, everything behind the fins of the north side. Facts: docs/research/landmarks/ameerpet-malls.json
import type { Landmark } from '../index.ts'
import type { Look, Mesher } from '../../core/mesh.ts'
import { TEX } from '../../core/texindex.ts'
import { inWorld, walls } from '../hitex/site.ts'
import { type Board, DARK, type Point, W, wall, WHITE } from './kit.ts'

const NW: Point = [6965.4, 70.5], SW: Point = [6960.6, 113], SE: Point = [7031.2, 117.7], NE: Point = [7036, 76], AT: Point = [6998, 94], F = -34.3, DOWN = -36.5, TOP = F + 29.2
const RED: Look = { tex: TEX.acp_panel, col: 0xa5583f, rough: .6, age: .3 }, GREY: Look = { tex: TEX.acp_panel, col: 0x5d6163, rough: .55, age: .3 }, PALE: Look = { tex: TEX.plaster_clean, col: 0xb9b8b1, rough: .8, age: .4 }
/** Boards of February 2024 in plain letters, without emblems; the film posters are plain colours. */
const BOARDS: Board[] = [['STYLE UNION', 16.7, 23.3, F + 22.9, F + 25.2, 0x24272b, W], ['MAX', 23.4, 29.1, F + 22.7, F + 25.2, 0xe4e6e6, 0x2f4a93], ['FOREVER BEAUTY', 17, 20.4, F + 18, F + 19.7, 0x24272b, W], ['SIRI', 24.3, 26, F + 20, F + 21.6, 0x4b2c4d, W], ['HABIBO', 29.4, 34.2, F + 20.4, F + 22.4, 0x2b62a5, 0xe5c25a]]
const FILMS = [0x3b3f4a, 0x2a2d31, 0x4d6a72, 0x7fa9b5, 0xc39a86, 0x5a4a52]
/** One side: shops behind glass, the white bands, the row of slanting struts. */
const shops = (k: import('./kit.ts').Wall, u0: number, u1: number, seed: number, fine: boolean) => {
  k.p(DARK, u0, u1, DOWN, F + 12.4, -.7); for (const [a, b] of [[.3, 4], [5, 8], [8.7, 12.3]] as const) k.g(0x6d7c80, u0, u1, F + a, F + b, -.6, Math.round((u1 - u0) / 2.6), 1, seed + a, { rooms: 1, lit: .95, spandrel: .05, mirror: .4 })
  k.b(WHITE, u0, u1, F + 4, F + 5, .1, .8); k.b(WHITE, u0, u1, F + 8, F + 8.7, .1, .8); k.b(WHITE, u0, u1, F + 12.3, F + 13.2, 1.2, 2, 'n'); k.g(0x44707c, u0, u1, F + 13.2, F + 16, .5, Math.round((u1 - u0) / 1.9), 1, seed + 40, { rooms: 2, spandrel: 0 }); k.b(WHITE, u0, u1, F + 16, F + 16.9, 1.2, 2, 'n')
  if (fine) { const n = Math.round((u1 - u0) / 1.9); for (let i = 0; i < n; i++) k.s(WHITE, u0 + i * (u1 - u0) / n, F + 13.2, u0 + (i + .45) * (u1 - u0) / n, F + 15.85, .15, .62, .1) }
}
function mall(m: Mesher, fine: boolean) {
  wall(m, NW, SW, k => {
    const w = k.w; shops(k, 0, w, 3, fine); for (const u of [.8, 8, 15.8, 34.6, w - .8]) k.b(RED, u - .55, u + .55, DOWN, F + 12.3, .15, .9)
    // Upper part: the wall of posters, the grey field with the shop names, brick red round both.
    k.p(RED, 0, w, F + 16.9, TOP, .1); k.b(RED, 13, w, TOP - .3, TOP + 1.6, .3, 8, 'b'); k.p(GREY, 16.2, 34, F + 16.9, F + 28.6, .16); k.b(GREY, 16.4, 23.6, F + 12, F + 17.2, 1.3, 1.5, ''); k.b(WHITE, 1.2, 15.2, F + 17.2, F + 28.2, .5, .5, 'n')
    for (let i = 0; i < 6; i++) k.p({ col: FILMS[i], rough: .55, glow: .08 }, 1.6 + i % 2 * 6.8, 7.9 + i % 2 * 6.9, F + 17.6 + (2 - (i >> 1)) * 3.55, F + 20.8 + (2 - (i >> 1)) * 3.55, .53)
    for (const b of BOARDS) k.board(b, .18, fine); k.board(['AAA', 38, 41.4, F + 25.6, F + 27.6, 0x2a3134, 0xc9a55a], .12, fine); k.b({ col: 0x2a3134, rough: .5 }, 35.6, 38, F + 25, F + 27.9, .34, .22, 'n'); k.b({ col: 0x2a3134, rough: .5 }, 38, 41.4, F + 25, F + 25.6, .34, .22, 'n'); if (fine) k.board(['CINEMAS', 38.1, 41.3, F + 25.05, F + 25.55, -1, 0xc9a55a], .34, fine)
    k.board(['ASIAN SATYAM MALL', 17.2, 23, F + 13.6, F + 14.9, -1, 0xc79c4e], 1.32, fine); k.board(['ASIAN SATYAM', 18.6, 31, F + 9.7, F + 11.1, -1, 0xd9b45e], .12, fine)
    // Way in: a brick-red portal with a deep lit hall.
    k.b(RED, 17.6, 18.8, DOWN, F + 7.4, 1.6, 2.2); k.b(RED, 30.2, 31.4, DOWN, F + 7.4, 1.6, 2.2); k.b(RED, 18.8, 30.2, F + 6.3, F + 7.4, 1.6, 2.2, 'n'); k.g(0xb99f74, 18.8, 30.2, F + .3, F + 6.3, -.4, 6, 1, 61, { rooms: 1, lit: 1, spandrel: 0, mirror: .2 }); k.b({ tex: TEX.granite_clad, col: 0x8b8882, rough: .6 }, 16, 33, DOWN, F + .32, 2.8, 3.4, 'n')
  })
  // The north side: bands and glass go round the corner, then five fins of grey sheet, each higher towards the street.
  wall(m, NE, NW, k => {
    const w = k.w; k.p(PALE, 0, w - 16, DOWN, TOP - 1, 0); shops(k, w - 16, w, 21, fine); k.p(PALE, w - 16, w, F + 16.9, TOP, .1); k.b(RED, w - 1.4, w, F + 16.9, TOP, .2, .4, 'n')
    for (let i = 0; i < 6; i++) k.b(PALE, w - 9 - i * 9.6, w - 5.6 - i * 9.6, i < 2 ? F + 16.9 : F + 5, TOP - .6 - i * .5, 1.5, 1.5, 'n'); if (fine) for (let i = 0; i < 5; i++) for (let f = 0; f < 4; f++) k.g(0x4a585e, 3 + i * 9.6, 7 + i * 9.6, F + 3 + f * 5.4, F + 5.6 + f * 5.4, .04, 3, 1, i * 7 + f, { rooms: 0 })
  })
  wall(m, SW, SE, k => { const w = k.w; k.p(PALE, 12, w, DOWN, TOP, 0); shops(k, 0, 12, 33, fine); k.p(RED, 0, 12, F + 16.9, TOP, .1); if (fine) for (let f = 0; f < 5; f++) k.g(0x4a585e, 16, w - 4, F + 3 + f * 5, F + 4.6 + f * 5, .04, 22, 1, 70 + f, { rooms: 0 }) })
  wall(m, SE, NE, k => { k.p(PALE, 0, k.w, DOWN, TOP, 0); if (fine) for (let f = 0; f < 5; f++) k.g(0x4a585e, 4, k.w - 4, F + 3 + f * 5, F + 4.6 + f * 5, .04, 14, 1, 90 + f, { rooms: 0 }) })
  m.look({ tex: TEX.concrete, col: 0xa7a49c, rough: .9, age: .5 }).cap([NW, SW, SE, NE], TOP - .5); if (!fine) return
  wall(m, NW, SW, k => { for (const [u, d] of [[8, 20], [20, 34], [33, 26]] as const) k.b({ tex: TEX.galvanised, col: 0xb2b5b6, rough: .6 }, u, u + 5, TOP - .5, TOP + 1.7, -d, 3, 'b'); k.b(PALE, 14, 22, TOP - .5, TOP + 3, -44, 6, 'b') })
}
export const satyam: Landmark = { id: 'asian-satyam-mall', name: 'Asian Satyam Mall with AAA Cinemas', at: AT, r: 46, reach: 260, far: inWorld(AT, m => mall(m, false)), near: inWorld(AT, m => mall(m, true)), solids: s => walls(s, [NW, SW, SE, NE], DOWN, TOP) }
