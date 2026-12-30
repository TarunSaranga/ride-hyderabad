// Nehru Zoological Park, opened on 6 October 1963: the gate with its two blue tents, the roundabout with five curved tubes before it, and the wall round the zoo.
// Look and proportions from seven photos on Wikimedia Commons (looked at only), places from OpenStreetMap. Facts: docs/research/landmarks/zoo-gate.json. The wall's line is made by pipeline/attapur-zoo/walls.py.
// guess: heights (scaled from people beside the gate, +-15 %), the back of the gate, the wall away from the gate.
import type { Landmark, Part } from '../index.ts'
import { BUCKET, PATTERN, type Mesher, type V3 } from '../../core/mesh.ts'
import type { Ctx } from '../../core/types.ts'
import { TEX } from '../../core/texindex.ts'
import { words } from '../../build/letters.ts'
import WALL from './wall.json' with { type: 'json' }

type P = readonly [number, number]
const TILE = { tex: TEX.ceramic_tile, col: 0x8a3a2a, rough: .5, bump: .3, age: .3 }, JOINT = { col: 0x2c211e, rough: .8 }, CLOTH = { col: 0x2f62ad, rough: .55, age: .3 }, RIB = { col: 0xe8ecef, rough: .5 }, IRON = { col: 0x17181a, rough: .5, metal: .4 }, CREAM = { col: 0xece4cf, rough: .5 }, MARBLE = { col: 0xe4e2dc, rough: .35 }
const STONE = { tex: TEX.stone_rubble, col: 0x8d8b85, rough: .95, bump: .6, age: .6 }, GRANITE = { tex: TEX.granite_clad, col: 0x3d4043, rough: .5, age: .4 }, STEEL = { tex: TEX.acp_panel, col: 0xc3c6c6, rough: .35, metal: .5, age: .3 }, PAVE = { tex: TEX.footpath_tile, col: 0xb7ac9c, rough: .9, age: .5 }, LEAF = { tex: TEX.leaf_litter, col: 0x2f4c26, rough: .95, bump: 1 }, RED = { tex: TEX.leaf_litter, col: 0x54251d, rough: .95, bump: 1 }, KERB = { tex: TEX.concrete, col: 0xb9b5ab, rough: .9, age: .5 }

