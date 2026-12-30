// Three neighbours at the northern foot of Punjagutta Flyover in Begumpet: the house of the Tanishq store (blue glass between black fins under a wide brown roof), Oasis Centre (green glass round a corner of grey bands, full of store names)
// and the Westside house (an open frame of dark sheet before a plain hall). Read on eight photos of 7 January 2020 from the flyover (Mapillary 690765408308693, 972933986578561, 316001516586055, 183644446972812, 485924709291040,
// 140194638128459, 593996794917228) and of 11 July 2020 (553744772697170), CC BY-SA 4.0, looked at only; scaled by the mapped corners, +-7 %. Stores may have changed since.
// guess: ground floors, which the parapet hides, all sides away from the flyover, roofs, what the posters show. Facts: docs/research/landmarks/ameerpet-malls.json
import type { Landmark } from '../index.ts'
import type { Look, Mesher } from '../../core/mesh.ts'
import { TEX } from '../../core/texindex.ts'
import { inWorld, walls } from '../hitex/site.ts'
import { type Board, DARK, type Point, STEEL, W, type Wall, wall, WHITE } from './kit.ts'

const PLAIN: Look = { tex: TEX.plaster_clean, col: 0xb7b1a6, rough: .85, age: .5 }
export const ROOF: Look = { tex: TEX.concrete, col: 0xa5a29b, rough: .9, age: .5 }, field = (col: number): Look => ({ col, rough: .45, glow: .12 })
/** Rows of small windows on a wall that nobody has seen. */
export const plain = (m: Mesher, a: Point, b: Point, y0: number, y1: number, fine: boolean, look = PLAIN) => wall(m, a, b, k => { k.p(look, 0, k.w, y0, y1, 0); if (!fine || k.w < 6) return; const n = Math.round(k.w / 4.4), r = Math.floor((y1 - y0 - 5) / 3.9); for (let f = 0; f < r; f++) for (let i = 0; i < n; i++) { const u = (i + .5) * k.w / n; k.g(0x5a686d, u - 1, u + 1, y0 + 5 + f * 3.9, y0 + 6.5 + f * 3.9, .03, 2, 1, i * 7 + f, { rooms: 1, spandrel: 0, mirror: .4, lit: .4 }) } })

