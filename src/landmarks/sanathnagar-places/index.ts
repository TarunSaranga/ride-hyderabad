// Three buildings of the section that riders know: Gokul Theatre in Erragadda, the hill of the Crucifixion with the gate of St. Theresa's Hospital, D Mart on Sanath Nagar Main Road.
// Sources, measures and guesses: docs/research/landmarks/sanathnagar-places.json
import type { Landmark } from '../index.ts'
import type { Look, Mesher, V3 } from '../../core/mesh.ts'
import { TEX } from '../../core/texindex.ts'
import { letters } from '../../build/letters.ts'
import { wall, STEEL, W, type Point } from '../ameerpet-malls/kit.ts'
import { tims } from './tims.ts'

const paint = (col: number, age = .35): Look => ({ tex: TEX.plaster_clean, col, rough: .68, age }), PANEL = (col: number, age = .3): Look => ({ tex: TEX.acp_panel, col, rough: .5, age }), IRON: Look = { col: 0x202224, rough: .55, metal: .4 }, DARK: Look = { col: 0x1f2123, rough: .75 }
const rel = (at: readonly [number, number], p: Point): Point => [p[0] - at[0], p[1] - at[1]]
const ring = (s: { addWall(x0: number, z0: number, x1: number, z1: number, lo: number, hi: number): unknown }, r: readonly Point[], lo: number, hi: number) => r.forEach((p, i) => { const q = r[(i + 1) % r.length]; s.addWall(...p, ...q, lo, hi) })
/** Iron fence between masonry posts on a low wall, along the plane z = 0 from x0 to x1. */
function fence(m: Mesher, x0: number, x1: number, h: number, bay: number, look: Look, fine: boolean, gold = false) {
  const n = Math.max(1, Math.round((x1 - x0) / bay)), s = (x1 - x0) / n; m.look(look).box((x0 + x1) / 2, -.8, 0, x1 - x0, 1.35, .24, 'b'); for (let i = 0; i <= n; i++) m.box(x0 + i * s, -.8, 0, .55, h + 1.05, .55, 'b')
  m.look(IRON); for (const y of [.75, h - .15]) m.box((x0 + x1) / 2, y, 0, x1 - x0, .05, .04, ''); if (!fine) return
  for (let i = 0; i < n; i++) for (let k = 1, c = Math.round(s / .16); k < c; k++) { const x = x0 + i * s + k * s / c; m.look(IRON).box(x, .55, 0, .025, h - .55, .025, 'tb'); if (gold && k % 2) m.look({ col: 0xb99a3a, rough: .5, metal: .4 }).lathe(x, h, 0, [[.02, 0], [.035, .04], [.004, .13]], 4) }
}
/** One leaf of an iron gate with a curved top, from x0 to x1 (hung at x0), standing in the plane that a turn by `a` gives. */
function leaf(m: Mesher, x0: number, w: number, a: number, h: number, fine: boolean) {
  m.push().move(x0, 0, 0).turn(a); const n = 10, y = (t: number) => h - Math.sin(Math.PI * Math.min(1, Math.abs(t))) * .45; m.look(IRON); for (let i = 0; i < n; i++) m.bar([w * i / n, y(i / n), 0], [w * (i + 1) / n, y((i + 1) / n), 0], .03, .03, 4)
  for (const k of [.12, 1.2]) m.box(w / 2, k, 0, Math.abs(w), .05, .04, ''); if (fine) for (let i = 0, c = Math.round(Math.abs(w) / .17); i <= c; i++) m.box(w * i / c, .12, 0, .025, y(i / c) - .12, .025, 'tb'); else for (const t of [0, 1]) m.box(w * t, .1, 0, .05, h - .1, .05, 'tb'); m.pop()
}

