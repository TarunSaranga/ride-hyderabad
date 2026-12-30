import { ShapeUtils, Vector2 } from 'three/webgpu'
import type { Mesher, V3 } from '../../core/mesh.ts'
import { TEX } from '../../core/texindex.ts'
import { gopuram, gopuramFar, type Gopuram } from '../gopuram.ts'
import { NAME } from './name.ts'

const paint = (col: number, rough = 0.65) => ({ tex: TEX.plaster_clean, col, rough, age: 0.35 }), GOLD = { col: 0xd2a13f, rough: 0.4, metal: 0.6, age: 0.15 }
const STONE = { tex: TEX.granite_clad, col: 0x9d968b, rough: 0.7 }, SHEET = { tex: TEX.corrugated, col: 0x2f7fae, rough: 0.55, metal: 0.2, age: 0.5 }
/** A pot on top of a dome or a gate. */
const pot = (m: Mesher, x: number, y: number, z: number, h: number, n = 8) => { m.look(GOLD); m.lathe(x, y, z, [[h * .12, 0], [h * .3, h * .18], [h * .3, h * .3], [h * .09, h * .46], [h * .16, h * .56], [h * .02, h]], n) }
/** Saffron pennant on a stick. */
const flag = (m: Mesher, x: number, y: number, z: number, h: number) => { m.look({ col: 0x8a6238, rough: .8 }); m.bar([x, y, z], [x, y + h, z], .025, .02, 4); m.look({ col: 0xe0641c, rough: .8 }); const a: V3 = [x, y + h, z], b: V3 = [x, y + h - .75, z], c: V3 = [x + .15, y + h - .55, z + .95]; for (const [p, q, r] of [[a, b, c], [a, c, b]]) m.tri(m.v(...p, 1, 0, 0, 0, 0), m.v(...q, 1, 0, 0, 0, 1), m.v(...r, 1, 0, 0, 1, 0)) }

// ---- Sri Prasanna Anjaneya Swamy Temple: a wall in red and yellow stripes right at the road, over it a board with red letters, behind a hall with a pink and green ledge and small painted figures.
// guess: everything behind the board, and how long the wall is
const RED = 0xb5342a, YELLOW = 0xe2a92f
export function prasanna(m: Mesher, fine: boolean) {
  const n = fine ? 28 : 6, L = 11
  for (let i = 0; i < n; i++) { m.look(paint(i % 2 ? YELLOW : RED)); m.box(-.9, -.5, -L / 2 + L * (i + .5) / n, .22, 2.2, L / n, fine && i && i < n - 1 ? 'bns' : 'b') }
  m.look(paint(0xd9cfae)); m.box(-.9, 1.7, 0, .34, .12, L + .1, ''); m.look(paint(0xe9e3c9)); m.box(-1.1, 1.85, 1.4, .14, 1.75, 7.2, ''); if (fine) { m.look({ col: 0x6d7276, rough: .5, metal: .4 }); for (const z of [-2, 1.4, 4.8]) m.box(-1.24, 1, z, .08, 2.6, .08, 'b') }
  m.look(paint(0xd9b25a)); m.box(-1.02, 1.98, -1.35, .02, 1.5, 1.1, ''); m.look(paint(0xcfe0d2)); m.box(-1.02, 1.98, 4.3, .02, 1.5, 1.1, '')
  m.look(paint(0xd8c9a4)); m.box(-6, -.6, 0, 8.6, 4.4, 9.8, 'b'); m.look(paint(0xd98f9f)); m.box(-6, 3.8, 0, 9.4, .16, 10.8, ''); m.look(paint(0x6fa777)); m.box(-6, 3.96, 0, 9, .5, 10.4, 'b'); m.look(paint(0xf0e3c0)); m.box(-6, 4.46, 0, 9.2, .1, 10.7, '')
  if (!fine) { m.look(paint(0x4f8f9b)); m.box(-6.4, 4.5, 0, 3, 3.4, 3, 'b'); return }
  for (let i = 0; i < 11; i++) { const z = -4.8 + i * .96; m.look(paint([0xe6cf8a, 0xd98f9f, 0x5f9f9a][i % 3])); m.lathe(-1.5, 3.98, z, [[.3, 0], [.34, .14], [.2, .4], [.03, .55]], 7) } // buds along the ledge
  m.push().move(-6.4, 0, 0).turn(90); gopuram(m, { w: 3, d: 3, storeys: 2, base: 4.5, high: 9, wall: 0xe9d9a8, trim: 0xd9a93f, paint: [0xb8503f, 0x4d7fb0, 0x4f9466, 0xd9a93f], stone: 0xd8c9a4, dome: true }); m.pop(); flag(m, -5, 4.5, -4, 3)
}
let faces: number[][] | undefined
/** Red letters on the board over the wall, in two lines' height. */
export function board(m: Mesher) {
  const em = .3, k = em / 1000; faces ??= NAME.g.map(g => { const v = g.map(l => Array.from({ length: l.length / 2 }, (_, i) => new Vector2(l[2 * i], l[2 * i + 1]))); return ShapeUtils.triangulateShape(v[0], v.slice(1)).flat() })
  m.push().move(-1.01, 2.68 - NAME.b * k, 1.45 + NAME.w * k / 2).turn(270); m.look(paint(0xa62a22, .5)); NAME.g.forEach((g, i) => { const id: number[] = []; for (const l of g) for (let j = 0; j < l.length; j += 2) id.push(m.v(l[j] * k, l[j + 1] * k, 0, 0, 0, 1, l[j] * k, l[j + 1] * k)); const t = faces![i]; for (let j = 0; j < t.length; j += 3) m.tri(id[t[j]], id[t[j + 1]], id[t[j + 2]]) }); m.pop()
}