// --- The house of the Tanishq store
const TA: Point = [7787.3, 775.5], TM: Point = [7779.3, 805], TC: Point = [7773, 825.5], TE: Point = [7800.5, 825], TN: Point = [7809.3, 780.4], TR = [TA, TM, TC, TE, TN], TF = -33.3, TAT: Point = [7790, 802]
const BROWN: Look = { tex: TEX.acp_panel, col: 0x5b3c35, rough: .5, age: .25 }, CANOPY: Look = { col: 0x7d4234, rough: .55, age: .3 }, GRANITE: Look = { tex: TEX.granite_clad, col: 0x3a3536, rough: .35, age: .2 }, SHUT: Look = { tex: TEX.shutter, col: 0x7b5247, rough: .6, age: .3 }, STONE: Look = { tex: TEX.granite_clad, col: 0xb9ada0, rough: .6, age: .25 }
const glass = (k: Wall, y1: number, seed: number, fine: boolean, u0 = 0, u1 = k.w) => { const n = Math.max(2, Math.round((u1 - u0) / 2.45)); k.g(0x4a8fb4, u0, u1, TF + 8.4, y1, 0, n * 2, 6, seed, { rooms: 0, spandrel: .03, joints: 1, mirror: .8, lit: .3 }); if (fine) for (let i = 0; i <= n; i++) { const u = u0 + i * (u1 - u0) / n; k.b(DARK, u - .05, u + .05, TF + 8.4, y1, .2, .2, 'nbt') } }
const jewel = (fine: boolean) => (m: Mesher) => {
  wall(m, TA, TM, k => {
    glass(k, TF + 19, 5, fine); k.p(GRANITE, 0, k.w, TF - 1.5, TF + 8.4, 0); k.b(CANOPY, 19.5, k.w + .6, TF + 7.6, TF + 8.4, 1.7, 1.7, ''); k.b(BROWN, -2, k.w, TF + 19, TF + 19.7, 2.2, 5, '')
    // Store: two shop windows between stone piers under its big perforated box; a white box beside it.
    k.b(BROWN, 9.9, 19.5, TF + 6.3, TF + 10.6, 1.6, 1.6, ''); k.b(WHITE, -.6, 9.6, TF + 8.3, TF + 11.7, 1.7, 1.7, ''); k.b(CANOPY, -.6, 9.7, TF + 7.8, TF + 8.3, 1.9, 1.9, ''); k.board(['TANISHQ', 11.6, 17.8, TF + 7.1, TF + 8.7, -1, 0xf0d9b8], 1.61, fine)
    k.g(0xcdbb93, 10.7, 18.2, TF + .4, TF + 6.1, .04, 4, 2, 31, { rooms: 1, spandrel: .04, mirror: .15, lit: 1 }); for (const u of [10.2, 14.4, 18.8]) k.b(STONE, u - .5, u + .5, TF - 1, TF + 6.3, .5, .5, 'nb'); k.p(SHUT, 1, 9, TF + .3, TF + 6.6, .04)
    for (const [a, b] of [[19.9, 26], [27.2, k.w - .4]]) k.p(SHUT, a, b, TF + .3, TF + 5.6, .04); for (const u of [26.6, k.w]) k.b(CANOPY, u - .2, u + .2, TF - .5, TF + 7.7, .9, .4, 'nb')
  })
  wall(m, TM, TC, k => { const y1 = TF + 19.8; glass(k, y1, 47, fine); k.p(GRANITE, 0, k.w, TF - 1.5, TF + 8.4, 0); k.b(CANOPY, -.6, k.w + 1, TF + 7.6, TF + 8.4, 1.7, 1.7, ''); k.b(BROWN, -.4, k.w + 1.4, y1, y1 + .7, 2, 5, ''); const n = 3; for (let i = 0; i < n; i++) k.p({ ...SHUT, col: 0xb3a295 }, i * k.w / n + .6, (i + 1) * k.w / n - .6, TF + .3, TF + 5.6, .04); for (let i = 1; i <= n; i++) k.b(CANOPY, i * k.w / n - .2, i * k.w / n + .2, TF - .5, TF + 7.7, .9, .4, 'nb') })
  wall(m, TN, TA, k => { glass(k, TF + 19, 61, fine); k.p(GRANITE, 0, k.w, TF - 1.5, TF + 8.4, 0); k.b(WHITE, k.w - 7, k.w + .3, TF + 8.3, TF + 11.7, 1.4, 1.4, ''); k.b(BROWN, 0, k.w + 1.5, TF + 19, TF + 19.7, 1.6, 5, '') }); wall(m, TC, TE, k => { glass(k, TF + 19.8, 67, fine, 0, 9); k.p(GRANITE, 0, 9, TF - 1.5, TF + 8.4, 0); k.p(PLAIN, 9, k.w, TF - 1.5, TF + 19.8, 0) }); plain(m, TE, TN, TF - 1.5, TF + 19.5, fine)
  m.look(ROOF).cap(TR, TF + 19.2)
}