/* Gokul Theatre. Hall: OpenStreetMap way 849250093. The front looks to the east-north-east, over its yard to NH 65. */
const G = [5463, -1728] as const, GA: Point = [5480.9, -1721.7], GB: Point = [5472.5, -1740.7], GBACK: Point[] = [[5429.1, -1721.2], [5437.3, -1703]], GH = 11.4
/** Fence on the street side, from the lane in the north-east to the gate; gate posts. */
const GF: Point[] = [[5507.2, -1733.2], [5500.6, -1745.4]], GG: Point[] = [[5500.2, -1746.2], [5496.9, -1752.2]]
function gokul(m: Mesher, fine: boolean) {
  const A = rel(G, GA), B = rel(G, GB), C = GBACK.map(p => rel(G, p)), CREAM = PANEL(0xe2ddcf, .45), GREY = PANEL(0x83878a, .4), PINK = PANEL(0xc98478, .4)
  m.look(paint(0xd8cdb8, .6)).prism([A, B, C[0], C[1]], -1, GH - 1.2, true)
  wall(m, A, B, k => {
    const w = k.w, x = (u: number) => u - w / 2, R = 3.4
    // round corners with a band of dark glass on two floors
    for (const [u, a0] of [[R, 180], [w - R, 270]] as const) { const p = (r: number, i: number): [number, number] => { const a = (a0 + i * 90 / 8) * Math.PI / 180; return [x(u) + Math.cos(a) * r, .2 - Math.sin(a) * r * .8] }
      for (const [y0, y1, r, gl] of [[-.8, 4.9, R, 0], [4.9, 7.1, R - .12, 1], [7.1, 9.1, R, 0]] as const) for (let i = 0; i < 8; i++) { const [ax, az] = p(r, i), [bx, bz] = p(r, i + 1); if (gl) m.glass(0x3c5560, .6, .35, 31, { joints: 2 }); else m.look(CREAM); m.quad([ax, y0, az], [bx, y0, bz], [bx, y1, bz], [ax, y1, az], 0, 0, 1, gl ? 1 : (y1 - y0) / 1.2) } }
    k.b(CREAM, R, w - R, 7.7, 9.1, 2.95, 3.1, 'n'); k.b(CREAM, R, w - R, 3.9, 4.6, 2.95, 3.1, 'n'); k.b(DARK, R, w - R, -.6, 3.9, .4, .4, 'nb')
    // the bay of bluish glass in its orange frame
    k.b(paint(0xd89a62), 5.4, w - 5.6, 4.1, 4.9, 3.5, 3.4, ''); k.b(paint(0xd89a62), 5.4, w - 5.6, 7.5, 8, 3.5, 3.4, ''); k.g(0x6fa3ad, 5.5, w - 5.7, 4.9, 7.5, 3.3, 9, 2, 12, { joints: 2, mirror: .5 }); k.b(paint(0xd89a62), 5.4, 5.7, 4.1, 8, 3.5, 3.4, ''); k.b(paint(0xd89a62), w - 5.9, w - 5.6, 4.1, 8, 3.5, 3.4, '')
    // the thick grey eaves, highest over the middle, and the pink band with the old name behind them
    for (let i = 0; i < 8; i++) { const u0 = -.9 + i * (w + 1.8) / 8, u1 = u0 + (w + 1.8) / 8, h = (u: number) => 9.05 + .55 * Math.sin(Math.PI * Math.min(1, Math.max(0, (u + .9) / (w + 1.8)))); k.s(GREY, u0, h(u0), u1, h(u1), .75, 4.2, 5) } k.b(PINK, 3.4, w - 1.6, 9.7, GH, -.6, 1.4, '')
    if (fine) { m.look({ col: 0x9c4b46, rough: .5 }); letters(m, 'GOKUL', x(4.4), 10.75, -.35, 1.15, .12, .2, .3); m.look({ col: 0xb8362c, rough: .4, glow: .5 }); letters(m, 'GOKUL THEATRE', x(w / 2 + 1), 3.98, 2.97, .52, .08, .2, .3); k.b(paint(0xc7c0b0), 3.2, w - 3.2, -.6, .35, 3.6, 3.6, 'b'); for (let i = 0; i < 4; i++) k.b(CREAM, 5.6 + i * 3.1, 6.1 + i * 3.1, -.6, 3.9, 2.8, .5, 'b'); k.g(0x36454b, w - 5.1, w - 3.3, 1, 2.8, 2.98, 2, 1, 5) }
  })
  wall(m, rel(G, GF[0]), rel(G, GF[1]), k => { fence(m, -k.w / 2, k.w / 2, 2.4, 4.6, { tex: TEX.plaster_stained, col: 0xa9a7a0, rough: .9, age: .9 }, fine, true) })
  wall(m, rel(G, GG[0]), rel(G, GG[1]), k => { const h = k.w / 2; m.look({ tex: TEX.plaster_stained, col: 0x9a9892, rough: .9, age: .8 }); for (const s of [-1, 1]) m.box(s * h, -.8, 0, .75, 4.2, .75, 'b'); leaf(m, -h + .4, h - .5, 78, 2.7, fine); leaf(m, h - .4, -h + .5, -70, 2.7, fine) })
}
const gokulMark: Landmark = {
  id: 'gokul-theatre', name: 'Gokul Theatre', at: [...G], r: 52, reach: 300, closeReach: 90, far: m => gokul(m, false), near: m => gokul(m, true),
  solids(s, _, y) { ring(s, [GA, GB, ...GBACK], y - 1, y + GH); s.addWall(...GF[0], ...GF[1], y - 1, y + 2.4); for (const p of GG) s.addCircle(...p, .5, y - 1, y + 3.4) },
}

