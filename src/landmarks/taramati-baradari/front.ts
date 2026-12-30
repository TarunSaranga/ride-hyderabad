// The front of the tourism office's house on Gandipet Road below the pavilion: a fence of white posts, the gate with its guard room and dairy stall, a row of white steel arches, the restaurant with
// pointed arches, and the long cream wall further west. Measured on Mapillary photos (docs/research/landmarks/taramati-baradari.json).
import type { Landmark, Part } from '..'
import type { Mesher, V3 } from '../../core/mesh.ts'
import type { Ctx } from '../../core/types.ts'
import { TEX } from '../../core/texindex.ts'
import { words } from '../../build/letters.ts'
import { arcade } from '../qutb-tombs/kit.ts'
import { parapet } from './hill.ts'

type P = [number, number]
const CREAM = 0xe2d3ae, WHITE = 0xe4e2d8, BROWN = 0x5c3a28
const plaster = (m: Mesher, col = CREAM, age = .4) => m.look({ tex: TEX.plaster_stained, col, rough: .9, age })
const paint = (m: Mesher, col: number, age = .3) => m.look({ col, rough: .5, metal: .15, age })
/** The line of the fence, 6.5 m outside the southern kerb. */
export const FENCE: P[] = [[-519, 6790.5], [-513.8, 6789.9], [-501.8, 6788.5], [-489.9, 6787.2], [-478.6, 6786.4], [-466.6, 6785.9], [-454.6, 6785.5], [-442.6, 6785.2], [-431, 6785.4]], EAST: P[] = [[-401, 6786.4], [-395.4, 6786.5], [-383.3, 6786.9], [-371.3, 6787.2], [-359.3, 6787.5], [-347.3, 6787.8], [-341, 6788]]
/** The cream wall, from its eastern to its western end. */
export const WALL: P[] = [[-521, 6791], [-525.8, 6790.4], [-537.8, 6791.8], [-549.8, 6793.1], [-561.8, 6794.5], [-573.2, 6795.8]]
const HEAD = -41

type Put = (x: number, z: number) => V3
const local = (at: P, c: Ctx, y: number): Put => (x, z) => [x - at[0], c.ground.base(x, z) - y, z - at[1]]
const steps = (l: P[], d: number): P[] => { const o: P[] = []; let rest = 0; for (let i = 0; i + 1 < l.length; i++) { const [a, b] = [l[i], l[i + 1]], L = Math.hypot(b[0] - a[0], b[1] - a[1]); let s = rest; for (; s < L; s += d) o.push([a[0] + (b[0] - a[0]) * s / L, a[1] + (b[1] - a[1]) * s / L]); rest = s - L } o.push(l[l.length - 1]); return o }
const up = (v: V3, y: number): V3 => [v[0], v[1] + y, v[2]]

