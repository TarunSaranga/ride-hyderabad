// What stands in the divider and beside Pragathi Nagar Road: a gilded statue with a steel gallery on a painted terrace, two elephants, two large boards, the small house and the martyrs' board at the middle crossing, a shrine under a peepal,
// the carved arch before the lake, and the fences of corrugated sheet and chain-link from there to the causeway. Also the gilded Gandhi in the divider of Yellammabanda Road.
// Measured on Mapillary photos of 12 April 2026 (drive RPMHY1VSlULhTIsJAj6K3G) and 7 February 2021 (x59mk4jz7q32qfx8zebg1s), CC BY-SA 4.0, looked at only. Measures, sources and what is guessed: docs/research/landmarks/pragathi-nagar.json
import type { Landmark } from '../index.ts'
import { BUCKET, PATTERN, type Look, type Mesher, type V3 } from '../../core/mesh.ts'
import type { Ctx } from '../../core/types.ts'
import type { Solids } from '../../core/solids.ts'
import { TEX } from '../../core/texindex.ts'
import { words } from '../../build/letters.ts'
import plan from './plan.json' with { type: 'json' }

type P = readonly [number, number]
const GOLD: Look = { col: 0xa88a52, rough: .42, metal: .45, age: .35 }, STEEL: Look = { col: 0x6d757b, rough: .55, metal: .4, age: .5 }, SHINY: Look = { col: 0xb9bec1, rough: .3, metal: .8, age: .2 }, DARK: Look = { col: 0x3b3d42, rough: .6, metal: .3, age: .5 }, BLACK: Look = { tex: TEX.granite_clad, col: 0x25262a, rough: .4, age: .3 }
const CEMENT: Look = { tex: TEX.concrete, col: 0x9a958b, rough: .92, age: .7 }, paint = (col: number): Look => ({ tex: TEX.plaster_clean, col, rough: .8, age: .5 }), plain = (col: number): Look => ({ col, rough: .75, age: .35 })
const DISCS = [0x8e3b4e, 0x3f78ad, 0x4f9457, 0x6d4c86, 0xc98d2e, 0x3d8a92, 0xb5483a, 0xa9bb58]