// ---- Durga Mata Temple: pale yellow plaster all over; an open porch behind black and golden grilles, a ledge like a row of tiles, over it a niche with a dark picture, a small and a large ribbed dome.
const CREAM = 0xe8cf86, DEEP = 0xd9b25e
const dome = (m: Mesher, x: number, y: number, z: number, r: number, n: number) => { m.look(paint(DEEP)); m.lathe(x, y - .3, z, [[r * 1.12, 0], [r * 1.12, .3]], n); m.look(paint(CREAM)); m.lathe(x, y, z, [[r, 0], [r * 1.08, r * .3], [r * .95, r * .72], [r * .6, r * 1.05], [r * .16, r * 1.2]], n); if (n > 10) { m.look(paint(DEEP)); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.2832, p = (q: number, h: number): V3 => [x + Math.cos(a) * r * q, y + r * h, z + Math.sin(a) * r * q]; m.bar(p(1.08, .3), p(.96, .72), .05, .05, 4); m.bar(p(.96, .72), p(.6, 1.06), .05, .04, 4) } } pot(m, x, y + r * 1.15, z, r * .62, n > 10 ? 8 : 4) }
export function durga(m: Mesher, fine: boolean) {
  const x1 = -1.7, x0 = -11, W = 5
  m.look(STONE); m.box((x0 + x1) / 2, -.8, 0, x1 - x0 + .4, 1.4, 2 * W + .3, 'b'); if (fine) for (let i = 0; i < 20; i++) { m.look(paint([0xb5342a, 0xe9e5da, 0x2f6e4a, 0xe2a92f][i % 4])); m.box(x1 + .21, .1, -W + .25 + i * .5, .03, .42, .48, 'w') } // painted squares along the plinth
  m.look(paint(CREAM)); m.box(-7.6, .6, 0, 6.6, 3.2, 2 * W - .3, 'b'); m.box((x0 + x1) / 2, 3.35, 0, x1 - x0, .45, 2 * W, '')
  for (const z of [-W + .25, -1.7, 1.7, W - .25]) { m.look(paint(CREAM)); m.box(x1 - .25, .6, z, .42, 2.8, .42, 'b'); if (fine) { m.look(paint(DEEP)); m.box(x1 - .25, .6, z, .54, .3, .54, 'b'); m.box(x1 - .25, 3, z, .58, .3, .58, 'b') } }
  if (fine) { m.look({ col: 0x24201d, rough: .5, metal: .4 }); for (const z of [-3.3, 0, 3.3]) { m.box(x1 - .3, .62, z, .05, .08, 2.9, 'b'); m.box(x1 - .3, 3.02, z, .05, .08, 2.9, ''); for (let i = 0; i <= 12; i++) m.box(x1 - .3, .6, z - 1.4 + i * .233, .035, 2.45, .035, 'b') } m.look(GOLD); for (const z of [-3.3, 0, 3.3]) for (let i = 0; i < 6; i++) for (const y of [1.25, 1.95, 2.6]) m.box(x1 - .26, y, z - 1.28 + i * .5, .04, .16, .16, '') }
  // the ledge: tiles leaning outwards, their lower rim in waves
  const n = fine ? 22 : 1; for (let i = 0; i < n; i++) { const w = (2 * W + 1.6) / n, z = -W - .8 + (i + .5) * w; m.look(paint(i % 2 ? CREAM : DEEP)); m.quad([x1 + .95, 3.42, z + w / 2], [x1 + .95, 3.42, z - w / 2], [x1 - .1, 3.98, z - w / 2], [x1 - .1, 3.98, z + w / 2]); if (fine) { m.look(paint(CREAM)); m.bar([x1 + .95, 3.42, z - w * .3], [x1 + .95, 3.42, z + w * .3], .07, .07, 5) } }
  for (const s of [-1, 1]) { const p: V3[] = [[x0, 3.42, s * (W + .8)], [x1 + .95, 3.42, s * (W + .8)], [x1 - .1, 3.98, s * (W - .1)], [x0, 3.98, s * (W - .1)]]; m.look(paint(DEEP)); m.quad(...(s > 0 ? p : [p[1], p[0], p[3], p[2]]) as [V3, V3, V3, V3]) }
  m.look(paint(CREAM)); m.box(-5.6, 3.95, 0, 8.2, .75, 2 * W - 1, 'b'); m.look(paint(DEEP)); m.box(-5.6, 4.7, 0, 8.4, .12, 2 * W - .8, '')
  // niche with the picture over the middle of the front, columns and a small dome beside it
  m.look(paint(CREAM)); m.box(-2.6, 4.7, 0, 1.6, 2.2, 2.9, 'b'); m.look(paint(0x231d2b, .4)); m.box(-1.79, 4.95, 0, .03, 1.5, 1.3, 'w'); m.look(paint(0xb5342a)); m.box(-1.77, 5.1, 0, .03, .9, .5, 'w'); m.look(paint(DEEP)); for (const z of [-.95, .95]) m.box(-1.75, 4.72, z, .22, 1.95, .24, 'b'); m.box(-2.4, 6.8, 0, 2, .16, 3.2, '')
  if (fine) for (const [z, c] of [[-3.6, 0x3f8f9a], [3.6, 0xb8506a]] as const) { m.look(paint(CREAM)); m.box(-2.4, 4.7, z, 1, 1.3, 1, 'b'); m.look(paint(c)); m.box(-1.89, 4.85, z, .03, .9, .55, 'w'); dome(m, -2.4, 6.1, z, .5, 9) }
  dome(m, -2.5, 7.2, 0, .85, fine ? 14 : 6); m.look(paint(CREAM)); m.box(-7.8, 4.7, 0, 3.6, 2.2, 3.6, 'b'); dome(m, -7.8, 7.2, 0, 1.75, fine ? 20 : 8)
}

