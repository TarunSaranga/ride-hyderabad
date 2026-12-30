// Aparna Neo Mall on Nallagandla Road, opened in May 2024. Outline: OpenStreetMap; how it stands in it (a square block in the south, a leaf-shaped hall with a white roof over the northern half, a stair tower between them): the
// open height map of 2023; heights: NASA's laser, 30 April 2026 (block 22 m, leaf 34 m); the west front and the corner: Mapillary, drive of 8 March 2026 (CC BY-SA 4.0, looked at only). Facts: docs/research/landmarks/aparna-neo-mall.json
// guess: the north and east sides, the shop windows of the south side, the depth of the terraces. Names on the boards are set in plain letters.
import type { Landmark } from '../index.ts'
import type { Mesher } from '../../core/mesh.ts'
import type { Ctx } from '../../core/types.ts'
import { TEX } from '../../core/texindex.ts'
import { letters, textWidth } from '../../build/letters.ts'
import { edge, inWorld, panel, walls, type Point } from '../hitex/site.ts'

const SW: Point = [-7751.6, -3143.7], NW: Point = [-7738.4, -3261.7], NE: Point = [-7674.9, -3254.8], SE: Point = [-7688.1, -3136.7], P: Point[] = [NW, SW, SE, NE], AT: Point = [-7713.2, -3199.2]
const L = Math.hypot(NW[0] - SW[0], NW[1] - SW[1]), DEEP = 63.5, H = L / 2
/** In the frame of the west front: x to the south, z to the street. `u` counts from the south-west corner to the north, `b` from the front inwards. */
const at = (u: number, b: number): Point => [H - u, -b]
const FRONT: Point[] = ([[40.7, 29.3], [48.2, 24.6], [57.6, 18.7], [68, 12.8], [79.5, 7.7], [91.1, 3.9], [102.9, 1.4], [112, .4], [116.4, 1.6], [118, 5], [118, 12.2]] as Point[]).map(q => at(...q))
const BACK: Point[] = ([[112.5, 22.7], [102.4, 31.6], [93.2, 38.6], [82.6, 43], [67.6, 43.9], [53.6, 44.2], [42.3, 42.2]] as Point[]).map(q => at(...q)), LEAF = [...FRONT, ...BACK]
const DARK = 0x82786b, SAND = 0xc6b899, WHITE = 0xe4e4e0
const clad = { tex: TEX.granite_clad, col: DARK, rough: .75, bump: .5, age: .25 }, sand = { tex: TEX.granite_clad, col: SAND, rough: .8, bump: .45, age: .3 }, white = { tex: TEX.acp_panel, col: WHITE, rough: .5, age: .2 }, dark = { col: 0x33363a, rough: .5, metal: .4 }
const BLOCK = 37, SILL = 9, TOP = 22.3, BAND = 15.7, TERRACE = 18.8, ROOF = 34.2, HALL = 13
type Board = readonly [text: string, u0: number, u1: number, y0: number, y1: number, board: number, ink: number]
const W = 0xf2f2ee, K = 0x22252a
/** As they hung on 8 March 2026; [] where the picture on a board says nothing. */
const BOARDS: Board[] = [["LEVI'S", 5, 9.6, 19.4, 21.4, 0xd9d9d6, K], ['APARNA GOLD', 4.6, 10.2, 16.9, 19, 0xe9e6da, 0xb08a2e], ['CROMA', 4.8, 10, 14.6, 16.4, K, W], ['MAX', 4.8, 10, 12.8, 14.3, 0xe9e9e6, 0x2a3f8f], ['TRICK', 4.8, 10, 10.3, 12.4, W, K],
  ['AVANTRA', 15.4, 20.6, 19.4, 20.6, DARK, W], ['', 15.4, 20.6, 17, 19, 0x2456a8, W], ['LIFESTYLE', 15.2, 20.8, 15.1, 16.7, 0x3c4048, W], ['FUNCITY', 15.4, 20.6, 13.1, 14.3, 0x34383f, W], ['OWND!', 15.4, 20.6, 11.7, 12.8, 0x3f74b5, W], ['AZORTE', 15.4, 20.6, 10.3, 11.4, 0xa9c6da, 0x1f4a75],
  ['RETINOVA', 27.5, 34.5, 17.6, 20.2, 0xdfe8ee, 0x2473ad], ['WHOPPER', 27.5, 34.5, 14, 16.4, 0xe8dcc6, 0x7a3b1c], ['BURRITO', 27.5, 34.5, 10.4, 12.8, 0xb8322f, W],
  ['SPYKAR', 61, 64.6, 10.4, 14.4, 0xe9ecec, 0x5a2340], ['BURGER KING', 67, 76.5, 10.2, 14.2, 0xe9e2d2, 0xb8322f], ['', 79, 85, 10.2, 14.2, 0xd98a34, W]]