// --- Oasis Centre
const N1: Point = [7795.1, 840.8], NW: Point = [7774.3, 843.7], W1: Point = [7774.1, 851], W2: Point = [7775.9, 851], W3: Point = [7775.7, 858.9], W4: Point = [7772.3, 858.7], W5: Point = [7770.4, 872.3], SE: Point = [7838.1, 875.3], NE: Point = [7841, 835.9], OR = [NW, W1, W2, W3, W4, W5, SE, NE, N1], OF = -33.6, OAT: Point = [7806, 856]
const BAND: [Look, Look] = [{ tex: TEX.granite_clad, col: 0x86837f, rough: .6, age: .35 }, { tex: TEX.granite_clad, col: 0xb1aba4, rough: .6, age: .35 }]
/** Stone in level courses of two greys. */
const courses = (k: Wall, u0: number, u1: number, y0: number, y1: number, out: number, deep = 0) => { const n = Math.round((y1 - y0) / 1.3); for (let i = 0; i < n; i++) { const a = y0 + i * (y1 - y0) / n, b = y0 + (i + 1) * (y1 - y0) / n; if (deep) k.b(BAND[i % 2], u0, u1, a, b, out, deep, i + 1 < n ? 'nbt' : 'nb'); else k.p(BAND[i % 2], u0, u1, a, b, out) } }
const LEVELS = [-30, -26, -22, -17.5, -13.9, -9]
const green = (k: Wall, u0: number, u1: number, y1: number, seed: number, fine: boolean) => { k.g(0x4f978c, u0, u1, -30, y1, 0, Math.round((u1 - u0) / 1.45), 14, seed, { rooms: 0, spandrel: .04, joints: 1, mirror: .6, lit: .4 }); k.p(DARK, u0, u1, OF - 1.6, -30, 0); k.g(0x7f8a86, u0 + .4, u1 - .4, OF + .2, -30.5, .03, Math.round((u1 - u0) / 2), 1, seed + 1, { rooms: 2, spandrel: 0, mirror: .2, lit: .95 }); if (fine) for (const y of LEVELS) if (y < y1) k.b({ col: 0x4a5552, rough: .5 }, u0, u1, y - .14, y + .1, .12, .12, 'nb') }
const signs = (k: Wall, l: readonly Board[], fine: boolean) => { for (const b of l) k.board(b, .13, fine) }
const oasis = (fine: boolean) => (m: Mesher) => {
  wall(m, N1, NW, k => {
    green(k, 0, k.w, -9, 201, fine); k.p(field(0xe5ded0), 0, k.w, -17.4, -12.6, .14); k.p(field(0x23291f), 0, k.w, -12.3, -9.1, .14); k.p(field(0xb7c832), 7.5, 11.5, -12.3, -9.1, .16); k.p(field(0xa5713c), 12, 18, -12, -9.4, .16); k.p(field(0x9fc72c), 5, 13.6, -26, -22, .14); k.p(field(0xb99f86), 0, 5, -26, -22, .14); k.p(field(0xa8322c), 13.6, 16.6, -26, -22, .14); k.p(field(0xc6a98c), 16.6, k.w, -26, -22, .14)
    k.p(field(0xe4e8ee), 7, 12.4, -30, -26.3, .14); k.p(field(0x5f7f4a), 12.6, 19.6, -30, -26.3, .14); k.p(field(0x8f6a5a), 2.6, 7, -30, -26.3, .14); k.p(field(0xa5254d), 15.4, 18.2, -16.3, -13.4, .16); k.p(field(0xa5254d), 1, 3, -16.6, -14.4, .16)
    signs(k, [['SPLASH', 3.6, 11.4, -16.6, -13.7, -1, 0x3c3a38], ['HOME CENTRE', 5.4, 13.2, -25.4, -24.1, -1, 0x33363a], ['MAX', 7.7, 11.8, -29, -27.2, -1, 0x28379a]], fine)
    for (let i = 0; i < 14; i++) k.b(BAND[i % 2 ? 0 : 1], -.6 + i * 1.62, -.6 + (i + 1) * 1.62, -9, -8.2, 1.6, 2, '')
  })
  wall(m, NW, W1, k => { green(k, 0, k.w, -9, 231, fine); k.p(field(0x8d7b70), .2, k.w - .2, -30, -26.2, .14); k.p(field(0x79b52f), 2.4, 4.9, -24.9, -23.2, .14); for (let i = 0; i < 5; i++) k.b(BAND[i % 2], -1.4 + i * 1.74, -1.4 + (i + 1) * 1.74, -9, -8.2, 1.4, 2, ''); if (fine) k.s(STEEL, 3.4, -13.2, 4.3, -8.4, .7, .5, .5) })
  wall(m, W1, W2, k => k.p(BAND[0], 0, k.w, OF - 1.6, -9, 0)); wall(m, W3, W4, k => k.p(BAND[0], 0, k.w, OF - 1.6, -9, 0))
  wall(m, W2, W3, k => {
    const w = k.w; courses(k, 0, w, OF - 1.6, -7.7, 0); k.p(field(0xe8ecf1), 0, w, -29.8, -26, .1); k.p({ tex: TEX.acp_panel, col: 0xcbbfa9, rough: .5, glow: .06 }, 0, w, -25.7, -21.4, .1); k.p(field(0xdc7263), 0, 4.2, -12.2, -8.9, .1); k.p(field(0x5e5f62), 4.2, w, -12.2, -8.9, .1)
    k.g(0xd8dcda, 1.6, w - .8, -20.4, -18.4, .05, 8, 5, 251, { rooms: 0, spandrel: 0, mirror: .2, lit: .6 }); k.p(field(0x4a4e52), 1.6, w - 1, -16.4, -13.5, .1); signs(k, [['MAX', 3.6, 7.6, -28.8, -26.9, -1, 0x28379a], ['HOME CENTRE', .5, 7.3, -24.6, -23.2, -1, 0x3f9a2a], ['FBB', .7, 3.6, -11.6, -9.6, -1, W], ['JALPAAN', 2.4, 6.3, -15.6, -14.5, -1, W]], fine)
    k.b(STEEL, .4, w + 1, -7.7, -7.3, -.6, .2, ''); k.b({ col: 0xdfe3e4, rough: .5, glow: .1 }, 0, w + 1, -7.3, -4.4, -.5, .3, ''); for (const b of [['OASIS', 1, 7.4, -6.3, -4.7, -1, 0x4a6f97], ['CENTRE', 2, 6.4, -7.1, -6.45, -1, 0x4a6f97]] satisfies Board[]) k.board(b, -.48, fine)
  })
  wall(m, W4, W5, k => { green(k, 0, k.w, -8.4, 271, fine); k.p(field(0x55a0ab), .7, 9.5, -22.4, -18.1, .14); k.p(field(0x86c23f), .7, 9.5, -26.2, -22.4, .14); k.p(field(0xb23a4a), .7, 6, -30, -26.3, .14); k.p(field(0xa53a78), 6, 9.5, -30, -26.3, .14); signs(k, [['HOME CENTRE', 2, 8.2, -25.2, -23.9, -1, 0x33363a]], fine); courses(k, 9.8, 11.8, OF - 1.6, -6.7, .6, .7); k.b({ col: 0x6e726f, rough: .6 }, -.3, k.w + .3, -8.4, -8.1, .3, .6, '') })
  // The long sides behind: grey courses, a band of glass in every floor. guess.
  for (const [a, b, u] of [[NE, N1, 0], [W5, SE, 6]] as const) wall(m, a, b, k => { if (u) green(k, 0, u, -8.4, 291, fine); courses(k, u, k.w, OF - 1.6, -11, 0); if (fine) for (let f = 0; f < 5; f++) k.g(0x5b8d86, u + 2, k.w - 2, -29 + f * 4, -27.2 + f * 4, .04, Math.round((k.w - u - 4) / 1.6), 1, 301 + f + u, { rooms: 1, spandrel: 0, mirror: .5, lit: .5 }); if (!u) for (const c of [14, 33]) { courses(k, c - 2.2, c + 2.2, OF - 1.6, -8.8, 1.6, 1.6); if (fine) for (let f = 0; f < 5; f++) { k.b(DARK, c - 1.1, c + 1.1, -28.6 + f * 4, -26.2 + f * 4, 1.62, .3, 'nb'); k.b(STEEL, c - 1.2, c + 1.2, -28.6 + f * 4, -27.6 + f * 4, 1.9, .08, '') } } })
  plain(m, SE, NE, OF - 1.6, -11, fine, BAND[1]); m.look(ROOF).cap([NW, W1, W2, W3, W4, W5, [7788, 873], [7790, 841.5]], -9); m.cap(OR, -11); m.look(BAND[1]).wall([[7788, 873], [7790, 841.5]], -11, -8.6); if (fine) wall(m, N1, NW, k => { for (const u of [2, 8, 14]) k.b({ tex: TEX.galvanised, col: 0xb0b3b4, rough: .6 }, u, u + 3.4, -9, -6.8, -9, 2.4, 'b') })
}