// ---- Shrine at the bus stop: an open hall with red columns and grilles, in front of it a lean-to of blue sheet iron over the pavement, behind it a small tower in orange and green with a dome, saffron flags.
const TOWER: Gopuram = { w: 3.2, d: 3.2, storeys: 2, base: 3.4, high: 8.4, wall: 0xd8702e, trim: 0x4f8f62, paint: [0xd9a93f, 0xb8503f, 0x4d7fb0, 0x4f9466], stone: 0xc9502c, dome: true }
export function shrine(m: Mesher, fine: boolean) {
  const x1 = -4.2, x0 = -10.4, W = 4; m.look(STONE); m.box((x0 + x1) / 2, -.8, 0, x1 - x0, 1.15, 2 * W, 'b'); m.look(paint(0xc2392b)); m.box(-8.6, .35, 0, 3.4, 2.9, 2 * W - .4, 'b'); m.look(paint(0xd8702e)); m.box((x0 + x1) / 2, 3.2, 0, x1 - x0 + .3, .3, 2 * W + .3, '')
  for (const z of [-W + .2, -1.4, 1.4, W - .2]) for (const x of fine ? [x1 - .2, -6.4] : [x1 - .2]) { m.look(paint(0xb5322a)); m.box(x, .3, z, .3, 2.9, .3, 'b') }
  if (fine) { m.look({ col: 0x8f2a22, rough: .55, metal: .3 }); for (let i = 0; i <= 36; i++) m.box(x1 - .15, .4, -W + .2 + i * (2 * W - .4) / 36, .03, 1.5, .03, 'b'); m.box(x1 - .15, 1.9, 0, .05, .06, 2 * W - .3, '') ; m.look(paint(0xe2b53a)); m.box(x1 + .1, 3.35, 1, .06, 1.1, 5, ''); m.look(paint(0xb5322a)); m.box(x1 + .14, 3.75, 1, .02, .32, 4.2, 'w') }
  m.look(SHEET); m.quad([x1, 3.1, W + .6], [-.9, 2.5, W + .6], [-.9, 2.5, -W - .6], [x1, 3.1, -W - .6], 0, 0, 4, 2 * W + 1); m.look({ ...SHEET, col: 0x87939a }); m.quad([x1, 3.07, -W - .6], [-.9, 2.47, -W - .6], [-.9, 2.47, W + .6], [x1, 3.07, W + .6])
  if (fine) { m.look({ col: 0x7d8386, rough: .5, metal: .4, age: .4 }); for (const z of [-W - .4, 0, W + .4]) m.box(-1.1, -.4, z, .07, 2.92, .07, 'b') }
  m.push().move(-8.4, 0, .6).turn(90); if (fine) gopuram(m, TOWER); else gopuramFar(m, TOWER); m.pop(); if (fine) { flag(m, -6, 3.5, -3.4, 3.2); flag(m, -9.8, 3.5, 3, 3.6) }
}