function board(m: Mesher, [t, u0, u1, y0, y1, col, ink]: Board, f: number, fine: boolean) {
  const x = H - (u0 + u1) / 2, w = u1 - u0, h = y1 - y0; m.look({ col, rough: .45, age: .15, glow: .3 }).box(x, f + y0, .22, w, h, .24, 'nb'); if (!fine || !t) return
  const s = Math.min(h * .5, h * .5 * w * .86 / textWidth(t, h * .5, .3)); m.look({ col: ink, rough: .4, glow: ink === K ? 0 : .8 }); letters(m, t, x, f + y0 + (h - s) / 2, .35, s, .05, .2, .3)
}
/** Tall shop windows between beige piers, with a thin dark canopy over the doors. Local x from x0 to x1, front at z. */
function windows(m: Mesher, f: number, low: number, x0: number, x1: number, z: number, n: number, fine: boolean) {
  const w = (x1 - x0) / n; m.look(sand).box((x0 + x1) / 2, f + 7.2, z - .5, x1 - x0, SILL - 7.2, 1, 'nb')
  for (let i = 0; i <= n; i++) m.look(sand).box(x0 + i * w, low, z - .4, i % n ? 1.5 : .9, f + 7.2 - low, .8, 'ntb')
  for (let i = 0; i < n; i++) { const x = x0 + (i + .5) * w; m.look({ col: 0x6d6a63, rough: .8 }).box(x, low, z - .75, w - 1.4, f + .4 - low, .5, 'nb'); m.glass(0x4a5a60, .45, .8, i * 7 + 3, { rooms: 2 }); m.quad([x - w / 2, f + .4, z - .8], [x + w / 2, f + .4, z - .8], [x + w / 2, f + 7.2, z - .8], [x - w / 2, f + 7.2, z - .8], 0, 0, 3, 1.6)
    if (!fine) continue; m.look(dark).box(x, f + 3.5, z + .1, w - 1.7, .16, 1.9, 'n'); for (const k of [-1, 0, 1]) m.box(x + k * (w - 1.5) / 3.2, f + .4, z - .72, .08, 6.8, .1, 'nb'); m.box(x, f + 5.3, z - .72, w - 1.5, .08, .1, 'n') }
}
/** The square block in the south. */
function block(m: Mesher, ctx: Ctx, f: number, low: number, fine: boolean) {
  const x0 = H - BLOCK, mid = (x0 + H) / 2; m.look({ tex: TEX.concrete, col: 0xa9a59c, rough: .9, age: .4 }).box(mid, f + SILL, -DEEP / 2, BLOCK, TOP - .9 - SILL, DEEP, 'nsewb')
  for (const [a, b] of [[NW, SW], [SW, SE], [SE, NE]] as const) edge(m, a, b, w => {
    const west = a === NW, east = a === SE, l = west ? H - BLOCK : -w / 2, r = east ? -w / 2 + BLOCK : w / 2, c = (l + r) / 2; m.look(clad); panel(m, c, f + SILL, 0, r - l, TOP - SILL); m.look({ ...clad, col: 0x9a9184 }).box(c, f + TOP - .15, -.2, r - l, .2, .5, 'b'); m.look({ col: 0xb4b0a7, rough: .9 }).quad([r, f + TOP - .9, -.4], [l, f + TOP - .9, -.4], [l, f + TOP, -.4], [r, f + TOP, -.4])
    if (fine) { m.look({ col: 0x5f574d, rough: .8 }); for (let y = SILL + 1.1; y < TOP - .4; y += 1.1) panel(m, c, f + y, .02, r - l, .05); m.box(c, f + SILL - .12, .05, r - l, .24, .3, 'n') }
    if (west) { windows(m, f, low, l, r, 0, 6, fine); return }
    if (east) { m.look(sand); panel(m, c, low, 0, r - l, f + SILL - low); return }
    windows(m, f, low, l, -8, 0, 4, fine); m.look(sand); panel(m, (r - 8) / 2, low, 0, r + 8, f + SILL - low); if (fine) { m.look(dark); for (const x of [2, 14]) panel(m, x, low, .04, 6, f + 4.2 - low) }
    // The name on the corner, turned to those who come from the south.
    m.look({ col: 0x4d463e, rough: .8 }).box(l + 13.4, f + SILL, .15, .9, TOP - SILL, .3, 'nb'); m.look({ col: 0x5d86aa, rough: .4, metal: .3, glow: .25 }).box(l + 6.6, f + 16.4, .3, 10.2, 5, .5, 'n')
    m.look({ col: 0xe3bf3a, rough: .4, glow: 1 }); letters(m, 'NEO', l + 6.6, f + 17, .56, fine ? 2.9 : 2.8, .16, .24, .3); if (fine) { m.look({ col: 0x24507c, rough: .4, glow: .6 }); letters(m, 'APARNA', l + 6.8, f + 20.3, .56, .75, .06, .2, .4) }
  })
}
/** Stair tower, the sand-coloured wall at its foot with slanting struts, and the grey band with boards up to the terraces. */
function middle(m: Mesher, f: number, low: number, fine: boolean) {
  const x0 = H - 57, x1 = H - 43, c = (x0 + x1) / 2; m.look(sand).box(c, f + 26.4, -7.6, 14, 8, 13.4); m.look({ tex: TEX.ceramic_tile, col: 0xd5d6d2, rough: .4, age: .2 }).box(c, f + HALL, -7.6, 13.8, 26.4 - HALL, 13.2, 'tb'); m.look({ col: 0x2f6bb0, rough: .4, glow: .5 }).box(x0 + 5, f + 19.8, -.86, 4.6, 5.6, .24, 'n')
  if (fine) { m.look({ col: 0xf2f4f4, rough: .4, glow: 1 }); letters(m, 'A', x0 + 5, f + 22.4, -.72, 2, .06, .2); letters(m, 'APARNA', x0 + 5, f + 20.9, -.72, .7, .05, .2); m.look({ col: 0xb7b9b6, rough: .6 }); for (let y = 20; y < 26; y += 1.2) panel(m, c, f + y, -.98, 13.8, .06); for (let k = 1; k < 9; k++) panel(m, x0 + k * 1.55, f + 19, -.98, .06, 7.4) }
  const a = H - 86, w = H - BLOCK - a, x = a + w / 2; m.look(sand).box(x, f + BAND, -1.4, w, TERRACE - BAND, 2.8, 'b'); m.box((H - BLOCK + x0) / 2, f + SILL, -.6, 57 - BLOCK, BAND - SILL, 1.2, 'ntb'); m.look(clad).box((a + x0) / 2, f + SILL, -.5, x0 - a, BAND - SILL, 1.2, 'tb'); windows(m, f, low, a, H - BLOCK, 0, 8, fine)
  m.look({ tex: TEX.concrete, col: 0xb0aca3, rough: .9, age: .4 }).box(x, f + HALL, -14, w, .3, 24, 'b')
  if (fine) { m.look(dark); for (let k = 0; k < 9; k++) { const q = H - 40 - k * 2; m.bar([q, f + 6.6, .3], [q + 3.2, f + 12.4, .5], .09, .09, 4) } }
}
/** The hall under the white roof: blue glass from the fourth floor up, white level bands and open terraces below it at the north end. */
function hall(m: Mesher, f: number, low: number, fine: boolean) {
  const run = FRONT.map((q, i) => FRONT.slice(0, i).reduce((s, p, k) => s + Math.hypot(FRONT[k + 1][0] - p[0], FRONT[k + 1][1] - p[1]), 0)), lo = f + 19.4, hi = f + ROOF - .7, B = [FRONT[FRONT.length - 1], ...BACK, FRONT[0]]
  const strip = (k: number, y0: number, y1: number, out: number, f2: (p: Point, q: Point) => void) => { const [p, q] = [FRONT[k], FRONT[k + 1]], l = Math.hypot(q[0] - p[0], q[1] - p[1]), n: Point = [(q[1] - p[1]) / l * out, -(q[0] - p[0]) / l * out]; void y0; void y1; f2([p[0] + n[0], p[1] + n[1]], [q[0] + n[0], q[1] + n[1]]) }
  for (let k = 0; k + 1 < FRONT.length; k++) strip(k, 0, 0, -.0, (p, q) => {      // seen from the street the leaf runs from right to left, so every wall goes from q to p
    m.glass(0x5b93ad, .62, .35, k * 3 + 1, { rooms: 0, spandrel: .1 }); m.quad([q[0], lo, q[1]], [p[0], lo, p[1]], [p[0], hi, p[1]], [q[0], hi, q[1]], -run[k + 1] / 1.6, 0, -run[k] / 1.6, 5)
    m.look(white).quad([q[0], hi, q[1]], [p[0], hi, p[1]], [p[0], f + ROOF, p[1]], [q[0], f + ROOF, q[1]]); if (!fine) return
    m.look({ col: 0x9fb4bd, rough: .4, metal: .5 }); const l = Math.hypot(q[0] - p[0], q[1] - p[1]); edge(m, q, p, w => { for (let y = 1; y < 5; y++) m.box(0, lo + y * (hi - lo) / 5 - .04, .03, w, .08, .08, 'n'); const s = Math.max(1, Math.round(l / 3.2)); for (let i = 0; i < s; i++) m.box(-w / 2 + (i + .5) * w / s, lo, .03, .07, hi - lo, .08, 'ntb') })
  })
  m.look(white); m.wall([...B].reverse(), f + HALL, f + ROOF); m.cap(LEAF, f + ROOF - .3); m.look({ col: 0xcfcfca, rough: .7 }).cap(LEAF, lo, false)
  if (fine) { m.look({ col: 0xc2c4c1, rough: .6 }); edge(m, at(116, 12), at(70, 43), w => { for (let k = -3; k < 4; k++) m.box(k * w / 8, f + ROOF - .3, -8, .3, .35, 14) }); m.look({ tex: TEX.galvanised, col: 0xb9bcbd, rough: .6 }); for (const [u, b] of [[60, 34], [68, 36], [76, 36]] as const) { const [x, z] = at(u, b); m.box(x, f + ROOF - .3, z, 4.2, 2, 2.6) } }
  // Terraces: slabs with white edges along the leaf, glass set back between them.
  const E: Point[] = ([[86, 1.6], [91, .8], [102.9, 0], [113, 0], [117, 1.2], [118.6, 4], [118.6, 14]] as Point[]).map(q => at(...q)), I = ([[86, 5.5], [103, 3], [112, 3], [115, 6], [115, 14]] as Point[]).map(q => at(...q))
  const line = (g: Point[], y0: number, y1: number) => m.wall([...g].reverse(), y0, y1), floor = [...E, ...[...I].reverse()]
  for (const [y, h] of [[4.7, 1.1], [9.4, 1.1], [14, 1.2], [18.6, .9]] as const) { m.look(white); line(E, f + y, f + y + h); m.look({ col: 0xc9c7bf, rough: .8 }).cap(floor, f + y + .5).cap(floor, f + y, false) }
  for (const [y0, y1, s] of [[.3, 4.7, 1], [5.8, 9.4, 2], [10.5, 14, 3], [14.5, 18.6, 4]] as const) { m.glass(0x6f8f99, .5, .8, s * 11, { rooms: 2 }); const J = s === 4 ? I : s === 1 ? I : E.map((q, i) => [q[0] + (i > 4 ? .5 : 0), q[1] - (i < 5 ? .5 : 0)] as Point); let u = 0; for (let k = J.length - 1; k > 0; k--) { const p = J[k], q = J[k - 1], l = Math.hypot(q[0] - p[0], q[1] - p[1]); m.quad([p[0], f + y0, p[1]], [q[0], f + y0, q[1]], [q[0], f + y1, q[1]], [p[0], f + y1, p[1]], u, 0, u + l / 2, 1); u += l / 2 } }
  m.look(sand); line(E, low, f + .3); if (!fine) return
  for (const u of [88, 94, 100, 106, 112]) { const [x, z] = at(u, 1.2); m.look(white).box(x, f + .2, z, .6, 4.6, .6, 'tb'); const [a, b] = at(u + 1, 2); m.look(dark).bar([a, f + 14.5, b], [a, f + 17, b], .05, .05, 5); m.look({ tex: TEX.fabric, col: 0x6d6a68, rough: .9 }).lathe(a, f + 16.7, b, [[1.7, 0], [0, .7]], 8) }
}
/** The lower halls behind and at the back, guess: plain panels. */
function rest(m: Mesher, f: number, low: number) {
  const box = (u0: number, u1: number, b0: number, b1: number, h: number, skip: string) => m.box(H - (u0 + u1) / 2, low, -(b0 + b1) / 2, u1 - u0, f + h - low, b1 - b0, skip)
  m.look({ tex: TEX.acp_panel, col: 0xc9c1b1, rough: .7, age: .35 }); box(BLOCK, 86, 40, DEEP, 11.4, 'esb'); box(86, L, 12, DEEP, 17, 'esb'); box(86, 86.4, 12, DEEP, 17, 'nwb'); m.look({ tex: TEX.concrete, col: 0xb5b1a8, rough: .9, age: .45 }); m.box(H - 61.5, f + HALL - 1.6, -34, 49, .3, 22, 'b')
}
const mall = (fine: boolean) => (m: Mesher, ctx: Ctx) => { const f = floor(ctx), low = Math.min(...P.map(q => ctx.ground.base(...q))) - 1; block(m, ctx, f, low, fine); edge(m, NW, SW, () => { middle(m, f, low, fine); hall(m, f, low, fine); rest(m, f, low); for (const b of BOARDS) board(m, b, f, fine) }) }
/** The street climbs 2 m along the front from north to south; the floor lies between. */
const floor = (ctx: Ctx) => ctx.ground.base(...AT) + .3
function forecourt(m: Mesher, ctx: Ctx) {
  // Slim dark posts with a light on a leaning arm, a row along the forecourt.
  for (let u = 6; u < 86; u += 7.5) { const k = u / L, p: Point = [SW[0] + (NW[0] - SW[0]) * k - 5.6, SW[1] + (NW[1] - SW[1]) * k - .6], y = ctx.ground.base(...p); m.look(dark).bar([p[0], y - .2, p[1]], [p[0] - .5, y + 6.8, p[1] + .3], .08, .06, 6); m.look({ col: 0xe9e2c4, rough: .4, glow: 1 }).bar([p[0] - .5, y + 6.8, p[1] + .3], [p[0] - .7, y + 8.2, p[1] + .5], .07, .07, 6) }
}
const neo: Landmark = {
  id: 'aparna-neo-mall', name: 'Aparna Neo Mall', at: AT, r: Math.max(...P.map(q => Math.hypot(q[0] - AT[0], q[1] - AT[1]))) + 7, reach: 300, far: inWorld(AT, mall(false)), near: inWorld(AT, mall(true)), close: inWorld(AT, forecourt),
  solids: (s, ctx) => { const f = floor(ctx); walls(s, P, f - 4, f + TOP) },
}
export default neo