// --- The Westside house
const SA: Point = [7769.1, 880.7], SB: Point = [7764.4, 897.1], SC: Point = [7820.6, 919.3], SD: Point = [7830.5, 883.9], SR = [SA, SB, SC, SD], SF = -33.8, SAT: Point = [7796, 896]
const FRAME: Look = { tex: TEX.acp_panel, col: 0x4b484a, rough: .5, metal: .1, age: .25 }, SLAB: Look = { tex: TEX.acp_panel, col: 0xb7b3ab, rough: .6, age: .35 }
const westside = (fine: boolean) => (m: Mesher) => {
  wall(m, SA, SB, k => {
    const w = k.w; k.p(FRAME, 0, w, SF - 1.5, -17, 0); k.b({ ...FRAME, col: 0x23323c }, -.9, -.1, SF - 1.5, -13.4, .8, 2.6, 'b'); for (const u of [-.1, w - 1.5]) k.b(FRAME, u, u + 1.8, SF - 1.5, -12.5, 2.6, 3.4, 'b'); k.b(FRAME, -.1, w + .3, -15.8, -12.5, 2.6, 3.4, '')
    k.p(field(0xc22b2c), 1.8, 8, -29.5, -20.1, .14); k.p({ col: 0x2a3148, rough: .5, glow: .06 }, 1.8, 8, -20.1, -17.2, .16); k.p({ col: 0x2a3148, rough: .5, glow: .06 }, 1.8, 8, -24.4, -22.7, .16); k.p({ col: 0x6d9a3c, rough: .5 }, 1.8, 8, -20.1, -19.85, .18)
    k.b({ col: 0x26272a, rough: .5 }, 8.3, 15.5, -19.8, -17.4, .4, .4, 'nb'); k.p(field(0xdfe5ec), 8.4, w - 1.6, -29.5, -20.2, .14); for (const [i, c] of [0x2f6fb0, 0xc0392f, 0x4a9a62, 0xd9a03a, 0x6a4b94].entries()) k.p(field(c), 9 + i * 1.2, 10.3 + i * 1.2, -25.6 + (i * 7 % 3) * 1.3, -23.4 + (i * 7 % 3) * 1.3, .17)
    signs(k, [['WESTSIDE', 2.4, 7.4, -19.3, -17.9, -1, W], ['WESTSIDE', 3, 6.8, -24.1, -23, -1, W], ['SALE', 2.3, 7.4, -27.4, -24.8, -1, W]], fine); k.board(['LANDMARK', 9, 14.8, -19.3, -17.9, -1, W], .42, fine); k.g(0x8a9190, 1.8, w - 1.6, SF + .2, -30, .06, 9, 1, 331, { rooms: 2, spandrel: 0, mirror: .2, lit: 1 })
  })
  wall(m, SD, SA, k => { k.p({ tex: TEX.concrete, col: 0xa9a6a1, rough: .85, age: .55 }, 0, k.w, SF - 1.5, -17.6, 0); if (fine) for (const u of [16, 38]) k.b({ tex: TEX.galvanised, col: 0x9b9d9c, rough: .6 }, u, u + 5, -29, -27, 1.4, 1.4, '') }); wall(m, SB, SC, k => { k.p(SLAB, 0, k.w, SF - 1.5, -17, 0); k.g(0x7f8a8c, 3, k.w - 6, SF + .3, -30.4, .05, 22, 1, 351, { rooms: 2, spandrel: 0, mirror: .3, lit: .8 }) }); plain(m, SC, SD, SF - 1.5, -17, fine)
  m.look(ROOF).cap(SR, -17.6); m.look({ tex: TEX.corrugated, col: 0x9ea2a4, rough: .55, metal: .3, age: .3 }).prism([[7785, 886.6], [7781, 898], [7811, 909.5], [7818, 886.5]], -17.6, 3)
}
export const house = (id: string, name: string, at: Point, r: number, ring: Point[], y0: number, y1: number, f: (fine: boolean) => (m: Mesher) => void): Landmark => ({ id, name, at, r, reach: 270, far: inWorld(at, f(false)), near: inWorld(at, f(true)), solids: s => walls(s, ring, y0, y1) })
export const begumpet: Landmark[] = [house('tanishq-begumpet', 'The house of the Tanishq store', TAT, 36, TR, TF - 1, TF + 19, jewel), house('oasis-centre', 'Oasis Centre', OAT, 46, OR, OF - 1, -11, oasis), house('westside-begumpet', 'The Westside house in Begumpet', SAT, 42, SR, SF - 1, -17, westside)]
