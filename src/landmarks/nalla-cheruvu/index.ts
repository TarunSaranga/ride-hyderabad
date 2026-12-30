import type { Landmark } from '../index.ts'
import { BUCKET, PATTERN, type Mesher, type V3 } from '../../core/mesh.ts'
import type { Ctx } from '../../core/types.ts'
import { TEX } from '../../core/texindex.ts'
import { words, wordsWidth } from '../../build/letters.ts'
import plan from './plan.json' with { type: 'json' }
/**
 * Fences, gates and the stage of the park round Nalla Cheruvu, opened again on 9 March 2026, and the painted wall with chain-link between Yellamma Kunta and Gajularamaram Road.
 * Water, track, lawns, lamps and benches come from the pipeline (pipeline/kukatpally/facts.py, nalla.py). Sources and guesses: docs/research/landmarks/nalla-cheruvu.json.
 */
type P = readonly [number, number]
type Row = { p: P; s: number }
const GREEN = 0x2f5b45, lines = (l: number[][][]) => l as unknown as readonly (readonly P[])[]
/** Points along a line about `step` metres apart, its corners among them. */
function along(line: readonly P[], step: number): Row[] {
  const o: Row[] = [{ p: line[0], s: 0 }]; let s = 0
  for (let i = 1; i < line.length; i++) { const a = line[i - 1], b = line[i], L = Math.hypot(b[0] - a[0], b[1] - a[1]), k = Math.max(1, Math.round(L / step)); for (let j = 1; j <= k; j++) o.push({ p: [a[0] + (b[0] - a[0]) * j / k, a[1] + (b[1] - a[1]) * j / k], s: s + L * j / k }); s += L } return o
}
/** `low`: a wall under the mesh, in metres. */
interface Fence { at: P; line: readonly P[]; high: number; low?: number; tex: number; pitch: number; fill: number; col: number }
function fence(m: Mesher, ctx: Ctx, y: number, F: Fence, near: boolean) {
  const rows = along(F.line, near ? 2.6 : 12), low = F.low ?? 0, at = (r: Row, h: number): V3 => [r.p[0] - F.at[0], ctx.ground.base(r.p[0], r.p[1]) - y + h, r.p[1] - F.at[1]]
  m.look({ tex: F.tex, pitch: F.pitch, fill: F.fill, col: F.col, rough: 0.6 }, BUCKET.CUT)
  for (let i = 0; i + 1 < rows.length; i++) { const a = rows[i], b = rows[i + 1]; m.quad(at(a, low + 0.04), at(b, low + 0.04), at(b, F.high), at(a, F.high), a.s, 0, b.s, F.high - low) }
  if (low) for (let i = 0; i + 1 < rows.length; i++) {
    const a = rows[i], b = rows[i + 1], [p, q] = [at(a, 0), at(b, 0)], L = b.s - a.s, nx = (q[2] - p[2]) / L * 0.12, nz = -(q[0] - p[0]) / L * 0.12, f = (v: V3, k: number, h: number): V3 => [v[0] + k * nx, v[1] + h, v[2] + k * nz]
    m.look({ tex: TEX.plaster_stained, col: i % 9 < 3 ? 0x8a5a4c : 0xb9ab96, rough: 0.94, age: 1 }).quad(f(q, 1, -0.5), f(p, 1, -0.5), f(p, 1, low), f(q, 1, low), 0, 0, L, low + 0.5).quad(f(p, -1, -0.5), f(q, -1, -0.5), f(q, -1, low), f(p, -1, low), 0, 0, L, low + 0.5)
    m.look({ tex: TEX.concrete, col: 0x9c978d, rough: 0.9, age: 0.8 }).quad(f(p, -1, low), f(q, -1, low), f(q, 1, low), f(p, 1, low), 0, 0, L, 0.24)
  }
  if (near) { m.look({ col: low ? 0x3c3431 : F.col, rough: 0.6, metal: 0.3 }); for (const r of rows) m.bar(at(r, low ? low - 0.1 : -0.4), at(r, F.high + 0.05), 0.032, 0.032, 4); if (!low) for (let i = 0; i + 1 < rows.length; i++) m.bar(at(rows[i], F.high), at(rows[i + 1], F.high), 0.02, 0.02, 3) }
}
const solid = (F: Fence): NonNullable<Landmark['solids']> => (s, ctx) => { const r = along(F.line, 14); for (let i = 0; i + 1 < r.length; i++) { const y = ctx.ground.base(r[i].p[0], r[i].p[1]); s.addWall(r[i].p[0], r[i].p[1], r[i + 1].p[0], r[i + 1].p[1], y - 1, y + F.high) } }
/** Each long line in pieces of at most 170 m, so that only the near one stands in full. */
function pieces(l: readonly (readonly P[])[], o: Omit<Fence, 'at' | 'line'>, id: string, name: string): Landmark[] {
  return l.flatMap((line, k) => {
    const rows = along(line, 1e9), L = rows[rows.length - 1].s, n = Math.max(1, Math.ceil(L / 170)); let cut = Array.from({ length: n }, (_, i) => rows.filter(r => r.s >= L * i / n - 1e-6 && r.s <= L * (i + 1) / n + 1e-6).map(r => r.p))
    cut = cut.map((c, i) => { const next = cut.slice(i + 1).find(q => q.length); return next ? [...c, next[0]] : c }).filter(c => c.length > 1)
    return cut.map((c, i): Landmark => {
      const xs = c.map(p => p[0]), zs = c.map(p => p[1]), at: P = [(Math.min(...xs) + Math.max(...xs)) / 2, (Math.min(...zs) + Math.max(...zs)) / 2], F: Fence = { ...o, at, line: c }
      return { id: `${id}-${k + 1}${String.fromCharCode(97 + i)}`, name, at: [at[0], at[1]], r: Math.max(...c.map(p => Math.hypot(p[0] - at[0], p[1] - at[1]))) + 1, reach: 170, far: (m, ctx, y) => fence(m, ctx, y, F, false), near: (m, ctx, y) => fence(m, ctx, y, F, true), solids: solid(F) }
    })
  })
}
const MESH = { tex: PATTERN.mesh, pitch: 0.1, fill: 0.12, col: GREEN }
const plaster = (col: number, age = 0.35) => ({ tex: TEX.plaster_clean, col, rough: 0.75, age })
/** Platform by the pond for the Bathukamma festival, steps along its front, a flat roof on six columns. guess: all of it but the place. */
const [SX, SZ, LONG, DEEP, TURN] = plan.stage, HIGH = 0.9
function stage(m: Mesher, far = false) {
  m.push().turn(TURN); m.look({ tex: TEX.granite_clad, col: 0xb3aca0, rough: 0.7, age: 0.35 }).box(0, -1.4, 0, LONG, HIGH + 1.4, DEEP, 'b'); if (!far) for (let i = 1; i < 5; i++) m.box(0, -1.4, -DEEP / 2 - 0.16 - (i - 1) * 0.32, LONG * 0.7, HIGH + 1.4 - i * 0.18, 0.34, 'b')
  m.look(plaster(0xf0ede4)); for (const x of [-LONG / 2 + 0.6, 0, LONG / 2 - 0.6]) for (const z of [-DEEP / 2 + 0.6, DEEP / 2 - 0.6]) m.box(x, HIGH, z, 0.42, 3.7, 0.42, 'bt')
  m.box(0, HIGH + 3.7, 0, LONG + 0.8, 0.45, DEEP + 0.8, ''); if (!far) { m.look(plaster(0xc9512f)); for (const k of [-1, 1]) m.box(0, HIGH + 3.78, k * (DEEP / 2 + 0.42), LONG + 0.8, 0.12, 0.05, ''); m.look(plaster(0xe8d9b4)).box(0, HIGH, DEEP / 2 - 0.35, LONG - 1.6, 2.5, 0.2, 'b') } m.pop()
}
/** Two pillars with a beam and the name, leaves of bars that stand open. guess. */
const GATE = 5.2
function gate(m: Mesher, far = false) {
  m.look({ tex: TEX.granite_clad, col: 0x8f8a82, rough: 0.6, age: 0.3 }); for (const k of [-1, 1]) m.box(k * (GATE / 2 + 0.4), -0.6, 0, 0.8, 4.7, 0.8, 'b'); m.look(plaster(0x2f6b4c)).box(0, 3.5, 0, GATE + 2.4, 0.95, 0.5, ''); if (far) return
  const s = 'Nalla Cheruvu', h = 0.46; m.look({ col: 0xf6f3e6, rough: 0.5, glow: 0.35, age: 0.1 }); for (const k of [0, 180]) { m.push().turn(k); words(m, s, -wordsWidth(s, h) / 2, 3.76, 0.27, h); m.pop() }
  for (const k of [-1, 1]) { m.push().move(k * GATE / 2, 0, 0).turn(k * 78); m.look({ tex: PATTERN.bars, pitch: 0.12, fill: 0.2, col: GREEN, rough: 0.6 }, BUCKET.CUT); m.quad([0, 0.12, 0], [-k * GATE / 2, 0.12, 0], [-k * GATE / 2, 2.1, 0], [0, 2.1, 0], 0, 0, GATE / 2, 2); m.look({ col: GREEN, rough: 0.6, metal: 0.3 }); for (const y of [0.12, 2.1]) m.bar([0, y, 0], [-k * GATE / 2, y, 0], 0.03, 0.03, 4); m.bar([-k * GATE / 2, 0.1, 0], [-k * GATE / 2, 2.12, 0], 0.03, 0.03, 4); m.pop() }
}
const gates = plan.gates.map(([x, z, turn], i): Landmark => ({
  id: `nalla-gate-${i + 1}`, name: 'Gate of the park at Nalla Cheruvu', at: [x, z], r: 5, reach: 190, far: m => { m.push().turn(turn); gate(m, true); m.pop() }, near: m => { m.push().turn(turn); gate(m); m.pop() },
  solids(s, _, y) { const a = turn * Math.PI / 180; for (const k of [-1, 1]) s.addCircle(x + k * Math.cos(a) * (GATE / 2 + 0.4), z + k * Math.sin(a) * (GATE / 2 + 0.4), 0.5, y - 1, y + 4) },
}))
const show: Landmark = {
  id: 'nalla-stage', name: 'Stage at Nalla Cheruvu', at: [SX, SZ], r: 10, reach: 260, far: m => stage(m, true), near: m => stage(m),
  solids(s, _, y) { const a = TURN * Math.PI / 180, q = (u: number, v: number): P => [SX + u * Math.cos(a) - v * Math.sin(a), SZ + u * Math.sin(a) + v * Math.cos(a)], c = [q(-LONG / 2, -DEEP / 2), q(LONG / 2, -DEEP / 2), q(LONG / 2, DEEP / 2), q(-LONG / 2, DEEP / 2)]; c.forEach((p, i) => { const b = c[(i + 1) % 4]; s.addWall(p[0], p[1], b[0], b[1], y - 1, y + HIGH) }) },
}
export const each: Landmark[] = [...pieces(lines(plan.outer), { ...MESH, high: 2.1 }, 'nalla-outer', 'Fence of the park at Nalla Cheruvu'), ...pieces(lines(plan.inner), { ...MESH, high: 1.25 }, 'nalla-inner', 'Fence at the water of Nalla Cheruvu'),
  ...pieces(lines(plan.lakeside), { tex: PATTERN.chain, pitch: 0.075, fill: 0.14, col: 0x5a5552, low: 0.95, high: 3.1 }, 'yellamma-fence', 'Fence at Yellamma Kunta'), show, ...gates]
export default show
