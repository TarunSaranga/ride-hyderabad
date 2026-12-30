import type { Mesher } from '../../core/mesh.ts'
import { TEX } from '../../core/texindex.ts'
/** One weathered boulder of Deccan granite: a block that joints have cut free and rain has worn round, as they lie in the photo. */
const mix = (a: number, b: number, t: number) => { const c = (s: number) => Math.round((a >> s & 255) + ((b >> s & 255) - (a >> s & 255)) * t); return c(16) << 16 | c(8) << 8 | c(0) }
const rnd = (n: number) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s) }
export const tone = (s: number) => mix(0x94867b, rnd(s) > 0.5 ? 0x7c6f67 : 0xa99d90, rnd(s + 1) * 0.7)
const LOW = -0.75 // radians under the middle where the mesh ends: the rest is in the ground
/** (x, y, z) is the middle of the block, r its half sizes; `n` sides, `k` rings. */
export function rock(m: Mesher, x: number, y: number, z: number, r: readonly [number, number, number], seed: number, n: number, k: number) {
  const R = (i: number) => rnd(seed * 3.7 + i * 1.31), col = tone(seed), cuts = 6, planes: [number, number, number, number][] = [[0.3 * (R(1) - 0.5), 1, 0.3 * (R(2) - 0.5), 0.82 + 0.15 * R(3)]]
  for (let i = 0; i < cuts; i++) { const a = (i + 0.8 * R(i + 5)) / cuts * 6.2832, up = 0.9 * (R(i + 40) - 0.35), c = Math.sqrt(1 - up * up); planes.push([Math.cos(a) * c, up, Math.sin(a) * c, 0.72 + 0.3 * R(i + 70)]) }
  // Distance to the surface in a direction: the nearest plane, all edges worn round (a low power), and shallow dents.
  const at = (t: number, a: number): [number, number, number] => {
    const c = Math.cos(a), A = Math.cos(t) * c, B = Math.sin(a), C = Math.sin(t) * c; let s = 0.25; for (const [p, q, w, h] of planes) { const d = (A * p + B * q + C * w) / h; if (d > 0) s += d ** 7 }
    const e = Math.min(1.12, s ** (-1 / 7)) * (1 + 0.035 * Math.sin(A * 5 + seed) * Math.sin(C * 6 + B * 4 + seed * 2)); return [x + A * e * r[0], y + B * e * r[1], z + C * e * r[2]]
  }
  // The grain runs round the sides in metres and lies flat over the top: the ring between the two is there twice.
  const g: number[][] = [], q = 0.05, turn = k - 2, wide = (r[0] + r[2]) / 2 * 6.28318; for (let o = 0; o <= k + 1; o++) {
    const j = o > turn ? o - 1 : o, a = LOW + (Math.PI / 2 - LOW) * j / k, row: number[] = []; for (let i = 0; i <= n; i++) {
      const t = -(i % n) / n * 6.28318, p = at(t, a), u = at(t - q, Math.min(a, 1.5)), v = at(t + q, Math.min(a, 1.5)), d = at(t, Math.min(a + q, 1.55)), b = at(t, Math.min(a, 1.5) - q), A = [u[0] - v[0], u[1] - v[1], u[2] - v[2]], B = [d[0] - b[0], d[1] - b[1], d[2] - b[2]]
      let N = [A[1] * B[2] - A[2] * B[1], A[2] * B[0] - A[0] * B[2], A[0] * B[1] - A[1] * B[0]]; const L = Math.hypot(N[0], N[1], N[2]) || 1; N = j === k ? [planes[0][0], 1, planes[0][2]] : N.map(w => w / L)
      const steep = Math.max(0, 0.6 - N[1]), streak = steep * Math.max(0, Math.sin(t * 4 + seed) * Math.sin(t * 9 + seed * 2)), foot = Math.max(0, 1 - (j / k) / 0.35)
      m.look({ tex: TEX.granite_rock, tri: true, rough: 0.92, col: mix(mix(col, 0x4f463f, Math.min(0.6, 0.9 * streak + 0.4 * foot)), 0xbdb3a5, Math.max(0, N[1] - 0.6) * 0.5) }); row.push(m.v(p[0], p[1], p[2], N[0], N[1], N[2], o > turn ? p[0] : i / n * wide, o > turn ? p[2] : p[1]))
    } g.push(row)
  }
  for (let o = 0; o <= k; o++) if (o !== turn) for (let i = 0; i < n; i++) { m.tri(g[o][i], g[o][i + 1], g[o + 1][i + 1]); if (o < k) m.tri(g[o][i], g[o + 1][i + 1], g[o + 1][i]) }
}
