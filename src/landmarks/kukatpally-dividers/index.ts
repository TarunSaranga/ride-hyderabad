import type { Landmark } from '../index.ts'
import type { Mesher, V3 } from '../../core/mesh.ts'
import type { Ctx } from '../../core/types.ts'
import { TEX } from '../../core/texindex.ts'
import plan from './plan.json' with { type: 'json' }
/**
 * The low walls round planted dividers: of National Highway 65 under the Red Line, in stripes of dark and light grey, and of Gajularamaram Road, in faded yellow and black. Their lines and the hedges behind them come from pipeline/kukatpally/divider.py.
 * Sources and guesses: docs/research/landmarks/kukatpally-dividers.json.
 */
type P = readonly [number, number]
const HIGH = 0.85, HALF = 0.11, STRIPE = 1.05, LONG = 120, KINDS = { grey: { cols: [0x232529, 0x5e6266], far: 0x43464a, half: HALF, name: 'Divider of National Highway 65' }, yellow: { cols: [0x2b2926, 0x5f4b28], far: 0x4a3f33, half: 0.08, name: 'Divider of Gajularamaram Road' } }
type Kind = typeof KINDS.grey
interface Row { p: P; /** outward, as a mitre: longer at a corner */ n: P; s: number }
/** Points of a closed ring (its inside to the right on the map) about `step` metres apart, its corners among them, each with the direction away from the ring's inside. */
function round(ring: readonly P[], step: number): Row[] {
  const n = ring.length - 1, side = ring.slice(0, n).map((p, i): P => { const q = ring[i + 1], L = Math.hypot(q[0] - p[0], q[1] - p[1]); return [(q[1] - p[1]) / L, -(q[0] - p[0]) / L] }), o: Row[] = []; let s = 0
  const corner = (i: number): P => { const a = side[(i + n - 1) % n], b = side[i % n], k = 1 / Math.max(0.4, 1 + a[0] * b[0] + a[1] * b[1]); return [(a[0] + b[0]) * k, (a[1] + b[1]) * k] }
  for (let i = 0; i < n; i++) { const p = ring[i], q = ring[i + 1], L = Math.hypot(q[0] - p[0], q[1] - p[1]), k = Math.max(1, Math.round(L / step)); for (let j = 0; j < k; j++) o.push({ p: [p[0] + (q[0] - p[0]) * j / k, p[1] + (q[1] - p[1]) * j / k], n: j ? side[i] : corner(i), s: s + L * j / k }); s += L }
  o.push({ p: ring[n], n: corner(n), s }); return o
}
const RINGS = (['grey', 'yellow'] as const).flatMap(k => (plan[k] as unknown as readonly (readonly P[])[]).map((r, i) => ({ id: `${k}-${i + 1}`, kind: KINDS[k], rows: round(r, STRIPE) })))
function wall(m: Mesher, ctx: Ctx, y: number, at: P, rows: readonly Row[], K: Kind, near: boolean) {
  const ground = rows.map(r => ctx.ground.base(r.p[0], r.p[1]) - y), v = (i: number, k: number, h: number): V3 => [rows[i].p[0] + rows[i].n[0] * k * K.half - at[0], ground[i] + h, rows[i].p[1] + rows[i].n[1] * k * K.half - at[1]], last = rows.length - 1
  for (let c = 0; c < (near ? 2 : 1); c++) {
    m.look({ tex: near ? TEX.plaster_stained : TEX.concrete, col: near ? K.cols[c] : K.far, rough: 0.92, age: 0.75 })
    for (let i = near ? c : 0; i < last; i += near ? 2 : 8) { const j = Math.min(last, i + (near ? 1 : 8)), a = rows[i].s, b = rows[j].s; for (const k of [1, -1]) if (k > 0) m.quad(v(j, k, -0.3), v(i, k, -0.3), v(i, k, HIGH), v(j, k, HIGH), b, 0, a, HIGH + 0.3); else m.quad(v(i, k, -0.3), v(j, k, -0.3), v(j, k, HIGH), v(i, k, HIGH), a, 0, b, HIGH + 0.3); m.quad(v(j, 1, HIGH), v(i, 1, HIGH), v(i, -1, HIGH), v(j, -1, HIGH), b, 0, a, 2 * K.half) }
  }
}
/** In pieces of about 120 m, so that only the near one has its stripes. */
export const each: Landmark[] = RINGS.flatMap(({ id, kind, rows }) => {
  const n = Math.max(1, Math.round(rows[rows.length - 1].s / LONG)), size = 2 * Math.ceil((rows.length - 1) / n / 2)      // an even number of stripes in each piece
  return Array.from({ length: Math.ceil((rows.length - 1) / size) }, (_, i): Landmark => {
    const part = rows.slice(i * size, (i + 1) * size + 1), xs = part.map(r => r.p[0]), zs = part.map(r => r.p[1]), at: P = [(Math.min(...xs) + Math.max(...xs)) / 2, (Math.min(...zs) + Math.max(...zs)) / 2]
    return {
      id: `divider-${id}-${i + 1}`, name: kind.name, at: [at[0], at[1]], r: Math.max(...part.map(r => Math.hypot(r.p[0] - at[0], r.p[1] - at[1]))) + 1, reach: 150,
      far: (m, ctx, y) => wall(m, ctx, y, at, part, kind, false), near: (m, ctx, y) => wall(m, ctx, y, at, part, kind, true),
      solids(s, ctx) { for (let q = 0; q + 1 < part.length; q += 6) { const a = part[q].p, b = part[Math.min(part.length - 1, q + 6)].p, h = ctx.ground.base(a[0], a[1]); s.addWall(a[0], a[1], b[0], b[1], h - 1, h + HIGH) } },
    }
  })
})
export default each[0]
