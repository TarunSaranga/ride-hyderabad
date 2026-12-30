// Manjeera Trinity Corporate, an office tower of 75 m beside Lulu Mall: a stone grid over two floors a cell, a glass corner with balconies towards the flyover, a glass crown set back under a flat roof. West and south side are
// measured from two street photos of 24 October 2024 in the frame of lulu-mall/site.ts (+-0.5 m, crown +-1 m). Facts, photos and guesses: docs/research/landmarks/manjeera-trinity.json
// guess: north and east side, drawn with the same grid; everything lower than the flyover's parapet, the low block in the south with it; the plant on the roof.
import type { Landmark } from '../index.ts'
import type { Look, Mesher } from '../../core/mesh.ts'
import type { Ctx } from '../../core/types.ts'
import { BUCKET, PATTERN } from '../../core/mesh.ts'
import { TEX } from '../../core/texindex.ts'
import { words } from '../../build/letters.ts'
import { inWorld, panel, walls } from '../hitex/site.ts'
import { at, low, rect, side } from '../lulu-mall/site.ts'

const N = -14, S = -71, BACK = -86, AT = at(-42, -43), FOOT = 36.8, CROWN = 80, TOP = 96.2
const CLAD: Look = { tex: TEX.ceramic_tile, col: 0xcfc0a0, rough: .6, bump: .5, age: .35 }, ROCK: Look = { tex: TEX.granite_clad, col: 0xb39c76, rough: .8, bump: .6, age: .6 }, GREY: Look = { tex: TEX.acp_panel, col: 0x7d8186, rough: .45, metal: .2, age: .25 }, DARK: Look = { col: 0x25282b, rough: .6, age: .2 }
/** Undersides of the beams of the grid; every beam is 1.3 m high. */
const BEAM = [43.2, 50.7, 57.5, 64.7, 71.8, 78.7], HIGH = 1.3
const blue = (m: Mesher, seed: number) => m.glass(0x3d6f9c, .7, .5, seed, { rooms: 2, spandrel: .38, joints: 2 }), grey = (m: Mesher, seed: number) => m.glass(0x8a979d, .6, .4, seed, { rooms: 2, spandrel: .4, joints: 2 })
const floors = (y0: number, y1: number) => Math.max(1, Math.round((y1 - y0) / 3.6))
/** The stone grid: columns as [left, right], the last one only in the lower two rows, where the grid stands 0.7 m further out. */
function grid(m: Mesher, cols: readonly [number, number][], x0: number, x1: number, fine: boolean, seed: number) {
  for (let i = 0; i < 6; i++) { const lo = i ? BEAM[i - 1] + HIGH : FOOT, hi = BEAM[i], out = i < 2 ? .7 : 0, a = i < 2 ? Math.min(x0, cols[0][0]) : x0, b = i < 2 ? Math.max(x1, cols[cols.length - 1][1]) : x1
    blue(m, seed + i).quad([a, lo, -.9 + out * .3], [b, lo, -.9 + out * .3], [b, hi, -.9 + out * .3], [a, hi, -.9 + out * .3], 0, 0, Math.round((b - a) / 1.45), 2); m.look(CLAD).box((a + b) / 2, hi, -.45 + out / 2, b - a + (i < 2 ? 0 : 1.2), HIGH, .9 + out, fine ? 'n' : 'nb')
    for (const c of cols) { if (i > 1 && (c[0] < x0 || c[1] > x1)) continue; m.look(CLAD).box((c[0] + c[1]) / 2, lo, -.45 + out / 2, c[1] - c[0], hi - lo, .9 + out, 'ntb') } }
}
/** Balcony that runs round the glass corner: on the west side to `w`, on the south side to `s`; thin ledges carry every second one on. */
const rail = (m: Mesher, x0: number, x1: number, y: number, z: number) => { m.look({ tex: PATTERN.bars, pitch: .9, fill: .07, col: 0xb6babd, rough: .35, metal: .7 }, BUCKET.CUT).quad([x0, y, z], [x1, y, z], [x1, y + 1, z], [x0, y + 1, z], 0, 0, x1 - x0, 1); m.look({ col: 0xb6babd, rough: .3, metal: .7, age: .1 }).bar([x0, y + 1, z], [x1, y + 1, z], .03, .03, 4) }
function corner(m: Mesher, west: boolean, fine: boolean) {
  // West: x = -u from the pilaster at 50 to the corner at 71. South: x = -d from the corner at 0 to the pilaster at 26.
  const [a, b, e] = west ? [50, 71, 58.7] : [0, 26, 11.4]; blue(m, west ? 51 : 61).quad([a, FOOT, 0], [b, FOOT, 0], [b, CROWN, 0], [a, CROWN, 0], 0, 0, Math.round((b - a) / 1.5), 12); blue(m, west ? 53 : 63).quad([a, CROWN, -.6], [b, CROWN, -.6], [b, TOP, -.6], [a, TOP, -.6], 0, 0, Math.round((b - a) / 1.5), 4)
  for (const [i, y] of [44.1, 51.2, 58.3, 65.3, 72.4, 79.4].entries()) { const [x0, x1] = west ? [e, b + 1.6] : [-1.6, e], out = 1.6; m.look(CLAD).box((x0 + x1) / 2, y - .5, out / 2, x1 - x0, 1.3, out, 'n'); if (fine) rail(m, x0, x1, y + .8, out - .1); if (i % 2) { const [t0, t1] = west ? [a, e] : [e, b]; m.look(CLAD).box((t0 + t1) / 2, y - .1, .2, t1 - t0, .7, .4, 'n'); if (fine) rail(m, t0, t1, y + .6, .35) } }
  m.look(CLAD); for (const x of west ? [54.5, 61, 67.5] : [6.4, 13.4, 20.3]) m.box(x, CROWN, -.1, 1.2, TOP - CROWN, 1.1, 'nb')
}
function tower(m: Mesher, ctx: Ctx, fine: boolean) {
  const foot = rect(-12.7, .9, S - .9, BACK), base = low(ctx, foot);
  side(m, 'w', 0, () => { // x = -u
    m.look(ROCK).box(35.4, base, -1, 45.4, FOOT - base, 3.8, 'nbe').box(65, base, -1, 13.8, FOOT - base, 3, 'nb'); grid(m, [[13.4, 15], [18.3, 19.8], [27, 28.8], [36, 37.7], [45, 46.4]], 16.2, 46.4, fine, 11)
    m.look(DARK); panel(m, 47.4, FOOT, -1.2, 2.4, TOP - FOOT); m.look(CLAD).box(49.2, FOOT, 0, 1.6, TOP + .6 - FOOT, 1.6, 'nb'); corner(m, true, fine)
    m.look(DARK); panel(m, 30, 32.2, .92, 30, 2.7); m.look({ ...CLAD, col: 0xd9d5c9 }); if (fine) for (let x = 15.4; x < 45; x += 1.3) m.box(x, 32.2, 1, .5, 2.7, .3, 'ntb'); m.glass(0x31414b, .6, .5, 71, { rooms: 2 }); if (fine) { panel(m, 63.5, 31, .52, 4, 5); for (const x of [18, 27, 36, 45]) panel(m, x, 23, .92, 6.4, 5) }
    if (fine) { m.look({ col: 0x2f6a4a, rough: .5, age: .1 }); words(m, 'MANJEERA TRINITY CORPORATE', 31, 29.2, .93, .95, { mid: true, d: .1, w: .2 }) } })
  side(m, 's', S, () => { // x = -d
    m.look(ROCK).box(43, base, -1, 86, FOOT - base, 3.4, 'nb'); corner(m, false, fine); m.look(CLAD).box(27.4, FOOT, 0, 2.6, TOP + .8 - FOOT, 1.6, 'nb'); m.look(DARK); panel(m, 29.8, FOOT, -1.2, 2.4, CROWN - FOOT); grid(m, [[31, 33], [35, 36.5], [44, 45.6], [53, 54.8], [62, 63.6], [71, 72.6], [83.6, 85.4]], 31, 83.4, fine, 21)
    m.look(DARK); for (const [x0, x1] of [[4, 28], [34, 58], [62, 82]]) panel(m, (x0 + x1) / 2, 32.6, .72, x1 - x0, 2.2)
    if (fine) for (const y of [84.2, 88, 91.6]) m.look({ ...GREY, col: 0x5f656b }).box(69.5, y, .1, 29, .25, 2.6, '') })
  const other = [[1, 2.6], [10, 11.6], [19, 20.6], [28, 29.6], [37, 38.6], [46, 47.6], [55, 56.6], [64, 65.6], [73, 74.6], [83, 84.6]] as [number, number][]
  side(m, 'n', N - .6, () => { m.push().move(-86, 0, 0); m.look(ROCK).box(43.4, base, -1, 86.8, FOOT - base, 3.4, 'nb'); grid(m, other, 1, 84.6, fine, 81); m.pop() }); side(m, 'e', BACK, () => { m.push().move(-71.5, 0, 0); m.look(ROCK).box(29, base, -1, 58, FOOT - base, 3, 'nb'); grid(m, [[1, 2.6], [10, 11.6], [19, 20.6], [28, 29.6], [37, 38.6], [46, 47.6], [55, 56.6]], 1, 56.6, fine, 91); m.pop() })
  // Roof of the grid, crown, flat roof that stands out.
  m.look({ tex: TEX.concrete, col: 0x9c988f, rough: .9, age: .5 }).cap(rect(N, 0, S, BACK), CROWN - .06); const deck = [rect(N, 1.4, -50, BACK), rect(-50, 1.4, S - 1.4, BACK)]; for (const p of deck) m.cap(p, FOOT - .05)
  for (const [s, plane, x0, x1] of [['w', -2, 17, 50], ['s', S + 1.4, 29, 83], ['n', N - 3, -83, -2], ['e', -83, S + 1.4, N - 3]] as const) side(m, s, plane, () => { grey(m, 101 + x1).quad([x0, CROWN, 0], [x1, CROWN, 0], [x1, TOP, 0], [x0, TOP, 0], 0, 0, Math.round((x1 - x0) / 1.4), floors(CROWN, TOP)) })
  const roof = rect(N + 1, 1, S - 1.8, BACK - 1); m.look({ ...GREY, col: 0x666b70 }).prism(roof, TOP, TOP + .7); m.cap(roof, TOP, false); m.look({ tex: TEX.plaster_clean, col: 0xc9c4b6, rough: .85, age: .5 }).prism(rect(-30, -20, -52, -50), TOP + .7, TOP + 4.2)
}
/**
 * Low block in the south of the yard: 5 m on the height map of 2023. The mapped outline (way/880054934) takes in the whole yard, but the lanes surveyed in 2023 and 2024 (ways 1192011410, 1331576552) run between block and tower,
 * from two gates in the south. guess: that it fills the strip between these gates; its look, for the flyover's parapet hides it.
 */
