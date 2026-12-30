// Bapu Ghat at Langar Houz, the memorial where ashes of Mahatma Gandhi were given to the Musi in February 1948: a low hall on a terrace of earth, a white dome under four concrete arches, a wing of two floors to the west,
// a sunk entrance to the north and a high railing along the road. Measured from 30 open street photos of June and July 2020 (Mapillary, looked at only) and the open height map of 2023. Facts: docs/research/landmarks/bapu-ghat.json
// guess: the south side and the foot of the covered stair in the east, which no open photo shows. The tilt of the plan (5 degrees) is right to about 4 degrees.
import type { Landmark, Part } from '../index.ts'
import { BUCKET, PATTERN, type Mesher, type V3 } from '../../core/mesh.ts'
import type { Ctx } from '../../core/types.ts'
import { TEX } from '../../core/texindex.ts'
import { edge, type Point } from '../hitex/site.ts'
const AT: Point = [3234, 7235], TURN = 5, c = Math.cos(TURN * Math.PI / 180), s = Math.sin(TURN * Math.PI / 180)
const world = (x: number, z: number): Point => [AT[0] + x * c - z * s, AT[1] + x * s + z * c], local = (x: number, z: number): Point => [(x - AT[0]) * c + (z - AT[1]) * s, (z - AT[1]) * c - (x - AT[0]) * s]
const PINK = { tex: TEX.plaster_clean, col: 0xc6a28d, rough: .85, age: .5 }, BEIGE = { tex: TEX.plaster_clean, col: 0xcdb5a0, rough: .85, age: .5 }, MAUVE = { tex: TEX.ceramic_tile, col: 0xa97f7c, rough: .6, age: .5 }, CREAM = { tex: TEX.plaster_stained, col: 0xe2dac4, rough: .85, age: .6 }
const WHITE = { tex: TEX.ceramic_tile, col: 0xeae7df, rough: .45, bump: .4, age: .45 }, ROSE = { tex: TEX.plaster_clean, col: 0xc98f86, rough: .7, age: .4 }, GREY = { tex: TEX.concrete, col: 0xa3a39d, rough: .85, age: .5 }, DARK = { col: 0x1d1a19, rough: .4 }, RUST = { col: 0x6b4a3c, rough: .7, metal: .2 }
const GRASS = { tex: TEX.grass_dry, col: 0x8a8654, rough: .95 }, ROOF = { tex: TEX.concrete, col: 0xb3aca2, rough: .9, age: .6 }, IRON = { col: 0x1c2b2c, rough: .5, metal: .5 }, GOLD = { col: 0xb28a2e, rough: .45, metal: .6 }
/** Heights above the ground under the dome. */
const TOP = 6.7, BAND = 5.3, WALL = 4.2, FLOOR = 3.4, DOME = 11.5, CROWN = 12.8, LOW = -2.2
const HALL: Point[] = [[-17, -13.6], [13.2, -13.6], [13.2, 12.4], [9.6, 16], [-17, 16]], OVER: Point[] = [[-17, -14.6], [14.2, -14.6], [14.2, 12.8], [10, 17], [-17, 17]], IN: Point[] = [[-17, -14.2], [13.8, -14.2], [13.8, 12.6], [9.8, 16.6], [-17, 16.6]]
const WING = [-27.2, -10.3, -17, 9.1] as const, WAY = [-4.2, 6.2] as const, FRONT = -15.6, EAST = 19.8, WEST = -20
/** The white walls beside the entrance run level through the terrace, then down to the court: at the hall, head, foot. */
const FLANKS: readonly (readonly [Point, Point, Point])[] = [[[6.6, -13.6], [8, -15.7], [12.4, -22]], [[-4.6, -13.6], [-5.1, -15.7], [-6.2, -20.6]]]
/** The railing follows the north side of the mapped grounds; the drive goes in between its two pieces. */
const RAILS: Point[][] = [[[3211, 7203.2], [3230, 7201.2], [3250, 7199.3], [3270, 7197.4], [3288, 7195.7]], [[3296.6, 7194.9], [3304.8, 7194.1]]].map(l => l.map(q => local(q[0], q[1])))
const quad2 = (m: Mesher, a: V3, b: V3, p: V3, q: V3) => m.quad(a, b, p, q).quad(b, a, q, p)
/** A window with a lattice of concrete: dark behind, bars and a mesh before it. Drawn inside face(). */
function lattice(m: Mesher, x: number, y0: number, y1: number, fine: boolean, wide = 2.15) {
  m.look(DARK).quad([x + wide / 2, y0, -.02], [x - wide / 2, y0, -.02], [x - wide / 2, y1, -.02], [x + wide / 2, y1, -.02]); if (!fine) return
  m.look({ tex: PATTERN.mesh, pitch: .17, fill: .26, col: 0x8b7768, rough: .8 }, BUCKET.CUT).quad([x + wide / 2, y0, -.05], [x - wide / 2, y0, -.05], [x - wide / 2, y1, -.05], [x + wide / 2, y1, -.05]); m.look({ col: 0x9a8474, rough: .8 })
  for (const k of [-.5, -.17, .17, .5]) m.box(x + k * wide * .97, y0, -.06, .07, y1 - y0, .08, 'sb'); for (const k of [0, .36, .72, 1]) m.box(x, y0 + k * (y1 - y0) - .03, -.06, wide, .06, .08, 'sew')
}
/** Runs f before the wall from a to b, the outside on the left of the way: x runs along the wall, -z outwards. */
const face = (m: Mesher, a: Point, b: Point, f: (w: number) => void) => edge(m, a, b, f)
const ring = (m: Mesher, a: readonly Point[], b: readonly Point[], y: number, up: boolean, skip = -1) => a.forEach((p, i) => { if (i === skip) return; const j = (i + 1) % a.length, q = a[j], r = b[j], t = b[i], v = (k: Point): V3 => [k[0], y, k[1]]; up ? m.quad(v(t), v(r), v(q), v(p)) : m.quad(v(p), v(q), v(r), v(t)) })
/** Height of the dome's shell at r metres from its axis. */
const RD = 8.9, HD = DOME - TOP + .25, RR = (RD * RD + HD * HD) / 2 / HD, shell = (r: number) => DOME - RR + Math.sqrt(RR * RR - r * r)
function hall(m: Mesher, fine: boolean) {
  m.look(BEIGE).prism(HALL, LOW, BAND, false); m.look(GREY); ring(m, OVER, HALL, BAND, false); m.look(MAUVE).wall([...OVER].reverse(), BAND, TOP, true); m.look(ROOF); ring(m, OVER, IN, TOP, true); m.cap(IN, TOP - .35); if (fine) m.wall(IN, TOP - .35, TOP, true)
  // The band folds down along the east side over the covered stair.
  const n: V3[] = [[14.2, TOP, -14.6], [14.2, BAND, -14.6], [17.6, BAND, -14.6], [17.6, TOP, -14.6]], f: V3[] = [[14.2, 4.5, 3], [14.2, 3.1, 3], [17.6, 3.1, 3], [17.6, 4.5, 3]]
  m.look(MAUVE).quad(n[3], n[2], n[1], n[0]).quad(n[2], n[3], f[3], f[2]).quad(f[2], f[3], f[0], f[1]).quad(n[0], f[0], f[3], n[3]); m.look(GREY).quad(n[1], n[2], f[2], f[1])
  m.look(BEIGE).box(17.3, LOW, -8.6, .3, 5.2, 11.6, 'b')
  for (let i = 0; i < 8; i++) if (fine) m.look(GREY).box(15.8, LOW, 3.3 + i * .34, 3.2, 2.2 + 1.3 - i * .17, .34, 'b')
}
function wing(m: Mesher, fine: boolean) {
  const [x0, z0, x1, z1] = WING; m.look(PINK).box((x0 + x1) / 2, LOW, (z0 + z1) / 2, x1 - x0, TOP - LOW, z1 - z0, 'be'); m.look(ROOF).box((x0 + x1) / 2, TOP, (z0 + z1) / 2, x1 - x0 + .1, .06, z1 - z0 + .1, 'b')
  // North end: set back, a dark opening between brown fins under a frame that stands higher.
  m.look(PINK).box(-21.6, LOW, -12.4, 9.2, TOP - LOW, 4.2, 'bs'); m.look({ ...PINK, col: 0xa9806c }).box(-26.6, LOW, -10.45, .9, 7.7 - LOW, .3, 'b').box(-26.4, 6.9, -12.4, .8, .8, 4.2, '').box(-26.6, LOW, -14.35, .9, 7.7 - LOW, .3, 'b')
  face(m, [-26.24, -10.6], [-26.24, -14.2], () => { m.look(DARK).box(0, 3.9, -.03, 1.5, 1.8, .06, 'sb'); if (fine) { m.look(RUST); for (let i = 0; i < 6; i++) m.box(-1.6 + i * .16, 3.3, -.1, .06, 3.2, .2, 's'); m.look(PINK).box(.2, 3.1, -.3, 2.6, .25, .6, 's') } })
  face(m, [x0, z1], [x0, z0], w => {
    for (let i = 0; i < 5; i++) for (const [a, b] of [[3.6, 5.2], [.8, 2.4]]) lattice(m, w / 2 - 2.1 - i * 3.2, a, b, fine)
    for (const [a, b] of [[3.6, 5.2], [.8, 2.4]]) { m.look(DARK).box(w / 2 - 17.7, a, -.03, 1.2, b - a, .06, 'sb') }
    if (fine) { m.look({ ...PINK, col: 0xbd937d }); m.box(0, 3, -.05, w, .12, .1, 'sew').box(0, TOP - .12, -.06, w + .12, .14, .12, 's') }
  })
  face(m, [x1, z1], [x0, z1], w => { for (const x of [-w / 4, w / 4]) lattice(m, x, 3.6, 5.2, fine) })
}
function terrace(m: Mesher, ctx: Ctx, base: number, fine: boolean) {
  const g = (x: number, z: number) => ctx.ground.base(...world(x, z)) - base - .25
  m.look(CREAM); const wall = (x0: number, z0: number, x1: number, z1: number) => m.box((x0 + x1) / 2, LOW, (z0 + z1) / 2, Math.max(.3, Math.abs(x1 - x0)), WALL - LOW, Math.max(.3, Math.abs(z1 - z0)), 'b')
  wall(FLANKS[0][1][0], FRONT, EAST, FRONT); wall(EAST, FRONT, EAST, 4.6); wall(WEST, FRONT, FLANKS[1][1][0], FRONT); wall(WEST, FRONT, WEST, -14.6)
  m.look({ ...GREY, tex: TEX.footpath_tile, col: 0xb7a595 }); m.box((WAY[1] + EAST) / 2, FLOOR - .2, -14.5, EAST - WAY[1], .2, 2, 'b').box((EAST + 13.2) / 2 + 1.9, FLOOR - .2, -4.5, 2.4, .2, 18, 'b').box((WEST + WAY[0]) / 2, FLOOR - .2, -14.5, WAY[0] - WEST, .2, 2, 'b')
  // Slopes of earth and grass before the terrace.
  const y = 2.7, B = (a: Point, b: Point, p: Point, q: Point) => m.quad([b[0], y, b[1]], [a[0], y, a[1]], [q[0], g(...q), q[1]], [p[0], g(...p), p[1]])
  m.look(GRASS); B([EAST + .15, FRONT - .15], [8.2, FRONT - .15], [13.2, -23], [EAST + 3, -23]); B([EAST + .15, 4.6], [EAST + .15, FRONT - .15], [EAST + 3, -23], [EAST + 6.6, 4.6]); B([-5.25, FRONT - .15], [WEST - .15, FRONT - .15], [WEST - 3, -22.6], [-6.8, -22.6])
  m.quad([WEST - .15, y, -14.6], [WEST - .15, y, FRONT - .15], [WEST - 3, g(WEST - 3, -22.6), -22.6], [-26, g(-26, -14.6), -14.6]); m.quad([EAST + .15, LOW, 4.6], [EAST + 6.6, LOW, 4.6], [EAST + 6.6, g(EAST + 6.6, 4.6), 4.6], [EAST + .15, y, 4.6])
  m.look({ ...CREAM, col: 0xefebe0 }); for (const [o, a, b] of FLANKS) for (const [p, q, h, e] of [[o, a, WALL, WALL], [a, b, WALL, g(...b) + .5]] as const) {
    const l = Math.hypot(q[0] - p[0], q[1] - p[1]), nx = (q[1] - p[1]) / l * .17, nz = -(q[0] - p[0]) / l * .17, P = (v: Point, k: number, y: number): V3 => [v[0] + nx * k, y, v[1] + nz * k]
    for (const k of [-1, 1]) quad2(m, P(p, k, LOW), P(q, k, LOW), P(q, k, e), P(p, k, h)); quad2(m, P(p, -1, h), P(q, -1, e), P(q, 1, e), P(p, 1, h)); if (e < h) quad2(m, P(q, -1, LOW), P(q, 1, LOW), P(q, 1, e), P(q, -1, e))
  }
  // The entrance: a brown shutter, a glazed door, lattices above, three steps.
  const G = g(1, -16) + .25; face(m, [WAY[0], -13.6], [WAY[1], -13.6], () => {
    m.look({ tex: TEX.shutter, col: 0x5e4438, rough: .75, age: .6 }).box(2.7, G + .6, -.05, 4.7, 2.35, .1, 'sb'); m.look({ col: 0x55606a, rough: .3 }).box(-2.6, G + .6, -.05, 4.1, 2.35, .1, 'sb'); m.look(CREAM).box(0, G + 2.95, -.16, 10.4, .34, .32, 's')
    if (fine) { m.look({ col: 0x3a4148, rough: .5 }); for (let i = 0; i < 5; i++) m.box(-.55 - i * 1.02, G + .6, -.1, .07, 2.35, .08, 's'); m.look(BEIGE).box(0, G + .6, -.14, .42, 4.4, .28, 's') }
    for (const x of [-3.9, -1.5, 1.5, 3.9]) lattice(m, x, 3.75, 5.15, fine, 1.9)
  })
  m.look({ ...CREAM, tex: TEX.granite_clad }); for (let i = 0; i < 3; i++) m.box(1, LOW, -14 - i * .4, 10 - i * .1, G + .6 - i * .2 - LOW, .8, 'b')
  // Lattice windows in pairs under the band.
  for (const [a, b, n] of [[[WAY[1], -13.6], [13.2, -13.6], 2], [[-17, -13.6], [WAY[0], -13.6], 4]] as const) face(m, a as Point, b as Point, w => { for (let i = 0; i < n; i++) lattice(m, (i - (n - 1) / 2) * w / n * .92, 3.95, 5.2, fine, 2) })
}
function dome(m: Mesher, fine: boolean) {
  const rows = fine ? 9 : 4, a = Math.asin(RD / RR), prof = Array.from({ length: rows + 1 }, (_, i) => { const t = a * (1 - i / rows); return [i === rows ? 0 : RR * Math.sin(t), DOME - RR + RR * Math.cos(t)] as const })
  m.look(WHITE).lathe(0, 0, 0, prof, fine ? 40 : 18); m.look(ROOF).lathe(0, 0, 0, [[RD + .5, TOP - .5], [RD + .5, TOP], [RD - .1, TOP + .1]], fine ? 40 : 16)
  if (fine) { // Rose bands in two rows of overlapping bows.
    m.look(ROSE); const N = 16, q = (az: number, r: number): V3 => [Math.sin(az) * r, shell(r) + .04, Math.cos(az) * r]
    for (const [r0, r1, o] of [[RD - .1, 6.7, 0], [7.5, 5.2, .5]]) for (let i = 0; i < N; i++) for (let k = 0; k < 8; k++) { const f = (t: number) => r0 + (r1 - r0) * (1 - t * t), t0 = -1 + k / 4, t1 = t0 + .25, z = (t: number) => (i + o + t * .95) * 2 * Math.PI / N; m.quad(q(z(t0), f(t0) + .1), q(z(t1), f(t1) + .1), q(z(t1), f(t1) - .12), q(z(t0), f(t0) - .12)) }
  }
  // Four arches on the diagonals meet in a slab over the dome; short posts carry it.
  const n = fine ? 12 : 5, R0 = 1.6, R1 = 12.6; m.look(GREY)
  for (const k of [45, 135, 225, 315]) { m.push().turn(k); m.sweep(Array.from({ length: n + 1 }, (_, i): V3 => { const r = R0 + (R1 - R0) * i / n; return [0, CROWN - (CROWN - TOP + .3) * ((r - R0) / (R1 - R0)) ** 2.1, -r] }), [[-.55, -.65], [-.55, 0], [.55, 0], [.55, -.65]]); m.box(0, DOME - .4, -1.2, .28, CROWN - DOME, .28, 'tb'); m.pop() }
  m.push().turn(45).box(0, CROWN - .62, 0, 3.7, .66, 3.7, ''); m.pop()
}
const lines = (f: (a: Point, b: Point, l: number) => void) => RAILS.forEach(L => L.slice(1).forEach((b, i) => f(L[i], b, Math.hypot(b[0] - L[i][0], b[1] - L[i][1]))))
/** The railing along the road: a plinth of pink plaster, dark iron bars, gilded rails and tips. */
function railing(m: Mesher, ctx: Ctx, base: number, fine: boolean) {
  const g = (p: Point) => ctx.ground.base(...world(...p)) - base
  lines((a, b, l) => { const n = Math.max(1, Math.round(l / 2.9)), at = (k: number): Point => [a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]
    for (let i = 0; i < n; i++) { const p = at(i), q = at(i + 1), y = Math.max(g(p), g(q)), lo = Math.min(g(p), g(q)) - .6
      face(m, q, p, w => { m.look({ ...PINK, col: 0xb9988a, age: .75 }).box(0, lo, 0, w, y + .5 - lo, .32, 'b'); m.look({ tex: PATTERN.bars, pitch: .145, fill: .19, col: 0x1c2b2c, rough: .5, metal: .5 }, BUCKET.CUT).quad([-w / 2, y + .5, 0], [w / 2, y + .5, 0], [w / 2, y + 2.62, 0], [-w / 2, y + 2.62, 0]).quad([w / 2, y + .5, 0], [-w / 2, y + .5, 0], [-w / 2, y + 2.62, 0], [w / 2, y + 2.62, 0])
        if (!fine) return; m.look(GOLD).box(0, y + .56, 0, w, .05, .05, 'ew').box(0, y + 2.3, 0, w, .06, .05, 'ew'); m.look(IRON).box(-w / 2, y + .5, 0, .09, 2.35, .09, 'b') }) } })
}
/** Two cream pillars where the drive leaves the road, east of the railing. */
const GATE: Point[] = [[3288.3, 7195.6], [3296.2, 7194.9]].map(q => local(q[0], q[1]))
const gate = (m: Mesher, ctx: Ctx, base: number) => { for (const p of GATE) { const y = ctx.ground.base(...world(...p)) - base; m.look(CREAM).box(p[0], y - .5, p[1], .62, 3.3, .62, 'b'); m.look({ ...CREAM, col: 0xefebe0 }).box(p[0], y + 2.8, p[1], .8, .14, .8, '') } }
const near: Part = (m, _, __) => { m.push().turn(TURN); hall(m, true); wing(m, true); m.pop() }
const parts: Part[] = [(m, ctx, y) => { m.push().turn(TURN); terrace(m, ctx, y, true); m.pop() }, m => { m.push().turn(TURN); dome(m, true); m.pop() }, (m, ctx, y) => { m.push().turn(TURN); railing(m, ctx, y, true); lamps(m, ctx, y); gate(m, ctx, y); m.pop() }]
/** Globes on posts in the garden. guess: their places; the photos show three. */
const LAMPS: Point[] = [[17, -27], [3, -27], [-12, -27], [30, -26]]
const lamps = (m: Mesher, ctx: Ctx, base: number) => { for (const p of LAMPS) { const y = ctx.ground.base(...world(...p)) - base; m.look(IRON).lathe(p[0], y, p[1], [[.09, -.2], [.06, .3], [.045, 2.7]], 7); m.look({ col: 0xf4f0e4, rough: .3, glow: .7 }).lathe(p[0], y + 2.7, p[1], [[.05, 0], [.2, .1], [.24, .25], [.18, .42], [0, .5]], 9) } }
const tips: Part = (m, ctx, base) => { m.push().turn(TURN); m.look(GOLD); const g = (p: Point) => ctx.ground.base(...world(...p)) - base; lines((a, b, l) => { const n = Math.round(l / .145); for (let i = 0; i < n; i++) { const k = (i + .5) / n, p: Point = [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]; m.lathe(p[0], g(p) + 2.62, p[1], [[.035, 0], [.02, .09], [0, .16]], 4) } }); m.pop() }
const ghat: Landmark = { id: 'bapu-ghat', name: 'Bapu Ghat', at: AT, r: 82, reach: 380, closeReach: 70, near, parts, close: tips,
  far: (m, ctx, y) => { m.push().turn(TURN); hall(m, false); wing(m, false); terrace(m, ctx, y, false); dome(m, false); railing(m, ctx, y, false); m.pop() },
  solids: (o, ctx) => {
    const y = ctx.ground.base(...AT), wall = (a: Point, b: Point, h: number) => o.addWall(...world(...a), ...world(...b), y - 3, y + h), box = (x0: number, z0: number, x1: number, z1: number, h: number) => { wall([x0, z0], [x1, z0], h); wall([x1, z0], [x1, z1], h); wall([x1, z1], [x0, z1], h); wall([x0, z1], [x0, z0], h) }
    HALL.forEach((a, i) => wall(a, HALL[(i + 1) % HALL.length], TOP)); box(...WING, TOP); box(-26.6, -14.5, -17, -10.3, TOP); wall([WAY[1], FRONT], [EAST, FRONT], WALL); wall([EAST, FRONT], [EAST, 4.6], WALL); wall([WEST, FRONT], [WAY[0], FRONT], WALL)
    for (const [o, a, b] of FLANKS) { wall(o, a, WALL); wall(a, b, 1.8) } lines((a, b) => o.addWall(...world(...a), ...world(...b), Math.min(ctx.ground.base(...world(...a)), ctx.ground.base(...world(...b))) - 1, Math.max(ctx.ground.base(...world(...a)), ctx.ground.base(...world(...b))) + 2.6))
    for (const p of GATE) { const [x, z] = world(...p), g = ctx.ground.base(x, z); o.addCircle(x, z, .42, g - .5, g + 2.9) }
  } }
export default ghat
