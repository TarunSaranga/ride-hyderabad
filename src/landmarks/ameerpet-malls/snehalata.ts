// Snehalata, the office house at the foot of Punjagutta Flyover in Begumpet: four storeys of deep sun shades between bands of rose panels over a row of shops, a brick pier at the corner, a stair of blue glass, a brown canopy.
// Read on photos of June 2025 (Mapillary 971742301539026, 1333606627739039, 594914883103195, CC BY-SA 4.0, looked at only), scaled by the mapped corners and the height map of 2023, +-10 %.
// guess: the southern side beyond its first 8 m, north and west, the roof, what stands under the canopy. Facts: docs/research/landmarks/ameerpet-malls.json
import type { Look, Mesher } from '../../core/mesh.ts'
import { TEX } from '../../core/texindex.ts'
import { field, house, plain, ROOF } from './begumpet.ts'
import { DARK, type Point, STEEL, W, type Wall, wall } from './kit.ts'

const SW: Point = [7700.6, 768], SE: Point = [7738.1, 776.5], NE: Point = [7747.9, 731.8], NW: Point = [7708.6, 731.3], RING = [SE, SW, NW, NE], AT: Point = [7724, 753], Y = -33.1, TOP = Y + 19.5
const ROSE: Look = { tex: TEX.granite_clad, col: 0xb49f97, rough: .7, age: .55 }, FIN: Look = { tex: TEX.plaster_clean, col: 0xa99d8b, rough: .85, age: .6 }, BRICK: Look = { tex: TEX.granite_clad, col: 0x5e4036, rough: .8, age: .4 }, BROWN: Look = { tex: TEX.granite_clad, col: 0x6d4a42, rough: .45, age: .25 }, BASE: Look = { tex: TEX.plaster_clean, col: 0xa7977f, rough: .85, age: .6 }, STAIR: Look = { col: 0x8f8f8d, rough: .7, age: .4 }
/** Sun shades from u0 to u1: openings 1.6 m high and as deep, under bands that stand out by `out`. */
const shades = (k: Wall, u0: number, u1: number, out: number, seed: number, fine: boolean) => {
  const n = Math.max(1, Math.round((u1 - u0) / 1.65))
  for (let f = 0; f < 4; f++) {
    const y = Y + 7.4 + f * 3.03; k.b(ROSE, u0, u1, y + 1.65, y + 3.03, out, .7 + out, ''); k.g(0x4c5356, u0, u1, y, y + 1.65, .02, n, 1, seed + f, { rooms: 1, spandrel: 0, mirror: .25, lit: .45 })
    if (!fine) continue
    k.b(DARK, u0, u1, y + 2.3, y + 2.34, out + .012, .02, 'nbtlr'); for (let i = 0; i <= n; i++) { const u = u0 + i * (u1 - u0) / n; k.b(FIN, Math.max(u0, u - .07), Math.min(u1, u + .07), y, y + 1.65, out - .12, out - .12, 'nbt') }
    for (let i = 0; i < n; i++) if ((i * 5 + f * 3 + seed) % 7 === 0) { const u = u0 + (i + .5) * (u1 - u0) / n; k.b({ col: 0xc9c8c2, rough: .6, age: .4 }, u - .42, u + .42, y + .05, y + .68, out - .05, .35, 'nb') }
  }
}
const front = (fine: boolean) => (m: Mesher) => {
  wall(m, SE, NE, k => {
    const w = k.w; k.p(BASE, 0, w, Y - 1.6, Y + 7.4, 0); k.b(BRICK, -.7, 1.9, Y - 1.6, TOP + .5, .8, 2.6, 'b'); shades(k, 1.9, 8.2, 1.25, 11, fine); shades(k, 8.2, 15.2, 1, 23, fine); shades(k, 15.2, 18.7, .75, 37, fine); shades(k, 23, 34.4, .75, 41, fine); shades(k, 34.4, w, 1, 53, fine)
    // Stair: blue glass in a grey frame, one leaning window in every storey.
    k.b(STAIR, 18.7, 23, Y + 7.4, TOP + .3, .5, .6, 'nb'); for (let f = 0; f < 4; f++) k.g(0x3f86b8, 19.6, 22.1, Y + 7.9 + f * 3.03, Y + 10.2 + f * 3.03, .53, 2, 2, 71 + f, { rooms: 0, spandrel: .04, joints: 1, mirror: .75, lit: .35 })
    // Clinic and hospital on the left, showroom on the right, all 3 m over the street.
    k.b({ col: 0xe9ebee, rough: .5, glow: .1 }, 1.9, 8.2, Y + 6.1, Y + 7.4, 1.3, 1.3, 'n'); k.b({ col: 0x2b3a58, rough: .5, glow: .1 }, 8.2, 15.2, Y + 6.1, Y + 7.4, 1.05, 1.05, 'n'); k.board(['ISHAN ENT CENTRE', 2.6, 7.9, Y + 6.3, Y + 7.2, -1, 0x2d3f86], 1.32, fine); k.board(['VIVEKANANDA HOSPITAL', 8.7, 14.8, Y + 6.35, Y + 7.15, -1, W], 1.07, fine)
    k.g(0x6f8f84, 2.2, 8, Y + 2.9, Y + 6.1, .05, 4, 2, 83, { rooms: 1, spandrel: 0, joints: 1, mirror: .4, lit: .7 }); k.g(0x5f8480, 8.4, 15, Y + 1.2, Y + 6.1, .05, 4, 2, 87, { rooms: 1, spandrel: 0, joints: 1, mirror: .4, lit: .7 }); k.p(field(0x3f9fa8), 12.4, 14.8, Y + 2, Y + 5.9, .08); for (let i = 0; i < 4; i++) k.p(field(i % 2 ? 0xe2e6ec : 0x3a5a9a), 4.6 + i * 1.9, 5.7 + i * 1.9, Y + 1, Y + 2.7, .1)
    k.b({ col: 0x26327c, rough: .45, glow: .15 }, 25.4, w + .1, Y + 6.1, Y + 7.4, 1.05, 1.05, 'n'); k.board(['TATA MOTORS', 27, 33.4, Y + 6.4, Y + 7.15, -1, W], 1.07, fine); k.board(['SELECT', 35.4, 38.6, Y + 6.45, Y + 7.05, -1, W], 1.07, fine)
    for (const [a, b, s] of [[26, 33.4, 91], [34.4, 41, 95], [41.8, w - .3, 99]] as const) k.g(0xb9cfc4, a, b, Y + 2.9, Y + 6.1, .6, Math.round((b - a) / 1.8), 1, s, { rooms: 2, spandrel: 0, joints: 1, mirror: .25, lit: 1 }); k.b(BROWN, 25.4, w, Y + 2.5, Y + 2.9, .7, .7, ''); for (const u of [25.7, 33.9, 41.4, w - .15]) k.b(FIN, u - .3, u + .3, Y - 1.6, Y + 6.1, .75, .75, 'nb')
    // Canopy with the name of the house, steps below it.
    k.b(BROWN, 14.6, 25.4, Y + 5.7, Y + 7.5, 3.2, 3.2, ''); k.board(['SNEHALATA', 17.6, 23.6, Y + 6.2, Y + 7, -1, 0xd8cdb4], 3.22, fine); k.p(DARK, 16, 25.2, Y + 1.6, Y + 5.7, .06); for (const u of [15.2, 24.8]) k.b(BROWN, u - .3, u + .3, Y - 1.6, Y + 5.7, 2.9, .6, 'b')
    if (fine) { for (let i = 0; i < 9; i++) k.b(STAIR, 18.2, 23.4, Y - .4 + i * .22, Y - .18 + i * .22, 3 - i * .3, .32, 'nb'); for (const u of [18.1, 23.5]) k.b(STEEL, u - .03, u + .03, Y + .6, Y + 2.6, 2.9, 2.9, 'nb') }
    // Boards on the bands.
    k.board(['SEW INFRASTRUCTURE LTD', 5.1, 12, Y + 11.2, Y + 12.4, 0x1f2124, W], 1.26, fine); k.board(['PROJECT WORKS PRIVATE LIMITED', 27.4, w - .8, Y + 9.3, Y + 10.6, 0xd9dcd6, 0x8f8a62], 1, fine); k.board(['ORIENTAL INSURANCE', 35.6, w - .8, Y + 11.9, Y + 13.3, 0x9ea23e, 0xe9e6c4], 1.02, fine)
    if (fine) { for (const y of [.5, 1]) k.b(STEEL, 1.9, w, TOP + y, TOP + y + .05, .2, .05, 'nb'); for (let u = 2; u < w; u += 2.4) k.b(STEEL, u - .025, u + .025, TOP, TOP + 1, .2, .05, 'nbt') }
  })
  wall(m, SW, SE, k => { const w = k.w; k.p(BASE, 0, w, Y - 1.6, Y + 7.4, 0); k.b(BRICK, w - 1.9, w + .1, Y - 1.6, TOP + .5, .8, 1, 'nb'); shades(k, w - 13.4, w - 1.9, 1, 61, fine); shades(k, w - 25.6, w - 13.4, .7, 67, fine); shades(k, 0, w - 25.6, .4, 73, fine); k.p(DARK, w - 12, w - 4, Y - .6, Y + 3, .04); k.g(0x5a6468, 2, w - 3, Y + 4.4, Y + 6.2, .04, 18, 1, 103, { rooms: 1, spandrel: 0, mirror: .3, lit: .4 }) })
  plain(m, NW, SW, Y - 1.6, TOP, fine); plain(m, NE, NW, Y - 1.6, TOP, fine); m.look(ROOF).cap(RING, TOP - .3)
  if (fine) wall(m, SE, NE, k => { k.b(ROSE, 18, 24, TOP - .3, TOP + 2.6, -4, 6, 'b'); for (const u of [8, 31, 38]) k.b({ col: 0x2b2c2e, rough: .6 }, u, u + 1.5, TOP - .3, TOP + 1.3, -7, 1.5, 'b') })
}
export const snehalata = house('snehalata', 'Snehalata', AT, 36, RING, Y - 1, TOP, front)
