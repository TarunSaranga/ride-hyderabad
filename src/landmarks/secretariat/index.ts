// Dr. B. R. Ambedkar Telangana State Secretariat, opened on 30 April 2023: white, domed, round a court; a tower of 81 m with a great dome over the east front and another over the west front.
// Outline: OpenStreetMap relation 19418013. Heights, bays and domes: two photos of the lit east front taken by a drone (Wikimedia Commons, looked at only), scaled by the outline, +-.7 m; north side: a photo that has the statue of Ambedkar beside it.
// Gate house, fence and bollards: street photos of 13 October 2025 (Mapillary). guess: the west front is taken for a twin of the east one but for the porch, the wall round the court is plain, colours of the stone from photos under a grey sky.
// Facts: docs/research/landmarks/secretariat.json
import type { Landmark } from '../index.ts'
import { BUCKET, GLASS, PATTERN, type Look, type Mesher, type V3 } from '../../core/mesh.ts'
import { gopuram } from '../gopuram.ts'
import { TEX } from '../../core/texindex.ts'
import { word } from '../metro-stations/boards.ts'
import words from './words.json' with { type: 'json' }
import { AT, CHAIN, CORNERS, COURT, E, FENCE, FOUNTAINS, GATE, MID, N, PAVILIONS, S, SOLID, W } from './plan.ts'

type P2 = readonly [number, number]
const WHITE: Look = { tex: TEX.plaster_clean, col: 0xefece7, rough: .7, age: .12, glow: .3 }, WALL: Look = { tex: TEX.plaster_clean, col: 0xd2cac7, rough: .8, age: .15, glow: .2 }, RED: Look = { tex: TEX.granite_clad, col: 0xa8604f, rough: .7, age: .2, glow: .08 }, TILE: Look = { col: 0x8b4338, rough: .75, age: .3, glow: .08 }
const DOME: Look = { col: 0xe3e3e4, rough: .38, metal: .25, age: .1, glow: .34 }, GOLD: Look = { col: 0xd7a53a, rough: .35, metal: .6, age: .1, glow: .3 }, IRON: Look = { col: 0x1c1d20, rough: .5, metal: .4, age: .2 }, STONE: Look = { tex: TEX.granite_clad, col: 0xb9b2a8, rough: .7, age: .3 }, ROOF: Look = { tex: TEX.concrete, col: 0xb5b0aa, age: .4 }
const pane = (m: Mesher, seed = 1) => m.glass(...GLASS.blue, .5, seed)
/** Heights over the ground at the east front: top of the red base, arched floor, white floors, small floor, eaves. */
const Y = { base: 5.6, arch: 13.6, white: 32.8, top: 36.6, roof: 39.2, tower: 41, stair: 46.6 }
/** A plate seen from the front only: x from a to b, y from c to d. */
const plate = (m: Mesher, a: number, b: number, c: number, d: number, z: number) => m.quad([a, c, z], [b, c, z], [b, d, z], [a, d, z], 0, 0, 1, 1)
const strip = (m: Mesher, a: number, b: number, y: number, h: number, d: number, z = 0) => m.box((a + b) / 2, y, z + d / 2 - .2, b - a, h, d + .4, '')
function arched(m: Mesher, x: number, y: number, w: number, h: number, z: number, n = 8) { const r = w / 2, t = y + h - r; plate(m, x - r, x + r, y, t, z); const c = m.v(x, t, z, 0, 0, 1, .5, .8), id = Array.from({ length: n + 1 }, (_, i) => { const a = i / n * Math.PI; return m.v(x + Math.cos(a) * r, t + Math.sin(a) * r, z, 0, 0, 1, .5 + Math.cos(a) / 2, .8 + Math.sin(a) * .2) }); for (let i = 0; i < n; i++) m.tri(c, id[i], id[i + 1]) }
function hoop(m: Mesher, x: number, y: number, w: number, h: number, z: number, t: number, d: number, n = 8) { const r = w / 2 + t / 2, c = y + h - w / 2; m.box(x - r, y, z + d / 2, t, c - y, d, 'bn'); m.box(x + r, y, z + d / 2, t, c - y, d, 'bn'); for (let i = 0; i < n; i++) { const a = i / n * Math.PI, b = (i + 1) / n * Math.PI, p = (q: number, k: number, e: number): V3 => [x + Math.cos(q) * k, c + Math.sin(q) * k, z + e], o = r + t / 2, s = r - t / 2; m.quad(p(a, s, d), p(a, o, d), p(b, o, d), p(b, s, d)); m.quad(p(a, o, d), p(a, o, 0), p(b, o, 0), p(b, o, d)); m.quad(p(b, s, d), p(b, s, 0), p(a, s, 0), p(a, s, d)) } }
/** White frame of a window with a cross in it. */
function frame(m: Mesher, x: number, y: number, w: number, h: number, z: number) { const t = .16; m.box(x - w / 2 - t / 2, y, z + .09, t, h, .18, 'bnd'); m.box(x + w / 2 + t / 2, y, z + .09, t, h, .18, 'bnd'); m.box(x, y - .2, z + .15, w + .7, .2, .3, 'bn'); m.box(x, y + h, z + .13, w + .5, .24, .26, 'bn'); plate(m, x - .04, x + .04, y, y + h, z + .05); plate(m, x - w / 2, x + w / 2, y + h * .62, y + h * .62 + .08, z + .05) }

