// Foot bridge of the HMDA over the main road at the IDPL crossing: a covered lattice deck in blue grey steel between two lift towers clad in light grey sheets with dark joints, roofed stairs behind each tower. From street
// photos of 11 June 2022 (KartaView 1515123929 to 1515124041, CC BY-SA 4.0, looked at only); in February 2021 it was being built (Mapillary 475183433753081). Facts and guesses: docs/research/landmarks/idpl-footbridge.json
import type { Landmark } from '../index.ts'
import type { Look, Mesher, V3 } from '../../core/mesh.ts'
import type { Ctx } from '../../core/types.ts'
import type { Solids } from '../../core/solids.ts'
import { BUCKET, PATTERN } from '../../core/mesh.ts'
import { TEX } from '../../core/texindex.ts'
import { words } from '../../build/letters.ts'

/** Over the middle of the divider. x goes across the road to the east, z along it to the south. */
const AT: [number, number] = [7128.4, -5437.2], TURN = 10.1, C = Math.cos(TURN * Math.PI / 180), S = Math.sin(TURN * Math.PI / 180)
const SIDE = 14.7, T = 1.65, HALF = 1.35, FLOOR = 6.1, HIGH = 2.8, TOWER = 12.9
const CLAD: Look = { tex: TEX.acp_panel, col: 0xb9bec2, rough: .42, metal: .25, age: .3 }, JOINT: Look = { col: 0x343b44, rough: .5, metal: .2, age: .2 }, STEEL: Look = { col: 0x46566b, rough: .5, metal: .35, age: .35 }, FLOORS: Look = { tex: TEX.concrete, col: 0x8d8b86, rough: .9, age: .5 }, SHEET: Look = { tex: TEX.corrugated, col: 0x4c535b, rough: .55, metal: .4, age: .4 }
const w = (x: number, z: number): [number, number] => [AT[0] + C * x - S * z, AT[1] + S * x + C * z], g = (ctx: Ctx, x: number, z: number) => ctx.ground.base(...w(x, z))
const floor = (ctx: Ctx) => Math.max(...[-11, -7, -3, 3, 7, 11].map(x => g(ctx, x, 0))) + FLOOR
const low = (ctx: Ctx, x: number) => Math.min(...[-T, T].flatMap(a => [-T, T].map(b => g(ctx, x + a, b))))

