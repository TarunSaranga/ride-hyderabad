// The mosque of Premamati on its hill at Ibrahim Bagh: a high box of dressed granite with a great cornice on brackets, never finished, on a terrace whose foot is a row of arches. The size was solved from one
// photo to a pixel; what no open photo shows is marked "guess". Facts and sources: docs/research/landmarks/premamati-mosque.json. Forerunner of the Makkah Masjid in the old city.
import type { Landmark, Part } from '..'
import type { Mesher, V3 } from '../../core/mesh.ts'
import { TEX } from '../../core/texindex.ts'
import { arcade, lime } from '../qutb-tombs/kit.ts'

/** Middle of the hall and its turn; `u` runs east, `v` south. Half its sides, heights of the map. */
const AT: [number, number] = [-349.3, 6465.7], TURN = 4.6, A = 6.9, B = 14.7, FOOT = -29.3, SOFFIT = -20.3, TOP = -18, FLOOR = -30.6, YARD = -35.3
/** The terrace, 43.6 m square; its eastern side is drawn 2.5 m short, where the lane up the hill ends on the map. */
const W = -13.7, E = 27.4, N = -22.9, S = 20.7
const GRANITE = 0xc6b79f, WARM = 0xb5a48d, DARK = 0x6f665b, OUT = 1.2
const stone = (m: Mesher, col = GRANITE, age = .55) => m.look({ tex: TEX.granite_rock, col, rough: .92, age, bump: .5 })
const a = TURN * Math.PI / 180, world = (u: number, v: number): [number, number] => [AT[0] + u * Math.cos(a) - v * Math.sin(a), AT[1] + u * Math.sin(a) + v * Math.cos(a)]
const on = (f: (m: Mesher) => void): Part => (m, _c, y) => { m.push().move(0, -y, 0).turn(TURN); f(m); m.pop() }

/** The outline of the hall with the prayer niche that stands out of the west wall, clockwise from the north-west corner as seen from above. */
const plan = (o: number): [number, number][] => [[-A - o, -B - o], [A + o, -B - o], [A + o, B + o], [-A - o, B + o], [-A - o, 3.2 + o], [-A - 2.2 - o, 3.2 + o], [-A - 2.2 - o, -2.7 - o], [-A - o, -2.7 - o]]
/** Straight walls: from, to (seen from outside the wall runs from right to left), for courses and brackets. */
const sides = (o: number) => { const p = plan(o); return p.map((q, i): [[number, number], [number, number]] => [q, p[(i + 1) % p.length]]) }
const face = (m: Mesher, p: [number, number], q: [number, number], f: (L: number) => void) => { const L = Math.hypot(q[0] - p[0], q[1] - p[1]); m.push().move((p[0] + q[0]) / 2, 0, (p[1] + q[1]) / 2).turn(Math.atan2(q[1] - p[1], q[0] - p[0]) * 180 / Math.PI); f(L); m.pop() }