/** Ellipsoid with half sizes a, b, c. */
function egg(m: Mesher, x: number, y: number, z: number, a: number, b: number, c: number, n = 10, k = 6) {
  const g: number[][] = []; for (let j = 0; j <= k; j++) { const t = Math.PI * j / k, s = Math.sin(t), h = Math.cos(t), row: number[] = []; for (let i = 0; i <= n; i++) { const w = i / n * Math.PI * 2, p = Math.cos(w) * s, q = Math.sin(w) * s; row.push(m.v(x + p * a, y + h * b, z + q * c, p / a, h / b, q / c, i / n * 6.28 * a, j / k * 3.14 * b)) } g.push(row) }
  for (let j = 0; j < k; j++) for (let i = 0; i < n; i++) { if (j) m.tri(g[j][i], g[j][i + 1], g[j + 1][i + 1]); if (j < k - 1) m.tri(g[j][i], g[j + 1][i + 1], g[j + 1][i]) }
}
/** The end of the garden in the divider: round in the north, straight sides, painted with half circles. From `z0` (tip) to `z1`, half as wide as `w`, `h` high. */
const tongue = (w: number, z0: number, z1: number, n: number): P[] => { const o: P[] = [[-w, z1]]; for (let i = 0; i <= n; i++) { const a = Math.PI * (1 - i / n); o.push([Math.cos(a) * w, z0 + w * 1.15 * (1 - Math.sin(a))]) } o.push([w, z1]); return o }
function terrace(m: Mesher, w: number, z0: number, z1: number, h: number, fine: boolean, discs = true) {
  const t = tongue(w, z0, z1, fine ? 14 : 6); m.look(paint(0xb9a9b4)).wall([...t].reverse(), -.4, h - .06, true); m.look(CEMENT).prism(t.map(([x, z]) => [x * 1.03, z] as const), h - .06, h); if (!fine || !discs) return
  // Half circles one beside the other round the wall, a small one in each.
  let s = .5, k = 0; for (let i = 0; i + 1 < t.length; i++) { const [a, b] = [t[i], t[i + 1]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], out = [u[1], -u[0]]
    for (; s < L; s += .86, k++) { const c = [a[0] + u[0] * s, a[1] + u[1] * s], R = Math.min(.4, h * .62, L > 1 ? .4 : .3); for (const [r, d, col] of [[R, .012, DISCS[k % 8]], [R * .55, .018, DISCS[(k * 3 + 2) % 8]]] as const) { m.look(paint(col)); const q = (v: number): V3 => [c[0] + out[0] * d - u[0] * Math.cos(v) * r, .04 + Math.sin(v) * r, c[1] + out[1] * d - u[1] * Math.cos(v) * r], o: V3 = [c[0] + out[0] * d, .04, c[1] + out[1] * d]
      for (let j = 0; j < 8; j += 2) m.quad(o, q((8 - j) / 8 * Math.PI), q((7 - j) / 8 * Math.PI), q((6 - j) / 8 * Math.PI)) } } s -= L }
}
/** A standing man `k` times 2.8 m high, feet at `y`, looking to -z: long shirt over a dhoti with the right arm raised, or (`gandhi`) bare legs, a shawl and a staff. */
function man(m: Mesher, y: number, k: number, gandhi: boolean, fine: boolean) {
  const n = fine ? 12 : 6, b = (a: V3, c: V3, r: number, q = r) => m.bar([a[0] * k, y + a[1] * k, a[2] * k], [c[0] * k, y + c[1] * k, c[2] * k], r * k, q * k, fine ? 8 : 4), L = (v: number, p: [number, number][], z = 0) => m.lathe(0, y + v * k, z * k, p.map(([r, h]) => [r * k, h * k] as const), n)
  m.look(GOLD); for (const s of [-1, 1]) { b([s * .17, 0, s * .1], [s * .15, 1.1, 0], gandhi ? .09 : .17, .17); if (fine) m.box(s * .17 * k, y, (s * .1 - .08) * k, .17 * k, .1 * k, .42 * k, '') }
  if (gandhi) { L(.72, [[.3, 0], [.33, .35], [.3, .62], [.31, .9], [.36, 1.2], [.3, 1.4], [.11, 1.52], [.1, 1.62]]) } else L(.12, [[.33, 0], [.36, .5], [.33, .9]])
  if (!gandhi) L(.92, [[.42, 0], [.4, .3], [.41, .75], [.44, 1.05], [.36, 1.24], [.14, 1.36], [.11, 1.44]])
  L(2.3, [[.08, 0], [.16, .1], [.19, .24], [.15, .4], [0, .5]], -.02)
  // Its right hand is at +x, for it looks to -z.
  if (gandhi) { b([.36, 1.98, 0], [.5, 1.55, -.12], .1, .08); b([.5, 1.55, -.12], [.46, 1.5, -.5], .08, .06); b([.46, 0, -.62], [.46, 2, -.5], .028, .028); b([-.36, 1.98, 0], [-.44, 1.5, -.05], .1, .08); b([-.44, 1.5, -.05], [-.36, 1.12, -.2], .08, .06) }
  else { b([.4, 2.02, 0], [.56, 2.5, -.12], .13, .11); b([.56, 2.5, -.12], [.6, 3.05, -.2], .1, .06); if (fine) m.box(.6 * k, y + 3.03 * k, -.2 * k, .12 * k, .24 * k, .06 * k, ''); b([-.4, 2.02, 0], [-.5, 1.5, .02], .13, .1); b([-.5, 1.5, .02], [-.46, 1.0, -.12], .1, .07) }
  if (!fine) return; m.look({ ...GOLD, col: 0x86693a }); for (let i = 0; i < 7; i++) { const a = -1.2 + i * .4; b([Math.sin(a) * .34, .12, -Math.cos(a) * .34], [Math.sin(a) * .3, gandhi ? .74 : .9, -Math.cos(a) * .34], .018, .018) } if (gandhi) b([-.3, 2.05, -.12], [.3, 1.2, -.3], .05, .05); else m.box(0, y + 1.0 * k, -.415 * k, .05 * k, 1 * k, .03 * k, '')
}
/** An elephant .95 m high at the back with a cloth over it, looking to -z. */
function elephant(m: Mesher, y: number, k: number, fine: boolean) {
  const n = fine ? 12 : 6, b = (a: V3, c: V3, r: number, q = r) => m.bar([a[0] * k, y + a[1] * k, a[2] * k], [c[0] * k, y + c[1] * k, c[2] * k], r * k, q * k, fine ? 8 : 4), e = (x: number, v: number, z: number, a: number, h: number, c: number) => egg(m, x * k, y + v * k, z * k, a * k, h * k, c * k, n, fine ? 7 : 4), skin: Look = { col: 0x34363b, rough: .6, age: .4 }
  m.look(skin); e(0, .62, .06, .27, .3, .47); e(0, .74, -.5, .19, .23, .2); for (const x of [-.15, .15]) for (const z of [-.24, .34]) b([x, 0, z], [x, .5, z], .095, .11)
  b([0, .68, -.62], [0, .4, -.78], .1, .075); b([0, .4, -.78], [0, .14, -.76], .075, .055); if (!fine) return
  b([0, .14, -.76], [0, .1, -.88], .055, .04); for (const s of [-1, 1]) e(s * .22, .74, -.42, .035, .2, .15); b([0, .7, .52], [0, .3, .58], .025, .015); m.look(plain(0xd9d2c0)); for (const s of [-1, 1]) b([s * .09, .56, -.66], [s * .13, .46, -.86], .025, .01)
  m.look({ tex: TEX.fabric, col: 0x8d8f90, rough: .95 }); e(0, .625, .06, .282, .312, .27); m.look(plain(0xb9a35a)); for (const s of [-1, 1]) b([s * .285, .5, -.16], [s * .285, .5, .28], .018, .018)
}
/** Bars along a line of points: posts and level rails up to `h`. */
function rail(m: Mesher, p: readonly V3[], h: number, rows: number, r = .022) { for (const q of p) m.bar(q, [q[0], q[1] + h, q[2]], r * 1.15, r * 1.15, 5); for (let i = 0; i + 1 < p.length; i++) for (let j = 1; j <= rows; j++) m.bar([p[i][0], p[i][1] + h * j / rows, p[i][2]], [p[i + 1][0], p[i + 1][1] + h * j / rows, p[i + 1][2]], r, r, 4) }
/** A large advertising board across the road on one steel column: 9.3 by 5 m, its lower edge 7.5 m over the lanes. The advertisements are made up. */
function hoarding(m: Mesher, z: number, y: number, fine: boolean, way: boolean) {
  m.look(DARK).box(0, y, z, .55, 14.2 - y, .55, 'b'); m.look(DARK).box(0, 7.5, z, 9.3, 5, .7, '')
  for (const s of [-1, 1]) { m.push().move(0, 0, z).turn(s < 0 ? 0 : 180).move(0, 0, -.36)      // each face is drawn as seen by who rides towards it; it looks to -z
    const q = (x: number, v: number, w: number, h: number, col: number, d = 0) => m.look({ col, rough: .5, age: .35, glow: .05 }).quad([x + w, v, -d], [x, v, -d], [x, v + h, -d], [x + w, v + h, -d])
    const base = way ? .9 : 0; q(-4.6, 7.55 + base, 9.2, 4.9 - base, s < 0 ? 0x5b3a40 : 0x1f5f86); if (way) q(-4.6, 7.55, 9.2, .84, 0x1f56a3, .01)
    if (s < 0) { q(-4.6, 8.45 + (way ? 0 : -.9), 4.2, way ? 4 : 4.9, 0xb9cfe0, .01); if (fine) { q(-3.9, 8.9, 2.5, 1.9, 0xf0ede4, .02); q(-3.5, 10.8, 1.7, .7, 0xe3ded2, .02); for (let i = 0; i < 4; i++) q(-3.7 + i * .58, 9.3, .36, .8, 0x40607a, .03) } } else if (fine) { q(-4.2, 8.8, 2.6, 2.9, 0xe9e4d6, .01); q(-4, 9.1, 2.2, 1.4, 0xd58a2f, .02) }
    if (fine) { m.push().turn(180); m.look(plain(0xf3f1ea)); if (s < 0) { words(m, '4 BHK', -4, 10.9, .03, .75, { d: .02 }); words(m, 'TRIPLEX VILLAS', -4, 9.9, .03, .36, { d: .02 }) } else { words(m, 'ADMISSIONS', -3.9, 10.8, .03, .7, { d: .02 }); words(m, 'OPEN', -3.9, 9.7, .03, .7, { d: .02 }) }
      if (way) { words(m, s < 0 ? 'HMT COLONY' : 'NIZAMPET', -3.8, 7.8, .04, .34, { d: .02 }); words(m, s < 0 ? 'JNTU' : 'BACHUPALLY', .4, 7.8, .04, .34, { d: .02 }); for (const x of [-4.2, .02]) { m.bar([x, 7.76, .05], [x, 8.05, .05], .03, .03, 4); m.bar([x, 8.18, .05], [x, 7.98, .05], .001, .11, 4) } } m.pop() } m.pop() }
  if (!fine) return; m.look(DARK); for (const s of [-1, 1]) for (const d of [-.15, .15]) { m.bar([s * .2, 14, z + d], [s * 2.6, 12.5, z + d], .045, .045, 4); m.bar([s * .2, 13.4, z + d], [s * 1.6, 12.5, z + d], .035, .035, 4) } for (let i = 0; i < 5; i++) for (const s of [-1, 1]) { const x = -4 + i * 2; m.bar([x, 12.5, z], [x, 12.75, z + s * 1.1], .022, .022, 4); m.box(x, 12.68, z + s * 1.15, .3, .1, .18, '') }
}
const flag = (m: Mesher, x: number, y: number, z: number, h: number, col: number) => { m.look(plain(0x6b4a3a)).bar([x, y, z], [x, y + h, z], .035, .028, 5); m.look({ tex: TEX.fabric, col, rough: .95 }); for (const s of [0, 1]) { const a: V3 = [x, y + h - .75, z], b: V3 = [x + .34, y + h - 1.05, z + .1], c: V3 = [x + .3, y + h - .35, z + .12], d: V3 = [x, y + h - .05, z]; if (s) m.quad(a, b, c, d); else m.quad(b, a, d, c) } }
/** Mast with four floodlights. */
const mast = (m: Mesher, x: number, y: number, z: number, h: number, fine: boolean) => { m.look(DARK).bar([x, y, z], [x, h, z], .15, .08, fine ? 8 : 4); m.box(x, h - .1, z, .9, .1, .9, ''); m.look({ col: 0xc9cdd0, rough: .4, glow: .6 }); for (const [a, b] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) m.box(x + a * .5, h - .42, z + b * .5, .34, .3, .34, '') }
/** A flat board on two posts, looking to -z. */
function board(m: Mesher, x: number, y: number, z: number, w: number, h: number, up: number, col: number, lines: readonly [string, number, number][], fine: boolean, turn = 0) {
  m.push().move(x, y, z).turn(turn); m.look(DARK); for (const s of [-1, 1]) m.box(s * w * .42, 0, .05, .06, up + h, .06, 'b'); m.look(plain(col)).box(0, up, 0, w, h, .05, ''); if (fine && lines.length) { m.push().turn(180); for (const [t, v, e] of lines) { m.look(plain(0xf4f2ea)); words(m, t, 0, up + v, .03, e, { mid: true, d: .01 }) } m.pop() } m.pop()
}

