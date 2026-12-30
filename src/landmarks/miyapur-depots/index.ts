import type { Landmark, Part } from '../index.ts'
import type { Mesher } from '../../core/mesh.ts'
import { TEX } from '../../core/texindex.ts'
import { bus } from '../metro-yard/vehicles.ts'
import { world } from '../rail.ts'
import { DEPOTS, GATE, LONG, place, there, type Depot, type Row } from './yard.ts'

/** Paint of the corporation's kinds of bus: City Ordinary, Metro Express, Super Luxury (white with an orange sweep on the photographs of 2018). guess: the shares. */
const PAINT: readonly (readonly [number, number])[] = [[0xe8e2d0, 0xa8201d], [0xf1efe9, 0xd9702a], [0xe8e2d0, 0x1f5fa8], [0xf1efe9, 0xd9702a], [0xb5382c, 0xe8e2d0]]
const buses = (r: Row, from: number, to: number, far: boolean) => (m: Mesher, ctx: Parameters<Part>[1]) => {
  for (let k = from; k < Math.min(to, r.n); k++) if (there(r, k)) { const [x, z] = place(r, k), [a, b] = PAINT[(k * 3 + r.seed) % PAINT.length]; m.push().move(x, ctx.ground.base(x, z), z).turn(r.h - 90 + ((k * 5 + r.seed) % 5 - 2) * 0.5); if (far) m.look({ col: a, rough: 0.5, age: 0.5 }).box(0, 0.35, 0, 2 * LONG, 2.75, 2.54); else bus(m, a, b, false, LONG); m.pop() }
}
const plaster = (col: number) => ({ tex: TEX.plaster_stained, col, rough: 0.85, age: 0.75 })
/** Wall in bays of 3 m between red-brown posts, cream, with a coping. */
const wall = (d: Depot, fine: boolean) => (m: Mesher, ctx: Parameters<Part>[1]) => {
  for (const w of d.walls) for (let i = 1; i < w.length; i++) { const [a, b] = [w[i - 1], w[i]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(L / (fine ? 3 : 24))), h = Math.atan2(b[0] - a[0], -(b[1] - a[1])) * 180 / Math.PI
    for (let k = 0; k < n; k++) { const t = (k + 0.5) / n, x = a[0] + (b[0] - a[0]) * t, z = a[1] + (b[1] - a[1]) * t; m.push().move(x, ctx.ground.base(x, z), z).turn(h); m.look(plaster(0xd8c9a4)); m.box(0, -0.7, 0, 0.2, 2.7, L / n + 0.02, 'b')
      if (fine) { m.look(plaster(0x9a4a38)); m.box(0, -0.7, L / n / 2, 0.36, 2.85, 0.36, 'b'); m.look(plaster(0xb9a988)); m.box(0, 2, 0, 0.3, 0.08, L / n - 0.3, 'b') } m.pop() } }
}
/** Two blue arches in one wave over two blue sheet iron gates in frames of cream paint, posts of yellow plaster. */
function gate(m: Mesher, ctx: Parameters<Part>[1], fine: boolean) {
  const { x, z, h, w } = GATE; m.push().move(x, ctx.ground.base(x, z), z).turn(h + 180); const blue = { col: 0x4f93c9, rough: 0.5, age: 0.4 }, H = w / 2
  m.look(plaster(0xd9b867)); for (const p of [-H, 0.5, H]) m.box(p, -0.6, 0, 0.8, 2.9, 0.6, 'b'); m.look({ col: 0x8f8f8a, rough: 0.6 }); for (const p of [-H - 0.2, H + 0.2]) m.bar([p, 0, 0.45], [p, 4.4, 0.45], 0.07, 0.07, 6)
  m.look(blue); const N = fine ? 28 : 10, y = (t: number) => 4.15 + 0.95 * Math.abs(Math.sin(t * Math.PI * 2)) ** 0.8, X = (t: number) => (t - 0.5) * (w + 0.8); for (let i = 0; i < N; i++) { const [s, t] = [i / N, (i + 1) / N], a = [X(s), y(s)], b = [X(t), y(t)], k = 0.55; for (const f of [1, -1]) { const p: [number, number, number][] = [[a[0], a[1], 0.45 + f * 0.05], [b[0], b[1], 0.45 + f * 0.05], [b[0], b[1] + k, 0.45 + f * 0.05], [a[0], a[1] + k, 0.45 + f * 0.05]]; m.quad(...(f > 0 ? p : [p[1], p[0], p[3], p[2]]) as [typeof p[0], typeof p[0], typeof p[0], typeof p[0]]) } }
  for (const [a, b] of [[-H + 0.4, 0.1], [0.9, H - 0.4]]) { const L = b - a, n = 4; m.look(blue); m.box((a + b) / 2, 0.12, 0, L, 1.75, 0.05, ''); if (fine) { m.look({ col: 0xe2dcc6, rough: 0.6 }); for (let i = 0; i <= n; i++) m.box(a + L * i / n, 0.1, 0, 0.1, 1.85, 0.12, ''); for (const q of [0.1, 0.95, 1.86]) m.box((a + b) / 2, q, 0, L, 0.09, 0.11, '') } }
  m.pop()
}
export const each = DEPOTS.map((d, i): Landmark => ({
  id: d.id, name: d.name, at: [d.at[0], d.at[1]], r: d.r, reach: 230,
  far: world(d.at, (m, ctx) => { wall(d, false)(m, ctx); if (i) gate(m, ctx, false); for (const r of d.rows) buses(r, 0, 99, true)(m, ctx) }),
  near: world(d.at, (m, ctx) => { wall(d, true)(m, ctx); if (i) gate(m, ctx, true) }), parts: d.rows.flatMap(r => Array.from({ length: Math.ceil(r.n / 4) }, (_, k) => world(d.at, buses(r, k * 4, k * 4 + 4, false)))),
  solids(s, ctx) {
    const line = (a: readonly number[], b: readonly number[], h: number) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.ceil(L / 14); for (let k = 0; k < n; k++) { const p = [k, k + 1].map(q => [a[0] + (b[0] - a[0]) * q / n, a[1] + (b[1] - a[1]) * q / n]), g = p.map(q => ctx.ground.base(q[0], q[1])); s.addWall(p[0][0], p[0][1], p[1][0], p[1][1], Math.min(...g) - 0.5, Math.max(...g) + h) } }
    for (const w of d.walls) for (let k = 1; k < w.length; k++) line(w[k - 1], w[k], 2)
    for (const r of d.rows) for (let k = 0; k < r.n; k++) if (there(r, k)) { const [x, z] = place(r, k), a = r.h * Math.PI / 180, u = [Math.sin(a), -Math.cos(a)], q = (f: number, e: number): [number, number] => [x + u[0] * f * LONG - u[1] * e * 1.27, z + u[1] * f * LONG + u[0] * e * 1.27]; line(q(-1, -1), q(1, -1), 3); line(q(1, -1), q(1, 1), 3); line(q(1, 1), q(-1, 1), 3); line(q(-1, 1), q(-1, -1), 3) }
    if (i) { const a = (GATE.h + 90) * Math.PI / 180, c = GATE.w / 2; line([GATE.x - Math.sin(a) * c, GATE.z + Math.cos(a) * c], [GATE.x + Math.sin(a) * c, GATE.z - Math.cos(a) * c], 2) }
  },
}))
export default each[0]