/** A dome with ribs: the profile runs in gores that meet in a groove. r: widest, h: without the finial. */
export function dome(m: Mesher, x: number, y: number, z: number, r: number, h: number, g: number, fine: boolean) {
  const prof: P2[] = [[.93, .0], [.93, .08], [1, .1], [1.03, .22], [1.02, .36], [.95, .52], [.8, .69], [.58, .83], [.33, .93], [.16, 1]], n = g * 2; m.look(DOME)
  if (!fine) { m.lathe(x, y, z, [[r, 0], [r * 1.03, h * .3], [r * .8, h * .69], [r * .3, h * .95], [0, h * 1.25]], g); return }
  m.lathe(x, y, z, [[r * 1.02, -.35 * r * .3], [r * 1.02, 0], [r * .93, .02]], n); for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, b = (i + 1) / n * Math.PI * 2, u = i % 2 ? 1 : .955, v = i % 2 ? .955 : 1; for (let j = 0; j + 1 < prof.length; j++) { const p = (t: number, k: number, q: P2): V3 => [x + Math.sin(t) * q[0] * r * k, y + q[1] * h, z + Math.cos(t) * q[0] * r * k]; m.quad(p(a, u, prof[j]), p(b, v, prof[j]), p(b, v, prof[j + 1]), p(a, u, prof[j + 1])) } }
  m.look(DOME).lathe(x, y + h, z, [[r * .2, -.05 * r], [r * .2, .04 * r], [r * .08, .1 * r], [r * .12, .18 * r], [r * .05, .26 * r], [r * .07, .34 * r], [0, .55 * r]], 8)
}

/** One bay of a wing, c wide, its middle at x = 0, the wall at z = 0. */
function bay(m: Mesher, c: number, fine: boolean, white = 4) {
  if (!fine) {
    pane(m, 3); arched(m, 0, Y.base + .9, c * .52, 5.9, .04); plate(m, -.55, .55, 2.4, 3.9, .54); for (let i = 0; i < white; i++) plate(m, -.75, .75, Y.arch + 2.3 + i * 4.4, Y.arch + 4.9 + i * 4.4, .04); plate(m, -.75, .75, Y.white + 1, Y.white + 2.9, .04)
    m.look(WHITE); m.box(-c / 2, Y.base + .4, .16, .75, 7.3, .5, 'bnt'); m.box(-c / 2, Y.arch + 1.1, .16, .62, Y.white - Y.arch - 1.6, .5, 'bnt'); m.box(-c / 2, Y.white + .6, .12, .5, 3, .4, 'bnt'); return
  }
  m.look(WHITE); hoop(m, 0, Y.base + .9, c * .52, 5.9, .02, .28, .2, 4); for (let i = 0; i < white; i++) frame(m, 0, Y.arch + 2.3 + i * 4.4, 1.5, 2.6, .03); frame(m, 0, Y.white + 1, 1.5, 1.9, .03)
  plate(m, -c * .26, c * .26, Y.base + 4.2, Y.base + 4.34, .07); for (const x of [-.4, .4]) plate(m, x - .04, x + .04, Y.base + .9, Y.base + 5.9, .07); m.box(-c / 2, Y.base + 6.9, .2, 1, .5, .62, 'bn'); m.box(-c / 2, Y.white - 1, .2, .86, .4, .6, 'bn')
}
/** A wing's front from x = a to b: bays between string courses, a sloping roof of red tiles behind the eaves. */
function wing(m: Mesher, a: number, b: number, n: number, fine: boolean) {
  const c = (b - a) / n; if (!fine) {
    m.look(RED); m.box((a + b) / 2, -4, -.5, b - a, Y.base + 4, 2, 'bnew'); m.look(WALL); plate(m, a, b, Y.base, Y.top, 0); m.look(WHITE); strip(m, a, b, Y.base - .3, .55, .8); strip(m, a, b, Y.arch - .5, .5, .5); strip(m, a, b, Y.arch, .7, 1); strip(m, a, b, Y.white - .4, .7, .7); strip(m, a, b, Y.top, .5, 1.3)
    m.look(TILE); m.quad([a, Y.top + .5, 1], [b, Y.top + .5, 1], [b, Y.roof, -2.6], [a, Y.roof, -2.6]) }
  for (let i = 0; i < n; i++) { m.push().move(a + (i + .5) * c, 0, 0); bay(m, c, fine); m.pop() }
}
/** Tower with cut corners: r to the middle of a side. */
function tower(m: Mesher, x: number, z: number, r: number, top: number, turns: number[], fine: boolean, face = true) {
  const k = r * .42, O: P2[] = [[r, k], [k, r], [-k, r], [-r, k], [-r, -k], [-k, -r], [k, -r], [r, -k]], at = (s: number) => O.map(([a, b]) => [a * s, b * s] as P2); m.push().move(x, 0, z)
  if (!fine) { m.look(RED).prism(at(1.06), -4, Y.base, true); m.look(WALL).prism(at(1), Y.base, top - 1, false); m.look(WHITE).prism(at(1.03), Y.base - .2, Y.base + .4); m.prism(at(1.05), Y.arch - .4, Y.arch + .6); m.prism(at(1.04), top - 1.6, top - 1); m.prism(at(1.16), top - .6, top); m.prism(at(1.08), top - 1, top - .6); m.cap(at(1.16), top - .6, false) }
  if (face) for (const h of turns) { m.push().turn(h - 180).move(0, 0, r); if (!fine) { pane(m, 5); arched(m, 0, Y.base + .9, 2.2, 5.9, .05); plate(m, -.8, .8, Y.arch + 2.2, Y.arch + 4.4, .05); plate(m, -1.1, 1.1, Y.arch + 9, Y.arch + 14.6, .05); m.look({ col: 0x26313c, rough: .3 }); disc(m, 0, top - 7.6, 1, .06); m.look(WHITE); hoop(m, 0, Y.base + .9, 2.2, 5.9, .02, .3, .2, 5) } else { m.look(WHITE); ring(m, 0, top - 7.6, 1, .3, .06); frame(m, 0, Y.arch + 2.2, 1.6, 2.2, .04); frame(m, 0, Y.arch + 9, 2.2, 5.6, .04) } m.pop() }
  if (!fine) dome(m, 0, top + .5, 0, r * .74, r * 1.14, 10, true); m.pop()
}
const disc = (m: Mesher, x: number, y: number, r: number, z: number, n = 12) => { const c = m.v(x, y, z, 0, 0, 1, .5, .5), id = Array.from({ length: n }, (_, i) => m.v(x + Math.cos(i / n * Math.PI * 2) * r, y + Math.sin(i / n * Math.PI * 2) * r, z, 0, 0, 1, .5, .5)); for (let i = 0; i < n; i++) m.tri(c, id[i], id[(i + 1) % n]) }
const ring = (m: Mesher, x: number, y: number, r: number, t: number, z: number, n = 12) => { for (let i = 0; i < n; i++) { const p = (j: number, k: number): V3 => [x + Math.cos(j / n * Math.PI * 2) * k, y + Math.sin(j / n * Math.PI * 2) * k, z + .12]; m.quad(p(i, r), p(i, r + t), p(i + 1, r + t), p(i + 1, r)) } }
const rails = (m: Mesher, a: number, b: number, y: number, z: number) => { m.look(WHITE); m.box((a + b) / 2, y + .95, z, b - a, .18, .3, ''); m.box((a + b) / 2, y, z, b - a, .15, .3, ''); m.look({ ...WHITE, tex: PATTERN.bars, pitch: .36, fill: .5 }, BUCKET.CUT); m.quad([a, y + .15, z], [b, y + .15, z], [b, y + .95, z], [a, y + .95, z], 0, 0, b - a, .8) }