/** Plain ashlar with its courses: every fifth of the 45 cm courses is drawn as a fine shadow, joints between. */
function ashlar(m: Mesher, i: number, fine: boolean) {
  const [p, q] = sides(0)[i]; face(m, p, q, L => {
    const at = (u: number, y: number, d = 0): V3 => [-u, y, d], quad = (u0: number, u1: number, y0: number, y1: number, d = 0) => m.quad(at(u0, y0, d), at(u1, y0, d), at(u1, y1, d), at(u0, y1, d))
    if (!fine) { stone(m); quad(-L / 2, L / 2, -36.5, SOFFIT + .1); return }
    stone(m, WARM, .7); quad(-L / 2, L / 2, -36.5, FOOT); const h = (SOFFIT - FOOT) / 20
    for (let k = 0; k < 20; k++) { const y = FOOT + k * h, tone = [0xc8baa3, 0xbfb09a, 0xcdbfa9, 0xc2b299, 0xbaab95][(k * 7 + i * 3) % 5]; stone(m, tone, .35 + .35 * k / 20); const n = Math.max(1, Math.round(L / 1.15)), off = k % 2 ? .5 : 0
      quad(-L / 2, L / 2, y, y + h - .022); m.look({ col: DARK, rough: 1 }); quad(-L / 2, L / 2, y + h - .022, y + h, .012); for (let j = 1; j < n + (off ? 1 : 0); j++) { const u = -L / 2 + (j - off) * L / n; quad(u - .008, u + .008, y, y + h - .022, -.004) } }
  })
}
/** The cornice: a moulded band, great brackets, a thick slab on them and its upper lip. */
function cornice(m: Mesher, i: number, fine: boolean) {
  const [p, q] = sides(0)[i], corner = (j: number) => ![4, 6].includes(j)      // the two inner corners beside the niche
  if (!fine) { return }
  face(m, p, q, L => {
    stone(m, 0x9d907d, .8); m.box(0, SOFFIT - .25, -.1, L + .2, .22, .2, 's').box(0, SOFFIT, -.16, L + .3, .3, .32, 's'); const n = Math.max(1, Math.round(L / 1.55)), y = SOFFIT + .3
    for (let k = 0; k <= n; k++) { const x = -L / 2 + k * L / n; if ((!k && !corner((i + 1) % 8)) || (k === n && !corner(i))) continue
      stone(m, 0x988b79, .85); m.box(x, y, -.3, .34, .28, .6, 's').box(x, y + .28, -.48, .34, .3, .96, 's').box(x, y + .58, -.58, .4, .22, 1.16, 's') }
    m.look({ col: 0x3e3831, rough: 1 }); m.quad([L / 2, y, -.02], [-L / 2, y, -.02], [-L / 2, y + .8, -.02], [L / 2, y + .8, -.02])
  })
}
function slabs(m: Mesher, fine: boolean) {
  const ring = (o: number, y0: number, y1: number, c: number, under: number) => { stone(m, c, .9); m.wall(plan(o).reverse(), y0, y1, true); m.cap(plan(o), y1); if (under >= 0) { stone(m, 0x7f7364, .9); m.cap(plan(o), y0, false) } }
  if (fine) { ring(OUT, SOFFIT + 1.1, SOFFIT + 1.5, 0x94877a, 0); ring(OUT - .25, SOFFIT + 1.5, SOFFIT + 1.85, 0xa09381, -1); ring(OUT + .02, SOFFIT + 1.85, TOP, 0x8a7e6e, 0) } else ring(OUT - .1, SOFFIT + .5, TOP, 0x8f8372, 0)
  // guess: a few loose blocks on the roof, as the photo shows at its northern end
  if (fine) { stone(m, 0x5f574c, .9); m.box(-5.2, TOP, -13.6, 1.9, .55, 1.3); m.box(-2.9, TOP, -13.2, 1.2, .35, 1) }
}
/** The open side: five pointed arches on carved piers between two half turrets that end below the cornice. */
function front(m: Mesher, fine: boolean) {
  m.push().turn(90).move(0, 0, -A); const L = B - 1.7, seg = fine ? 14 : 5, y1 = SOFFIT + .1, S = { w: 4.1, spring: 4, rise: 2.3, deep: 1.5 }
  arcade(m, -L, L, -36.5, y1, 0, 5, S, { seg, col: GRANITE, age: .5, tex: TEX.granite_rock, foot: FOOT, flat: !fine }); stone(m); for (const s of [-1, 1]) m.box(s * (B - .85), -36.5, .1, 1.7, y1 + 36.5, .2, 's')
  if (fine) { for (let i = 0; i < 6; i++) { const x = -L + i * 2 * L / 5; stone(m, 0xa89a86, .6); m.box(x, FOOT, -.1, 1.5, .9, .5, 's').box(x, FOOT + 3.75, -.06, 1.3, .3, .4, 's'); for (const s of [-.42, 0, .42]) m.box(x + s, FOOT + .9, -.03, .22, 2.85, .14, 's') }
    stone(m, 0x9d907d, .7); m.box(0, FOOT + 6.9, -.08, 2 * L, .22, .2, 's') }
  for (const s of [-1, 1]) { const r = 1.75, x = s * (B - 1.1); stone(m, 0xb0a28e, .55); m.lathe(x, 0, .1, fine ? [[r * 1.15, -36.5], [r * 1.15, FOOT + .8], [r, FOOT + 1.1], [r, FOOT + 4.4], [r * 1.12, FOOT + 4.6], [r * 1.12, FOOT + 4.9], [r, FOOT + 5.1], [r, SOFFIT + .2], [r * 1.3, SOFFIT + .8], [r * 1.3, SOFFIT + 1.1]] : [[r, -36.5], [r, SOFFIT + 1]], 10) }
  m.pop()
}
/** Behind the arches: a hall of three aisles on two rows of piers, dim. guess: the piers, as the plan in the books has ten domes on them. */
function inside(m: Mesher) {
  m.look({ tex: TEX.granite_clad, col: 0x8d8172, rough: .8, age: .7 }).cap([[-A, -B], [A, -B], [A, B], [-A, B]], FOOT + .02); m.look({ tex: TEX.granite_rock, col: 0x6b6053, rough: 1, age: .8 }); const r = [[-A + 1, -B + .9], [A - 1.4, -B + .9], [A - 1.4, B - .9], [-A + 1, B - .9]] as const
  m.quad([r[0][0], FOOT, r[3][1]], [r[0][0], FOOT, r[0][1]], [r[0][0], SOFFIT, r[0][1]], [r[0][0], SOFFIT, r[3][1]]).quad([r[0][0], FOOT, r[0][1]], [r[1][0], FOOT, r[0][1]], [r[1][0], SOFFIT, r[0][1]], [r[0][0], SOFFIT, r[0][1]]).quad([r[1][0], FOOT, r[2][1]], [r[0][0], FOOT, r[2][1]], [r[0][0], SOFFIT, r[2][1]], [r[1][0], SOFFIT, r[2][1]]).cap(r.map(p => [p[0], p[1]] as [number, number]), SOFFIT - .3, false)
  stone(m, 0x8b7f6f, .7); for (let i = 1; i < 5; i++) m.box(-.4, FOOT, -B + 1.7 + i * (2 * B - 3.4) / 5, 1.1, 8.7, 1.1)
}
/** The terrace: high arches along its northern and western foot, plain walls elsewhere, a rail on top. */
function terrace(m: Mesher, part: 0 | 1 | 2, fine: boolean) {
  const wall = (h: number, L: number, D: number, c: number, n: number) => { m.push().turn(h).move(c, 0, -D); if (n) { arcade(m, -L, L, -39.5, FLOOR, 0, n, { w: 2.8, spring: 2, rise: 1.4, deep: .8 }, { seg: fine ? 10 : 4, col: 0xb8b0a0, age: .95, foot: YARD, back: 0x5a5348, flat: !fine }); if (fine) { lime(m, 0xa49c8c, .95); m.box(0, FLOOR - .22, -.12, 2 * L + .3, .26, .3, 's') } } else { m.look({ tex: TEX.stone_rubble, col: 0x8d8272, rough: .95, age: .8 }); m.quad([L, -39.5, 0], [-L, -39.5, 0], [-L, FLOOR, 0], [L, FLOOR, 0]) }
    if (fine) { m.look({ col: 0x6d6a63, rough: .6, metal: .4, age: .7 }); const k = Math.round(2 * L / 2); for (let i = 0; i <= k; i++) m.bar([-L + i * 2 * L / k, FLOOR, .2], [-L + i * 2 * L / k, FLOOR + 1, .2], .022, .022, 4); for (const y of [.5, 1]) m.bar([-L, FLOOR + y, .2], [L, FLOOR + y, .2], .018, .018, 4) } m.pop() }
  if (part === 0) wall(0, (E - W) / 2, -N, (E + W) / 2, 11); if (part === 1) wall(270, (S - N) / 2, -W, (N + S) / 2, 11)
  if (part === 2) { wall(90, (S - N) / 2, E, (N + S) / 2, 0); wall(180, (E - W) / 2, S, -(E + W) / 2, 0); m.look({ tex: TEX.stone_rubble, col: 0x9b8f7f, rough: .95, age: .7 }).cap([[W, N], [E, N], [E, S], [W, S]], FLOOR); stone(m, 0x9a8d7b, .7); m.box(A + .6, FLOOR, 0, 1.2, .9, 2 * B, 'b').box(A + 1.6, FLOOR, 0, .8, .45, 2 * B, 'b') }
}
/** The lamps that light the walls at night. */
function lamps(m: Mesher) { for (const [u, v] of [[-12.8, -14], [-12.8, -5], [-12.8, 5], [-12.8, 14], [-5, -21.5], [5, -21.5]] as const) { m.look({ col: 0x2d2f30, rough: .5 }).box(u, FLOOR, v, .3, .35, .3); m.look({ col: 0xf6eccb, rough: .3, glow: .9 }).box(u + .02, FLOOR + .35, v, .24, .06, .24) } }