/* St. Theresa's Hospital, Erragadda: gate and hill. Local frame: x along the street from the north-west to the south-east as seen from NH 65 (left to right), +z towards the street; origin in the middle of the gate. */
const T = [5698.5, -1465.6] as const, TURN = 237 - 180, POSTS = 3.35, RED = 0xb3252c, GREEN = 0x2f7f63, STONE: Look = { tex: TEX.granite_rock, col: 0x9a8d7c, rough: .95, age: .6 }
const turnT = (x: number, z: number): Point => { const a = TURN * Math.PI / 180, c = Math.cos(a), s = Math.sin(a); return [T[0] + c * x - s * z, T[1] + s * x + c * z] }
function gate(m: Mesher, fine: boolean) {
  for (const s of [-1, 1]) { const x = s * POSTS; m.look(paint(0xdedbd2)).box(x, -.8, 0, 1.5, 5.9, 1.5, 'b'); m.look(paint(RED)); for (const u of [-.58, .58]) m.box(x + u, 0, .02, .36, 4.35, 1.52, 'b'); for (const v of [-.58, .58]) m.box(x, 0, v, 1.54, 4.35, .34, 'b')
    m.look(paint(0xdedbd2)).box(x, 2.1, .78, .95, 1.1, .06, 'n'); m.look(paint(RED)).box(x, 4.35, 0, 1.6, 1.15, 1.6, 'b'); m.look(paint(0xc7d5cc)); for (const [a, b] of [[0, .82], [.82, 0]]) m.box(x + a * 1.0 * s, 4.5, b, a ? .05 : 1.1, .85, a ? 1.1 : .05, ''); m.look(paint(0x6d7a74)).lathe(x, 5.5, 0, [[1.35, 0], [1.3, .1], [.7, .38], [.02, .5]], 4)
    if (fine) { m.look(DARK).push().move(x, 4.93, .86).tilt(90).lathe(0, 0, 0, [[.36, 0], [.36, .02], [.01, .03]], 14); m.pop(); m.look({ col: RED, rough: .5 }); letters(m, s < 0 ? 'ST. THERESA\'S' : 'ST. THERESA\'S', x, 2.9, .82, .12, .01, .2, .3); letters(m, s < 0 ? 'GIRLS HIGH SCHOOL' : 'CONVENT', x, 2.7, .82, .085, .01, .2, .3); letters(m, s < 0 ? 'SCHOOL OF NURSING' : 'JMJ SCHOOL', x, 2.4, .82, .085, .01, .2, .3) } }
  m.look(paint(GREEN)).box(0, 3.95, 0, POSTS * 2 - 1.4, .75, .5, ''); m.look(paint(0xd8d5cc)).box(0, 3.72, 0, POSTS * 2 - 1.4, .23, .42, ''); if (fine) { m.look({ col: 0x9fd8c4, rough: .5, glow: .25 }); letters(m, 'ST. THERESA\'S HOSPITAL', 0, 4.17, .25, .32, .04, .2, .3) }
  leaf(m, -POSTS + .85, POSTS - .9, 95, 2.3, fine); leaf(m, POSTS - .85, -POSTS + .9, -95, 2.3, fine)
}
/** Profile of the hill of rubble: distance along the street from its low left end, height. */
const HILL: readonly (readonly [number, number])[] = [[0, .7], [1.6, 1.5], [3, 2.5], [4.4, 3.5], [5.6, 4.6], [6.6, 5.2], [7.6, 4.9], [8.2, 3.4]], HX = -13.2, HZ = -4.4
function calvary(m: Mesher, fine: boolean) {
  const n = HILL.length; m.look(STONE); const top = (i: number, z: number): V3 => { const [x, h] = HILL[i], j = fine ? ((i * 37 + Math.round(z * 10) * 13) % 7 - 3) * .06 : 0; return [HX + x + j, h * (1 - Math.abs(z) * .1) + j, HZ + z] }
  const Z = [-1.6, -.6, .5, 1.5]; for (let i = 0; i + 1 < n; i++) { for (let k = 0; k + 1 < Z.length; k++) m.quad(top(i, Z[k + 1]), top(i + 1, Z[k + 1]), top(i + 1, Z[k]), top(i, Z[k])); const f = top(i, 1.5), g = top(i + 1, 1.5), a = top(i, -1.6), b = top(i + 1, -1.6), s = .5; m.quad([f[0], -.8, HZ + 1.5 + s], [g[0], -.8, HZ + 1.5 + s], g, f).quad([b[0], -.8, HZ - 1.6 - s], [a[0], -.8, HZ - 1.6 - s], a, b) }
  const e = top(n - 1, 1.5), b = top(n - 1, -1.6); m.quad([e[0], -.8, HZ + 2], [b[0], -.8, HZ - 2.1], b, e)
  if (fine) for (let i = 0; i < 46; i++) { const u = (i * .618) % 1 * 7.7, k = HILL.findIndex(q => q[0] > u), [x0, h0] = HILL[k - 1], [x1, h1] = HILL[k], h = h0 + (h1 - h0) * (u - x0) / (x1 - x0), t = (i * .381) % 1; m.look({ ...STONE, col: [0x9a8d7c, 0x857a6c, 0xa89b88, 0x786e62][i % 4] }).push().move(HX + u, h * .85 * t, HZ + 1.45 + .5 * (1 - t)).turn(i * 47).lathe(0, 0, 0, [[.03, -.16], [.26 + (i % 3) * .06, -.04], [.22, .12], [.03, .2]], 5); m.pop() }
  // the arched grotto below, with an iron grille
  m.look(DARK).box(HX + 6.1, .1, HZ + 1.97, 1.05, 1.5, .12, ''); m.push().move(HX + 6.1, 1.6, HZ + 1.98).tilt(90).lathe(0, 0, 0, [[.52, 0], [.52, .06], [.01, .07]], 12); m.pop()
  // the cross with the crucified, Mary in red and green, a smaller figure kneeling; without faces
  const x = HX + 7.1; m.look(paint(0x8f8a82)).box(x, 4.7, HZ, .42, 4.4, .34, 'b'); m.box(x - .2, 8, HZ, .3, .3, 1.9, ''); m.look(paint(0xc99a72)); m.bar([x - .32, 6.1, HZ], [x - .3, 7.6, HZ], .1, .16, 7); m.lathe(x - .34, 7.68, HZ, [[.03, 0], [.12, .1], [.1, .24], [.02, .3]], 7); for (const s of [-1, 1]) m.bar([x - .3, 7.55, HZ + s * .14], [x - .3, 8.02, HZ + s * .8], .06, .045, 5); m.look(paint(0xe6e1d4)).lathe(x - .32, 6.6, HZ, [[.17, 0], [.2, .15], [.17, .32]], 7)
  const f = (fx: number, y: number, h: number, robe: number, veil: number) => { m.look(paint(robe)).lathe(fx, y, HZ, [[.36 * h, 0], [.3 * h, .3 * h], [.2 * h, .62 * h], [.24 * h, .76 * h], [.08 * h, .84 * h]], fine ? 12 : 7); m.look(paint(0xc99a72)).lathe(fx, y + .83 * h, HZ, [[.03, 0], [.075 * h, .06 * h], [.06 * h, .15 * h], [.01, .17 * h]], 8); m.look(paint(veil)).lathe(fx, y + .55 * h, HZ - .05, [[.26 * h, 0], [.24 * h, .22 * h], [.1 * h, .34 * h], [.09 * h, .44 * h], [.01, .48 * h]], 8) }
  f(HX + 5, 4, 2.15, RED, GREEN); f(HX + 5.9, 4.7, 1.2, 0xc8ab8a, 0x6e5a48)
}
/** The church behind: cream front with a round-headed blue window, three small domes with red crosses. */
function church(m: Mesher, fine: boolean) {
  m.push().move(-8.6, 0, -9.8); const C = paint(0xd8cfbf); m.look(C).box(0, -1, -11, 8.4, 7.2, 22, 'b'); m.look(paint(0xb8a48c)); for (const y of [3.1, 6]) m.box(0, y, 0, 8.8, .28, .5, ''); for (const s of [-1, 1]) for (const u of [2.1, 3.9]) m.look(paint(0xcab69c)).box(s * u, -.8, .12, .36, 6.8, .3, 'b')
  m.look({ col: 0x47749a, rough: .3, glow: .15 }).box(0, 1.9, .02, 1.5, 1.7, .08, ''); m.push().move(0, 3.6, .03).tilt(90).lathe(0, 0, 0, [[.75, 0], [.75, .05], [.01, .06]], 14); m.pop(); m.look(paint(0x2f8f8a)); for (const s of [-1, 1]) m.box(s * 3, 1.5, .03, .8, 2.2, .08, '')
  for (const [x, r, y] of [[-3.2, .85, 6.3], [0, 1.05, 6.6], [3.2, .85, 6.3]] as const) { m.look(C).lathe(x, y - .4, -.9, [[r, 0], [r, .55], [r * 1.12, .6], [r * .95, .8], [r * .75, 1.25], [r * .35, 1.6], [.06, 1.75]], fine ? 14 : 8); m.look(paint(RED)).box(x, y + 1.3, -.9, .09, .85, .09, ''); m.box(x, y + 1.75, -.9, .5, .09, .09, '') } m.pop()
}
const theresa: Landmark = {
  id: 'st-theresas-gate', name: 'St. Theresa\'s Hospital, gate and hill of the Crucifixion', at: [...T], r: 26, reach: 260, closeReach: 90,
  far: m => { m.push().turn(TURN); gate(m, false); calvary(m, false); church(m, false); m.pop() }, near: m => { m.push().turn(TURN); gate(m, true); calvary(m, true); church(m, true); m.push().move(-9.4, 0, 0); fence(m, -5, 5, 1.7, 2.5, { tex: TEX.plaster_stained, col: 0xcfcbc0, rough: .85, age: .6 }, true); m.pop(); m.pop() },
  solids(s, _, y) { for (const u of [-1, 1]) s.addCircle(...turnT(u * POSTS, 0), .85, y - 1, y + 6); const q = (x0: number, x1: number, z0: number, z1: number, h: number) => ring(s, ([[x0, z1], [x1, z1], [x1, z0], [x0, z0]] as const).map(p => turnT(...p)), y - 1, y + h); q(HX, HX + 8.2, HZ - 2.1, HZ + 2, 4); q(-12.8, -4.4, -31.8, -9.8, 6.2); s.addWall(...turnT(-14.4, 0), ...turnT(-4.4, 0), y - 1, y + 1.7) },
}

