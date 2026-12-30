// Mantra Mall at Attapur with the Cinépolis cinemas, beside piers 184 to 187 of the expressway. Outline: OpenStreetMap 1122014051.
// Heights and fronts read off six Mapillary photos of 13 June 2020 (CC BY-SA 4.0, looked at only), 95 to 145 m away: a box of cream stone without windows over two floors of dark grey panels and glass, between two brown ledges. Facts: docs/research/landmarks/mantra-mall.json
// guess: the two lowest floors (sheds stood before them), the back, colours of the posters. Names stand in plain letters.
import type { Landmark } from '../index.ts'
import type { Mesher } from '../../core/mesh.ts'
import type { Ctx } from '../../core/types.ts'
import { TEX } from '../../core/texindex.ts'
import { words, wordsWidth } from '../../build/letters.ts'
import { edge, inWorld, panel, walls, type Point } from '../hitex/site.ts'
const P: Point[] = [[4022.7, 9325.3], [4010.9, 9334.2], [3994.2, 9318.3], [3980.1, 9328], [4004.5, 9365.1], [4021.7, 9385.2], [4045.8, 9363.3], [4032.9, 9342]], AT: Point = [4011, 9348]
const LOW = 11, GREY = 16.3, BOX = 17.3, TOP = 32.6, CREAM = { tex: TEX.granite_clad, col: 0xddd3bd, rough: .8, age: .35 }, PLAIN = { tex: TEX.plaster_clean, col: 0xdcd5c2, rough: .9, age: .5 }, BROWN = { col: 0x9a5f42, rough: .7, age: .3 }, PANEL = { tex: TEX.acp_panel, col: 0x5d6167, rough: .5, age: .25 }
type Sign = readonly [text: string, /** metres from the left corner to the middle */ x: number, /** foot */ y: number, w: number, h: number, ground: number, ink: number]
const NE: Sign[] = [['pantaloons', 6.3, 27.2, 7.4, 4, 0x17967d, 0xf2f4f2], ['CENTRO', 6.6, 22.6, 7.2, 3.7, 0x1c1c1e, 0xd9d6cc], ['Cinépolis', 15.6, 27.6, 6, 3.4, -1, 0x274f9c], ['max', 15.8, 23.4, 5.4, 3.5, 0xf0f1f4, 0x2848a6]]
const NW: Sign[] = [['Cinépolis', 3.6, 28.2, 4.6, 2.8, -1, 0x274f9c], ['MANTRA', 5.4, 22.2, 6.4, 1.9, -1, 0xd9a72a], ['', 12.8, 21.6, 5.4, 7.6, 0x6e4f46, 0]], SW: Sign[] = [['TRENDS', 5.6, 19.2, 6.4, 3.1, 0x6f757c, 0xf0f1f2], ['easybuy', 11.8, 23.4, 6.4, 3.9, 0xe6e6df, 0xc23a34]]
const POSTERS: Sign[] = [['', 4.2, 19.6, 4.6, 11.6, 0x3b7fae, 0], ['', 10.2, 19.6, 4.6, 11.6, 0x6f98b4, 0]]
const level = (ctx: Ctx) => { const g = P.map(q => ctx.ground.base(...q)); return { f: Math.max(...g) * .6 + Math.min(...g) * .4 + .2, low: Math.min(...g) - 1 } }
function signs(m: Mesher, l: number, f: number, S: readonly Sign[], fine: boolean) {
  for (const [t, x, y, w, h, ground, ink] of S) {
    const X = l + x; if (ground >= 0) { if (!t) m.look({ col: 0x2c2b2d, rough: .5 }).box(X, f + y - .35, .2, w + .7, h + .7, .4, 'nb'); m.look({ col: ground, rough: .4, glow: .35 }); panel(m, X, f + y, t ? .3 : .42, w, h); if (!t) { m.look({ col: 0xd8dadb, rough: .5, glow: .3 }); panel(m, X, f + y + h * .62, .44, w * .7, h * .3); m.look({ col: 0x27506f, rough: .5, glow: .3 }); panel(m, X - w * .1, f + y + h * .12, .44, w * .5, h * .42) } else if (fine) m.look({ col: ground, rough: .6 }).box(X, f + y, .14, w, h, .3, 'nb') }
    if (!t) continue; const s = Math.min(h * (ground < 0 ? .5 : .42), w * .84 / wordsWidth(t, 1)); m.look({ col: ink, rough: .4, glow: .9 }); if (fine) words(m, t, X, f + y + (ground < 0 ? .3 : h / 2 - s * .4), ground < 0 ? .14 : .34, s, { d: .08, mid: true, w: .2 }); else panel(m, X, f + y + h * .3, ground < 0 ? .1 : .34, w * .75, s * .75)
    if (t === 'Cinépolis') { m.look({ col: 0xe7a51f, rough: .4, glow: .9 }); for (let k = 0; k < 5; k++) { const a = (k * 72 - 90) * Math.PI / 180, q = (r: number, d: number): [number, number, number] => [X + r * Math.cos(a + d), f + y + h * .74 - r * Math.sin(a + d), .16]; m.quad(q(.15, 0), q(.55, -.5), q(1.15, 0), q(.55, .5)) } }
  }
}
/** A side with shops: `clad` metres from the left (or, less than nothing, from the right) are dressed in stone, panels and glass. */
function shops(m: Mesher, w: number, f: number, low: number, seed: number, fine: boolean, a = 0, b = w) {
  const x = -w / 2 + (a + b) / 2, L = b - a, l = x - L / 2; m.look(CREAM); panel(m, x, f + BOX, .05, L, TOP - BOX); m.look(PANEL).box(x, f + LOW + .6, .25, L, GREY - LOW - .6, .5, 'nbt')
  m.look(BROWN).box(x, f + GREY, .7, L + 1.2, BOX - GREY, 1.6, 'n').box(x, f + LOW, .6, L + .9, .6, 1.4, 'n'); m.glass(0x9fb4bd, .5, .5, seed, { rooms: fine ? 1 : 0 }); m.quad([l, f + 13.4, .53], [l + L, f + 13.4, .53], [l + L, f + GREY - .5, .53], [l, f + GREY - .5, .53], 0, 0, L / 1.5, 1)
  m.glass(0x86a9bd, .5, .5, seed + 1, { rooms: fine ? 1 : 0 }); m.quad([l, f + .1, -.1], [l + L, f + .1, -.1], [l + L, f + LOW, -.1], [l, f + LOW, -.1], 0, 0, L / 2.2, 3); m.look({ col: 0x57595c, rough: .8 }); panel(m, x, low, 0, L, f + .1 - low); m.look(CREAM); const n = Math.max(1, Math.round(L / 6.5)); for (let i = 0; i <= n; i++) m.box(l + .5 + i * (L - 1) / n, low, .05, .9, f + LOW - low, .7, 'tb')
  if (!fine) return
  m.look({ col: 0x8b8f92, rough: .5 }); for (let y = 3.6; y < LOW - 1; y += 3.6) m.box(x, f + y, .05, L, .55, .5, 'n'); m.look({ col: 0x77604f, rough: .85 }); for (let i = 0; i < L * .8; i++) { const h = (i * 37 + seed * 11) % 14 + BOX + .8, u = ((i * 61 + seed * 7) % 97) / 97 * (L - 3.4) + 1.7; panel(m, l + u, f + h, .065, 2 + (i * 13) % 5 * .3, .09) } m.look({ col: 0x7e8287, rough: .5 }); for (let i = 1; i < L / 1.5; i++) panel(m, l + i * 1.5, f + LOW + .6, .54, .05, GREY - LOW - .6)
}
const mall = (fine: boolean) => (m: Mesher, ctx: Ctx) => {
  const { f, low } = level(ctx), side = (i: number, draw: (w: number) => void) => edge(m, P[i], P[(i + 1) % P.length], draw), back = (h: number) => (w: number) => { m.look(PLAIN); panel(m, 0, low, 0, w, f + h - low) }
  side(0, w => { shops(m, w, f, low, 3, fine); signs(m, -w / 2, f, POSTERS, fine) }); side(1, w => { shops(m, w, f, low, 5, fine); signs(m, -w / 2, f, NE, fine) }); side(2, w => { shops(m, w, f, low, 7, fine); signs(m, -w / 2, f, NW, fine) })
  side(3, w => { back(TOP)(w); shops(m, w, f, low, 9, fine, 0, 26); signs(m, -w / 2, f, SW, fine) }); for (const i of [4, 5, 6, 7]) side(i, w => { back(TOP)(w); if (!fine) return
    // small windows in rows, a pipe of sheet metal down the wall, stains below
    for (let u = 3.5; u < w - 3; u += 5.2) for (let y = 7; y < TOP - 4; y += 6.4) { m.look({ col: 0x3b4046, rough: .4 }); panel(m, -w / 2 + u, f + y, .03, 1.5, .9); m.look({ col: 0xc9c2b0, rough: .8 }).box(-w / 2 + u, f + y + .95, .25, 1.9, .1, .5, 'n') } if (w > 24) { m.look({ tex: TEX.galvanised, col: 0x8d9296, rough: .5 }).box(-w / 2 + 14, f + 1, .35, 1.1, TOP - 1, .7, 'n') } })
  m.look({ tex: TEX.concrete, col: 0xaeaca4, rough: .9, age: .6 }).cap(P, f + TOP - .9); m.look(PLAIN).wall(P.map(([x, z]) => [x + Math.sign(AT[0] - x) * .25, z + Math.sign(AT[1] - z) * .25] as Point).reverse(), f + TOP - .9, f + TOP, true)
  // the cinemas' upper hall at the back and the plant on the roof
  edge(m, P[3], P[4], w => { m.look(PLAIN).box(10, f + TOP - .9, -14, 24, 11.2, 22, 'b'); m.look({ tex: TEX.galvanised, col: 0xb4b8ba, rough: .55 }); for (let k = 0; k < (fine ? 7 : 3); k++) m.box(-w / 2 + 2 + k * 2.6, f + TOP - .9, -6 - (k % 2) * 6, 2.2, 2.3, 2, 'b') })
}
const mantra: Landmark = { id: 'mantra-mall', name: 'Mantra Mall', at: AT, r: 52, reach: 300, near: inWorld(AT, mall(true)), far: inWorld(AT, mall(false)), solids: (s, ctx) => { const { f } = level(ctx); walls(s, P, f - 4, f + TOP) } }
export default mantra
