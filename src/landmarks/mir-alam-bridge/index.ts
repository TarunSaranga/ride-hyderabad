// The new bridge over Mir Alam Tank, 2.5 km from the Bengaluru highway to Chintalmet, under construction since 2026: the works as the satellite saw them on 13 December 2026, a bank of earth through the water with a working platform for every pier.
// The bank and its platforms are ground (pipeline/attapur-zoo/facts.py, BANK). Facts: docs/research/landmarks/mir-alam-bridge.json
// guess: how far each pier has come, the two rigs and what lies about; no open photo of the works was found. The finished bridge is not drawn, since it does not stand.
import type { Landmark, Part } from '../index.ts'
import type { Mesher } from '../../core/mesh.ts'
import type { Ctx } from '../../core/types.ts'
import { TEX } from '../../core/texindex.ts'

type P = readonly [number, number]
const BANK: readonly P[] = [[5626, 9746], [5700, 9822], [5790, 9905], [5860, 9972], [5950, 10060], [6050, 10170], [6150, 10282], [6250, 10378], [6350, 10473], [6450, 10570], [6540, 10662], [6620, 10730], [6700, 10815], [6750, 10900], [6782, 10985], [6788, 11060], [6766, 11130]]
/** As in facts.py: the platforms lie to the north-east, one every 34 m. */
const PADS = [150, 1010, 34] as const, AT: P = [6110, 10220]
const STEPS = BANK.slice(1).map((b, i) => { const a = BANK[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return { a, l, u: [(b[0] - a[0]) / l, (b[1] - a[1]) / l] as P } })
const along = (s: number) => { for (const q of STEPS) { if (s <= q.l) return { p: [q.a[0] + q.u[0] * s, q.a[1] + q.u[1] * s] as P, u: q.u }; s -= q.l } const q = STEPS[STEPS.length - 1]; return { p: BANK[BANK.length - 1], u: q.u } }
interface Pier { x: number; z: number; h: number; state: number; i: number }
const PIERS: Pier[] = []; for (let s = PADS[0], i = 0; s < PADS[1]; s += PADS[2], i++) { const { p, u } = along(s); PIERS.push({ x: p[0] + u[1] * 17, z: p[1] - u[0] * 17, h: Math.atan2(u[1], u[0]) * 180 / Math.PI, state: [3, 3, 2, 3, 3, 3, 2, 3, 1, 3, 2, 2, 3, 1, 2, 1, 0, 2, 1, 1, 0, 1, 0, 0, 0, 0][i] ?? 0, i }) }
const CONCRETE = { tex: TEX.concrete, col: 0xb4b1a8, rough: .9, age: .3 }, FRESH = { tex: TEX.concrete, col: 0xa29f97, rough: .9, age: .5 }, REBAR = { col: 0x7a4a30, rough: .8, metal: .3 }, SHUTTER = { col: 0x4d5a63, rough: .6, metal: .5 }, YELLOW = { col: 0xc79a1f, rough: .5, metal: .2 }, BLACK = { col: 0x24262a, rough: .7 }, CASING = { col: 0x6b4d3a, rough: .7, metal: .4 }
/** 3: columns stand with their starter bars; 2: a pile cap with bars or shuttering; 1: steel casings of the piles; 0: only the platform. */
const pier = (m: Mesher, ctx: Ctx, y: number, p: Pier, fine: boolean) => {
  if (!p.state) return; const g = ctx.ground.base(p.x, p.z) - y; m.push().move(p.x - AT[0], g, p.z - AT[1]).turn(p.h); const n = fine ? 16 : 8, tall = 7.2 + (p.i * 7 % 3) * .5
  const bars = (x: number, z: number, r: number, y0: number, y1: number) => { m.look(REBAR); const k = fine ? 16 : 6; for (let i = 0; i < k; i++) { const a = i / k * 2 * Math.PI; m.bar([x + r * Math.cos(a), y0, z + r * Math.sin(a)], [x + r * Math.cos(a) * 1.02, y1, z + r * Math.sin(a) * 1.02], .02, .02, 3) } if (fine) for (let h = y0 + .3; h < y1; h += .5) m.lathe(x, h, z, [[r * 1.02, 0], [r * 1.02, .03]], 12) }
  if (p.state === 1) { m.look(CASING); for (const x of [-2.2, 2.2]) for (const z of [-3.4, 3.4]) m.lathe(x, -1, z, [[.62, 0], [.62, 2.2 + (p.i + (x > 0 ? 1 : 0)) % 2 * .7], [.55, 2.2 + (p.i + (x > 0 ? 1 : 0)) % 2 * .7]], n) }
  else { m.look(FRESH).box(0, -1, 0, 7.2, 1.9, 11, 'b'); for (const z of [-3.1, 3.1]) if (p.state === 3) { m.look(CONCRETE).lathe(0, .9, z, [[1, 0], [1, tall]], n); bars(0, z, .82, .9 + tall, 2.6 + tall) } else if ((p.i & 1) === 0) { m.look(SHUTTER).lathe(0, .9, z, [[1.08, 0], [1.08, 3.4]], n); if (fine) for (const h of [0, 1.7, 3.3]) m.lathe(0, .9 + h, z, [[1.2, 0], [1.2, .1]], n); bars(0, z, .82, 4.2, 7.4) } else bars(0, z, .82, .9, 6.4) }
  m.pop()
}
/** A crawler rig for the piles: tracks, body, tall lattice mast with the drill. */
const rig = (m: Mesher, ctx: Ctx, y: number, s: number, turn: number, fine: boolean) => {
  const { p, u } = along(s), x = p[0] + u[1] * 9, z = p[1] - u[0] * 9; m.push().move(x - AT[0], ctx.ground.base(x, z) - y, z - AT[1]).turn(turn); m.look(BLACK).box(-1.5, 0, 0, .7, .9, 4.6, '').box(1.5, 0, 0, .7, .9, 4.6, ''); m.look(YELLOW).box(0, .95, .7, 2.9, 1.9, 4.4, '').box(-1, 2.85, -.6, .9, .5, 1.4, 'b'); m.look(BLACK).box(-1.05, 1.3, -1.7, .95, 1.5, .6, '')
  m.look(YELLOW).bar([0, 1.4, -2.3], [0, 17.5, -2.3], .28, .22, fine ? 8 : 4).bar([0, 2.4, 0], [0, 9, -2.2], .12, .12, 6).box(0, 17.4, -2.5, .9, .5, 1.2, ''); m.look({ col: 0x8d8f91, rough: .4, metal: .7 }).bar([0, .4, -3.1], [0, 15.5, -3.1], .12, .12, 6).lathe(0, .3, -3.1, [[.5, 0], [.5, 1.3], [.12, 1.5]], 10); m.pop()
}
const yard = (m: Mesher, ctx: Ctx, y: number) => { for (const [s, k] of [[330, 0], [560, 1], [820, 0], [1060, 1], [1180, 0]] as const) { const { p, u } = along(s), x = p[0] - u[1] * 5.6, z = p[1] + u[0] * 5.6; m.push().move(x - AT[0], ctx.ground.base(x, z) - y, z - AT[1]).turn(Math.atan2(u[1], u[0]) * 180 / Math.PI); if (k) { m.look({ tex: TEX.corrugated, col: 0x3c6f9e, rough: .6, metal: .3, age: .5 }).box(0, .25, 0, 6, 2.6, 2.4, ''); m.look(BLACK).box(-1.6, .3, 1.22, .9, 2, .04, '') } else { m.look(REBAR); for (let i = 0; i < 14; i++) m.bar([-5.8, .12 + (i % 3) * .1, -.7 + i * .1], [5.8, .12 + (i % 3) * .1, -.7 + i * .1], .025, .025, 3); m.look(CASING); for (let i = 0; i < 3; i++) m.push().move(8.8 + i * 1.3, .62, 0).tilt(90).lathe(0, -2.5, 0, [[.6, 0], [.6, 5]], 12).pop() } m.pop() } }
const all = (fine: boolean, from: number, to: number): Part => (m, ctx, y) => { for (const p of PIERS.slice(from, to)) pier(m, ctx, y, p, fine) }
const PIECES: Part[] = [all(true, 0, 9), all(true, 9, 18), all(true, 18, 30), (m: Mesher, ctx: Ctx, y: number) => { rig(m, ctx, y, 700, 40, true); rig(m, ctx, y, 905, -70, true); yard(m, ctx, y) }]
const works: Landmark = {
  id: 'mir-alam-bridge', name: 'Mir Alam bridge, under construction', at: [AT[0], AT[1]], r: 640, reach: 520,
  far: (m, ctx, y) => { all(false, 0, 30)(m, ctx, y); rig(m, ctx, y, 700, 40, false); rig(m, ctx, y, 905, -70, false) },
  near: PIECES[0], parts: PIECES.slice(1),
  solids(s, ctx) { for (const p of PIERS) if (p.state) { const y = ctx.ground.base(p.x, p.z); s.addCircle(p.x, p.z, p.state === 1 ? 3 : 4.4, y - 1, y + (p.state === 3 ? 9 : 2)) } },
}
export default works