function statue(m: Mesher, fine: boolean) {
  const T = .9; terrace(m, 2, -3.7, 8.7, T, fine)
  // Plinth of grey granite between black slabs.
  m.look(BLACK).box(0, T, 0, 1.95, .16, 1.95); m.look({ tex: TEX.granite_clad, col: 0x77706a, rough: .6, age: .4 }).box(0, T + .16, 0, 1.25, 1.2, 1.25); if (fine) { m.look({ tex: TEX.granite_clad, col: 0xb6b7b4, rough: .5, age: .3 }); for (const x of [-1, 1]) for (const z of [-1, 1]) m.box(x * .55, T + .16, z * .55, .26, 1.2, .26, 'b'); m.look(CEMENT).box(0, T + .16, 0, 1.5, .14, 1.5) }
  m.look(BLACK).box(0, T + 1.36, 0, 1.75, .2, 1.75, ''); man(m, T + 1.56, .97, false, fine)
  // Gallery of steel behind it, where people climb to hang garlands, and its stair.
  const F = 3.8; m.look(STEEL).box(0, F - .12, 2.3, 3.1, .12, 1.5, ''); for (const x of [-1.45, 1.45]) for (const z of [1.65, 2.95]) m.box(x, T, z, .12, F - T - .12, .12, 'bt')
  if (fine) { rail(m, [[-.5, F, 3], [-1.5, F, 3], [-1.5, F, 1.6], [-.5, F, 1.6], [.5, F, 1.6], [1.5, F, 1.6], [1.5, F, 3]], 1, 4, .02); m.look(STEEL); const n = 12; for (let i = 0; i < n; i++) m.box(1, F - (i + 1) * (F - T) / (n + 1), 3.2 + i * .32, .9, .04, .3, ''); for (const x of [.52, 1.48]) { m.bar([x, F - .1, 3.05], [x, T, 7.1], .05, .05, 4); for (const h of [.35, .7, 1]) m.bar([x, F + h, 3.05], [x, T + h, 7.1], .02, .02, 4); for (let i = 0; i < 6; i++) { const t = i / 5, y = F + (T - F) * t, z = 3.05 + 4.05 * t; m.bar([x, y, z], [x, y + 1, z], .022, .022, 4) } } } else for (const x of [.52, 1.48]) m.look(STEEL).bar([x, F - .1, 3.05], [x, T, 7.1], .07, .07, 3)
  if (fine) { m.look(SHINY); const t = tongue(1.9, -3.55, 8.5, 9), p: V3[] = []; t.forEach(([x, z], i) => { const q = t[i + 1]; p.push([x, T, z]); if (q) { const L = Math.hypot(q[0] - x, q[1] - z), k = Math.round(L / 1.6); for (let j = 1; j < k; j++) p.push([x + (q[0] - x) * j / k, T, z + (q[1] - z) * j / k]) } }); rail(m, p, 1, 4)
    m.look(STEEL); for (let i = 0; i < 4; i++) m.box(0, T - (i + 1) * .2, 8.95 + i * .28, 1.3, .05, .28, '') }
  hoarding(m, 4.9, T, fine, true)
  // The elephant before the terrace, on a block covered with posters, rings of concrete and a flag beside it.
  m.look(CEMENT).box(.15, -.3, -5.4, 1.4, .88, 1.6); m.push().move(.15, 0, -5.4).turn(-32); elephant(m, .58, 1, fine); m.pop()
  if (fine) { for (let i = 0; i < 4; i++) for (const [s, c] of [[0, 0xd9b03a], [90, 0xc9552e], [180, 0xe0d9c4], [270, 0xd9b03a]] as const) { m.push().move(.15, 0, -5.4).turn(s); m.look(plain(i % 2 ? c : 0xe6e0cf)).box(-.51 + i * .34, .1, s % 180 ? -.705 : -.805, .3, .38, .01, ''); m.pop() }
    for (const [x, z] of [[-1.5, -5], [1.6, -4.9], [-1.2, -5.9]]) m.look(CEMENT).lathe(x, -.05, z, [[.36, 0], [.36, .16], [.26, .17], [.26, .3], [.14, .31], [.14, .4], [0, .4]], 12); flag(m, -1.2, .3, -5.9, 4.2, 0x8f2f33); flag(m, 1.6, .3, -4.9, 2.2, 0xd8452c) }
  // Across the opening, the tip of the northern garden: the second elephant, mast with flowers, a pole with a flag, a barricade, a large board.
  m.look(CEMENT).prism(tongue(1.6, 0, 3, 8).map(([x, z]) => [x, -z - 14.4] as const), -.3, .32); m.look(CEMENT).box(.3, .32, -17.4, 1.2, .3, 1.5); m.push().move(.3, 0, -17.4).turn(200); elephant(m, .62, 1.05, fine); m.pop()
  mast(m, -.9, 0, -19.6, 12.5, fine); board(m, .9, .6, -22.6, 2.1, 2.3, .5, 0xa8323a, [['JUNIOR COLLEGE', 1.8, .16], ['ADMISSIONS OPEN', 1.4, .15]], fine); if (!fine) return
  m.look(plain(0xd9a02a)); for (let i = 0; i < 26; i++) { const a = i * 2.4; m.box(-.9 + Math.cos(a) * .17, 1.6 + i * .16, -19.6 + Math.sin(a) * .17, .16, .22, .16, '') } flag(m, -1.3, 0, -18.6, 6.4, 0x4d6b2d)
  m.look(plain(0x2b2726)).box(-.5, .45, -15.1, 1.7, 1, .06, ''); m.look(plain(0xb5532e)); for (const y of [.42, 1.42]) m.box(-.5, y, -15.1, 1.76, .05, .08, ''); m.look(DARK); for (const x of [-1.3, .3]) for (const s of [-1, 1]) m.bar([x, .8, -15.1], [x, 0, -15.1 + s * .4], .025, .025, 4)
}