// ---- the gate. Its own frame: -z out of the zoo to the road, +x to the south (on the left of someone who comes in)
const GATE: P = [7273.2, 9652.2], OUT = 101.5, HALF = 13.6, LOW = 4.7, HIGH = 5.9
/** Openings: middle and width. */
const DOORS = [[6.4, 8.2], [-6.4, 8.2]] as const
function tent(m: Mesher, x: number, z: number, y: number, r: number, h: number, fine: boolean) {
  const n = fine ? 40 : 14, rows = fine ? 10 : 4, at = (t: number): [number, number] => [.42 + (r - .42) * (1 - t) ** 1.75, h * t]
  m.look(CLOTH).lathe(x, y, z, Array.from({ length: rows + 1 }, (_, i) => at(i / rows)), n)
  if (fine) { m.look(RIB); for (let k = 0; k < 20; k++) { const a = k / 20 * 2 * Math.PI; for (let i = 0; i < rows; i++) { const [r0, h0] = at(i / rows), [r1, h1] = at((i + 1) / rows), p = (q: number, g: number): V3 => [x + (q + .02) * Math.cos(a), y + g + .02, z + (q + .02) * Math.sin(a)]; m.bar(p(r0, h0), p(r1, h1), .055, .04, 4) } } }
  m.look({ col: 0xb9bcbb, rough: .4, metal: .5 }); for (let i = 0; i < (fine ? 6 : 2); i++) { const w = 1.25 - i * (fine ? .2 : .55); m.box(x, y + h + i * (fine ? .15 : .4), z, w, fine ? .07 : .3, w, '') } if (fine) m.box(x, y + h, z, .2, 1, .2, 'b')
}
function gate(m: Mesher, fine: boolean) {
  const piers = [[-12, 3.1], [0, 4.6], [12, 3.1]] as const; m.look(TILE); for (const [x, w] of piers) { m.box(x, -.8, 0, w, LOW + .8, 2.2, 'bt'); if (fine) { m.look(TILE); for (const s of [-1, 1]) m.box(x + s * (w / 2 - .5), -.8, -1.2, .8, LOW + .8, .3, 'bts'); m.look(JOINT); for (const h of [1.2, 2.4, 3.6]) m.box(x, h, -1.105, w, .04, .02, 's'); m.look(TILE) } }
  m.look(TILE).box(0, LOW, 0, 2 * HALF, HIGH - LOW, 2.6, ''); if (fine) { m.look(JOINT); for (let x = -HALF + 1.7; x < HALF; x += 1.7) m.box(x, LOW, -1.31, .035, HIGH - LOW, .02, 's') }
  for (const [x] of DOORS) tent(m, x, 1.2, HIGH - .1, 5.9, 4.3, fine)
  if (!fine) return
  // letters: English over the southern opening; the Telugu line over the other one is left out
  m.push().turn(180); m.look(CREAM); words(m, 'Nehru Zoological Park', -6.4, LOW + .36, 1.32, .52, { d: .06, mid: true, w: .2 }); m.pop()
  // iron gates, folded back into the openings; a white slab of marble and a bronze plate on the middle pier
  for (const [x, w] of DOORS) for (const s of [-1, 1]) { m.push().move(x + s * w / 2, 0, .9).turn(-s * 78); const l = w / 2 - .2; m.look(IRON).box(-s * l / 2, .15, 0, l, .1, .06, '').box(-s * l / 2, 3.2, 0, l, .1, .06, '').box(-s * l / 2, 1.3, 0, l, .08, .06, '').box(-s * l, .1, 0, .1, 3.3, .1, ''); m.look({ tex: PATTERN.bars, pitch: .16, fill: .22, ...IRON }, BUCKET.CUT); m.quad([l / 2 * (1 - s), .2, 0], [-l / 2 * (1 + s), .2, 0], [-l / 2 * (1 + s), 3.2, 0], [l / 2 * (1 - s), 3.2, 0]).quad([-l / 2 * (1 + s), .2, 0], [l / 2 * (1 - s), .2, 0], [l / 2 * (1 - s), 3.2, 0], [-l / 2 * (1 + s), 3.2, 0]); m.pop() }
  m.look(MARBLE).box(0, 1.1, -1.14, 1.3, 1.75, .08, 's'); m.look({ col: 0x2b2a28, rough: .6 }); m.push().turn(180); const line = (t: string, y: number, h: number) => words(m, t, 0, y, 1.19, h, { mid: true }); line('HYDERABAD ZOOLOGICAL PARK', 2.5, .065); line('OPENED', 2.34, .05); line('BY', 2.22, .04); line('GENERAL S.M.SRINAGESH', 2.06, .07); line('GOVERNOR', 1.92, .05); line('OF', 1.82, .04); line('ANDHRA PRADESH', 1.68, .055); m.pop(); m.look({ col: 0x5a4231, rough: .5, metal: .4 }).box(0, 3.05, -1.13, .85, .62, .06, 's')
  // beds of coloured shrubs at the foot of the middle pier, and the raised pavement in red and yellow before the southern side
  for (let i = 0; i < 9; i++) { m.look(i % 3 ? LEAF : RED); m.lathe(-1.9 + i * .48, -.1, -1.75 - (i % 2) * .35, [[.05, 0], [.38, .22], [.3, .55], [0, .75]], 7) } m.look(KERB).box(0, -.3, -1.95, 5, .42, 1.6, 'b')
  // the shed beside the way in (OpenStreetMap 1072143073): a curved roof on posts
  m.look({ tex: TEX.corrugated, col: 0x4f7d72, rough: .6, metal: .2, age: .5 }); const k = 8, w = 3.7, X = 12; for (let i = 0; i < k; i++) { const a = (t: number): [number, number] => [X + w * Math.cos(Math.PI * t), 3 + 1.1 * Math.sin(Math.PI * t)], [x0, y0] = a(i / k), [x1, y1] = a((i + 1) / k); m.quad([x0, y0, 26], [x0, y0, 3], [x1, y1, 3], [x1, y1, 26]).quad([x1, y1, 26], [x1, y1, 3], [x0, y0, 3], [x0, y0, 26]) } m.look(IRON); for (let z = 3.2; z < 26; z += 3.8) for (const s of [-1, 1]) m.bar([X + s * w, -.4, z], [X + s * w, 3, z], .05, .05, 6)
}
const turned = (deg: number, f: (m: Mesher, ctx: Ctx, y: number) => void): Part => (m, c, y) => { m.push().turn(deg); f(m, c, y); m.pop() }
const [CO, SO] = [Math.cos(OUT * Math.PI / 180), Math.sin(OUT * Math.PI / 180)], out = (x: number, z: number): P => [GATE[0] + x * CO - z * SO, GATE[1] + x * SO + z * CO]
const zoo: Landmark = {
  id: 'zoo-gate', name: 'Nehru Zoological Park, gate', at: [GATE[0], GATE[1]], r: 30, reach: 420, far: turned(OUT, m => gate(m, false)), near: turned(OUT, m => gate(m, true)),
  solids(s, _, y) { for (const [x, w] of [[-12, 3.1], [0, 4.6], [12, 3.1]] as const) { const q = ([[-1, -1], [1, -1], [1, 1], [-1, 1]] as const).map(([a, b]) => out(x + a * w / 2, b * 1.2)); q.forEach((p, i) => { const r = q[(i + 1) % 4]; s.addWall(p[0], p[1], r[0], r[1], y - 1, y + HIGH) }) } },
}

