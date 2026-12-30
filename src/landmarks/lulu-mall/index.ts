// Lulu Mall beside the JNTU - Malaysian Township flyover, opened on 27 September 2023 in the former Manjeera Mall. The street front is measured (site.ts): five photos of October 2024 and August 2025, +-0.3 m in the front's own
// plane, +-5 % in scale. Lettering is plain, emblems are left out, posters are plain colours. Facts, photos and guesses: docs/research/landmarks/lulu-mall.json
// guess: the sides away from the street, the cinema halls on the roof (only the height map shows them), everything lower than the flyover's parapet.
import type { Landmark } from '../index.ts'
import type { Look, Mesher, V3 } from '../../core/mesh.ts'
import type { Ctx } from '../../core/types.ts'
import { BUCKET, PATTERN } from '../../core/mesh.ts'
import { TEX } from '../../core/texindex.ts'
import { words, wordsWidth } from '../../build/letters.ts'
import { inWorld, panel, walls, type Point } from '../hitex/site.ts'
import { at, low, rect, side } from './site.ts'

const S = -6, E = 78.35, BACK = -85.5, AT = at(36, -42)
const CREAM: Look = { tex: TEX.plaster_clean, col: 0xdccb9e, rough: .8, bump: .5, age: .35 }, BROWN: Look = { tex: TEX.acp_panel, col: 0x8f7550, rough: .5, age: .3 }, BAND: Look = { tex: TEX.acp_panel, col: 0x9c8a70, rough: .6, age: .45 }, STONE: Look = { tex: TEX.granite_clad, col: 0xb2997a, rough: .75, bump: .5, age: .35 }, LOUVRE: Look = { tex: TEX.corrugated, col: 0x96948f, rough: .55, metal: .25, age: .4 }, DARK: Look = { col: 0x26282a, rough: .6, age: .2 }, FLOOR: Look = { tex: TEX.concrete, col: 0xa39d90, rough: .9, age: .5 }, SHADE: Look = { tex: TEX.plaster_clean, col: 0x8d7a58, rough: .9, age: .6 }
const GLAZED = (m: Mesher, seed: number) => m.glass(0x2b3338, .5, .5, seed, { rooms: 2, spandrel: .1 })
/** The upper band: straight along the south half, then it curves back to the wall of the terrace. x is -u. */
const CURVE: Point[] = [[-36.5, -3.2], [-35.4, -2.1], [-33.6, -1.1], [-31, -.3], [-27.5, .2], [-23, .4], [-S + .3, .4]]
const back = (p: readonly Point[], by: number): Point[] => p.map(([x, z], i) => [i ? x : x + by, z - by] as Point)
/** A poster in its broad frame of brown sheet, with lamps under it. */
const poster = (m: Mesher, x0: number, x1: number, y0: number, y1: number, z: number, cols: [number, number], fine: boolean) => {
  const w = x1 - x0, h = y1 - y0, x = (x0 + x1) / 2; m.look(BROWN); if (!fine) { m.box(x, y0, z + .15, w, h, .3, 'nb'); m.look({ col: cols[0], rough: .6, age: .1 }); panel(m, x, y0 + .6, z + .32, w - 1.2, h - 1.2); return }
  m.box(x, y0, z + .22, w, .6, .44, 'n').box(x, y1 - .6, z + .22, w, .6, .44, 'n').box(x0 + .3, y0 + .6, z + .22, .6, h - 1.2, .44, 'ntb').box(x1 - .3, y0 + .6, z + .22, .6, h - 1.2, .44, 'ntb')
  m.look({ col: cols[0], rough: .55, age: .1 }); panel(m, x, y0 + .6, z + .2, w - 1.2, h - 1.2); m.look({ col: cols[1], rough: .55, age: .1 }); const a = x0 + .6, b = x1 - .6, c = y0 + .6, t = c + (h - 1.2) * .34; m.quad([a, c, z + .215], [b, c, z + .215], [b, t + (h - 1.2) * .2, z + .215], [a, t, z + .215])
  m.look({ col: 0x55575a, rough: .5, metal: .4 }); for (let i = 0; i < Math.round(w / 2.2); i++) m.box(x0 + w * (i + .5) / Math.round(w / 2.2), y0 - .28, z + .75, .3, .12, .18, '')
}
const rail = (m: Mesher, a: Point, b: Point, y: number) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); m.look({ tex: PATTERN.bars, pitch: .13, fill: .22, col: 0x5b5d60, rough: .5, metal: .4 }, BUCKET.CUT).quad([a[0], y, a[1]], [b[0], y, b[1]], [b[0], y + 1, b[1]], [a[0], y + 1, a[1]], 0, 0, l, 1); m.look({ col: 0x6a6c6f, rough: .45, metal: .5 }).bar([a[0], y + 1.02, a[1]], [b[0], y + 1.02, b[1]], .035, .035, 5) }
function front(m: Mesher, base: number, fine: boolean) {
  const b = (l: Look, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, skip = 'nb') => m.look(l).box((x0 + x1) / 2, y0, (z0 + z1) / 2, x1 - x0, y1 - y0, z1 - z0, skip)
  // Portal at the south corner, louvres, the wall with the shop signs.
  b(STONE, -11.9, -11, base, 44.4, -2, .7); b(STONE, 5.2, 6.1, base, 44.4, -2, .7); b(STONE, -11, 5.2, 43.5, 44.4, -2, .7, 'n'); b(CREAM, -11, 5.2, base, 43.5, -2, .35, 'ntbew'); b(LOUVRE, -14.7, -11.9, base, 40.6, -2, -.5, 'nbew'); b(CREAM, -44.2, -14.7, base, 39.7, -2, 0, 'nbt'); m.look(FLOOR).quad([-46.6, 39.7, 0], [-11.9, 39.7, 0], [-11.9, 39.7, -2.2], [-46.6, 39.7, -2.2]); b(BAND, -44.4, -14.6, 39, 39.7, 0, .3, 'nt')
  b(STONE, -46.6, -44.2, base, 44.4, -2, .15); b(STONE, -60.7, -55.9, base, 44.4, -2, .1); b(CREAM, -65.2, -60.7, base, 46, -3.2, .1); b(CREAM, -78.35, -65.2, base, 30.8, -3.2, .3)
  // Gallery of the fourth floor behind the balconies.
  m.look(DARK); panel(m, -29, 39.7, -2.2, 34.4, 4.7); GLAZED(m, 3); for (const [x0, x1, n] of [[-43.6, -40.3, 2], [-33, -26, 4], [-25.3, -18.4, 4], [-17.6, -12.1, 3]]) m.quad([x0, 39.8, -2], [x1, 39.8, -2], [x1, 43.7, -2], [x0, 43.7, -2], 0, 0, n, 1); b(CREAM, -40.3, -33, 39.7, 44.4, -2.2, -1.9, 'ntb'); for (const x of [-25.65, -18]) b(CREAM, x - .4, x + .4, 39.7, 44.4, -2.2, -1.2, 'ntb'); b(CREAM, -44.2, -43.6, 39.7, 44.4, -2.2, -1.6, 'ntb')
  b(BAND, -46.6, 6.7, 44.4, 45.3, -2.2, .9, 'n')
  // Upper band with its curve, the ribbon of windows, the brown edge and the parapet.
  m.look(CREAM).wall(CURVE, 45.3, 48.1); GLAZED(m, 9).wall(back(CURVE, .3), 48.1, 49, false, .6, 1); m.look(BAND).wall(back(CURVE, -.45), 49, 49.9); m.cap([...back(CURVE, -.45), [6.3, -3.2]], 49, false).cap([...back(CURVE, -.45), [6.3, -3.2]], 49.9); m.look(CREAM).wall(back(CURVE, .5), 49.9, 51); m.look({ ...CREAM, col: 0xb7a77f }).wall([...back(CURVE, .75)].reverse(), 49.9, 51)
  // Terrace of the fifth floor under the canopy.
  m.look(FLOOR).quad([-E, 45.315, .4], [-29, 45.315, .4], [-29, 45.315, -3.2], [-E, 45.315, -3.2]); m.look(CREAM); panel(m, -56.5, 45.3, -3.2, 43.7, 4.6); GLAZED(m, 5); for (const [x0, x1] of [[-76, -68.4], [-67.4, -60.4], [-59.4, -52.4], [-51.4, -44.6], [-43.4, -40]]) m.quad([x0, 45.6, -3.15], [x1, 45.6, -3.15], [x1, 48.9, -3.15], [x0, 48.9, -3.15], 0, 0, Math.round((x1 - x0) / 1.8), 1)
  b(BAND, -78.8, -33.5, 49.1, 50, .7, 1.15, ''); m.look({ ...CREAM, col: 0xd3bf8c }).quad([-78.8, 49.98, .7], [-30, 49.98, .7], [-30, 49.98, -3.2], [-78.8, 49.98, -3.2]).quad([-78.8, 49.9, -3.2], [-30, 49.9, -3.2], [-30, 49.9, .7], [-78.8, 49.9, .7])
  // Glass bay that leans out over the entrance.
  const X0 = -55.9, X1 = -46.6, A = .25, B = 1.8; m.glass(0x6f8ba0, .75, .4, 21, { rooms: 2, spandrel: .12 }).quad([X0, 33.7, B], [X1, 33.7, B], [X1, 45.8, A], [X0, 45.8, A], 0, 0, 4, 4); m.glass(0x2b3a45, .6, .3, 22, { rooms: 2 }).quad([X0, 30.4, A], [X1, 30.4, A], [X1, 33.7, B], [X0, 33.7, B], 0, 0, 4, 1); m.look({ ...BROWN, col: 0x85724f }); for (const [x, s] of [[X0, -1], [X1, 1]] as const) { const q: V3[] = [[x, 45.8, 0], [x, 45.8, A], [x, 33.7, B], [x, 33.7, 0]]; if (s < 0) m.quad(q[0], q[3], q[2], q[1]); else m.quad(q[3], q[0], q[1], q[2]); const r: V3[] = [[x, 33.7, 0], [x, 33.7, B], [x, 30.4, A], [x, 30.4, 0]]; if (s < 0) m.quad(r[0], r[3], r[2], r[1]); else m.quad(r[3], r[0], r[1], r[2]) }
  // Entrance below it, wall of louvres with the tall poster at the north end.
  m.look(DARK); panel(m, (X0 + X1) / 2, base, .02, X1 - X0, 30.4 - base); GLAZED(m, 31).quad([X0 + .4, 21.6, .05], [X1 - .4, 21.6, .05], [X1 - .4, 28.6, .05], [X0 + .4, 28.6, .05], 0, 0, 5, 2); b(BROWN, -62.5, -45.6, 29, 29.8, .1, 3.2, 'n'); b(LOUVRE, -78.5, -65.2, 30.8, 46.2, -3.2, .8, 'n'); poster(m, -77.6, -68, 31.7, 44.8, .8, [0x3b5f72, 0x24404f], fine)
  poster(m, -42.9, -34.5, 30.2, 34.9, 0, [0xcfc9c0, 0xa88f78], fine); poster(m, -33.8, -25.5, 30.3, 34.9, 0, [0xbdb35a, 0x6b4f3c], fine); poster(m, -25, -17.2, 30.3, 34.9, 0, [0x86a9bd, 0xa85f5c], fine); poster(m, -4.25, 5.15, 35.4, 41.1, .35, [0x382f4d, 0x9c9850], fine); poster(m, -4.1, 5.1, 29.2, 34.2, .35, [0x453a62, 0x8b8fa8], fine); poster(m, -10.9, -4.8, 29.2, 38.5, .35, [0x3a3431, 0x59646f], fine)
  b({ ...BAND, col: 0xb29b78 }, -24.9, -5.6, 49.9, 53, -.3, .3, 'b'); m.look(CREAM).lathe(3.9, 50, -1.6, [[1.2, 0], [1.2, 5.5], [0, 5.55]], fine ? 18 : 8)
  if (!fine) return
  // Balconies: wedges that stand out more towards one end.
  for (const [x0, x1] of [[-43.8, -34.2], [-33.4, -24.9], [-24.3, -15.6]]) { const e = x1 + 1.3, y = 39.72; m.look({ ...CREAM, col: 0xd2bd89 }).quad([x0, y - .1, .3], [x1, y - .55, 1.7], [x1, y + .05, 1.7], [x0, y + .05, .3]).quad([x1, y - .55, 1.7], [e, y - .1, .3], [e, y + .05, .3], [x1, y + .05, 1.7]).tri(m.v(x0, y + .05, .3, 0, 1, 0, 0, 0), m.v(x1, y + .05, 1.7, 0, 1, 0, 9, 1), m.v(e, y + .05, .3, 0, 1, 0, 10, 0)).tri(m.v(x0, y - .1, .3, 0, -1, 0, 0, 0), m.v(e, y - .1, .3, 0, -1, 0, 10, 0), m.v(x1, y - .55, 1.7, 0, -1, 0, 9, 1)); rail(m, [x0, .35], [x1, 1.62], y); rail(m, [x1, 1.62], [e, .35], y) }
  rail(m, [-15, -.1], [-12, -.1], 39.72); rail(m, [-46.4, .75], [-30.6, .75], 45.32); b(CREAM, -60.8, -56, 44.6, 45.3, -2, 1.3, 'n'); rail(m, [-60.7, 1.2], [-56.1, 1.2], 45.32)
  m.look({ ...CREAM, col: 0xcdb783 }); for (let x = -77.6; x < -36; x += 1.55) m.box(x, 49.2, -1.25, .16, .7, 3.9, 'nst')
  m.look({ ...BROWN, col: 0x85724f }); for (let i = 0; i <= 4; i++) { const x = X0 + (X1 - X0) * i / 4; for (const [y0, z0, y1, z1] of [[30.4, A, 33.7, B], [33.7, B, 45.8, A]]) { const h = .09, q = (s: number, y: number, z: number): V3 => [x + s * h, y, z]; m.quad(q(-1, y0, z0 + .2), q(1, y0, z0 + .2), q(1, y1, z1 + .2), q(-1, y1, z1 + .2)).quad(q(1, y0, z0 + .2), q(1, y0, z0), q(1, y1, z1), q(1, y1, z1 + .2)).quad(q(-1, y0, z0), q(-1, y0, z0 + .2), q(-1, y1, z1 + .2), q(-1, y1, z1)) } }
  m.look({ ...CREAM, col: 0xf0e4c0 }); for (const y of [33.9, 38.4]) panel(m, -62.95, y, .115, 4.5, 1); m.look({ col: 0xd9d9d3, tex: TEX.acp_panel, rough: .5, age: .4 }); panel(m, -73.2, 27.3, .32, 8.6, 3.2); m.look(LOUVRE); panel(m, -73.2, 27.4, .34, 4.4, 3)
  m.look({ ...STONE, col: 0x9b7b4e }); panel(m, -29.45, base, .03, 29.5, 21.9 - base); m.look({ ...CREAM, col: 0xb39f70 }); for (const y of [24.6, 27.4]) panel(m, -29.45, y, .02, 29.5, .08)
  // Signs in plain letters.
  const plate = (x: number, y: number, z: number, w: number, h: number, col: number) => m.look({ col, rough: .5, age: .15 }).box(x, y - h / 2, z + .06, w, h, .12, 'n'), say = (s: string, x: number, y: number, z: number, h: number, col: number, d = .12, wt = .2) => { m.look({ col, rough: .5, glow: .06, age: .1 }); words(m, s, x, y, z, h, { mid: true, d, w: wt }) }
  say('LuLu MALL', -13.4, 50.35, .3, 1.75, 0x2c50b0, .25, .22); say('LuLu HYPER MARKET', -7, 45.9, .4, 1.05, 0x2f8a4a, .18, .22); say('cinepolis', 1.25, 41.95, .36, 1.35, 0x2a2624, .15, .2); m.box(1.25 - wordsWidth('cinepolis', 1.35, .2) / 2 + wordsWidth('cin', 1.35, .2) + .62, 43.12, .43, .42, .2, .14, 'n')
  plate(-28.1, 37, 0, 5.2, 1.9, 0xe39b2d); say('CONNECT', -28.1, 36.55, .13, .85, 0x3a2f7a, .04, .24); say('FUNTURA', -36.7, 36.6, 0, 1.15, 0x3f9fc4, .15, .26); plate(-19.5, 36.95, 0, 5.6, 1.5, 0xf2f1ec); say('LuLu', -19.5, 37.15, .13, .4, 0xc23b52, .03); say('FASHION STORE', -19.5, 36.4, .13, .5, 0x2f6f9e, .03, .2)
  plate(-9, 41.6, .35, 2.7, 2.6, 0x1f4a37); plate(-62.4, 44.7, .1, 3.2, 2.7, 0x231d1d); plate(-62.7, 40.4, .1, 3, 2.7, 0x2b2422); say("McDonald's", -62.7, 40.2, .23, .42, 0xf0b429, .03); say('LuLu MALL', -54.2, 29.85, 2.7, 1.25, 0x2c62b8, .2, .22)
  m.look({ col: 0x7b7d80, rough: .5, metal: .5 }); for (const a of [0, 2.1, 4.2]) m.bar([3.9 + Math.cos(a) * .7, 55.5, -1.6 + Math.sin(a) * .7], [3.9 + Math.cos(a) * .4, 58.6, -1.6 + Math.sin(a) * .4], .03, .03, 4)
}
function mall(m: Mesher, ctx: Ctx, fine: boolean) {
  const base = low(ctx, rect(S, 0, E, BACK)), house = rect(S + .3, -3.2, E, BACK), outer = [house[0], house[3], house[2], house[1]]; side(m, 'w', 0, () => front(m, base, fine))
  m.look(CREAM).wall([outer[1], outer[2], outer[3]], base, 51).wall([outer[3], outer[0]], 49.9, 51).wall([outer[0], outer[1]], 44.4, 51); m.look(SHADE).wall([outer[0], outer[1]], base, 44.4); m.look(FLOOR).cap(outer, 50.2)
  // guess: halls of the cinema on the roof, where the height map stands about 6 m higher; stair houses.
  m.look({ ...CREAM, col: 0xc9b78a }).prism(rect(2, -26, 24, -64), 50.2, 56.8); m.prism(rect(36, -40, 46, -52), 50.2, 53.4); m.look({ tex: TEX.corrugated, col: 0x9fa6a6, rough: .5, metal: .3 }).prism(rect(48, -24, 60, -40), 50.2, 52)
  // The south side beside the portal: a dark wall with slits, floor over floor.
  side(m, 's', S, () => { m.look(STONE).box(3.2, base, -.15, 6.4, 44.4 - base, .5, 'nb'); m.look(CREAM).box(4, 45.3, -.15, 9, 4.56, .3, 'n'); m.look(BAND).box(4, 44.4, .1, 9.8, .9, .8, 'n').box(4, 49.02, .1, 9.8, .86, .8, 'n'); if (fine) { GLAZED(m, 41); panel(m, 4, 48.1, .05, 8, .9); m.look(DARK); for (let f = 0; f < 5; f++) for (let i = 0; i < 9; i++) panel(m, 13 + i * 8, 24.6 + f * 4, -.22, 5.2, .9) } })
  if (fine) { side(m, 'n', E, () => { m.look(BAND); panel(m, BACK / 2 - 1.6, 44.4, .03, 82, .9); GLAZED(m, 43); for (let i = 0; i < 8; i++) panel(m, -80 + i * 10, 40, .03, 5, 2.6) }); side(m, 'e', BACK, () => { m.look(BAND); panel(m, (S + E) / 2, 44.4, .03, 84, .9); GLAZED(m, 47); for (let i = 0; i < 8; i++) panel(m, 1 + i * 10, 40, .03, 5, 2.6); m.look(DARK); for (let i = 0; i < 5; i++) panel(m, 6 + i * 15, base + .6, .03, 6, 4) }) }
}
const corners = rect(S, .8, E, BACK), lulu: Landmark = { id: 'lulu-mall', name: 'Lulu Mall', at: AT, r: Math.max(...corners.map(q => Math.hypot(q[0] - AT[0], q[1] - AT[1]))) + 4, reach: 280, far: inWorld(AT, (m, ctx) => mall(m, ctx, false)), near: inWorld(AT, (m, ctx) => mall(m, ctx, true)), solids: (s, ctx) => walls(s, corners, low(ctx, corners), 51) }
export default lulu