/** The middle crossing: a small house of black panels on the tip of the northern garden; south of the opening a ring with a mast (and a young peepal, planted by the pipeline) and the board of the martyrs. */
function corner(m: Mesher, fine: boolean) {
  m.look(CEMENT).box(0, -.3, -14, 3.9, .95, 14.4); m.look({ col: 0x26282c, rough: .35, metal: .3, age: .3 }).box(-.2, .65, -18.8, 2.4, 2.7, 2.6); m.look(plain(0xbfc3c4)).box(-.2, 3.35, -18.8, 2.7, .12, 2.9, '')
  m.look(paint(0xc9c2b2)).box(.6, .65, -15.9, 1.5, 1.9, 1.1); if (fine) { for (const [t, w] of [[0, 1.3], [90, 1.2], [270, 1.2]] as const) { m.push().move(-.2, .65, -18.8).turn(t); m.look(SHINY).box(0, 1.05, -1.32 + (t ? .1 : 0), w, 1.05, .04, ''); m.look({ col: 0x3f4d57, rough: .15, metal: .3 }).box(-w / 4, 1.1, -1.345 + (t ? .1 : 0), w / 2 - .06, .95, .02, ''); m.box(w / 4, 1.1, -1.345 + (t ? .1 : 0), w / 2 - .06, .95, .02, ''); m.pop() }
    m.look({ col: 0x9fb6c4, rough: .5, metal: .3 }); for (let i = 0; i < 4; i++) m.box(-1.75, .5 - i * .17, -18.1 + i * .27, .7, .05, .27, ''); rail(m, [[-2.1, .6, -18.4], [-2.1, 0, -17]], .9, 2, .02); m.look(plain(0x7a3f35)).box(.6, .7, -15.34, .7, 1.6, .03, ''); m.look({ tex: TEX.corrugated, col: 0x8a9096, rough: .6 }).box(.6, 2.55, -15.9, 1.8, .06, 1.4, '') }
  terrace(m, 2.1, 2, 14.4, .55, fine); const n = fine ? 20 : 8; m.look(CEMENT).lathe(0, .3, 4.2, [[1.3, 0], [1.3, .75], [1.12, .75], [1.12, .6], [0, .6]], n)
  if (fine) for (let i = 0; i < 14; i++) { m.push().move(0, .62, 4.2).turn(i * 360 / 14); m.look(plain(i % 4 === 1 ? 0xe3dccb : i % 4 === 3 ? 0xc95f2e : 0xdfb42f)).box(0, 0, -1.31, .5, .36, .012, ''); m.pop() }
  mast(m, .5, .9, 4.6, 12, fine); board(m, 0, .55, 9.6, 2.4, 2.3, .55, 0x25569b, [['TELANGANA', 1.7, .21], ['MARTYRS', 1.25, .21], ['MEMORIAL', .8, .21]], fine); if (!fine) return
  board(m, -1.2, .55, 8.2, .8, 1, .5, 0xe2dccb, [], fine, 12); board(m, 1.25, .55, 8, .7, .9, .5, 0xc9552e, [], fine, -14); m.look(BLACK).box(0, .55, 8.8, 1, .5, .7); m.look(plain(0xd9d4c6)).box(0, 1.05, 8.8, .5, 1, .3)
  m.look(plain(0x2c4f8f)).box(-.3, .4, 1.1, 1.7, .95, .06, ''); m.look(plain(0xe6e2d6)).box(-.3, .75, 1.06, 1.5, .28, .02, ''); m.look(DARK); for (const x of [-1.1, .5]) for (const s of [-1, 1]) m.bar([x, .8, 1.1], [x, 0, 1.1 + s * .4], .025, .025, 4)
}