const near: Part[] = [on(m => terrace(m, 0, true)), on(m => terrace(m, 1, true)), on(m => terrace(m, 2, true)), ...[0, 2, 3, 4, 5, 6, 7].map(i => on(m => ashlar(m, i, true))), ...[[0, 1], [2, 3, 4], [5, 6, 7]].map(l => on(m => { for (const i of l) cornice(m, i, true) })), on(m => slabs(m, true)), on(m => front(m, true)), on(inside), on(lamps)]
const premamati: Landmark = {
  id: 'premamati-mosque', name: 'Premamati Mosque', at: AT, r: 34, reach: 330, near: near[0], parts: near.slice(1),
  far: on(m => { for (const p of [0, 1, 2] as const) terrace(m, p, false); for (const i of [0, 2, 3, 4, 5, 6, 7]) ashlar(m, i, false); slabs(m, false); front(m, false); m.look({ col: 0x3d362e, rough: 1 }).box(-.8, FOOT, 0, 2 * A - 3.4, SOFFIT - FOOT, 2 * B - 2, 'b') }),
  solids(s) {
    const w = (p: [number, number], q: [number, number], lo: number, hi: number) => s.addWall(...world(...p), ...world(...q), lo, hi); for (const [p, q] of sides(0)) w(p, q, -37, TOP)
    const c: [number, number][] = [[W, N], [E, N], [E, S], [W, S]]; c.forEach((p, i) => w(p, c[(i + 1) % 4], -40, FLOOR + 1))
  },
}
export default premamati
