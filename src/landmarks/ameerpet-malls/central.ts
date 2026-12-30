// The former Hyderabad Central at the crossing of Punjagutta, opened in November 2004; since its rebuilding the medal on its front says G.S. Center Point, and other shops are in it: a long glass front in a white frame that bends in the middle, a bay of white glass, three open floors
// of shops below; north of it, joined by a bridge, the smaller house with the glass corner. Read from photos of 14 July 2025, its older shape from January and July 2020 (Mapillary, CC BY-SA 4.0, looked at only); heights by the open
// height map of 2023. guess: the sides away from the street, the halls on the roof. Facts: docs/research/landmarks/ameerpet-malls.json
import type { Landmark } from '../index.ts'
import type { Look, Mesher } from '../../core/mesh.ts'
import { TEX } from '../../core/texindex.ts'
import { inWorld, walls } from '../hitex/site.ts'
import { type Board, DARK, type Point, STEEL, W, type Wall, wall, WHITE } from './kit.ts'

const AT: Point = [7450, 1265], F = -34.2, DOWN = -38.5, SHOP = F + 11.6, TOP = F + 26.4
const FRONT: Point[] = [[7434.3, 1222.4], [7425.6, 1227.6], [7424, 1269.5], [7437.5, 1319.8]], REST: Point[] = [[7437.5, 1319.8], [7443, 1318.6], [7454.9, 1319.6], [7467.3, 1317.8], [7483.2, 1309.4], [7470.9, 1272.9], [7462.1, 1261], [7461.5, 1223.8], [7434.3, 1222.4]]
const HALLS: Point[] = [[7430.5, 1281], [7462, 1275], [7469, 1277], [7479, 1307], [7466, 1314.5], [7441.5, 1316]], TOWN: Point[] = [[7429.8, 1189], [7424, 1209.6], [7500.4, 1227.6], [7505.6, 1209.3], [7478.4, 1201.7], [7479.8, 1196.5], [7448.6, 1187.8], [7446.9, 1193.7]]
const PANEL: Look = { tex: TEX.acp_panel, col: 0xc9cccb, rough: .5, age: .35 }, FROST = 0xc3d0cd, GREEN = 0x7e9490
/** Signs of July 2025 in plain letters. */
const BAY: Board[] = [['WESTSIDE', 1.2, 9.8, F + 20.2, F + 21.7, -1, 0xa9b1b2], ['STAR', 2.4, 8.6, F + 14, F + 16.4, -1, 0xc6473d], ['ZUDIO', 1.4, 9.6, F + 7.2, F + 9, -1, 0x9aa2a3]]
/** Three floors of shop windows between white pillars and beams, green glass above them in white bars. */
function front(k: Wall, u0: number, u1: number, seed: number, fine: boolean) {
  const n = Math.max(1, Math.round((u1 - u0) / 8.2)), s = (u1 - u0) / n; k.p({ tex: TEX.granite_clad, col: 0x8d8b86, rough: .7 }, u0, u1, DOWN, F, .1)
  for (let f = 0; f < 3; f++) k.g(0x5c6a6c, u0, u1, F + f * 3.87, F + f * 3.87 + 3.1, -.5, n * 3, 1, seed + f, { rooms: 1, lit: .95, spandrel: 0, mirror: .35 })
  for (let f = 0; f < 3; f++) k.b(WHITE, u0, u1, F + f * 3.87 + 3.05, F + f * 3.87 + 3.9, .15, .9); for (let i = 0; i <= n; i++) k.b(WHITE, u0 + i * s - .45, u0 + i * s + .45, F, SHOP, .1, .8)
  k.g(GREEN, u0, u1, SHOP, TOP - 1, -.1, Math.round((u1 - u0) / 1.5), 8, seed + 9, { rooms: 0, spandrel: 0, mirror: .45, lit: .15 }); k.b(WHITE, u0, u1, TOP - 1, TOP, .3, 1, 'n'); if (fine) for (let y = SHOP + 3.4; y < TOP - 1.5; y += 3.5) k.b(STEEL, u0, u1, y, y + .09, .02, .12, 'n')
}
function central(m: Mesher, fine: boolean) {
  wall(m, FRONT[0], FRONT[1], k => { k.p(PANEL, 0, k.w, DOWN, TOP, 0) })
  wall(m, FRONT[1], FRONT[2], k => {
    front(k, 1.8, 21, 3, fine); front(k, 32, k.w, 23, fine); k.b(PANEL, 0, 1.8, DOWN, TOP, .35, 1.2, 'n')
    // The bay of white glass that stands out before the front.
    k.b({ tex: TEX.granite_clad, col: 0x8d8b86, rough: .7 }, 21, 32, DOWN, F, 2.6, 3, 'n'); k.g(FROST, 21, 32, F, TOP + .8, 2.6, 5, 9, 31, { rooms: 0, spandrel: 0, mirror: .4, lit: .1 }); for (const [u, d] of [[21, .5], [32, -.5]] as const) k.b(WHITE, u - .15 + Math.min(0, d * .2), u + .15 + Math.max(0, d * .2), F, TOP + .8, 2.62, 2.7); k.b(WHITE, 20.9, 32.1, TOP + .5, TOP + 1, 2.7, 3, '')
    for (const [t, a, b, y0, y1, c, i] of BAY) k.board([t, 21 + a, 21 + b, y0, y1, c, i], 2.62, fine); k.board(['WESTSIDE', 5.4, 19.4, F + 6.4, F + 8.6, -1, W], .5, fine)
    k.b(WHITE, 3, 9.6, F + 17, F + 24.6, .5, .5, 'n'); k.p({ col: 0xcfd3d6, rough: .6 }, 3.5, 9.1, F + 17.5, F + 24.1, .52)
  })
  wall(m, FRONT[2], FRONT[3], k => {
    front(k, 0, k.w - 1.8, 43, fine); k.b(PANEL, k.w - 1.8, k.w, DOWN, TOP, .35, 1.2, 'n'); k.b(DARK, 2, 13, F - .2, F + 1.7, .6, .6, 'n'); k.board(['VIJAY SALES', 2.4, 12.6, F, F + 1.5, -1, W], .62, fine)
    k.b({ ...STEEL, col: 0xb7a9a4 }, 1.5, 15, F + 7.5, F + 7.75, 4.2, 4.2, ''); if (fine) for (let i = 0; i < 4; i++) k.s(STEEL, 2 + i * 3.6, F + 9.8, 4.4 + i * 3.6, F + 7.8, .14, 1.6, .14)
    if (fine) { k.b({ col: 0xc9b184, rough: .4, metal: .4 }, 4.4, 7.4, F + 17.6, F + 20.6, .4, .3, 'n'); k.p({ col: 0xb49a6a, rough: .4, metal: .4 }, 4.9, 6.9, F + 18.1, F + 20.1, .42) }
  })
  for (let i = 0; i + 1 < REST.length; i++) wall(m, REST[i], REST[i + 1], k => { k.p(PANEL, 0, k.w, DOWN, TOP, 0); if (fine && k.w > 12) for (let f = 0; f < 6; f++) k.g(0x4d5a5e, 2, k.w - 2, F + 1.6 + f * 4, F + 3 + f * 4, .04, Math.round(k.w / 2.4), 1, i * 9 + f, { rooms: 0 }) })
  m.look({ tex: TEX.concrete, col: 0xa7a49c, rough: .9, age: .5 }).cap([...FRONT, ...REST.slice(1, -1)], TOP - .5); m.look({ ...PANEL, col: 0xb9b6ad }).prism(HALLS, TOP - .5, F + 34.5)
  // The smaller house: white frame, a corner of green glass, a pointed red roof edge over the corner.
  const G = F - .6, H = G + 17.6; for (let i = 0; i < TOWN.length; i++) wall(m, TOWN[i], TOWN[(i + 1) % TOWN.length], k => {
    k.p(PANEL, 0, k.w, DOWN, H, 0); const s = i === 0 ? 7.5 : 0, e = i === 0 ? k.w : 24, L = (u: number) => i === 0 ? H + 2.2 * u / k.w : H + 2.2 * Math.max(0, 1 - u / 40)
    if (i > 1) return; k.g(GREEN, s, e, G + 4.6, H - 2, .1, Math.round((e - s) / 1.5), 6, 77 + i, { rooms: 0, spandrel: 0, mirror: .45, lit: .2 }); k.g(0x59676a, s, e, G + .3, G + 3.8, .08, 7, 1, 87 + i, { rooms: 1, lit: .9, spandrel: 0 }); k.b(WHITE, i ? 0 : 0, i ? 40 : k.w, G + 3.9, G + 4.7, 1.1, 1.1, 'n')
    const u1 = i ? 40 : k.w; k.s(PANEL, 0, H - 1.9, u1, H - 1.9, 1.9, .3, .3); k.s(PANEL, 0, H - .1, u1, H - .1, L(0) > H + 1 ? .1 : .1, .3, .3); m.look(PANEL).quad([-k.w / 2, H, .3], [u1 - k.w / 2, H, .3], [u1 - k.w / 2, L(u1), .3], [-k.w / 2, L(0), .3]); k.s({ col: 0xb5475a, rough: .5 }, 0, L(0), u1, L(u1), .28, .45, .5)
    if (i === 0) { k.board(['HOME TOWN', 1, 6.6, H - 4.4, H - 2.3, 0xd8a83c, K2], .1, fine); if (fine) k.board(['HOME TOWN', 8.4, 17.4, G + 7.6, G + 9, -1, 0x7a4038], .14, fine) }
  })
  m.look({ tex: TEX.concrete, col: 0xa7a49c, rough: .9, age: .5 }).cap(TOWN, H - .3)
  // Glazed bridge between the two on the second floor.
  wall(m, [7437, 1212.7], [7437, 1222.5], k => { for (const o of [0, -4]) { k.b({ col: 0xb23a3f, rough: .5 }, 0, k.w, F + 8.8, F + 9.3, o, .4, ''); k.b({ col: 0xb23a3f, rough: .5 }, 0, k.w, F + 5, F + 5.5, o, .4, '') } k.b(DARK, 0, k.w, F + 5.1, F + 5.4, -.2, 4, ''); k.b(PANEL, 0, k.w, F + 9, F + 9.2, -.2, 4, ''); k.g(0x5c6a6c, 0, k.w, F + 5.5, F + 8.8, -.2, 5, 1, 99, { rooms: 0 }) })
}
const K2 = 0x3a2a1c
export const mall: Landmark = { id: 'hyderabad-central', name: 'G.S. Center Point, the former Hyderabad Central', at: AT, r: 84, reach: 280, far: inWorld(AT, m => central(m, false)), near: inWorld(AT, m => central(m, true)), solids: s => { walls(s, [...FRONT, ...REST.slice(1, -1)], DOWN, TOP); walls(s, TOWN, DOWN, F + 17) } }
export { mall as central }
