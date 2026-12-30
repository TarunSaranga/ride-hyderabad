// M Cube Mall at Attapur, a cinema over shops at pier 118 of the expressway. Outline: OpenStreetMap, 101 by 27 m; height: Mapillary 829718307633992 (30 June 2020, CC BY-SA 4.0, looked at only), 56 m away, and the open height map of 2023.
// The front to the west is read off that photo: a roof slab standing out, a band of posters, a white strip, glass between coloured panels in three rows, white porches. Facts: docs/research/landmarks/m-cube-mall.json
// guess: north, south and east sides, doors behind the hedge. Names stand in plain letters, the posters are plain colours.
import type { Landmark } from '../index.ts'
import type { Mesher } from '../../core/mesh.ts'
import type { Ctx } from '../../core/types.ts'
import { TEX } from '../../core/texindex.ts'
import { letters, textWidth } from '../../build/letters.ts'
import { edge, inWorld, panel, walls, type Point } from '../hitex/site.ts'
const NW: Point = [4964.8, 7321.5], SW: Point = [4963.1, 7348.2], SE: Point = [5064.5, 7354.7], NE: Point = [5066.2, 7328.8], P: Point[] = [NW, SW, SE, NE], AT: Point = [5014.7, 7338.1]
const TOP = 18.1, W = 26.75, STRIP = .72, WHITE = 0xecebe6, DARK = 0x35373b, CLAD = { tex: TEX.acp_panel, col: 0xc9cac6, rough: .55, age: .3 }
const RED = 0xb92f36, BLUE = 0x2b49a5, SKY = 0x2f76bd, SUN = 0xdd9f33
/** Rows of the front, from the roof down: height of the lower and the upper edge. */
const ROWS = [[10.65, 13.5], [7.5, 10.65], [4.3, 7.5]] as const
/** Which strip is a coloured panel, row by row, from the left: r red, b blue, s sky blue, y yellow, a dot is glass. */
const LINE = ['r.b...r.......y..y..r.r..y.b.r..b.y.r', 'b....y....r.y....b....y.sbyb.r.sy.b.r', 's.b.r..bs.....r....s..y.b..ys..bs.y.b'], COL: Record<string, number> = { r: RED, b: BLUE, s: SKY, y: SUN }
type Board = readonly [text: string, x0: number, x1: number, y0: number, y1: number, ground: number, ink: number, size: number]
/** Metres from the left corner. */
const BOARDS: Board[] = [['KIDOPIA', .5, 4.9, 9.7, 12.4, 0xf0efe8, 0xb5402f, .75], ['KRITUNGA', 17.8, 26.7, 11.2, 13.3, DARK, 0xe6b52c, .9], ['ASIAN', 22.2, 26.6, 14.5, 17.5, 0xeef1f2, 0x1f6fa8, .8]]
const POSTERS = [[.3, 6.3, 0x3c4450], [6.5, 9.1, 0x8b9096], [9.3, 12.3, 0x2f7fb5], [12.5, 15.4, 0x4f6a62], [15.6, 22, 0xb98f86]] as const
const floor = (ctx: Ctx) => ctx.ground.base((NW[0] + SW[0]) / 2 - 4, (NW[1] + SW[1]) / 2) + .25
function front(m: Mesher, f: number, low: number, fine: boolean) {
  const l = -W / 2, g = (y0: number, y1: number, z: number, seed: number) => { m.glass(0x86a9bd, .55, .5, seed, { rooms: fine ? 1 : 0 }); m.quad([l, f + y0, z], [l + W, f + y0, z], [l + W, f + y1, z], [l, f + y1, z], 0, 0, W / (STRIP * 2), (y1 - y0) / 3.2) }
  m.look({ col: WHITE, rough: .6, age: .3 }); panel(m, 0, f + 13.5, .02, W, TOP - 13.5); g(4.3, 13.5, 0, 5)
  ROWS.forEach(([y0, y1], k) => { const s = LINE[k]; for (let i = 0; i < s.length; i++) if (s[i] !== '.') { m.look({ col: COL[s[i]], rough: .4, age: .2 }); panel(m, l + (i + .5) * STRIP, f + y0, .05, STRIP, y1 - y0) } })
  for (const [a, b, col] of POSTERS) { m.look({ col, rough: .5, age: .25, glow: .25 }); panel(m, l + (a + b) / 2, f + 14.75, .12, b - a, 2.8) }
  for (const [t, a, b, y0, y1, ground, ink, h] of BOARDS) { const w = b - a, x = l + (a + b) / 2, s = Math.min(h, h * w * .84 / textWidth(t, h)); m.look({ col: ground, rough: .45, glow: .3 }).box(x, f + y0, .16, w, y1 - y0, .2, 'nb'); m.look({ col: ink, rough: .4, glow: .9 }); if (fine) letters(m, t, x, f + (y0 + y1) / 2 - s * (t === 'KRITUNGA' ? .2 : .3), .27, s, .05, .19); else panel(m, x, f + (y0 + y1) / 2 - s * .3, .28, w * .7, s * .8)
    if (fine && t !== 'KIDOPIA') { m.look({ col: t === 'ASIAN' ? 0x4a5a66 : WHITE, rough: .4, glow: .6 }); letters(m, t === 'ASIAN' ? 'CINEMAS' : 'RESTAURANT', x, f + y0 + .25, .27, .36, .04, .18) } }
  // The name: a large M over CUBE on a dark square.
  m.look({ col: DARK, rough: .45, glow: .2 }).box(l + 12.9, f + 10.75, .18, 2.6, 3.15, .24, 'nb'); m.look({ col: 0xd4502c, rough: .4, glow: 1 }); panel(m, l + 12.9, f + 11.65, .32, 1.9, 1.35); m.look({ col: DARK, rough: .4 }); letters(m, 'M', l + 12.9, f + 11.75, .34, 1.1, .04, .26); m.look({ col: WHITE, rough: .4, glow: .9 }); letters(m, 'CUBE', l + 12.9, f + 11, .32, .42, .04, .2)
  // Ground floor behind white columns, porches of white panels.
  m.look({ col: 0x57595c, rough: .8 }).box(0, low, -1.6, W, f + .05 - low, 3.2, 'nb'); g(.1, 4.3, -2.6, 9); m.look({ col: WHITE, rough: .55, age: .3 }); for (let i = 0; i < 6; i++) m.box(l + .4 + i * (W - .8) / 5, low, -.35, .7, f + 4.3 - low, .7, 'tb'); m.box(l + 20.6, f + 3.5, 1.9, 12.6, .55, 4.4); m.box(l + 16.8, f + 7.3, .9, 7, .5, 1.9)
  for (const x of [15, 26.2]) m.look({ col: WHITE, rough: .55 }).box(l + x, low, 3.6, .45, f + 3.5 - low, .45, 'tb')
  if (fine) { m.look({ col: 0xdfe3e4, rough: .4, metal: .4 }); for (let i = 1; i < W / STRIP; i++) panel(m, l + i * STRIP, f + 4.3, .075, .06, 9.2); for (const [y] of ROWS) m.box(0, f + y - .03, .05, W, .08, .1, 'n'); m.look({ col: 0x3c3f43, rough: .6 }); for (let i = 0; i < 12; i++) m.box(l + 1.2 + i * 2.2, f + 14.35, .5, .16, .12, .8, 'n'); m.look({ col: 0x8d1f28, rough: .5, glow: .5 }); letters(m, 'M CUBE MALL', -3, f + 13.72, .06, .34, .02, .17) }
}
const mall = (fine: boolean) => (m: Mesher, ctx: Ctx) => {
  const f = floor(ctx), low = Math.min(...P.map(q => ctx.ground.base(...q))) - 1; edge(m, NW, SW, () => front(m, f, low, fine))
  for (const [a, b] of [[SW, SE], [SE, NE], [NE, NW]] as const) edge(m, a, b, w => { m.look(CLAD); panel(m, 0, low, 0, w, f + TOP - .4 - low); if (!fine) return
    m.look({ col: 0x9da09e, rough: .6 }); for (const y of [4.3, 7.5, 10.65, 13.5]) panel(m, 0, f + y, .03, w, .12); if (w < 40) return
    for (let i = 0; i < 7; i++) { const x = -w / 2 + 7 + i * (w - 14) / 6; m.look({ col: 0x5b5e61, rough: .7 }); panel(m, x, f + 1, .04, 3.2, 1.9); m.look({ tex: TEX.galvanised, col: 0xb4b7b8, rough: .55 }).box(x + 3.6, f + 11.3, .45, .5, 6, .5, 'n') } })
  // Roof slab with its light edge, plant on it.
  const O: Point[] = P.map(([x, z]) => [x + (x < AT[0] ? -.8 : .3), z + (z < AT[1] ? -.6 : .6)]); m.look({ col: 0xb8bab8, rough: .8, age: .5, tex: TEX.concrete }).cap(O, f + TOP); m.look({ col: 0xd7d8d4, rough: .6 }).wall(O, f + TOP - .4, f + TOP, true).cap(O, f + TOP - .4, false)
  if (fine) edge(m, NW, SW, () => { m.look({ tex: TEX.galvanised, col: 0xb9bcbd, rough: .6 }); for (let k = 0; k < 6; k++) m.box(-6 + (k % 2) * 11, f + TOP, -14 - k * 13, 5, 2.1, 3.4) })
}
const cube: Landmark = { id: 'm-cube-mall', name: 'M Cube Mall', at: AT, r: 56, reach: 280, near: inWorld(AT, mall(true)), far: inWorld(AT, mall(false)), solids: (s, ctx) => { const f = floor(ctx); walls(s, P, f - 4, f + TOP) } }
export default cube
