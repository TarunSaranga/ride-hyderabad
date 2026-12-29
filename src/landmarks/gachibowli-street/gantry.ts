// The empty arch over Old Bombay Road beside the new glass office: a brown steel truss from footpath to footpath with a pair of round hoops over either carriageway, made to carry banners; rags of the last ones hang from it.
// Read from KartaView 1175118749 (November 2020), 2483919785 and 2483919769 (October 2024), 561607602 (December 2019). Its place from the lines of sight of two of them, good to about 4 m.
import type { Look, V3 } from '../../core/mesh.ts'
import type { Landmark, Part } from '../index.ts'

export const AT: [number, number] = [-3090.7, -679.4]
/** Direction of the truss, square to the road; half its length; height of its lower edge over the road. guess: the length and the posts, which stand behind trees. */
const DIR = [-0.643, 0.766] as const, HALF = 17.5, LOW = 5.8, TALL = 1, POST = 16, DEEP = 0.7
const RUST: Look = { col: 0x54382f, rough: 0.8, metal: 0.15, age: 0.8 }
const place = (f: Part): Part => (m, c, y) => { m.push().turn(Math.atan2(DIR[1], DIR[0]) * 180 / Math.PI); f(m, c, y); m.pop() }
/** Hoop pairs: middle 9 m from that of the truss; outer 8 m wide and 1.9 m high, inner 5.5 m and 0.95 m. */
const hoop = (x: number, w: number, h: number, n: number): V3[] => { const r = (w * w / 4 + h * h) / (2 * h), a = Math.asin(w / 2 / r); return Array.from({ length: n + 1 }, (_, i) => { const t = -a + 2 * a * i / n; return [x + r * Math.sin(t), LOW + TALL + r * Math.cos(t) - (r - h), 0] as V3 }) }
const truss = (far: boolean): Part => place(m => { m.look(RUST); const n = far ? 3 : 5, n2 = far ? 1 : 24, d = 2 * HALF / n2
  for (const z of [-DEEP / 2, DEEP / 2]) { for (const h of [0, TALL]) m.bar([-HALF, LOW + h, z], [HALF, LOW + h, z], 0.055, 0.055, n); if (far) { m.look({ ...RUST, col: 0x6b5a50 }); m.quad([-HALF, LOW + 0.3, z], [HALF, LOW + 0.3, z], [HALF, LOW + 0.6, z], [-HALF, LOW + 0.6, z]).quad([HALF, LOW + 0.3, z], [-HALF, LOW + 0.3, z], [-HALF, LOW + 0.6, z], [HALF, LOW + 0.6, z]); m.look(RUST); continue }
    for (let i = 0; i <= n2; i++) { const x = -HALF + d * i; m.bar([x, LOW, z], [x, LOW + TALL, z], 0.035, 0.035, 4); if (i < n2) m.bar([x, i % 2 ? LOW : LOW + TALL, z], [x + d, i % 2 ? LOW + TALL : LOW, z], 0.03, 0.03, 4) } }
  if (!far) for (let i = 0; i <= n2; i++) for (const h of [0, TALL]) m.bar([-HALF + d * i, LOW + h, -DEEP / 2], [-HALF + d * i, LOW + h, DEEP / 2], 0.03, 0.03, 4)
  for (const s of [-1, 1]) { const X = 9 * s, k = far ? 8 : 18, A = hoop(X, 8, 1.9, k), B = hoop(X, 7.6, 1.72, k), C = hoop(X, 5.5, 0.95, k), D = hoop(X, 5.1, 0.79, k); for (const H of far ? [A, C] : [A, B, C, D]) for (let i = 0; i < k; i++) m.bar(H[i], H[i + 1], 0.045, 0.045, far ? 3 : 5)
    if (!far) { for (const i of [3, 9, 15]) for (const o of [-0.12, 0.12]) m.bar([A[i][0] + o, A[i][1], 0], [C[i][0] + o, C[i][1], 0], 0.03, 0.03, 4) } } })
/** Posts at the footpaths: square lattice masts. */
const posts = (far: boolean): Part => (m, c, y) => { for (const s of [-1, 1]) { const x = DIR[0] * POST * s, z = DIR[1] * POST * s, g = c.ground.base(AT[0] + x, AT[1] + z) - y - 0.4; place(k => { k.look(RUST); const X = POST * s; if (far) { k.bar([X, g, 0], [X, LOW, 0], 0.2, 0.2, 4); return } for (const a of [-0.3, 0.3]) for (const b of [-0.3, 0.3]) k.bar([X + a, g, b], [X + a, LOW, b], 0.05, 0.05, 4)
  const n = 7, h = (LOW - g) / n; for (let i = 0; i < n; i++) { const p = g + h * i, q = p + h, t = i % 2 ? -0.3 : 0.3; for (const b of [-0.3, 0.3]) { k.bar([POST * s - t, p, b], [POST * s + t, q, b], 0.03, 0.03, 4); k.bar([POST * s + b, p, -t], [POST * s + b, q, t], 0.03, 0.03, 4) } } })(m, c, y) } }
/** Rags of an old banner, some still along the truss. */
const rags: Part = place(m => { m.look({ col: 0xb3a596, rough: 0.95, age: 0.9 }); const R = (p: readonly [number, number][]) => { for (let i = 0; i + 3 < p.length; i += 2) { const [a, b, c, d] = [p[i], p[i + 1], p[i + 3], p[i + 2]].map(([x, h]): V3 => [x, LOW + h, 0.4]); m.quad(a, b, c, d).quad(d, c, b, a) } }
  R([[2.2, 0.55], [2.2, 0.8], [6, 0.5], [6, 0.85], [10.5, 0.62], [10.5, 0.8], [13, 0.4], [13, 0.9]]); R([[0.2, -0.1], [0.45, -0.1], [-0.3, -1.3], [-0.05, -1.4], [-0.2, -2.1], [-0.12, -2.2]]); R([[-1.6, 0], [-1.5, 0], [-1.75, -1], [-1.68, -1.1]]); R([[4.1, 0], [4.25, 0], [4.05, -0.55], [4.12, -0.6]]) })
export const gantry: Landmark = { id: 'old-bombay-road-arch', name: 'Banner arch over Old Bombay Road', at: AT, r: 20, reach: 240, far(m, c, y) { truss(true)(m, c, y); posts(true)(m, c, y) }, near: truss(false), parts: [posts(false), rags],
  solids(s, c) { for (const k of [-1, 1]) { const x = AT[0] + DIR[0] * POST * k, z = AT[1] + DIR[1] * POST * k, g = c.ground.base(x, z); s.addCircle(x, z, 0.42, g - 0.5, g + 6) } } }
