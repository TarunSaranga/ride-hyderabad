// Toli Masjid (Damri Masjid) in Karwan, built in 1671 by Musa Khan, chamberlain of Abdullah Qutb Shah: a front of five arches between two tall minarets, on a high platform with steps on three sides.
// Every height of the front was solved from one photo (docs/research/landmarks/toli-masjid.json). As in the kit: a wall faces -z, that is east once the whole is turned; +x is south.
import type { Landmark, Part } from '..'
import type { Solids } from '../../core/solids.ts'
import { BUCKET, PATTERN, type Mesher, type V3 } from '../../core/mesh.ts'
import { TEX } from '../../core/texindex.ts'
import { BULB, DEEP, arcade, bulb, coarse, finial, merlons, petals, smooth, type P } from '../qutb-tombs/kit.ts'

/** Middle of the hall, heading of its front, half of the width between the minarets' axes, half of the hall's depth. Ground 0, terrace, floor of the hall, roof. */
const AT: [number, number] = [5944.8, 7006.5], TURN = 93.5, L = 7.8, W = 7.6, YARD = 1.85, F = 3.05, ROOF = F + 7.4
/** Edges of the terrace: north, south, east, west. The steps lie within it. */
const N = -11.6, S = 11.8, E = -24, B = 13.2
const STUCCO = 0xd2bf9f, CREAM = 0xdccaa9, CARVED = 0x9c8767, GRANITE = 0xa8a091, SHAFT = 0xb5a78c, WHITE = 0xdedbd6, BASALT = 0x35373b, SOOT = 0x6f675a, GREEN = 0x1f5a4a
const stucco = (m: Mesher, col = STUCCO, age = 0.6) => m.look({ tex: TEX.plaster_old, col, rough: 0.92, age }), stone = (m: Mesher, col = GRANITE, age = 0.55) => m.look({ tex: TEX.plaster_stained, col, rough: 0.88, age })
/** Axes of the pilasters on one side of the middle, and the six small bulbs above them. */
const AXES = [1.4, 3.83, 6.18], KNOBS = [1.38, 3.75, 6.18], sides = [-1, 1] as const
/** The arches go straight up from the capitals for .7 m before they bend. */
const CAP = 2.23, SPRING = 2.92, RISE = 1.08
const curve = (t: number, rise: number) => rise * (0.72 * Math.sqrt(Math.max(0, 1 - t * t)) + 0.28 * (1 - Math.abs(t)))
const inside = (f: Part): Part => (m, c, y) => { m.push().turn(TURN); f(m, c, y); m.pop() }