// ---- the roundabout before it: hedges in red and green, a terrace of dark granite, a drum of steel and five tubes that lean out at both ends
const ROUND: P = [7298.7, 9663.5], ring = (m: Mesher, r0: number, r1: number, y0: number, y1: number, n: number, top: boolean) => { m.lathe(0, 0, 0, [[r1, y0], [r1, y1], ...(top ? [[r0, y1], [r0, y0]] as [number, number][] : [])], n) }
const TUBES = [0x2f7fa8, 0xb9b4c6, 0x1f7d63, 0x7c3138, 0xc9ccc4]
/** A ring whose top follows the ground: outer and inner radius, height of its top over the ground below. */
function lie(m: Mesher, ctx: Ctx, y: number, r0: number, r1: number, top: number, n: number, inner: boolean) {
  const at = (r: number, i: number, h: number | null): V3 => { const a = i / n * 2 * Math.PI, x = r * Math.cos(a), z = r * Math.sin(a), g = ctx.ground.base(ROUND[0] + r1 * Math.cos(a), ROUND[1] + r1 * Math.sin(a)) - y; return [x, h === null ? g - .5 : g + h, z] }
  for (let i = 0; i < n; i++) { const j = i + 1; m.quad(at(r1, j, null), at(r1, i, null), at(r1, i, top), at(r1, j, top)).quad(at(r1, j, top), at(r1, i, top), at(r0, i, top), at(r0, j, top)); if (inner) m.quad(at(r0, i, null), at(r0, j, null), at(r0, j, top), at(r0, i, top)) }
}
function roundabout(m: Mesher, ctx: Ctx, y: number, fine: boolean) {
  const n = fine ? 64 : 20; m.look(KERB); lie(m, ctx, y, 19, 19.4, .16, n, false); m.look(PAVE); lie(m, ctx, y, 16.5, 19, .15, n, false)
  m.look(LEAF); lie(m, ctx, y, 15.2, 16.5, .75, n, true); m.look(RED); lie(m, ctx, y, 13.3, 15, 1.15, n, true); m.look({ tex: TEX.lawn, col: 0x5d8a3e, rough: .95 }).lathe(0, 0, 0, [[13.3, .1], [10.4, .16]], n)
  m.look(GRANITE); for (let i = 0; i < 4; i++) ring(m, 4, 10.4 - i * .55, i ? i * .42 - .02 : -.5, (i + 1) * .42, n, false), m.lathe(0, 0, 0, [[10.4 - i * .55, (i + 1) * .42], [i < 3 ? 9.85 - i * .55 : 0, (i + 1) * .42]], n)
  m.look(STEEL).lathe(0, 1.68, 0, [[4.5, 0], [4.05, .95], [3.85, .95]], fine ? 40 : 14); m.look(GRANITE).lathe(0, 1.68, 0, [[3.95, .95], [3.95, 1.02], [3.4, 1.02]], fine ? 40 : 14); m.look(STEEL).lathe(0, 2.7, 0, [[3.4, 0], [2.85, .5], [0, .5]], fine ? 40 : 14)
  // every tube bends once: 1.9 m from the axis at the foot, .5 m at two thirds, 1.1 m at the top
  const k = fine ? 16 : 5; TUBES.forEach((col, i) => { m.look({ col, rough: .35, metal: .35, age: .3 }); const a = i / 5 * 2 * Math.PI + .5, H = 10.2 - (i % 2) * .6, p = (t: number): V3 => { const r = .52 + 1.55 * Math.max(0, 1 - t / .66) ** 1.7 + .75 * Math.max(0, (t - .66) / .34) ** 1.6; return [r * Math.cos(a), 3.2 + H * t, r * Math.sin(a)] }; for (let j = 0; j < k; j++) m.bar(p(j / k), p((j + 1) / k), .4 - .06 * j / k, .4 - .06 * (j + 1) / k, fine ? 14 : 6, j === k - 1) })
  if (!fine) return
  // black posts with golden knobs and wire between them, two flights of steps with rails of steel
  const posts = 28, R = 11.6, at = (i: number, r = R): [number, number] => [r * Math.cos(i / posts * 2 * Math.PI), r * Math.sin(i / posts * 2 * Math.PI)]
  for (let i = 0; i < posts; i++) { const [x, z] = at(i), [u, v] = at(i + 1); m.look(IRON).bar([x, 0, z], [x, 1.5, z], .05, .05, 6); m.look({ col: 0xb98f2c, rough: .4, metal: .6 }).lathe(x, 1.5, z, [[.03, 0], [.09, .06], [.06, .14], [0, .17]], 7); if (i % 14 === 3) continue; m.look({ tex: PATTERN.chain, pitch: .07, fill: .12, col: 0x3a3c3e, rough: .6 }, BUCKET.CUT).quad([x, .15, z], [u, .15, v], [u, 1.3, v], [x, 1.3, z]).quad([u, .15, v], [x, .15, z], [x, 1.3, z], [u, 1.3, v]) }
  for (const i of [3.5, 17.5]) { const a = i / posts * 360; m.push().turn(a + 90); m.look(GRANITE); for (let j = 0; j < 6; j++) m.box(0, -.3, -11 + j * .36, 2.6, .5 + j * .27, .37, 'bs'); m.look({ col: 0xb8bcbf, rough: .3, metal: .8 }); for (const s of [-1.35, 1.35]) for (const h of [.55, .95]) m.bar([s, h, -11.2], [s, h + 1.65, -8.8], .03, .03, 6); m.pop() }
}
const circle: Landmark = {
  id: 'zoo-roundabout', name: 'Roundabout before the zoo', at: [ROUND[0], ROUND[1]], r: 20, reach: 380, far: (m, c, y) => roundabout(m, c, y, false), near: (m, c, y) => roundabout(m, c, y, true),
  solids(s, _, y) { s.addCircle(ROUND[0], ROUND[1], 16.4, y - 1, y + 1.2); s.addCircle(ROUND[0], ROUND[1], 4.4, y - 1, y + 13) },
}