/* D Mart: OpenStreetMap way 769183631, 29.3 m wide, front to the south. */
const D = [6554.7, -2054.2] as const, DR: Point[] = [[6538.4, -2037.4], [6567.7, -2034.8], [6571, -2071], [6541.8, -2073.6]], DH = 22.5
function dmart(m: Mesher, fine: boolean) {
  const [A, B, C, E] = DR.map(p => rel(D, p)), WALL = PANEL(0xe6e2d6, .35), GREENS = 0x1f7a4a
  m.look(WALL).prism([A, B, C, E], 7.2, DH, false).look({ tex: TEX.concrete, col: 0xa9a59b, rough: .95, age: .8 }).cap([A, B, C, E], DH - .9); m.look(paint(0xb7b2a6)).prism([A, B, C, E], -1, 7.2, false)
  const side = (P: Point, Q: Point, front: boolean) => wall(m, P, Q, k => {
    const w = k.w; k.b(PANEL(0xcfcbc0), -.2, w + .2, 6.6, 8, 3.1, 3.2, ''); k.p({ col: 0x8d8a83, rough: .8 }, 0, w, 6.58, 6.6, 3); for (let i = 0, n = Math.round(w / 7.2); i <= n; i++) k.b(PANEL(0xbdb9ae), i * (w - .7) / n, i * (w - .7) / n + .7, -1, 6.6, 2.6, .7, 'b')
    const n = Math.round(w / 7.2); for (let i = 0; i < n; i++) { const u = .9 + i * (w - .7) / n, v = u + (w - .7) / n - 1.1; if (front && i === n - 1) k.g(0x3a4a4c, u, v, 0, 5.8, .06, 4, 2, 9, { joints: 2 }); else { k.p({ tex: TEX.corrugated, col: 0x6f6e6a, rough: .7, age: .6 }, u, v, 0, 5.4, .05); k.b(DARK, u, v, 5.4, 6, .12, .1, '') } }
    for (const y of [11.6, 15.2, 18.8]) k.b(PANEL(0xd2cdc0), 0, w, y, y + .1, .06, .1, 'n'); k.b(WALL, 0, w, DH, DH + .1, .1, .4, ''); k.b(DARK, w * .82, w * .82 + .7, 9, DH - 1.4, .04, .05, 'n')
    // the sign: green letters on a pale panel with a thin frame
    k.b(PANEL(0xf1efe7), w * .16, w * .72, 12.2, 19, .22, .2, 'n'); if (fine) for (const y of [12.2, 18.94]) k.b(STEEL, w * .16, w * .72, y, y + .06, .28, .08, ''); m.look({ col: GREENS, rough: .4, glow: .35 }); letters(m, 'D', w * .44 - w / 2 - 5.2, 13.9, .23, 3.2, .16, .2, .3); letters(m, 'MART', w * .44 - w / 2 + 2.2, 13.9, .23, 2.5, .16, .2, .3)
    if (front && fine) { m.look({ col: GREENS, rough: .5 }); k.board(['TROLLEY PARKING', w * .08, w * .28, 3.4, 4, 0x1f7a4a, W], 2.62, true); m.look(paint(0x8f8d86)).box(0, -.8, 3.4, w - 1, .95, 1.2, 'b') }
  })
  side(A, B, true); side(E, A, false); if (fine) { m.look({ col: 0xb9bcba, rough: .5, metal: .3 }); for (let i = 0; i < 6; i++) m.box(-9 + i * 3.6, DH - .9, 4 - (i % 2) * 5, 2.2, 1.8, 1.6, 'b') }
}
const mart: Landmark = {
  id: 'dmart-sanathnagar', name: 'D Mart, Sanath Nagar', at: [...D], r: 28, reach: 420, closeReach: 110, far: m => dmart(m, false), near: m => dmart(m, true),
  solids(s, _, y) { ring(s, DR, y - 1, y + DH) },
}
export const each: Landmark[] = [gokulMark, theresa, mart, ...tims]
export default gokulMark