/** The recesses in the terrace for the steps: middle along the edge, half their width, how far in. */
const STEPS = { e: [0, 2.0, 2.7], n: [-2.6, 1.7, 2.4], s: [-12.4, 1.7, 2.4] } as const
const terrace: Part = m => {
  const [ec, ew, ed] = STEPS.e, [nc, nw, nd] = STEPS.n, [sc, sw, sd] = STEPS.s, slab = (x0: number, x1: number, z0: number, z1: number) => { const x = (x0 + x1) / 2, z = (z0 + z1) / 2; m.look({ tex: TEX.stone_rubble, col: 0xa79e8e, rough: 0.95, bump: 0.6, age: 0.6 }).box(x, -2.5, z, x1 - x0, 2.42 + YARD, z1 - z0, 'bt'); m.look({ tex: TEX.footpath_tile, col: 0x8d8679, rough: 0.9, age: 0.7 }).box(x, YARD - 0.08, z, x1 - x0, 0.08, z1 - z0, 'b') }
  slab(N, ec - ew, E, E + ed); slab(ec + ew, S, E, E + ed); slab(N, S, E + ed, Math.min(nc - nw, sc - sw)); slab(N, S - sd, sc - sw, sc + sw); slab(N, S, sc + sw, nc - nw); slab(N + nd, S, nc - nw, nc + nw); slab(N, S, nc + nw, B)
  const n = 6, h = YARD / n; stone(m, 0xa39b8d, 0.8)
  for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, up = h * (i + 1); m.box(ec, -1, E + ed * t, 2 * ew, 1 + up - 0.001 * i, ed / n + 0.01, 'bs').box(N + nd * t, -1, nc, nd / n + 0.01, 1 + up, 2 * nw, 'b').box(S - sd * t, -1, sc, sd / n + 0.01, 1 + up, 2 * sw, 'b') }
  // a low wall of cut stones round the edge
  const wall = (x0: number, z0: number, x1: number, z1: number) => { const l = Math.hypot(x1 - x0, z1 - z0); stone(m, 0xb4a992, 0.6); m.box((x0 + x1) / 2, YARD, (z0 + z1) / 2, Math.abs(x1 - x0) + 0.34, 0.45, Math.abs(z1 - z0) + 0.34, 'b'); if (l > 40) stone(m) }
  wall(N + 0.17, E + 0.17, ec - ew - 0.5, E + 0.17); wall(ec + ew + 0.5, E + 0.17, S - 0.17, E + 0.17); wall(N + 0.17, E + 0.5, N + 0.17, nc - nw - 0.2); wall(N + 0.17, nc + nw + 0.2, N + 0.17, B - 0.17); wall(S - 0.17, E + 0.5, S - 0.17, sc - sw - 0.2); wall(S - 0.17, sc + sw + 0.2, S - 0.17, B - 0.17); wall(N + 0.5, B - 0.17, S - 0.5, B - 0.17)
  // the two posts of the gate with their stone balls
  for (const s of sides) { const x = ec + s * 2.3, z = E + 0.2; stone(m, 0xb9a98c, 0.5); m.box(x, 0, z, 0.62, 2.42, 0.5, 'b'); m.lathe(x, 2.42, z, [[0.2, 0], [0.2, 0.05], [0.1, 0.12], [0.09, 0.2], [0.2, 0.32], [0.2, 0.36], [0.13, 0.4], [0.235, 0.52], [0.26, 0.64], [0.235, 0.78], [0.13, 0.88], [0.04, 0.92], [0, 0.95]], 14) }
}
const yard: Part = m => {
  // the tank for the washing before the prayer lies where the map has a square of 7.5 m in the court. guess: its rim and its depth
  const z = -W - 4.6; stone(m, 0xc2bbad, 0.5); for (const s of sides) m.box(s * 3.2, YARD, z, 0.45, 0.5, 6.4, 'b').box(0, YARD, z + s * 3.0, 5.95, 0.5, 0.45, 'b'); m.look({ col: 0x2f4a48, rough: 0.12 }).box(0, YARD, z, 6, 0.34, 5.6, 'bs')
  // the grave of Musa Khan near the south-eastern corner
  stone(m, 0x9a938a, 0.6); m.box(8.2, YARD, -W - 11.5, 2.2, 0.35, 3.2, 'b').box(8.2, YARD + 0.35, -W - 11.5, 1.0, 0.4, 2.1, 'b').box(8.2, YARD + 0.75, -W - 11.5, 0.6, 0.25, 1.8, 'b')
  // the floor of the hall lies 1.2 m higher, its front edge set with blocks
  stone(m, 0xada598, 0.6); m.box(0, YARD - 0.1, -0.5, 2 * L + 3.4, F - YARD + 0.1, 2 * W + 2.4, 'b'); for (let i = 0; i < 4; i++) m.box(0, YARD, -W - 1.7 - 0.3 * (i + 0.5), 5, (F - YARD) * (1 - (i + 1) / 5), 0.31, 'bs')
  for (let i = -4; i <= 4; i++) if (i) m.box(i * 1.95, F, -W - 1.45, 0.85, 0.3, 0.4, 'b')
}
/** One field of the front: the wall with its arch, bands of stucco round it, two black roundels and a bud with scrolls. `c` middle, `b` half its width, `w` width of the opening. */
const field = (m: Mesher, c: number, b: number, w: number, fine: boolean) => {
  const sp = SPRING, rise = RISE, z = -W, seg = fine ? 14 : 5, at = (u: number, y: number, d: number): V3 => [-u, F + y, z + d]
  stucco(m); arcade(m, c - b, c + b, F, F + 5.2, z, 1, { w, spring: sp, rise, deep: 0.7 }, { seg, col: CREAM, age: 0.35, flat: !fine }); if (!fine) return
  const xs = Array.from({ length: seg + 1 }, (_, i) => -Math.cos(i / seg * Math.PI)), R = (k: number, f: number, d: number): V3 => at(c + xs[k] * w / 2 * f, sp + curve(xs[k], rise) * f + (1 - Math.abs(xs[k])) ** 4 * (f - 1) * 1.1, d)
  for (const [f, g, d, col] of [[1, 1.09, -0.05, CREAM], [1.09, 1.2, -0.11, CARVED], [1.2, 1.27, -0.07, STUCCO]] as const) { stucco(m, col, 0.5); for (let k = 0; k < seg; k++) m.quad(R(k, f, d), R(k + 1, f, d), R(k + 1, g, d), R(k, g, d)).quad(R(k, g, d), R(k + 1, g, d), R(k + 1, g, 0), R(k, g, 0)); for (const s of sides) m.box(-(c + s * w / 4 * (f + g)), F + CAP, z + d / 2, w / 2 * (g - f), sp - CAP, -d, 'bt') }
  stucco(m, 0x7d6b50, 0.5); for (let k = 0; k <= 26; k++) { const t = -Math.cos(k / 26 * Math.PI), f = 1.145, p = at(c + t * w / 2 * f, sp + curve(t, rise) * f, -0.13); m.box(p[0], p[1] - 0.035, p[2], 0.07, 0.07, 0.05, 's') }
  for (const s of sides) { stucco(m, CARVED, 0.5); const disc = (u: number, y: number, r: number, d: number, n = 12) => m.push().move(-u, F + y, z + d).tilt(-90).lathe(0, 0, 0, [[r, 0], [r * 0.93, 0.06], [0, 0.06]], n).pop()
    disc(c + s * b * 0.66, 4.42, 0.235, -0.01, 16); m.look({ col: BASALT, rough: 0.5 }); disc(c + s * b * 0.66, 4.42, 0.175, -0.03, 14)
    stucco(m, CARVED, 0.45); for (let i = 0; i < 7; i++) { const t = i / 6; disc(c + s * (0.2 + t * (b - 0.42)), 4.97 - 0.12 * Math.sin(t * 5.2) + 0.07 * t, 0.145 - 0.075 * t, 0.015, 7) } }
  stucco(m, 0x8a7657, 0.4); m.lathe(-c, F + 4.62, z - 0.02, [[0.05, 0], [0.12, 0.05], [0.09, 0.12], [0.16, 0.22], [0.165, 0.34], [0.1, 0.46], [0.02, 0.58]], 10)
}
const front = (fine: boolean): Part => m => {
  field(m, 0, 1.4, 2.05, fine); for (const s of sides) { field(m, s * 2.615, 1.215, 1.68, fine); field(m, s * 5.005, 1.175, 1.68, fine); stucco(m, SHAFT, 0.6); m.box(s * (L - 0.75), F, -W + 0.35, 1.75, 5.2, 0.7, 'bt') }
  stone(m, GRANITE, 0.5); m.box(0, F + 5.2, -W + 0.4, 2 * L, 2.3, 0.8, 'b'); if (!fine) return
  // granite pilasters from the capitals up to the eaves, each on a hanging bud
  for (const s of sides) for (const a of AXES) { const x = s * a, z = -W - 0.08; stone(m, 0xa29b8f, 0.45); m.box(x, F + 2.95, z, 0.24, 4.1, 0.2, ''); m.box(x, F + 2.75, z - 0.03, 0.36, 0.2, 0.26, '').box(x, F + 6.86, z - 0.05, 0.42, 0.16, 0.3, '').lathe(x, F + 2.36, z - 0.03, [[0, 0], [0.09, 0.1], [0.12, 0.26], [0.16, 0.39]], 8)
    // the piers below: painted white, with fluted capitals
    m.look({ tex: TEX.plaster_old, col: WHITE, rough: 0.8, age: 0.3 }); m.box(x, F, -W + 0.3, 0.7, 1.5, 0.86, 'b'); for (const [y, w, h] of [[1.43, 0.8, 0.12], [1.6, 0.86, 0.2], [1.86, 0.92, 0.2], [2.1, 0.98, 0.13]] as const) m.box(x, F + y, -W + 0.3, w, h, 0.86 + w - 0.7, '')
    for (let k = -3; k <= 3; k++) m.box(x + k * 0.12, F + 1.56, -W - 0.2, 0.05, 0.5, 0.06, 'b') }
  // the frieze: a ledge, a row of small balusters, black panels between brackets
  stone(m, 0xb3ac9d, 0.5); m.box(0, F + 5.2, -W - 0.06, 2 * L - 1.4, 0.16, 0.14, '').box(0, F + 5.52, -W - 0.05, 2 * L - 1.4, 0.1, 0.12, '')
  m.look({ col: BASALT, rough: 0.55 }); m.box(0, F + 5.84, -W - 0.02, 2 * L - 1.5, 0.2, 0.06, 's').box(0, F + 6.42, -W - 0.02, 2 * L - 1.5, 0.5, 0.06, 's'); for (let i = 0; i < 76; i++) m.box(-6.95 + i * 13.9 / 75, F + 5.86, -W - 0.07, 0.08, 0.16, 0.07, 's')
  for (const s of sides) for (const u of [0.47, 2.2, 3.03, 4.6, 5.4, 6.85]) { stucco(m, STUCCO, 0.6); const x = s * u, z = -W; m.box(x, F + 6.62, z - 0.14, 0.16, 0.2, 0.28, 's').box(x, F + 6.82, z - 0.24, 0.24, 0.24, 0.46, 's').lathe(x, F + 6.42, z - 0.14, [[0, 0], [0.06, 0.08], [0.08, 0.2]], 6) }
}
/** Slabs of the eaves, and over them the wall of pierced stone with its fifteen arches, a parapet of merlons, six slender bulbs. */
const crown = (fine: boolean): Part => m => {
  const y = F + 7.3, z = -W, l = L - 0.95; stone(m, 0x8f887b, 0.8); for (const [a, b, c, d] of [[-l, l, 0.86, -0.08]] as const) m.quad([b, y + d, z - c], [a, y + d, z - c], [a, y + 0.16, z], [b, y + 0.16, z]).quad([a, y + d - 0.09, z - c], [b, y + d - 0.09, z - c], [b, y - 0.02, z], [a, y - 0.02, z]).quad([b, y + d - 0.09, z - c], [a, y + d - 0.09, z - c], [a, y + d, z - c], [b, y + d, z - c])
  stone(m, 0x9d9688, 0.7); m.box(0, F + 7.42, z + 0.1, 2 * l, 0.2, 0.44, '')
  const y0 = F + 7.6, y1 = F + 9.32, n = 15, bay = 2 * l / n; stucco(m)
  arcade(m, -l, l, y0, y1, z, n, { w: 0.54, spring: 0.86, rise: 0.4, deep: 0.16 }, { seg: fine ? 8 : 2, col: STUCCO, age: 0.55, foot: y0, flat: !fine })
  if (fine) { m.push().turn(180); arcade(m, -l, l, y0, y1, -z - 0.17, n, { w: 0.54, spring: 0.86, rise: 0.4, deep: 0.16 }, { seg: 4, col: 0xb9a98c, age: 0.7, foot: y0, flat: true }); m.pop() } else { stucco(m, 0x6d6455, 0.7); m.quad([-l, y0, z + 0.14], [l, y0, z + 0.14], [l, y1, z + 0.14], [-l, y1, z + 0.14]) }
  m.look({ tex: PATTERN.mesh, pitch: fine ? 0.13 : 0.26, fill: 0.5, col: 0xc0ae8d, rough: 0.92 }, BUCKET.CUT); const e = l - bay; m.quad([e, y0, z + 0.09], [-e, y0, z + 0.09], [-e, y1 - 0.4, z + 0.09], [e, y1 - 0.4, z + 0.09])
  if (fine) { stucco(m, CARVED, 0.5); for (let i = 0; i <= n; i++) { const x = -l + i * bay; m.box(x, y0, z - 0.05, 0.13, y1 - y0, 0.12, 'bt'); m.box(x, y0 + 1.1, z - 0.07, 0.19, 0.1, 0.16, '').box(x, y1 - 0.18, z - 0.08, 0.2, 0.16, 0.2, '') }
    for (let i = 0; i < n; i++) { const x = -l + (i + 0.5) * bay; m.push().move(x, y1 - 0.24, z - 0.01).tilt(-90).lathe(0, 0, 0, [[0.08, 0], [0.05, 0.05], [0, 0.05]], 7).pop() } }
  stucco(m, STUCCO, 0.7); m.box(0, y1, z - 0.02, 2 * l, 0.12, 0.5, '').box(0, y1 + 0.12, z + 0.02, 2 * l, 0.1, 0.36, 'b')
  if (fine) { stucco(m, CARVED, 0.6); for (let i = 0; i < 40; i++) m.box(-l + (i + 0.5) * 2 * l / 40, y1 + 0.22, z - 0.02, 0.2, 0.17, 0.08, 'b'); stucco(m, STUCCO, 0.8); m.box(0, y1 + 0.38, z + 0.03, 2 * l, 0.09, 0.26, ''); stucco(m, 0x9b8c74, 0.8); merlons(m, l, y1 + 0.47, z + 0.03, 0.38, 0.58) } else { stucco(m, 0x9b8c74, 0.8); m.box(0, y1 + 0.2, z + 0.03, 2 * l, 0.55, 0.14, 'b') }
  for (const s of sides) for (const u of KNOBS) knob(m, s * u, y1 + 0.2, z + 0.02, 0.4, 1.32, fine)
}
/** A slender shaft with a ring of petals and a round bulb. */
const onion = (r: number, h: number): P[] => BULB.map(([a, b]) => [a * r, b / 1.35 * h])
const knob = (m: Mesher, x: number, y: number, z: number, r: number, h: number, fine: boolean) => {
  stucco(m, CARVED, 0.6); m.lathe(x, y, z, fine ? [[r * 0.8, 0], [r * 0.8, h * 0.08], [r * 0.68, h * 0.12], [r * 0.66, h * 0.72], [r * 0.82, h * 0.76], [r * 0.72, h * 0.82], [r * 0.9, h]] : [[r * 0.7, 0], [r * 0.9, h]], fine ? 10 : 5)
  if (fine) { stucco(m, STUCCO, 0.6); petals(m, 10, r * 0.78, r * 1.1, y + h * 0.84, y + h * 1.12, x, z) }
  stucco(m, SOOT, 0.9); m.lathe(x, y + h, z, fine ? smooth(onion(r, r * 2), 2) : onion(r, r * 2).filter((_, i) => i === 0 || i === 4 || i === 7 || i === 10), fine ? 14 : 5); if (fine) finial(m, x, y + h + r * 1.95, z, r * 0.62, 6)
}
/** An eight-sided gallery with a small arch on every side, a moulded foot and a crest of leaves. */
const gallery = (m: Mesher, x: number, z: number, y0: number, y1: number, y2: number, r: number, foot: number, fine: boolean) => {
  const Y = F + y0, H = y1 - y0, k = Math.cos(Math.PI / 8), half = r * Math.sin(Math.PI / 8)
  stucco(m, CARVED, 0.6); m.lathe(x, Y - foot, z, [[r * 0.72, 0], [r * 0.86, foot * 0.25], [r * 0.82, foot * 0.4], [r * 1.02, foot * 0.72], [r * 1.09, foot * 0.8], [r * 1.09, foot], [r * 0.9, foot]], fine ? 16 : 8)
  if (!fine) { stucco(m, 0xa8977a, 0.6); m.lathe(x, Y, z, [[r * 0.92, 0], [r * 0.92, H], [r * 1.12, H + 0.02], [r * 1.1, y2 - y0]], 8); return }
  petals(m, 16, r * 0.84, r * 1.05, Y - foot * 0.62, Y - foot * 0.22, x, z)
  for (let i = 0; i < 8; i++) { m.push().move(x, 0, z).turn(i * 45 + 22.5); arcade(m, -half * 0.94, half * 0.94, Y, Y + H, -r * k * 0.94, 1, { w: half * 1.2, spring: H * 0.44, rise: H * 0.27, deep: r * 0.22 }, { seg: 6, col: STUCCO, age: 0.55, back: DEEP, foot: Y + 0.02 }); stucco(m, CARVED, 0.5); m.box(-half * 0.98, Y, -r * k * 0.98, r * 0.13, H, r * 0.13, 'bt').box(-half * 0.98, Y + H * 0.5, -r * k * 0.98, r * 0.19, 0.09, r * 0.19, ''); m.pop() }
  stucco(m, 0xb09e80, 0.6); m.lathe(x, Y + H, z, [[r * 0.8, 0], [r * 1.12, 0.05], [r * 1.14, 0.16], [r * 1.02, 0.2], [r * 0.7, 0.2]], 16); stucco(m, 0xa08e70, 0.6); petals(m, 18, r * 1.03, r * 1.12, Y + H + 0.17, F + y2, x, z)
}
const minaret = (s: number, fine: boolean): Part => m => {
  const x = s * L, z = -W + 0.15, n = fine ? 16 : 8; stone(m, SHAFT, 0.5)
  if (!fine) {
    m.lathe(x, F, z, [[1, 0], [0.75, 1.45], [0.74, 6.2], [1.0, 6.8]], 8); stucco(m, 0xb8a685, 0.65); m.lathe(x, F, z, [[1.24, 7.1], [1.1, 7.6], [1.1, 10], [1.32, 10.1], [1.28, 10.56], [0.84, 11.2], [0.8, 12.1], [1.15, 13.0], [1.0, 13.1], [1.0, 14.9], [1.2, 15], [0.76, 15.4], [0.94, 16.2], [0.82, 16.25], [0.82, 17.75], [0.96, 17.9], [0.64, 18.1], [0.85, 19]], 8)
    stucco(m, SOOT, 0.95); m.lathe(x, F + 18.95, z, onion(0.96, 1.95).filter((_, i) => !(i % 2)), 8); m.look({ col: 0x3b3a38, rough: 0.6 }); m.lathe(x, F + 20.85, z, [[0.14, 0], [0, 1.15]], 4); return
  }
  m.lathe(x, F, z, fine ? [[1.0, 0], [1.0, 0.45], [0.94, 0.5], [0.98, 0.75], [0.94, 1.1], [0.86, 1.3], [0.84, 1.41], [0.76, 1.48], [0.74, 6.2]] : [[1.0, 0], [0.9, 1.2], [0.75, 1.45], [0.74, 6.2]], n)
  if (fine) { stone(m, 0x8d8474, 0.7); for (const y of [2.3, 3.15, 4.0, 4.85, 5.65]) m.lathe(x, F + y, z, [[0.752, 0], [0.752, 0.02]], n) }
  stucco(m, STUCCO, 0.6); m.lathe(x, F + 6.2, z, [[0.8, 0], [0.86, 0.1], [0.78, 0.22], [0.82, 0.38], [0.95, 0.5], [1.0, 0.62], [0.98, 0.7]], n); m.look({ col: BASALT, rough: 0.6 }); m.lathe(x, F + 6.9, z, [[1.04, 0], [1.16, 0.18]], n); stucco(m, STUCCO, 0.6); m.lathe(x, F + 7.08, z, [[1.18, 0], [1.3, 0.14], [1.32, 0.3], [1.24, 0.36], [1.24, 0.5], [1.0, 0.52]], n)
  gallery(m, x, z, 7.6, 10.0, 10.56, 1.2, 0.05, fine)
  stucco(m, SHAFT, 0.7); m.lathe(x, F + 10.1, z, [[0.98, 0], [0.9, 0.4], [0.94, 0.55], [0.86, 0.7], [0.88, 1.0], [0.8, 1.2], [0.86, 1.35], [0.8, 1.55], [0.8, 1.95]], n); if (fine) { stucco(m, CARVED, 0.6); petals(m, 18, 0.88, 0.99, F + 10.75, F + 11.2, x, z) }
  gallery(m, x, z, 13.1, 14.9, 15.35, 1.08, 1.15, fine)
  stucco(m, SHAFT, 0.7); m.lathe(x, F + 14.95, z, [[0.84, 0], [0.76, 0.3], [0.7, 0.5]], n)
  gallery(m, x, z, 16.2, 17.75, 18.1, 0.88, 0.85, fine)
  stucco(m, CARVED, 0.6); m.lathe(x, F + 17.8, z, [[0.7, 0], [0.62, 0.2], [0.72, 0.45], [0.66, 0.6], [0.8, 0.95], [0.84, 1.2]], n); if (fine) for (const [a, b, c, d] of [[0.62, 0.8, 18.2, 18.6], [0.7, 0.95, 18.55, 19.1]] as const) { stucco(m, STUCCO, 0.6); petals(m, 16, a, b, F + c, F + d, x, z) }
  stucco(m, SOOT, 0.95); m.lathe(x, F + 18.95, z, fine ? smooth(onion(0.96, 1.95), 3) : onion(0.96, 1.95).filter((_, i) => !(i % 2)), fine ? 24 : 8); m.look({ col: 0x3b3a38, rough: 0.6, metal: 0.3 }); m.lathe(x, F + 20.85, z, [[0.14, 0], [0.2, 0.12], [0.07, 0.24], [0.15, 0.38], [0.05, 0.5], [0.11, 0.62], [0.03, 0.76], [0, 1.15]], fine ? 8 : 4)
}
/** The outer hall with five arches, the inner one with three, the wall towards Mecca; behind the arches a grille of green iron. */
const hall: Part = m => {
  const z1 = -W + 5.4, back = W - 0.7, top = F + 6.6; stone(m, 0x8f887c, 0.5); m.box(0, F, 0, 2 * L, 0.02, 2 * W, 'bs')
  stucco(m, 0xb9ae98, 0.5); arcade(m, -L + 0.7, L - 0.7, F, top, z1, 3, { w: 3.3, spring: 2.5, rise: 2.2, deep: 0.9 }, { seg: 10, col: 0xc4b9a2, age: 0.4 })
  stucco(m, 0x9f9582, 0.5); m.quad([L - 0.7, F, back], [-L + 0.7, F, back], [-L + 0.7, top, back], [L - 0.7, top, back]); for (const s of sides) { const x = s * (L - 0.7); if (s > 0) m.quad([x, F, -W + 0.7], [x, F, back], [x, top, back], [x, top, -W + 0.7]); else m.quad([x, F, back], [x, F, -W + 0.7], [x, top, -W + 0.7], [x, top, back]) }
  stucco(m, 0x6a6255, 0.8); m.quad([-L + 0.7, top, -W + 0.7], [L - 0.7, top, -W + 0.7], [L - 0.7, top, back], [-L + 0.7, top, back]); m.look({ col: BASALT, rough: 0.6 }).box(0, F, back - 0.06, 2.2, 3.6, 0.12, 'bs')
  for (const [c, w] of [[0, 2.05], [2.615, 1.68], [-2.615, 1.68], [5.005, 1.68], [-5.005, 1.68]] as const) { const z = -W + 0.62
    m.look({ tex: PATTERN.mesh, pitch: 0.09, fill: 0.34, col: 0x2a3a36, rough: 0.7 }, BUCKET.CUT); const y = (t: number) => F + SPRING + curve(t, RISE), q = 8; m.quad([c + w / 2, F, z], [c - w / 2, F, z], [c - w / 2, F + SPRING, z], [c + w / 2, F + SPRING, z]); for (let k = 0; k < q; k++) { const a = 1 - 2 * k / q, b = 1 - 2 * (k + 1) / q; m.quad([c + a * w / 2, F + SPRING, z], [c + b * w / 2, F + SPRING, z], [c + b * w / 2, y(b), z], [c + a * w / 2, y(a), z]) }
    m.look({ col: GREEN, rough: 0.5 }); for (const u of [-0.48, 0, 0.48]) m.box(c + u * w, F, z - 0.03, 0.05, 2.3 + (u ? 0 : 1.6), 0.05, 'b'); for (const h of [0.12, 1.2, 1.32, 2.25, 3.0]) m.box(c, F + h, z - 0.03, w * (h > 2.6 ? 0.86 : 1), 0.05, 0.05, '') }
  // the board of the mosque's committee in the middle arch
  m.look({ col: 0x7cc3bf, rough: 0.5 }).box(0, F + 1.95, -W + 0.4, 1.5, 1.15, 0.05, ''); m.look({ col: 0xe9f1ee, rough: 0.5 }).box(0, F + 2.72, -W + 0.37, 0.9, 0.16, 0.02, 's').box(0, F + 2.46, -W + 0.37, 1.24, 0.07, 0.02, 's').box(0, F + 2.28, -W + 0.37, 1.0, 0.07, 0.02, 's')
}
/** Sides and back: nobody photographed them. guess: plain plaster in fields with blind arches as high as those of the front, the same eaves and merlons. */
const shell = (fine: boolean): Part => m => {
  const wall = (t: number, z: number, half: number, n: number) => { m.push().turn(t); if (fine) arcade(m, -half, half, F, F + 7.3, z, n, { w: 1.7, spring: 2.5, rise: 1.7, deep: 0.3 }, { seg: 8, back: 0xb0a288, foot: F + 0.5, col: 0xc6b697, age: 0.75 }); else { stucco(m, 0xbfae8f, 0.75); m.quad([half, F, z], [-half, F, z], [-half, F + 7.3, z], [half, F + 7.3, z]) }
    stone(m, 0x8f887b, 0.8); m.box(0, F + 7.25, z - 0.22, 2 * half + 0.6, 0.14, 0.6, ''); stucco(m, 0xb3a283, 0.8); m.box(0, F + 7.39, z + 0.15, 2 * half, 0.75, 0.3, 'b'); stucco(m, 0x9b8c74, 0.85); if (fine) merlons(m, half, F + 8.14, z + 0.15, 0.42, 0.6); m.pop() }
  wall(90, -L, W, 5); wall(270, -L, W, 5); wall(180, -W, L, 5); stucco(m, 0x9c917d, 0.9); m.box(0, F + 7.28, 0.2, 2 * L - 0.2, 0.12, 2 * W - 0.6, 'bs')
  // the bay of the prayer niche stands out to the west with a dome of its own, 9 m wide as on the map
  stucco(m, 0xc6b697, 0.75); m.box(0, F - 1.2, W + 1.95, 9.1, 8.2, 3.9, 'b'); stone(m, 0x8f887b, 0.8); m.box(0, F + 6.95, W + 2.0, 9.6, 0.14, 4.3, ''); if (fine) { stucco(m, 0x9b8c74, 0.85); m.push().turn(180); merlons(m, 4.5, F + 7.09, -W - 3.8, 0.42, 0.6); m.pop() }
  // three flat domes over the inner hall, the little dome behind them, two stouter bulbs on the corners of the back
  const cup = (x: number, z: number, r: number, y: number, h: number) => { stucco(m, 0xb3a283, 0.8); m.lathe(x, y, z, [[r * 1.05, 0], [r * 1.05, 0.4], [r, 0.45]], fine ? 24 : 8); stucco(m, 0x827868, 0.95); const p: P[] = Array.from({ length: fine ? 9 : 4 }, (_, i, ) => { const a = i / (fine ? 8 : 3) * Math.PI / 2; return [Math.cos(a) * r, 0.45 + Math.sin(a) * h] as P }); m.lathe(x, y, z, p, fine ? 24 : 8); if (fine) finial(m, x, y + 0.4 + h, z, 0.4, 6) }
  for (const x of [-4.7, 0, 4.7]) cup(x, 2.4, 2.15, F + 7.35, 1.35); cup(0, W + 1.9, 1.6, F + 7.05, 1.3); for (const s of sides) knob(m, s * (L - 0.35), F + 7.4, W - 0.4, 0.62, 2.1, fine)
}
const PIECES = [front(true), crown(true), minaret(-1, true), minaret(1, true), hall, shell(true), terrace, yard].map(inside)
const toli: Landmark = {
  id: 'toli-masjid', name: 'Toli Masjid', at: AT, r: 27, reach: 420,
  far(m, c, y) { inside((m, c, y) => { front(false)(m, c, y); stucco(m, DEEP, 0.9); m.box(0, F, -W + 0.75, 2 * L - 1.6, 4, 0.05, 'bs'); crown(false)(m, c, y); minaret(-1, false)(m, c, y); minaret(1, false)(m, c, y); shell(false)(m, c, y); stone(m, 0xb0a89a, 0.7); m.box((N + S) / 2, -2.5, (E + B) / 2, S - N, 2.5 + YARD, B - E, 'b').box(0, YARD, -0.5, 2 * L + 3.4, F - YARD, 2 * W + 2.4, 'b') })(m, c, y) },
  near: PIECES[0], parts: PIECES.slice(1),
  solids(s: Solids, _, y) {
    const a = TURN * Math.PI / 180, c = Math.cos(a), d = Math.sin(a), at = (u: number, v: number) => [AT[0] + u * c - v * d, AT[1] + u * d + v * c] as const, wall = (u0: number, v0: number, u1: number, v1: number, h: number) => { const p = at(u0, v0), q = at(u1, v1); s.addWall(p[0], p[1], q[0], q[1], y - 2, y + h) }
    wall(N, E, S, E, YARD + 0.45); wall(S, E, S, B, YARD + 0.45); wall(S, B, N, B, YARD + 0.45); wall(N, B, N, E, YARD + 0.45); wall(-L, -W, L, -W, ROOF); wall(L, -W, L, W, ROOF); wall(L, W, -L, W, ROOF); wall(-L, W, -L, -W, ROOF)
  },
}
export default toli