/** White concrete posts a metre apart, a thick one with a cap every fifth, three rods between them. */
export function fence(m: Mesher, put: Put, l: P[], fine: boolean) {
  const q = steps(l, fine ? 1 : 10).map(p => put(...p)); if (!fine) { paint(m, WHITE, .5); for (let i = 1; i < q.length; i++) for (const y of [.5, 1.2]) m.bar(up(q[i - 1], y), up(q[i], y), .05, .05, 3); return }
  q.forEach((p, i) => { plaster(m, WHITE, .6); if (i % 5) m.box(p[0], p[1] - .1, p[2], .1, 1.5, .1); else { m.box(p[0], p[1] - .1, p[2], .3, 1.65, .3); m.box(p[0], p[1] + 1.55, p[2], .4, .09, .4, '').box(p[0], p[1] + 1.64, p[2], .22, .08, .22) }
    if (i) { paint(m, 0xb9b8b0, .6); for (const y of [.35, .8, 1.25]) m.bar(up(q[i - 1], y), up(p, y), .016, .016, 3) } })
}
/** The steel hoops before the restaurant: pointed white arches with rods across their heads, and a flat roof band behind them. */
export function hoops(m: Mesher, put: Put, fine: boolean) {
  const seg = fine ? 9 : 3, w = 1.72; for (let i = 0; i < 8; i++) { const x = -451 - i * 4, p = put(x, 6794.5), top = 4.5, sp = 2.5, f = (t: number): V3 => { const a = Math.abs(t), y = sp + (top - sp) * (.72 * Math.sqrt(1 - a * a) + .28 * (1 - a)); return [p[0] + t * w, p[1] + y, p[2]] }; paint(m, WHITE)
    for (const s of [-1, 1]) m.bar([p[0] + s * w, p[1], p[2]], [p[0] + s * w, p[1] + sp, p[2]], .06, .06, fine ? 6 : 3); for (let k = 0; k < 2 * seg; k++) m.bar(f(-1 + k / seg), f(-1 + (k + 1) / seg), .06, .06, fine ? 6 : 3)
    if (fine) for (let y = 2.5; y < 4.3; y += .28) { const r = (y - sp) / (top - sp); let t = 1; while (t > 0 && .72 * Math.sqrt(1 - t * t) + .28 * (1 - t) < r) t -= .02; m.bar([p[0] - t * w, p[1] + y, p[2]], [p[0] + t * w, p[1] + y, p[2]], .022, .022, 4) } }
  const a = put(-449, 6799), b = put(-483, 6799), y = Math.max(a[1], b[1]) + 3.1; plaster(m, 0xd9c9a4); m.box((a[0] + b[0]) / 2, y, a[2], 34, .55, 5, ''); if (fine) for (let i = 0; i <= 8; i++) for (const z of [-2.2, 2.2]) m.box(b[0] + .4 + i * 4.15, y - 7, a[2] + z, .3, 7, .3, 'bt')
}
const RU = -438.2, RZ = 6819.6, RT = 4.35, HW = 11.83, HD = 16.4, FLOOR = -45.3, ROOF = -40.7
/** The restaurant: cream, one storey, pointed arches to the front, a pierced parapet. Drawn in its own frame, z = 0 at its middle. guess: the other three sides, which no photo shows. */
export function restaurant(m: Mesher, part: number, fine: boolean) {
  const o = { col: CREAM, age: .45, tex: TEX.plaster_stained, seg: fine ? 10 : 4, flat: !fine }, face = (h: number, L: number, D: number, n: number, back: number) => { m.push().turn(h).move(0, 0, -D); arcade(m, -L, L, FLOOR - 2.5, ROOF, 0, n, { w: 2 * L / n - 1.1, spring: 2.1, rise: 1.15, deep: h ? .22 : 1.2 }, { ...o, foot: FLOOR + .1, back }); plaster(m, 0xeadfc2); m.box(0, ROOF - .12, -.12, 2 * L + .5, .2, .3, 's'); m.move(0, 0, .02); parapet(m, L, ROOF + .08, .9, fine, CREAM); m.pop() }
  if (part === 0) face(0, HW, HD, 6, 0x3c3029); else if (part === 1) { face(90, HD, HW, 8, 0xc9b88f); face(270, HD, HW, 8, 0xc9b88f) } else { face(180, HW, HD, 6, 0xc9b88f); plaster(m, 0xb8ad98, .8).cap([[-HW, -HD], [HW, -HD], [HW, HD], [-HW, HD]], ROOF)
    if (fine) { plaster(m, 0xd6caa9); m.box(5, ROOF, 9, 4, 2.6, 3.4); m.look({ col: 0x23272b, rough: .55, age: .5 }); for (const x of [-7, -4.6]) m.lathe(x, ROOF + .3, 10, [[.75, 0], [.78, .2], [.75, 1.35], [.3, 1.6], [0, 1.62]], 12) } }
}
const board = (m: Mesher, x: number, y: number, z: number, w: number, h: number, col: number, lines: [string, number, number][], legs = 0) => {      // a board that faces the road (north, -z)
  paint(m, col); m.box(x, y, z, w, h, .08, ''); if (legs) { paint(m, 0x6e6f6c); for (const s of [-1, 1]) m.box(x + s * (w / 2 - .15), y - legs, z + .05, .07, legs + h, .07) }
  m.push().move(x, y, z - .045).turn(180); let t = h; const room = (h - lines.reduce((a, l) => a + l[1], 0)) / (lines.length + 1); for (const [s, e, c] of lines) { t -= room + e; m.look({ col: c, rough: .5, glow: .12 }); words(m, s, 0, t, 0, e, { mid: true }) } m.pop()
}
/** The gate: two cream piers with lanterns, brown leaves of bars with pointed heads, a guard room to the east, a stall to the west. */
export function gate(m: Mesher, put: Put, fine: boolean) {
  const [x, y, z] = put(-415, 6788.6), pier = (u: number, w: number) => { plaster(m); m.box(x + u, y - .4, z, w, 3.3, w); if (!fine) return; m.box(x + u, y - .4, z, w + .14, .8, w + .14); plaster(m, 0xeee4c8); m.box(x + u, y + 2.55, z, w + .24, .12, w + .24, '').box(x + u, y + 2.9, z, w + .3, .14, w + .3, ''); m.look({ col: 0x2c2b29, rough: .5, metal: .4 }).lathe(x + u, y + 3.04, z, [[.09, 0], [.05, .1], [.05, .3], [.16, .36]], 6); m.look({ col: 0xf3ead2, rough: .3, glow: .8 }).lathe(x + u, y + 3.4, z, [[.13, 0], [.17, .3], [.05, .42]], 6) }
  pier(-3.6, .75); pier(3.6, .75); pier(-6.2, .55); pier(6.2, .55)
  plaster(m); m.box(x + 9.6, y - .5, z + .8, 4, 3.5, 2); m.box(x - 9.4, y - .5, z + .8, 5, 3.4, 2)
  if (!fine) { m.look({ col: 0x24211f, rough: .6 }); m.box(x - 9.4, y + 2.9, z - .1, 5, .75, .12, ''); return }
  const leaf = (u0: number, u1: number, open: number) => { m.push().move(x + u0, y + .08, z).turn(open); const w = u1 - u0, n = Math.max(4, Math.round(Math.abs(w) / .16)), hh = (i: number) => 1.95 + .5 * Math.sin(Math.PI / 2 * i / n); paint(m, BROWN, .4); for (let i = 0; i <= n; i++) m.bar([w * i / n, 0, 0], [w * i / n, hh(i), 0], i % n ? .013 : .035, i % n ? .013 : .035, i % n ? 3 : 5); for (let i = 0; i < n; i++) m.bar([w * i / n, hh(i), 0], [w * (i + 1) / n, hh(i + 1), 0], .025, .025, 4); for (const q of [.08, 1, 1.85]) m.bar([0, q, 0], [w, q, 0], .022, .022, 4); m.pop() }
  leaf(-3.2, -.05, 74); leaf(3.2, .05, -74); leaf(-5.9, -4, 0); leaf(5.9, 4, 0)
  // guard room
  const win = (u: number, v: number, w: number, h: number) => { m.look({ col: BROWN, rough: .6 }); m.box(x + u, y + v, z - .24, w + .16, h, .06, ''); m.look({ col: 0x20262a, rough: .15 }); m.box(x + u, y + v + .06, z - .27, w, h - .14, .04, ''); m.look({ col: BROWN, rough: .6 }); m.lathe(x + u, y + v + h - .02, z - .2, [[w / 2 + .08, 0], [w * .36, .22], [.03, .42]], 8) }
  plaster(m, 0xeee4c8); m.box(x + 9.6, y + 2.95, z + .75, 4.7, .16, 2.7, '').box(x + 9.6, y + 3.1, z + .8, 4, .5, 2); win(8.6, .9, .8, 1.2); win(10.6, .9, .8, 1.2)
  // the stall, with a black plinth, three pointed windows and the boards of the dairy
  m.look({ col: 0x26262a, rough: .4 }); m.box(x - 9.4, y - .5, z + .8, 5.06, 1.2, 2.06); for (const u of [-11, -9.4, -7.8]) win(u, .85, .85, 1.25)
  board(m, x - 9.4, y + 2.35, z - .32, 4.9, .5, 0x2a5fa8, [['KARIMNAGAR DAIRY', .27, 0xf2f2ee]]); board(m, x - 9.4, y + 2.95, z - .3, 5, .75, 0x24211f, [['TARAMATI CULTURAL CENTRE', .215, 0xe7d9a6]])
}
/** Boards, feather flags and the guyed mast. */
export function signs(m: Mesher, put: Put) {
  let p = put(-480, 6790.6); board(m, p[0], p[1] + 1.4, p[2], 3.4, 1.5, 0x2458a6, [['HARITHA', .42, 0xffffff], ['RESTAURANT', .34, 0xf7e27a]], 1.4)
  p = put(-385, 6789.4); board(m, p[0], p[1] + 1.2, p[2], 2.6, 2.5, 0x1f6b46, [['TELANGANA', .24, 0xffffff], ['TOURISM', .24, 0xffffff], ['TARAMATI', .19, 0xf3e6a0], ['BARADARI', .19, 0xf3e6a0], ['HARITHA HOTEL', .15, 0xffffff]], 1.2)
  p = put(-436, 6786.6); board(m, p[0], p[1] + 1.5, p[2], 3.6, .9, 0xf1efe6, [['RESTAURANT IS', .24, 0xb3282a], ['OPEN FOR PUBLIC', .24, 0xb3282a]], 1.5)
  const C = [0xd8487e, 0x2f6fc0, 0xe58a2c, 0x7a4aa0, 0x3f9b55]; for (let i = 0; i < 9; i++) { const q = put(-446 - i * 4, 6788.9); paint(m, 0xc9c9c4); m.bar(q, up(q, 3.6), .02, .014, 4); m.look({ tex: TEX.fabric, col: C[i % 5], rough: .9 }); const f = (u: number, y: number, k: number): V3 => [q[0] + u, q[1] + y, q[2] + k * .01]; for (const k of [-1, 1]) { const a = [f(.02, .9, k), f(.62, 1.1, k), f(.66, 2.9, k), f(.02, 3.6, k)]; if (k > 0) m.quad(a[0], a[1], a[2], a[3]); else m.quad(a[1], a[0], a[3], a[2]) } }
  const o = put(-486, 6796), H = 25, w = .28; paint(m, 0xb8423a, .5); const leg = (i: number, y: number): V3 => { const a = i * 2 * Math.PI / 3; return [o[0] + Math.cos(a) * w, o[1] + y, o[2] + Math.sin(a) * w] }
  for (let y = 0, k = 0; y < H; y += 1.25, k++) { m.look({ col: k % 8 < 4 ? 0xb8423a : 0xe8e6e0, rough: .55, metal: .3, age: .4 }); for (let i = 0; i < 3; i++) { m.bar(leg(i, y), leg(i, y + 1.25), .025, .025, 4); m.bar(leg(i, y), leg(i + 1, y + 1.25), .012, .012, 3) } }
  paint(m, 0x77797a); for (let i = 0; i < 3; i++) { const a = i * 2 * Math.PI / 3 + .5, g: V3 = [o[0] + Math.cos(a) * 7, o[1] - .2, o[2] + Math.sin(a) * 7]; for (const y of [12, 23]) m.bar(g, [o[0], o[1] + y, o[2]], .008, .008, 3) } m.look({ col: 0xdedcd4, rough: .5 }); for (let i = 0; i < 3; i++) { const l = leg(i, 22.4); m.box(l[0] * 1.0, l[1], l[2], .22, 1.7, .16, '') }
}
/** One field of the cream wall between two points: grey plinth, blind pointed arches on paired pilasters, a pierced parapet. */
export function field(m: Mesher, a: V3, b: V3, y: number, fine: boolean) {
  const L = Math.hypot(b[0] - a[0], b[2] - a[2]), n = Math.max(1, Math.round(L / 3)), lo = Math.min(a[1], b[1]) - .6, gr = Math.max(a[1], b[1]), top = HEAD - y - .95; m.push().move((a[0] + b[0]) / 2, 0, (a[2] + b[2]) / 2).turn(Math.atan2(-(b[2] - a[2]), -(b[0] - a[0])) * 180 / Math.PI)
  const o = { col: CREAM, age: .5, tex: TEX.plaster_stained, seg: fine ? 9 : 4, flat: !fine, foot: gr + .75, back: 0xd2c197 }; arcade(m, -L / 2, L / 2, lo, top, 0, n, { w: 1.9, spring: Math.max(1, top - gr - 2.7), rise: 1, deep: .18 }, o)
  m.push().turn(180).move(0, 0, -.4); plaster(m, CREAM, .7); m.quad([L / 2, lo, 0], [-L / 2, lo, 0], [-L / 2, top, 0], [L / 2, top, 0]); m.pop()
  if (fine) { m.look({ tex: TEX.concrete, col: 0x9a9a94, rough: .9, age: .7 }); m.box(0, lo, -.04, L, gr + .7 - lo, .12, 's'); plaster(m, 0xeee4c8, .4); for (let i = 0; i <= n; i++) for (const s of [-.17, .17]) { const u = -L / 2 + i * L / n + s; if (Math.abs(u) < L / 2) m.box(u, gr + .7, -.05, .18, top - gr - .9, .12, 's') } m.box(0, top - .2, -.08, L, .2, .18, 's') }
  parapet(m, L / 2, top, .95, fine, CREAM); m.pop()
}