/** Middle of the east and west fronts with the great dome; the front at z = 0, d deep. */
function crown(m: Mesher, d: number, fine: boolean) {
  const H = 20, c = H * 2 / 9; if (!fine) {
    m.look(RED); m.box(0, -4, -d / 2 + .5, H * 2, Y.base + 4, d + 1, 'b'); m.look(WALL); m.box(0, Y.base, -d / 2, H * 2, 38.4 - Y.base, d, 'b'); m.box(0, 38.4, -d / 2 - .4, H * 2 - 1.4, 16.8, d - .8, 'b'); m.look(WHITE); for (const [y, h, o] of [[Y.arch - .5, 1.2, 1], [28.7, .7, .6], [37.2, .5, .7], [37.7, .7, 1.1], [54.9, .6, .5], [55.5, .8, 1.2]] as const) m.box(0, y, -d / 2, H * 2 + o * 2 - (y > 40 ? 1.4 : 0), h, d + o * 2, '')
    for (let i = 0; i < 9; i++) { const x = (i - 4) * c; pane(m, i); if (Math.abs(i - 4) > 1) arched(m, x, Y.base + .9, 2.2, 5.9, .04); for (const y of [Y.arch + 2.1, Y.arch + 6.3, Y.arch + 10.6, 30.3, 33.9]) plate(m, x - .75, x + .75, y, y + 2.4, .04); m.look(WHITE); for (const s of i === 8 ? [-.5, .5] : [-.5]) { m.box(x + s * c, Y.arch + .7, .16, .62, 14.3, .5, 'bnt'); m.box(x + s * c, 29.4, .16, .55, 7.8, .5, 'bnt') } }
    m.look(WHITE); for (const s of [-1, 1]) for (const x of [6.4, 10.6, 14.6, 18.4]) m.box(s * x, 38.4, -.66, .9, 16.5, .6, 'bnt'); pane(m, 8); for (const s of [-1, 1]) for (const x of [12.6, 16.5]) for (const y of [40.6, 46.4]) plate(m, s * x - .7, s * x + .7, y, y + 4.2, -.76); arched(m, 0, 38.8, 9.4, 14.2, -.74, 14); m.look(WHITE); hoop(m, 0, 38.8, 9.4, 14.2, -.78, .7, .4, 14)
    for (const s of [-1, 1]) { m.look(WALL); for (const y of [41, 45, 49]) m.box(s * 8.5, y, -.7, 2, 2.4, .2, 'bn') }
    // four small houses with a dome each round the drum
    for (const s of [-1, 1]) for (const e of [0, 1]) { const z = e ? -d + 4.9 : -4.9; m.push().move(s * 13.4, 56.3, z); m.look(WALL).box(0, 0, 0, 10, 5, 7.6, 'b'); m.look(WHITE); m.box(0, 5, 0, 12, .7, 9.6, ''); pane(m, 4); for (const x of [-2.6, 2.6]) { plate(m, x - .9, x + .9, 1.2, 3.9, 3.84); m.push().turn(180); plate(m, x - .9, x + .9, 1.2, 3.9, 3.84); m.pop() } dome(m, 0, 6.1, 0, 4, 5, 10, true); m.pop() }
    const z = -d / 2, A = (n: number, f: (i: number) => void) => { for (let i = 0; i < n; i++) { m.push().move(0, 0, z).turn(i * 360 / n); f(i); m.pop() } }
    m.look(WHITE).lathe(0, 0, z, [[9.2, 56.2], [9.2, 57.2], [8.9, 57.3], [8.9, 64.2], [9.4, 64.5], [10, 65.3], [10, 66], [8.7, 66.1]], 40); pane(m, 2); A(12, () => arched(m, 0, 58.1, 2.4, 5.2, 8.94)); m.look(WHITE); A(12, () => hoop(m, 0, 58.1, 2.4, 5.2, 8.84, .3, .3, 6)); m.look(DOME).lathe(0, 0, z, [[8.5, 66], [8.5, 68.4], [9, 68.6], [9, 69.2], [8.4, 69.3]], 40); m.look(WHITE); A(24, () => m.box(0, 66, 8.75, .5, 2.5, .5, 'bn')); dome(m, 0, 69.2, z, 8.2, 8.7, 16, true)
    // finial like a capital with lions: a lotus, a drum, four chests
    m.look({ ...STONE, col: 0xb98f6a, glow: .3 }).lathe(0, 77.4, z, [[1.7, 0], [2, .5], [1.2, 1.1], [1.5, 1.6], [1.5, 2.2], [1, 2.3], [.8, 4.2], [0, 4.6]], 12); A(4, () => m.box(0, 79.7, .8, .8, 1.7, .7, 'b')); return
  }
  m.look(WHITE); for (let i = 0; i < 9; i++) { const x = (i - 4) * c; for (const y of [Y.arch + 2.1, Y.arch + 6.3, Y.arch + 10.6, 30.3, 33.9]) frame(m, x, y, 1.5, 2.4, .03) } for (const s of [-1, 1]) for (const x of [12.6, 16.5]) for (const y of [40.6, 46.4]) frame(m, s * x, y, 1.4, 4.2, -.76); for (let i = -2; i <= 2; i++) plate(m, i * 1.8 - .06, i * 1.8 + .06, 38.8, 52.4 - Math.abs(i) * .9, -.7); for (const y of [42, 45.4, 48.6]) plate(m, -4.6, 4.6, y, y + .12, -.7)
  rails(m, -H, H, 56.3, .1); for (const s of [-1, 1]) { m.push().move(s * H, 0, -d / 2).turn(s > 0 ? 270 : 90); rails(m, -d / 2, d / 2, 56.3, .1); m.pop() }
}
/** Porch with a gable on eight groups of columns, steps up to the doors; z = 0 is the front of the house. */
function porch(m: Mesher, fine: boolean) {
  const L = 44, D = 14; if (!fine) {
    m.look(WHITE); m.box(0, 13, D / 2, L, .9, D, ''); m.box(0, 13.9, D / 2, L + 1, 1.7, D + .6, 'b'); m.box(0, 15.6, D / 2, L + 2, .5, D + 1.6, ''); m.look(TILE).quad([-L / 2 - 1, 16.1, D + .8], [L / 2 + 1, 16.1, D + .8], [L / 2 - 2, 17.6, 0], [-L / 2 + 2, 17.6, 0])
    m.look(WHITE); m.quad([-10.6, 16.1, D + .5], [10.6, 16.1, D + .5], [1, 19.4, D + .5], [-1, 19.4, D + .5]); m.bar([-10.8, 16, D + .6], [-.6, 19.5, D + .6], .28, .28, 4); m.bar([10.8, 16, D + .6], [.6, 19.5, D + .6], .28, .28, 4); m.quad([-10.6, 16.1, D + .3], [-1, 19.4, D + .3], [-1, 19.4, 2], [-10.6, 16.1, 2]); m.quad([1, 19.4, D + .3], [10.6, 16.1, D + .3], [10.6, 16.1, 2], [1, 19.4, 2])
    m.look(RED); for (let i = 0; i < 12; i++) m.box(0, -1, 1 + (12 - i) * .42, 10, 1 + (i + 1) * .46, .85, 'bn'); m.look(STONE); m.box(0, -1, -.5, L - 6, 6.6, 2.4, 'bn'); for (const s of [-1, 1]) m.box(s * 5.4, -1, 3.4, .8, 4.6, 5.6, 'bn'); m.box(0, -1, D / 2 + 3, L, 1.12, D - 3, 'b')
    m.look({ col: 0x6d452a, rough: .5, age: .1, glow: .1 }); m.box(0, 5.6, .1, 8.6, 6, .3, 'bn'); pane(m, 6); for (const s of [-1, 1]) plate(m, s * 7.4 - 2, s * 7.4 + 2, 6, 11.4, .1) }
  for (const s of [-1, 1]) for (const x of [13, 16.6]) for (const z of [2, D - 1.8]) for (const e of [-.9, .9]) { if (!fine) { m.look(WHITE); m.box(s * x + e, .1, z, 1.7, 1.1, 1.8, 'b'); m.lathe(s * x + e, 0, z, [[.72, 1.2], [.66, 1.6], [.6, 11.6], [.85, 12.2], [.95, 13]], 10) } }
  if (fine) { const t = words.te as Parameters<typeof word>[1], em = 24 * 1000 / t.w; m.look(GOLD); word(m, t, -12, 14.3, D + .32, em, .06, 'front'); m.push().move(0, 17.7, D + .5); disc(m, 0, 0, 1, .06, 20); ring(m, 0, 0, 1, .18, .06, 20); m.pop(); m.look(WHITE); for (let i = 0; i < 44; i++) m.box(-21.5 + i, 15.2, D + .5, .4, .4, .5, 'bn') }
}
/** Gate house: two feet with pilasters, a beam with the name, a gable with the emblem. Its front looks along +z. */
function gate(m: Mesher, fine: boolean) {
  const L = GATE.l, D = GATE.d, foot = (L / 2 - 1.2) - 9.2, cx = 9.2 + foot / 2; if (!fine) {
    m.look(WHITE); for (const s of [-1, 1]) { m.box(s * cx, -1.5, 0, foot, 11.8, D - 2.4, 'b'); for (const e of [-1, 1]) for (const x of [-foot / 2 + .5, foot / 2 - .5]) { m.box(s * cx + x, 0, e * (D / 2 - 1.05), .85, 9.4, .5, 'b'); m.box(s * cx + x, 9.4, e * (D / 2 - 1), 1.15, .9, .7, 'b') } pane(m, 3); for (const e of [0, 180]) { m.push().move(s * cx, 0, 0).turn(e); plate(m, -1.1, 1.1, 1, 5.2, D / 2 - 1.17); m.look(WHITE); m.box(0, 5.4, D / 2 - .95, 3.2, .3, .6, ''); m.pop(); pane(m, 3) } m.look(WHITE) }
    m.box(0, 10.3, 0, L - .4, 1.7, D - .3, ''); m.box(0, 12, 0, L + .1, .35, D + .2, ''); m.box(0, 12.35, 0, L - 5, .5, D - 1, 'b'); const n = 16, f = (i: number): P2 => { const u = i / n * 2 - 1; return [u * 7.4, 12.8 + 2.9 * (Math.cos(u * Math.PI) * .5 + .5) ** .8] }
    for (const e of [D / 2 - .4, -D / 2 + .4]) for (let i = 0; i < n; i++) { const [a, p] = f(i), [b, q] = f(i + 1); m.quad([a, 12.7, e + .25], [b, 12.7, e + .25], [b, q, e + .25], [a, p, e + .25]); m.quad([b, 12.7, e - .25], [a, 12.7, e - .25], [a, p, e - .25], [b, q, e - .25]); m.quad([a, p, e + .3], [b, q, e + .3], [b, q, e - .3], [a, p, e - .3]) } return }
  const te = words.te as Parameters<typeof word>[1]; for (const e of [0, 180]) { m.push().turn(e).move(0, 0, D / 2 - .14); m.look(GOLD); word(m, te, -8.6, 10.75, 0, 17000 / te.w, .05, 'front'); for (const [k, x, y, w] of [['en', -L / 2 + .8, 11.3, 3.2], ['en2', -L / 2 + .8, 10.7, 5.2], ['ur', 9.6, 11.3, 3.8], ['ur2', 9.6, 10.62, 4]] as const) { const q = words[k] as Parameters<typeof word>[1]; word(m, q, x, y, 0, w * 1000 / q.w, .05, 'front') } m.push().move(0, 14.1, .0); disc(m, 0, 0, .85, .05, 20); ring(m, 0, 0, .85, .2, 0, 20); m.pop(); m.look(WHITE); for (const s of [-1, 1]) { const x = s * cx; for (let i = -1; i <= 1; i++) plate(m, x + i * .55 - .04, x + i * .55 + .04, 1, 5.2, -.98); for (const y of [2, 3, 4]) plate(m, x - 1.1, x + 1.1, y, y + .08, -.98) } m.pop() }
}
/** Black fence with a band of gold roses and gold tips; x along it, the road on +z. */
function fence(m: Mesher, a: number, b: number, fine: boolean, lamps = true) {
  const L = b - a, x = (a + b) / 2; if (!fine && L > .1) {
    m.look(STONE).box(x, -1.5, 0, L, 1.85, .45, 'b'); m.look({ ...IRON, tex: PATTERN.bars, pitch: .15, fill: .3 }, BUCKET.CUT); for (const [y, h] of [[.35, 4.05]] as const) { m.quad([a, y, 0], [b, y, 0], [b, y + h, 0], [a, y + h, 0], 0, 0, L, h); m.quad([b, y, 0], [a, y, 0], [a, y + h, 0], [b, y + h, 0], 0, 0, L, h) }
    m.look({ ...GOLD, tex: PATTERN.bars, pitch: .15, fill: .3 }, BUCKET.CUT); m.quad([a, 4.4, 0], [b, 4.4, 0], [b, 5, 0], [a, 5, 0], 0, 0, L, .6); m.quad([b, 4.4, 0], [a, 4.4, 0], [a, 5, 0], [b, 5, 0], 0, 0, L, .6)
    m.look(IRON); for (const y of [.5, 1.15, 1.5, 4, 4.4]) m.box(x, y, 0, L, .07, .09, 'bew'); m.box(x, 4.07, 0, L, .33, .03, 'bew') }
  if (fine && L > .1) { m.look(GOLD); for (let q = a + .3; q < b; q += .46) for (const e of [0, 180]) { m.push().move(q, 4.235, 0).turn(e); disc(m, 0, 0, .15, .03, 6); m.pop() } }
  if (lamps) for (const q of posts(a, b)) if (!fine) { m.look(IRON).lathe(q, 0, 0, [[.17, -.5], [.17, .9], [.09, 1], [.075, 5.2], [.13, 5.3], [.1, 5.45]], 6); m.look({ col: 0xf6edd4, rough: .4, glow: .95 }).lathe(q, 5.45, 0, [[.09, 0], [.2, .38], [.17, .42]], 6); m.look(IRON).lathe(q, 5.87, 0, [[.25, 0], [.12, .17], [.04, .22], [0, .42]], 6) }
}
export const posts = (a: number, b: number) => { const n = Math.max(1, Math.round((b - a) / 6.2)); return Array.from({ length: n + 1 }, (_, i) => a + (b - a) * i / n) }
function pavilion(m: Mesher, fine: boolean) { if (!fine) { m.look(WHITE); m.box(0, -1.5, 0, 6.4, 6.5, 6.4, 'b'); m.box(0, 5, 0, 8.4, .5, 8.4, ''); for (const x of [-3, 3]) for (const z of [-3, 3]) m.box(x, 5.5, z, .8, 4, .8, 'bt'); m.box(0, 5.5, 0, 4.2, 4, 4.2, 'bt'); m.box(0, 9.5, 0, 9, .5, 9, ''); m.box(0, 10, 0, 7, .5, 7, 'b'); dome(m, 0, 10.6, 0, 3, 3.6, 10, true) } for (let i = 0; i < 4; i++) { m.push().turn(i * 90); if (fine) rails(m, -4, 4, 5.5, 4); else { pane(m, i); plate(m, -1.6, -.2, 1.2, 3.4, 3.22); plate(m, .3, 1.7, 1.2, 3.4, 3.22) } m.pop() } }
function fountain(m: Mesher, y: number) { m.look(STONE).lathe(0, y, 0, [[7.6, -1], [7.6, .75], [7, .8], [7, .5]], 28); m.look({ col: 0x57a3ad, rough: .08, age: 0 }).lathe(0, y, 0, [[7, .5], [0, .5]], 28); m.look(STONE).lathe(0, y, 0, [[1.5, .4], [1.1, 1.2], [.6, 1.6], [2.6, 2.2], [2.7, 2.4], [.5, 2.3], [.4, 3.6], [1.5, 4], [1.55, 4.15], [.3, 4.1], [.25, 5.2], [.7, 5.5], [0, 5.9]], 14) }