const ANNEX = rect(-80.6, -27, -88.6, -77), LOW = 5.2
const annex = (m: Mesher, ctx: Ctx, fine: boolean) => { const y = low(ctx, ANNEX), top = y + .6 + LOW; m.look({ ...ROCK, bump: .3 }).prism(ANNEX, y, top); m.look({ tex: TEX.concrete, col: 0x9c988f, rough: .9, age: .6 }).cap(ANNEX, top - (fine ? .02 : 0)); if (!fine) return
  side(m, 's', -88.6, () => { m.look(DARK); for (let x = 31; x < 76; x += 7) panel(m, x, y + 1.2, .03, 5.2, 3) }); side(m, 'w', -27, () => { m.look(DARK); panel(m, 84.6, y + 1.2, .03, 5, 3) }) }
const corners = rect(-12.7, .9, S - .9, BACK), trinity: Landmark = { id: 'manjeera-trinity', name: 'Manjeera Trinity Corporate', at: AT, r: Math.max(...[...corners, ...ANNEX].map(q => Math.hypot(q[0] - AT[0], q[1] - AT[1]))) + 4, reach: 300, far: inWorld(AT, (m, ctx) => { tower(m, ctx, false); annex(m, ctx, false) }), near: inWorld(AT, (m, ctx) => { tower(m, ctx, true); annex(m, ctx, true) }), solids: (s, ctx) => { walls(s, corners, low(ctx, corners), TOP); walls(s, ANNEX, low(ctx, ANNEX), low(ctx, ANNEX) + LOW) } }
export default trinity