// ---- the wall, in four stretches
const BODY = 1.95, SPIKE = 2.85, LINES = WALL as [number, number][][]
interface Seg { a: P; b: P }
const cut = (keep: (x: number, z: number) => boolean) => { const o: Seg[] = []; for (const l of LINES) for (let i = 0; i + 1 < l.length; i++) { const [a, b] = [l[i], l[i + 1]], n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 9)), at = (t: number): P => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; for (let k = 0; k < n; k++) { const s = { a: at(k / n), b: at((k + 1) / n) }; if (keep((s.a[0] + s.b[0]) / 2, (s.a[1] + s.b[1]) / 2)) o.push(s) } } return o }
function wall(m: Mesher, ctx: Ctx, y: number, S: readonly Seg[], at: P, fine: boolean) {
  for (const { a, b } of S) {
    const g = (p: P) => ctx.ground.base(p[0], p[1]) - y, ga = g(a), gb = g(b), l = Math.hypot(b[0] - a[0], b[1] - a[1]), n: P = [-(b[1] - a[1]) / l * .19, (b[0] - a[0]) / l * .19], v = (p: P, s: number, h: number): V3 => [p[0] + n[0] * s - at[0], (p === a ? ga : gb) + h, p[1] + n[1] * s - at[1]]
    m.look(STONE).quad(v(a, 1, -.7), v(b, 1, -.7), v(b, 1, BODY), v(a, 1, BODY), 0, 0, l, BODY + .7).quad(v(b, -1, -.7), v(a, -1, -.7), v(a, -1, BODY), v(b, -1, BODY), 0, 0, l, BODY + .7); m.look(KERB).quad(v(a, 1.2, BODY), v(b, 1.2, BODY), v(b, -1.2, BODY), v(a, -1.2, BODY), 0, 0, l, .45)
    if (!fine) continue
    m.look(IRON).bar(v(a, 0, BODY), v(a, 0, SPIKE), .035, .03, 4).bar(v(a, 0, SPIKE - .25), v(b, 0, SPIKE - .25), .02, .02, 3).bar(v(a, 0, BODY + .12), v(b, 0, BODY + .12), .02, .02, 3)
    m.look({ tex: PATTERN.bars, pitch: .14, fill: .17, ...IRON }, BUCKET.CUT).quad(v(a, 0, BODY), v(b, 0, BODY), v(b, 0, SPIKE), v(a, 0, SPIKE), 0, 0, l, SPIKE - BODY).quad(v(b, 0, BODY), v(a, 0, BODY), v(a, 0, SPIKE), v(b, 0, SPIKE), 0, 0, l, SPIKE - BODY)
  }
}
const stretch = (id: string, name: string, at: P, keep: (x: number, z: number) => boolean): Landmark => { const S = cut(keep), r = Math.max(...S.flatMap(s => [s.a, s.b]).map(p => Math.hypot(p[0] - at[0], p[1] - at[1]))) + 2; return {
  id, name, at: [at[0], at[1]], r, reach: 180, far: (m, c, y) => wall(m, c, y, S, at, false), near: (m, c, y) => wall(m, c, y, S, at, true),
  solids(s, ctx) { for (const { a, b } of S) { const g = Math.min(ctx.ground.base(a[0], a[1]), ctx.ground.base(b[0], b[1])); s.addWall(a[0], a[1], b[0], b[1], g - 1, g + SPIKE + .4) } } } }
export const each: Landmark[] = [zoo, circle,
  stretch('zoo-wall-east', 'Wall of the zoo, Zoo Park Road', [7360, 9640], (x, z) => x > 7215 && z > 9180 || x > 7215 && z > 9900), stretch('zoo-wall-south', 'Wall of the zoo, south', [6990, 10215], (x, z) => z > 10100 && x <= 7215),
  stretch('zoo-wall-north', 'Wall of the zoo, north', [7060, 9080], (x, z) => z <= 9180 && x > 6540), stretch('zoo-wall-west', 'Wall of the zoo, north-west', [6130, 9260], (x, z) => x <= 6540 && z < 9800)]