/** A gilded bust on a white and blue plinth under a peepal, and further north the bare column of a board. */
function shrine(m: Mesher, fine: boolean) {
  terrace(m, 2.1, -1.6, 6.5, .5, fine); m.look(paint(0xe6e4dc)).box(-.2, .5, .7, 1.5, .25, 1.5); m.look(paint(0x4f8fc0)).box(-.2, .75, .7, 1.1, .9, 1.1); m.look(paint(0xeeece4)).box(-.2, 1.65, .7, 1.35, .14, 1.35, ''); const n = fine ? 12 : 6
  m.look(GOLD).lathe(-.2, 1.79, .7, [[.3, 0], [.34, .16], [.26, .36], [.09, .46], [.08, .54]], n); m.lathe(-.2, 2.3, .68, [[.06, 0], [.13, .08], [.15, .2], [.12, .33], [0, .41]], n); m.look(CEMENT).box(.1, -.3, -26, .9, 9.1, .9)
  if (!fine) return; for (const s of [0, 90, 180, 270]) { m.push().move(-.2, .75, .7).turn(s); m.look(paint(0xeeece4)).box(0, .16, -.555, .76, .58, .02, ''); m.pop() } m.look(plain(0xf1efe8)); m.push().move(1.1, .5, 1).turn(-12).tilt(-8).box(0, 0, 0, .9, 1.3, .04, ''); m.pop(); m.look(plain(0xd98a1f)); for (let i = 0; i < 9; i++) { const a = -1.3 + i * .325; m.box(-.2 + Math.sin(a) * .27, 1.99 - Math.cos(a) * .12, .7 - Math.cos(a) * .3, .07, .07, .07, '') }
}