const G: P = [-440, 6796], C: P = [-547, 6793], wrap = (at: P, f: (m: Mesher, p: Put, y: number) => void): Part => (m, c, y) => f(m, local(at, c, y), y)
const house = (part: number, fine: boolean): Part => (m, _c, y) => { m.push().move(RU - G[0], -y, RZ - G[1]).turn(RT); restaurant(m, part, fine); m.pop() }
const fields = (fine: boolean): Part[] => WALL.slice(1).map((b, i) => wrap(C, (m, p, y) => field(m, p(...WALL[i]), p(...b), y, fine)))
const gatePieces: Part[] = [wrap(G, (m, p) => gate(m, p, true)), house(0, true), house(1, true), house(2, true), wrap(G, (m, p) => hoops(m, p, true)), wrap(G, (m, p) => fence(m, p, FENCE, true)), wrap(G, (m, p) => fence(m, p, EAST, true)), wrap(G, signs)], wallPieces = fields(true)
export const front: Landmark[] = [
  { id: 'taramati-front', name: 'Taramati Baradari, gate and restaurant', at: G, r: 102, reach: 170, near: gatePieces[0], parts: gatePieces.slice(1),
    far: (m, c, y) => { wrap(G, (q, p) => { gate(q, p, false); hoops(q, p, false); fence(q, p, FENCE, false); fence(q, p, EAST, false) })(m, c, y); for (const k of [0, 1, 2]) house(k, false)(m, c, y) },
    solids(s, c) {
      const line = (l: P[], h: number) => { for (let i = 1; i < l.length; i++) { const [a, b] = [l[i - 1], l[i]], y = c.ground.base(...a); s.addWall(...a, ...b, y - 1, y + h) } }; line(FENCE, 1.5); line(EAST, 1.5)
      const box = (x: number, z: number, w: number, d: number, t: number, h: number) => { const a = t * Math.PI / 180, f = (u: number, v: number): P => [x + u * Math.cos(a) - v * Math.sin(a), z + u * Math.sin(a) + v * Math.cos(a)]; line([f(-w, -d), f(w, -d), f(w, d), f(-w, d), f(-w, -d)], h) }
      box(RU, RZ, HW, HD, RT, 6); box(-405.4, 6789.4, 2, 1, 0, 3.5); box(-424.4, 6789.4, 2.5, 1, 0, 3.5); for (const u of [-6.2, -3.6, 3.6, 6.2]) { const y = c.ground.base(-415 + u, 6788.6); s.addCircle(-415 + u, 6788.6, .4, y - 1, y + 3) }
      for (let i = 0; i < 8; i++) for (const k of [-1.72, 1.72]) { const y = c.ground.base(-451 - i * 4 + k, 6794.5); s.addCircle(-451 - i * 4 + k, 6794.5, .08, y - 1, y + 3) }
    } },
  { id: 'taramati-wall', name: 'Taramati Baradari, the long wall', at: C, r: 32, reach: 190, near: wallPieces[0], parts: wallPieces.slice(1), far: (m, c, y) => { for (const f of fields(false)) f(m, c, y) },
    solids(s, c) { for (let i = 1; i < WALL.length; i++) { const y = c.ground.base(...WALL[i]); s.addWall(...WALL[i - 1], ...WALL[i], y - 1, HEAD) } } },
]