function tower(m: Mesher, x: number, y0: number, y1: number, fine: boolean) {
  m.look(CLAD).box(x, y0 - .5, 0, T * 2, y1 - y0 + .5, T * 2, 'bt'); m.look({ tex: TEX.concrete, col: 0xa9a59c, rough: .9, age: .5 }).box(x, y0 - .5, 0, T * 2 + .5, .85, T * 2 + .5, 'b')
  m.look(JOINT).box(x, y1, 0, T * 2 + .12, .28, T * 2 + .12, ''); if (!fine) return
  for (const h of [.33, .62, .87]) m.box(x, y0 + (y1 - y0) * h, 0, T * 2 + .03, .13, T * 2 + .03, ''); for (let y = y0 + 1.3; y < y1 - .5; y += 1.35) m.box(x, y, 0, T * 2 + .012, .025, T * 2 + .012, 'tb')
  for (const e of [-1, 1]) { m.box(x + e * .55, y0 + .4, 0, .03, y1 - y0 - .5, T * 2 + .015, 'tbew'); m.box(x, y0 + .4, e * .55, T * 2 + .015, y1 - y0 - .5, .03, 'tbns') }
  m.look({ col: 0x2f4058, rough: .5 }); for (const k of [0, 180]) { m.push().move(x, 0, 0).turn(k); words(m, 'HMDA', 0, y1 - 1.45, T + .02, .62, { mid: true, d: .05 }); m.pop() }
  m.look({ col: 0x1f5fa8, rough: .4 }).box(x + (x < 0 ? .7 : -.7), y0 + 2.7, T + .03, 1.1, 1.3, .05, 'n'); m.look({ col: 0xeef0f0, rough: .4 }).box(x + (x < 0 ? .7 : -.7), y0 + 3.15, T + .06, .8, .5, .02, 'n')
}
function deck(m: Mesher, y: number, fine: boolean) {
  const x0 = -SIDE + T, L = 2 * -x0, k = 12, p = (i: number) => x0 + L * i / k; m.look(FLOORS).box(0, y - .18, 0, L, .18, HALF * 2, 'ew'); m.look(SHEET).box(0, y + HIGH, 0, L, .07, HALF * 2 + .5, 'ew')
  for (const e of [-HALF, HALF]) { m.look(STEEL).box(0, y - .5, e, L, .34, .2, 'ew').box(0, y + HIGH - .24, e, L, .24, .2, 'ew')
    if (!fine) { m.look({ ...STEEL, col: 0x6b7a8c }).box(0, y + .1, e, L, .9, .05, 'ewtb'); for (let i = 0; i <= k; i += 2) m.look(STEEL).box(p(i), y, e, .18, HIGH, .16, 'tb'); continue }
    m.look(STEEL); for (let i = 0; i <= k; i++) m.box(p(i), y - .2, e, i % 4 ? .13 : .3, HIGH, .15, 'tb'); for (let i = 0; i < k; i++) m.bar([p(i), y + (i % 2 ? HIGH - .2 : -.1), e], [p(i + 1), y + (i % 2 ? -.1 : HIGH - .2), e], .075, .075, 4)
    for (const h of [.55, 1.15]) m.box(0, y + h, e * .95, L, .05, .05, 'ew'); m.look({ tex: PATTERN.bars, pitch: .14, fill: .2, col: 0x56657a, rough: .5, metal: .4 }, BUCKET.CUT).quad([x0, y + .05, e * .95], [-x0, y + .05, e * .95], [-x0, y + 1.15, e * .95], [x0, y + 1.15, e * .95], 0, 0, L, 1.1) }
  if (fine) { m.look({ col: 0x3b4757, rough: .5 }); for (let i = 0; i <= k; i++) m.box(p(i), y - .42, 0, .14, .24, HALF * 2, 'ns'); m.look({ col: 0xfff3dc, glow: .9, age: 0 }); for (let i = 1; i < k; i += 3) m.box(p(i), y + HIGH - .07, 0, 1.2, .05, .12, 't') }
}
/** Two flights with a landing, down to the north beside the road, under a roof of sheet iron. */
const RUN = 5.6, LAND = 1.6, WIDE = 1.05, TOP = -T - .05
function stairs(m: Mesher, ctx: Ctx, x: number, y: number, fine: boolean) {
  const foot = TOP - 2 * RUN - LAND, lo = g(ctx, x, foot), mid = lo + (y - lo) / 2, P: [number, number][] = [[TOP, y], [TOP - RUN, mid], [TOP - RUN - LAND, mid], [foot, lo]]
  const both = (a: V3, b: V3, c: V3, d: V3) => { m.quad(a, b, c, d); m.quad(b, a, d, c) }
  for (let i = 0; i < 3; i++) { const [za, ya] = P[i], [zb, yb] = P[i + 1], n = !fine || ya === yb ? 1 : Math.round((ya - yb) / .165)
    m.look(STEEL); for (const e of [-WIDE, WIDE]) both([x + e, ya - .34, za], [x + e, yb - .34, zb], [x + e, yb + .1, zb], [x + e, ya + .1, za])
    m.look({ ...FLOORS, col: 0x7b7974 }); if (n === 1) both([x - WIDE, ya, za], [x - WIDE, yb, zb], [x + WIDE, yb, zb], [x + WIDE, ya, za]); else for (let j = 0; j < n; j++) { const z = za + (zb - za) * (j + .5) / n, v = ya + (yb - ya) * (j + 1) / n, d = Math.abs(zb - za) / n; m.box(x, v - .04, z, WIDE * 2, .05, d + .02, ''); m.box(x, v, z + d / 2, WIDE * 2, .17, .02, 'tb') }
    if (fine) for (const e of [-WIDE, WIDE]) { m.look({ tex: PATTERN.bars, pitch: .15, fill: .18, col: 0x56657a, rough: .5, metal: .4 }, BUCKET.CUT); both([x + e, ya + .1, za], [x + e, yb + .1, zb], [x + e, yb + 1.05, zb], [x + e, ya + 1.05, za]); m.look(STEEL).bar([x + e, ya + 1.08, za], [x + e, yb + 1.08, zb], .035, .035, 5) }
    m.look(SHEET); const h = 2.35, q = WIDE + .3; both([x - q, ya + h, za], [x - q, yb + h, zb], [x + q, yb + h, zb], [x + q, ya + h, za]) }
  m.look(STEEL); for (const [z, v] of [[TOP - RUN, mid], [TOP - RUN - LAND, mid]]) for (const e of [-WIDE, WIDE]) { const b = g(ctx, x + e, z) - .3; m.box(x + e, b, z, .18, v + 2.35 - b, .18, 'tb') } for (const e of [-WIDE, WIDE]) m.box(x + e, lo - .3, foot, .12, 2.65, .12, 'tb')
}
const all = (fine: boolean) => (m: Mesher, ctx: Ctx, y0: number) => {
  m.push().move(0, -y0, 0).turn(TURN); const y = floor(ctx); deck(m, y, fine); for (const x of [-SIDE, SIDE]) { const b = low(ctx, x); tower(m, x, b, y - FLOOR + TOWER, fine); stairs(m, ctx, x, y, fine) }
  if (fine) for (const x of [-SIDE, SIDE]) { const b = g(ctx, x, 0), e = x < 0 ? -1 : 1; m.look({ col: 0x8c9499, rough: .4, metal: .7, age: .2 }).box(x + e * (T + .02), b + .1, 0, .05, 2.2, 1.3, 'b'); m.look({ col: 0x23272c, rough: .6 }).box(x - e * (T + .01), y, 0, .05, 2.3, HALF * 1.6, 'b') }
  m.pop()
}
const box = (s: Solids, x0: number, z0: number, x1: number, z1: number, lo: number, hi: number) => { const P = [w(x0, z0), w(x1, z0), w(x1, z1), w(x0, z1)]; P.forEach((p, i) => s.addWall(...p, ...P[(i + 1) % 4], lo, hi)) }
const bridge: Landmark = {
  id: 'idpl-footbridge', name: 'IDPL foot bridge', at: AT, r: 24, reach: 280, far: all(false), near: all(true),
  solids(s, ctx) { const y = floor(ctx); for (const x of [-SIDE, SIDE]) { box(s, x - T, -T, x + T, T, low(ctx, x) - 1, y + 6); const f = TOP - 2 * RUN - LAND; box(s, x - WIDE, f, x + WIDE, TOP - RUN - LAND, g(ctx, x, f) - 1, g(ctx, x, f) + 3); for (const z of [TOP - RUN, TOP - RUN - LAND]) for (const e of [-WIDE, WIDE]) s.addCircle(...w(x + e, z), .16, g(ctx, x, z) - 1, y) } },
}
export default bridge