// --- the arch
const ARCH = { at: [1506.4, -8295] as [number, number], turn: 4.5, in: 8.85, out: 10.65, w: .85, under: 6.4 }
const stone: Look = { tex: TEX.concrete, col: 0x6f7d72, rough: .9, age: .7 }, deep: Look = { tex: TEX.concrete, col: 0x56635a, rough: .92, age: .7 }, light: Look = { tex: TEX.concrete, col: 0x829085, rough: .9, age: .6 }
function arch(m: Mesher, ctx: Ctx, y: number, fine: boolean) {
  const { w, under: U } = ARCH, B = ARCH.out + .62, D = .8; m.push().turn(ARCH.turn)
  for (const s of [-1, 1]) for (const x of [s * ARCH.in, s * ARCH.out]) { m.look(stone).box(x, -1.2, 0, w * 1.32, 2.1, w * 1.32); m.box(x, .9, 0, w, U - .9, w, 'tb'); if (!fine) continue
    // Bands, sunk panels and a capital in three steps.
    for (const [v, h, f] of [[.9, .14, 1.22], [1.04, .1, 1.1], [2.55, .12, 1.14], [2.8, .12, 1.14], [4.3, .12, 1.14], [4.55, .12, 1.14], [5.55, .14, 1.16], [5.8, .16, 1.28], [5.96, .2, 1.42], [6.16, .24, 1.26]]) m.look(light).box(x, v, 0, w * f, h, w * f, '')
    for (const [v, h] of [[1.3, 1.1], [3.05, 1.1], [4.8, .62]]) for (let k = 0; k < 4; k++) { m.push().move(x, v, 0).turn(k * 90); m.look(deep).box(0, 0, -w / 2 - .005, w * .62, h, .03, ''); m.look(light).box(0, h * .12, -w / 2 - .02, w * .34, h * .62, .05, ''); m.bar([0, h * .74, -w / 2 - .02], [0, h * .92, -w / 2 - .02], w * .17, .01, 6); m.pop() } m.look(deep); for (let k = 0; k < 4; k++) { m.push().move(x, .1, 0).turn(k * 90); m.box(0, 0, -w * .66 - .005, w * .8, .6, .03, ''); m.pop() } }
  // Beam with a carved band and mouldings.
  m.look(stone).box(0, U, 0, B * 2, 1.3, D, ''); m.look(light); for (const [v, h, d] of [[U, .14, .16], [U + .3, .06, .08], [U + 1.05, .08, .12], [U + 1.2, .12, .28]]) m.box(0, v, 0, B * 2 + d, h, D + d, '')
  if (fine) for (const s of [-1, 1]) for (let i = 0; i < 38; i++) { const x = -B + .4 + i * (2 * B - .8) / 37; m.look(i % 2 ? light : deep).box(x, U + .42, s * (D / 2 + .02), .34, .56, .06, ''); if (i % 2) m.look(deep).bar([x, U + .5, s * (D / 2 + .05)], [x, U + .9, s * (D / 2 + .05)], .11, .03, 5) }
  // Lotus buds that hang below it.
  if (fine) { m.look(deep); const n = 30, X = ARCH.in - w / 2 - .3; for (let i = 0; i < n; i++) m.lathe(-X + i * 2 * X / (n - 1), U - .34, 0, [[0, 0], [.07, .1], [.12, .2], [.05, .29], [.07, .34]], 6) }
  // Balustrade between the inner columns, with openings, and blocks at both ends of it.
  const T = U + 1.3, H = 1, X = ARCH.in - .5; m.look(stone).box(0, T, 0, X * 2, .16, .5); m.look(light).box(0, T + H - .24, 0, X * 2 + .1, .24, .6, ''); for (const s of [-1, 1]) { m.look(stone).box(s * ARCH.in, T, 0, 1.15, .95, .8); m.look(light).box(s * ARCH.in, T + .95, 0, 1.35, .14, 1, ''); m.look(stone).bar([s * ARCH.in, T + 1.09, 0], [s * ARCH.in, T + 1.5, 0], .4, .04, fine ? 8 : 4); m.box(s * ARCH.out, T, 0, 1, .3, .8) }
  const n = fine ? 26 : 9; for (let i = 0; i <= n; i++) { const x = -X + .15 + i * (2 * X - .3) / n; if (fine) { m.look(i % 2 ? light : stone).lathe(x, T + .16, 0, [[.13, 0], [.16, .1], [.09, .3], [.16, .5], [.17, .6]], 6); m.look(light).lathe(x, T + H, 0, [[.1, 0], [.11, .08], [0, .24]], 5) } else m.look(stone).box(x, T + .16, 0, .24, .6, .24, 'tb') }
  // Curled brackets outward from the outer columns, like the makaras of old gateways.
  for (const s of [-1, 1]) { m.look(light); const p: V3[] = [[s * (ARCH.out + w / 2), 4.6, 0], [s * (ARCH.out + .85), 5, 0], [s * (ARCH.out + 1.35), 5.6, 0], [s * (ARCH.out + 1.4), 6.3, 0], [s * (ARCH.out + 1.05), 6.75, 0]]; for (let i = 0; i < 4; i++) m.bar(p[i], p[i + 1], .2 - i * .025, .18 - i * .025, fine ? 8 : 4); if (fine) { egg(m, s * (ARCH.out + 1.45), 7.0, 0, .24, .2, .16); m.bar([s * (ARCH.out + 1.6), 7.05, 0], [s * (ARCH.out + 1.85), 7.35, 0], .1, .02, 6); egg(m, s * (ARCH.out + .9), 5.5, 0, .28, .28, .14) } }
  if (fine) {      // creepers over the eastern pair, mostly dry in April
    // Leaves as small loose faces, thickest on top where the shoots have climbed.
    let r = 7; const R = () => (r = (r * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 420; i++) { const top = i % 5 < 2, h = top ? 7.1 + R() * 1.7 : 2 + R() * 5.4, x = ARCH.out + (R() - .5) * (top ? 2.6 : 1.25) + (top ? .1 : 0), z = (R() - .5) * (top ? 1.7 : 1.35), e = .1 + R() * .16, a = R() * 6.28, t = (R() - .5) * 1.6, u: V3 = [Math.cos(a) * e, t * e * .5, Math.sin(a) * e], v: V3 = [-Math.sin(a) * e * t, e, Math.cos(a) * e * t], q = (i: number, j: number): V3 => [x + u[0] * i + v[0] * j, h + u[1] * i + v[1] * j, z + u[2] * i + v[2] * j]
      m.look({ col: [0x4a5a30, 0x5f6336, 0x75613f, 0x3d4b2a, 0x6d5a3c][i % 5], rough: 1, age: .6 }); m.quad(q(-1, 0), q(0, -1), q(1, 0), q(0, 1)); m.quad(q(0, 1), q(1, 0), q(0, -1), q(-1, 0)) }
    m.look({ col: 0x5b4c3b, rough: 1 }); for (let i = 0; i < 26; i++) { const x = ARCH.out + (R() - .5) * 1.1, z = (R() - .5) * 1.1; m.bar([x, .2 + R(), z], [x + (R() - .5) * .8, 5 + R() * 4, z + (R() - .5) * .5], .03, .012, 4) }
    for (const s of [-1, 1]) { m.push().move(s * ARCH.in, 0, s < 0 ? w * .72 : -w * .72).turn(s < 0 ? 180 : 0); m.look(plain(0x1f4f9c)).box(0, 1.7, 0, 1, 1.3, .04, ''); m.push().turn(180); m.look(plain(0xf2f0ea)); words(m, 'POLICE', 0, 2.65, .025, .16, { mid: true, d: .01 }); words(m, 'DIAL 100', 0, 2.3, .025, .13, { mid: true, d: .01 }); m.pop(); m.look(plain(0xc9b8a0)).box(0, .95, .0, .7, .6, .03, ''); m.pop() } }
  m.pop()
}

// --- the fences
interface Fence { kind: string; high: number; side: number; line: number[][] }
const FENCES = plan.fences as Fence[]
function fence(m: Mesher, ctx: Ctx, y: number, at: P, F: Fence, near: boolean) {
  const rows: { p: P; s: number }[] = [], step = near ? 2.5 : 15; let s = 0
  F.line.forEach((b, i) => { if (!i) { rows.push({ p: [b[0], b[1]], s: 0 }); return } const a = F.line[i - 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]), k = Math.max(1, Math.round(L / step)); for (let j = 1; j <= k; j++) rows.push({ p: [a[0] + (b[0] - a[0]) * j / k, a[1] + (b[1] - a[1]) * j / k], s: s + L * j / k }); s += L })
  const q = (r: { p: P }, h: number, o = 0): V3 => [r.p[0] - at[0] + o, ctx.ground.base(r.p[0], r.p[1]) - y + h, r.p[1] - at[1]], sheet = F.kind === 'sheet'
  for (let i = 0; i + 1 < rows.length; i++) { const a = rows[i], b = rows[i + 1], lean = sheet && near ? ((i * 7) % 5 - 2) * .02 : 0, top = F.high + (sheet && near ? ((i * 5) % 4) * .05 : 0)
    if (sheet) { m.look({ tex: TEX.corrugated, col: [0x9ba2a5, 0xa7adae, 0x8f979b, 0xa39f98][i % 4], rough: .55, metal: .3, age: .7 }); m.quad(q(a, 0), q(b, 0), q(b, top, lean), q(a, top, lean), a.s, 0, b.s, top); m.quad(q(b, 0), q(a, 0), q(a, top, lean), q(b, top, lean), b.s, 0, a.s, top) }
    else { m.look({ tex: PATTERN.chain, pitch: .09, fill: .17, col: 0x8f9593, rough: .6 }, BUCKET.CUT); m.quad(q(a, .05), q(b, .05), q(b, F.high), q(a, F.high), a.s, 0, b.s, F.high) } }
  if (!near) return; m.look({ col: sheet ? 0x5d5348 : 0x8a8f8d, rough: .7, metal: sheet ? 0 : .4, age: .6 }); rows.forEach((r, i) => m.bar(q(r, -.4, sheet ? F.side * .06 : 0), q(r, F.high + (sheet ? -.1 : .12), sheet ? F.side * .06 : 0), sheet ? .04 : .03, sheet ? .04 : .03, 5)); if (!sheet) for (let i = 0; i + 1 < rows.length; i++) for (const h of [.5, .98]) m.bar(q(rows[i], F.high * h), q(rows[i + 1], F.high * h), .012, .012, 3)
}
const middle = (l: Fence[]): [number, number] => { const x = l.flatMap(f => f.line.map(p => p[0])), z = l.flatMap(f => f.line.map(p => p[1])); return [(Math.min(...x) + Math.max(...x)) / 2, (Math.min(...z) + Math.max(...z)) / 2] }
/** Fences of one side between z0 and z1 as one place. */
function fences(id: string, name: string, side: number, z0: number, z1: number): Landmark {
  const list = FENCES.filter(f => { const z = f.line[f.line.length >> 1][1]; return f.side === side && z >= z0 && z < z1 }), at = middle(list), r = Math.max(...list.flatMap(f => f.line.map(p => Math.hypot(p[0] - at[0], p[1] - at[1])))) + 1, go = (near: boolean) => (m: Mesher, c: Ctx, y: number) => { for (const f of list) fence(m, c, y, at, f, near) }
  return { id, name, at, r, reach: 150, far: go(false), near: go(true), solids: (s, c) => { for (const f of list) for (let i = 0; i + 1 < f.line.length; i++) { const [a, b] = [f.line[i], f.line[i + 1]], g = c.ground.base((a[0] + b[0]) / 2, (a[1] + b[1]) / 2); s.addWall(a[0], a[1], b[0], b[1], g - 1, g + f.high) } } }
}