/** White porch of two storeys on the north front, between its middle towers (a photo by day from the roof of the hotel by the lake, Wikimedia Commons, looked at only). guess: its depth and columns */
function northPorch(m: Mesher, fine: boolean) { m.look(WHITE); if (!fine) { m.box(0, -1.5, 3.4, 14.6, 1.6, 7.2, 'b'); m.box(0, 4.6, 3.4, 14.4, .7, 7, ''); m.box(0, 9, 3.4, 15, .7, 7.4, ''); for (const x of [-6.4, -2.4, 2.4, 6.4]) for (const y of [.1, 5.3]) m.box(x, y, 6.2, .8, y > 1 ? 3.7 : 4.5, .8, 'bt'); return } for (const x of [-4.4, 0, 4.4]) { m.look(WHITE).box(x, 5.3, 6.3, 3.2, .16, .16, ''); m.box(x, 6.2, 6.3, 3.2, .14, .2, ''); for (let i = -5; i <= 5; i++) m.box(x + i * .28, 5.4, 6.3, .09, .8, .09, 'tb') } }
const side = (m: Mesher, x: number, z: number, h: number, f: () => void) => { m.push().move(x, 0, z).turn(h - 180); f(); m.pop() }
/** The eight stretches of wing: place of the front's middle, heading, from, to, bays. Seen from the front, x grows to the right. */
const FRONTS: [number, number, number, [number, number, number][]][] = [
  [E, 0, 90, [[-84, -56.6, 7], [-45.2, -27, 5], [27, 45.4, 5], [57, 84, 7]]], [W, 0, 270, [[-84, -56.6, 7], [-45.2, -27, 5], [27, 45.4, 5], [57, 84, 7]]],
  [0, N, 0, [[-41, -17.8, 5], [-8.2, 4.8, 3], [14.3, 38, 5]]], [0, S, 180, [[-37.6, -13.4, 5], [-3.8, 8, 3], [17.6, 42.4, 5]]]]