// --- places. The ground under each part is the divider's own; what stands far from `at` stands on a road that rises less than a hand's breadth.
const wall = (s: Solids, at: P, turn: number, x: number, z: number, w: number, d: number, lo: number, hi: number) => { const a = turn * Math.PI / 180, p = [[x - w, z - d], [x + w, z - d], [x + w, z + d], [x - w, z + d]].map(([u, v]) => [at[0] + u * Math.cos(a) - v * Math.sin(a), at[1] + u * Math.sin(a) + v * Math.cos(a)]); p.forEach((q, i) => { const r = p[(i + 1) % 4]; s.addWall(q[0], q[1], r[0], r[1], lo, hi) }) }
/** `blocks`: middle, half width, half depth, height of what cannot be ridden through. */
const place = (id: string, name: string, at: [number, number], turn: number, r: number, f: (m: Mesher, fine: boolean) => void, blocks: readonly [number, number, number, number, number][]): Landmark => ({ id, name, at, r, reach: 200, far: m => { m.push().turn(turn); f(m, false); m.pop() }, near: m => { m.push().turn(turn); f(m, true); m.pop() }, solids: (s, _, y) => { for (const [x, z, w, d, h] of blocks) wall(s, at, turn, x, z, w, d, y - 1, y + h) } })
const gandhi = (m: Mesher, fine: boolean) => { m.look(paint(0xe9e4d4)).box(0, -.4, 0, 1, .8, 1.5); m.look({ tex: TEX.granite_clad, col: 0x6d3b34, rough: .5, age: .3 }).box(0, .4, 0, .85, 1.5, .85); m.look(paint(0xeeece4)).box(0, 1.9, 0, 1, .14, 1, ''); man(m, 2.04, .72, true, fine) }
export const each: Landmark[] = [
  place('pragathi-statue', 'Statue and elephants, Pragathi Nagar Road', [1413.5, -9163], 1.4, 25, statue, [[0, 2.5, 2, 6.1, 2], [0, -2, 1.3, 1.5, 2], [.15, -5.4, .7, .8, 1.6], [.2, -17.6, 1.1, 1.4, 1.6], [-.9, -19.6, .2, .2, 8]]),
  place('pragathi-corner', 'Martyrs\' memorial, Pragathi Nagar Road', [1411.2, -8925], .7, 23, corner, [[0, -18.2, 1.8, 2.8, 3], [0, -14, 1.95, 7.2, .8], [0, 8.6, 2.1, 5.4, 1.6], [0, 3.6, 1.2, 1.3, 1.6]]),
  place('pragathi-shrine', 'Shrine under the peepal, Pragathi Nagar Road', [1408.1, -8680], .5, 28, shrine, [[0, 3.2, 2.1, 3.2, 1.6], [0, -.7, 1.3, .8, 1.6], [.1, -26, .45, .45, 9]]),
  place('pragathi-hoarding', 'Board at the crossing of Pragathi Nagar', [1408, -8557], 1, 6, (m, fine) => hoarding(m, 0, -.3, fine, false), [[0, 0, .3, .3, 8]]),
  { id: 'pragathi-arch', name: 'Carved arch, Pragathi Nagar', at: ARCH.at, r: 13.5, reach: 260, far: (m, c, y) => arch(m, c, y, false), near: (m, c, y) => arch(m, c, y, true), solids: (s, _, y) => { for (const x of [-ARCH.out, -ARCH.in, ARCH.in, ARCH.out]) wall(s, ARCH.at, ARCH.turn, x, 0, .56, .56, y - 1, y + ARCH.under) } },
  fences('pragathi-fence-east', 'Fences beside Pragathi Nagar Road, east', 1, -8300, -7900), fences('pragathi-fence-west', 'Fences beside Pragathi Nagar Road, west', -1, -8300, -7900), fences('pragathi-fence-bund', 'Fence on the bund of Nizam Talab', -1, -8500, -8300),
  place('yellammabanda-gandhi', 'Gandhi statue, Yellammabanda Road', [2536.1, -8041.2], 337, 3, gandhi, [[0, 0, .5, .5, 3]]),
]
export default each[0]