function house(m: Mesher, fine: boolean, half: 0 | 1 | 2 = 2) {
  FRONTS.forEach(([x, z, h, R], i) => { if (half === 2 || (half === 0 ? i === 0 || i === 2 : i === 1 || i === 3)) side(m, x, z, h, () => { for (const [a, b, n] of R) wing(m, a, b, n, fine) }) })
  if (half !== 1) side(m, 1.7, N - .6, 0, () => northPorch(m, fine))
  if (half !== 1) side(m, 51, 0, 90, () => { crown(m, 21, fine); porch(m, fine) }); if (half !== 0) side(m, -53.2, 0, 270, () => crown(m, 21, fine))
  for (const s of [-1, 1]) for (const e of [-1, 1]) if (half === 2 || (e > 0) === (half === 0)) tower(m, e > 0 ? E + .2 : W - 4.4, s * 23.7, 5.9, Y.stair, [e > 0 ? 90 : 270], fine)
  CORNERS.forEach(([x, z], i) => { if (half === 2 || (i < 2) === (half === 0)) tower(m, x, z, 6.1, Y.tower, [x > 0 ? 90 : 270, z > 0 ? 180 : 0], fine) }); MID.forEach(([x, z, h], i) => { if (half === 2 || [0, 1, 4, 5].includes(i) === (half === 0)) tower(m, x, z, 5.7, Y.tower, [h], fine) })
  if (fine) return; const O: P2[] = [[E, N], [E, S], [W, S], [W, N]], C = COURT, y = Y.roof; m.look(ROOF); const q = (a: P2, b: P2, c: P2, d: P2) => m.quad([a[0], y, a[1]], [b[0], y, b[1]], [c[0], y, c[1]], [d[0], y, d[1]]); q([W, C[0][1]], [E, C[0][1]], O[0], O[3]); q(O[2], O[1], [E, C[2][1]], [W, C[2][1]]); q([C[1][0], C[2][1]], [E, C[2][1]], [E, C[1][1]], [C[1][0], C[1][1]]); q([W, C[2][1]], [C[0][0], C[2][1]], [C[0][0], C[0][1]], [W, C[0][1]])
  // the walls round the court
  m.look(WALL); for (let i = 0; i < 4; i++) { const a = C[(i + 1) % 4], b = C[i], L = Math.hypot(a[0] - b[0], a[1] - b[1]); m.look(WALL).quad([b[0], -4, b[1]], [a[0], -4, a[1]], [a[0], y + 1, a[1]], [b[0], y + 1, b[1]], 0, 0, L, y + 5); m.push().move((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2).turn([0, 90, 180, 270][i]); void L; m.pop() }
  // larger domes on a storey of their own in the outer wings
  for (const x of [E - 8.6, W + 8.6]) for (const z of [-67, 67]) { m.push().move(x, 0, z); m.look(WHITE); m.box(0, Y.roof - .5, 0, 13, 3, 15, 'b'); m.box(0, Y.roof + 2.5, 0, 14.6, .5, 16.6, ''); m.look(TILE); m.box(0, Y.roof + 3, 0, 12, .4, 14, 'b'); dome(m, 0, Y.roof + 3.9, 0, 5.3, 6.2, 14, true); m.pop() }
}
function far(m: Mesher) {
  const F = (h: number, a: number, b: number, c: number, d: number, l: Look, y = -4) => m.look(l).box((a + b) / 2, y, (c + d) / 2, b - a, h - y, d - c, 'b'); const C = COURT, G: Look = { ...WHITE, col: 0xd9d8d8, glow: .24 }
  F(Y.roof, C[1][0], E, N, S, G); F(Y.roof, W, C[0][0], N, S, G); F(Y.roof - .01, C[0][0], C[1][0], N, C[0][1], G); F(Y.roof - .01, C[0][0], C[1][0], C[2][1], S, G)
  for (const [x, s] of [[E, 1], [W - 4.4, -1]] as const) { F(Y.base, Math.min(x, x + s), Math.max(x, x + s), -26, 26, RED); for (const [a, b] of [[-84, -57], [-45, -27], [27, 45], [57, 84]]) { const w = s > 0 ? E : W; pane(m, 1); for (const y of [7, 16, 20.4, 24.8, 29.2, 33.8]) { const h = y === 7 ? 5 : 2.2, p: V3[] = [[w + s * .1, y, b], [w + s * .1, y, a], [w + s * .1, y + h, a], [w + s * .1, y + h, b]]; const n = Math.round((b - a) / 4); if (s > 0) m.quad(p[0], p[1], p[2], p[3], 0, 0, n, 1); else m.quad(p[1], p[0], p[3], p[2], 0, 0, n, 1) } } }
  for (const [z, h] of [[N, 0], [S, 180]]) side(m, 0, z, h, () => { pane(m, 1); for (const [a, b] of [[-39, -18], [-4, 4], [18, 37]]) for (const y of [7, 16, 20.4, 24.8, 29.2, 33.8]) m.quad([a, y, .1], [b, y, .1], [b, y + (y === 7 ? 5 : 2.2), .1], [a, y + (y === 7 ? 5 : 2.2), .1], 0, 0, Math.round((b - a) / 4), 1) })
  for (const [x, h] of [[51, 90], [-53.2, 270]] as const) side(m, x, 0, h, () => { m.look(G); m.box(0, -4, -10.5, 40, 60, 21, 'b'); m.box(0, 56, -10.5, 37, 5.5, 18, 'b'); pane(m, 2); arched(m, 0, 38.8, 9.4, 14.2, .1, 8); for (const y of [16, 20.2, 24.4, 30.3, 34]) plate(m, -18.6, 18.6, y, y + 2.3, .1); m.look(WHITE).lathe(0, 0, -10.5, [[9, 56], [9, 65], [10, 65.5], [8.5, 66.5], [8.5, 69]], 12); dome(m, 0, 69, -10.5, 8.2, 8.7, 8, false); m.look(STONE).bar([0, 77, -10.5], [0, 82, -10.5], 1.4, .6, 5); for (const s of [-1, 1]) { for (const z of [-4.9, -16.1]) dome(m, s * 13.4, 62, z, 4, 5, 6, false) } })
  for (const [x, z, t] of [...CORNERS.map(p => [...p, Y.tower] as const), ...MID.map(p => [p[0], p[1], Y.tower] as const), ...[-1, 1].flatMap(s => [[E + .2, s * 23.7, Y.stair], [W - 4.4, s * 23.7, Y.stair]] as const)]) { m.look(G).lathe(x, 0, z, [[6, 8], [6, t - 1], [6.8, t]], 6); dome(m, x, t, z, 4.4, 6.6, 6, false) } for (const x of [E - 8.6, W + 8.6]) for (const z of [-67, 67]) dome(m, x, Y.roof + 3, z, 5.3, 6.2, 6, false)
  side(m, 51, 0, 90, () => { m.look(WHITE); m.box(0, 13, 7, 44, 3, 14, ''); for (const x of [-15, 15]) for (const z of [2, 12]) m.box(x, 0, z, 5, 13, 1.4, 'bt') })
}
const drop = (g: (x: number, z: number) => number, x: number, z: number) => g(AT[0] + x, AT[1] + z)
export const main: Landmark = { id: 'secretariat', name: 'Dr. B. R. Ambedkar Telangana State Secretariat', at: AT, r: 125, reach: 1500, closeReach: 330, far, near: m => house(m, false), parts: [], close: m => house(m, true, 0), closeParts: [m => house(m, true, 1)],
  solids(s, _, y) { SOLID.forEach((a, i) => { const b = SOLID[(i + 1) % SOLID.length]; s.addWall(AT[0] + a[0], AT[1] + a[1], AT[0] + b[0], AT[1] + b[1], y - 5, y + 38) }); for (const e of [-1, 1]) for (const x of [51 + 2, 51 + 12.2]) s.addWall(AT[0] + x, AT[1] + e * 11.2, AT[0] + x, AT[1] + e * 18.4, y - 2, y + 13) } }
/** Temple of Nalla Pochamma south of the building, OpenStreetMap way 1419437502. guess: everything but the outline and that golden towers stand on it (seen from afar on street photos) */
export const temple: Landmark = { id: 'secretariat-temple', name: 'Temple beside the Secretariat', at: [9112, 3297.5], r: 32, reach: 420,
  far(m) { m.look(STONE).box(0, -1.5, 0, 46, 2, 34, 'b'); m.look(WHITE).box(6, .5, 0, 24, 5, 14, 'b'); m.look(GOLD); for (const [x, w, h] of [[-21, 7, 12], [10, 5, 11]]) { const y = x > 0 ? 5.5 : 0; m.quad([x - w / 2, y, w / 2], [x + w / 2, y, w / 2], [x + 1, h, .8], [x - 1, h, .8]); m.quad([x + w / 2, y, w / 2], [x + w / 2, y, -w / 2], [x + 1, h, -.8], [x + 1, h, .8]); m.quad([x + w / 2, y, -w / 2], [x - w / 2, y, -w / 2], [x - 1, h, -.8], [x + 1, h, -.8]); m.quad([x - w / 2, y, -w / 2], [x - w / 2, y, w / 2], [x - 1, h, .8], [x - 1, h, -.8]) } },
  near(m) { m.look(STONE).box(0, -1.5, 0, 46, 2, 34, 'b'); m.look(WHITE); for (const z of [-16.6, 16.6]) m.box(0, .5, z, 46, 1.6, .3, 'b'); m.box(22.8, .5, 0, .3, 1.6, 33, 'b'); m.box(12, .5, 0, 12, 5, 13, 'b'); m.box(-2, 5, 0, 16.6, .5, 14, ''); m.box(-2, .5, 0, 15, .3, 13, 'b'); for (const x of [-9, -4.4, .4, 5]) for (const z of [-6, 6]) m.lathe(x, .8, z, [[.42, 0], [.3, .4], [.28, 3.6], [.5, 4.2]], 8); m.box(12, 5.5, 0, 13, .4, 14, 'b')
    const gold = { wall: 0xc99a35, trim: 0xe0b85a, stone: 0xc9c0b0, paint: [0xd9ab3f, 0xb8862a, 0xe8c56c] }; m.push().move(-21, .5, 0).turn(-90); gopuram(m, { w: 7.6, d: 5, storeys: 4, base: 4.6, high: 12.5, way: [2.4, 3.4], ...gold }); m.pop(); m.push().move(12, 5.9, 0).turn(-90); gopuram(m, { w: 5, d: 4.4, storeys: 3, base: 1.2, high: 7.4, way: [.6, .8], ...gold }); m.pop() },
  solids(s, _, y) { const X = 9112, Z = 3297.5; for (const [a, b, c, d] of [[-23, -17, 23, -17], [23, -17, 23, 17], [23, 17, -23, 17], [-23, 17, -23, -17]]) s.addWall(X + a, Z + b, X + c, Z + d, y - 2, y + 2.2) } }
export const yard: Landmark = { id: 'secretariat-gate', name: 'Gate of the Secretariat', at: [AT[0] + FENCE.x - 1, AT[1] + GATE.z], r: 140, reach: 520, closeReach: 120,
  far() {},
  near(m, ctx) { build(m, false, (x, z) => ctx.ground.base(x, z)) }, close(m, ctx) { build(m, true, (x, z) => ctx.ground.base(x, z)) },
  solids(s, ctx) { const g = (x: number, z: number) => ctx.ground.base(x, z), X = AT[0] + FENCE.x, w = (x0: number, z0: number, x1: number, z1: number, h: number) => { const y = g((x0 + x1) / 2, (z0 + z1) / 2); s.addWall(x0, z0, x1, z1, y - 2, y + h) }; for (const [a, b] of runs()) for (let q = a; q < b - .1; q += 20) w(X, AT[1] + q, X, AT[1] + Math.min(b, q + 20), 5); const c = [AT[0] + GATE.x, AT[1] + GATE.z]; for (const e of [-1, 1]) { const a = c[1] + e * 9.2, b = c[1] + e * 14.6; w(c[0] + 3.4, a, c[0] + 3.4, b, 10); w(c[0] - 3.4, a, c[0] - 3.4, b, 10); w(c[0] - 3.4, a, c[0] + 3.4, a, 10) }
    for (const [x, z] of PAVILIONS) { const y = g(AT[0] + x, AT[1] + z); s.addCircle(AT[0] + x, AT[1] + z, 3.8, y - 1, y + 9) } for (const [x, z] of FOUNTAINS) { const y = g(AT[0] + x, AT[1] + z); s.addCircle(AT[0] + x, AT[1] + z, 7.7, y - 1, y + 1) } const x = AT[0] + CHAIN[0]; for (let q = CHAIN[1][0]; q < CHAIN[1][1]; q += 13.7) w(x, AT[1] + q, x, AT[1] + Math.min(q + 13.7, CHAIN[1][1]), 1) } }
/** The fence in stretches that follow the ground; between them the gate. */
export function runs(): P2[] { const [a, b] = FENCE.runs[0], [c, d] = FENCE.gate; return [[a, c], [d, b]] }
function build(m: Mesher, fine: boolean, g: (x: number, z: number) => number) {
  const O: P2 = [FENCE.x - 1, GATE.z], y0 = drop(g, O[0], O[1]), at = (x: number, z: number, h: number, f: () => void, y = drop(g, x, z)) => { m.push().move(x - O[0], y - y0, z - O[1]).turn(h - 180); f(); m.pop() }
  for (const [a, b] of runs()) { const P = posts(a, b); for (let i = 0; i + 1 < P.length; i++) at(FENCE.x, (P[i] + P[i + 1]) / 2, 90, () => fence(m, (P[i] - P[i + 1]) / 2, (P[i + 1] - P[i]) / 2, fine, false)); for (const p of P) at(FENCE.x, p, 90, () => lampPost(m, fine)) }
  at(GATE.x, GATE.z, 90, () => gate(m, fine)); at(FENCE.x, GATE.z, 90, () => leaves(m, FENCE.gate[1] - FENCE.gate[0], fine)); for (const [x, z] of PAVILIONS) at(x, z, 90, () => pavilion(m, fine)); if (!fine) for (const [x, z] of FOUNTAINS) at(x, z, 90, () => fountain(m, .3))
  // bollards and chains
  const [x, [a, b]] = CHAIN, n = Math.round((b - a) / 2.6); for (let i = 0; i <= n; i++) at(x, a + (b - a) * i / n, 90, () => { m.look({ col: 0xe9e8e4, rough: .6, age: .3 }); if (!fine) m.lathe(0, .1, 0, [[.17, 0], [.17, .12], [.09, .2], [.075, .8], [.1, .86], [.09, .95], [0, 1.05]], 7); else if (i < n) for (const h of [.8, .5]) for (let k = 0; k < 6; k++) { const L = (b - a) / n, f = (j: number): V3 => [-j / 6 * L, h - .22 * (1 - (j / 3 - 1) ** 2), 0]; m.bar(f(k), f(k + 1), .018, .018, 3) } })
}
function lampPost(m: Mesher, fine: boolean) { fence(m, 0, 0.001, fine, true) }
/** The two wings of the gate stand open. */
function leaves(m: Mesher, w: number, fine: boolean) { for (const s of [-1, 1]) { m.push().move(s * w / 2, 0, 0).turn(s > 0 ? 100 : 80).move(0, 0, 0); if (s > 0) fence(m, -w / 2 + .4, 0, fine, false); else fence(m, -w / 2 + .4, 0, fine, false); m.pop() } }
export const each: Landmark[] = [main, yard, temple]
export default main
