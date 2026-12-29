// How round a body is at each corner of its mesh: a cheek hardly, a finger or the rim of an ear very much. Skin needs it (scatter.ts). Pure: node can test it.
import type { PackData } from './pack.ts'
/** Roundness that is written as 1: a radius of 4 mm. */ export const ROUND = 250
/** Mean curvature (1 / metres) at every corner, from how much the normal turns along the edges that meet there. Hollows count like bumps: light spreads in both. */
export function bends(n: number, at: ArrayLike<number>, normal: ArrayLike<number>, index: ArrayLike<number>, i0 = 0, ni = index.length): Float32Array {
  const sum = new Float32Array(n), of = new Uint16Array(n)
  for (let t = i0; t < i0 + ni; t += 3) for (let e = 0; e < 3; e++) {
    const a = index[t + e], b = index[t + (e + 1) % 3], p = a * 3, q = b * 3, x = at[q] - at[p], y = at[q + 1] - at[p + 1], z = at[q + 2] - at[p + 2], l = x * x + y * y + z * z; if (l < 1e-7) continue
    const k = Math.min(ROUND, Math.abs((normal[q] - normal[p]) * x + (normal[q + 1] - normal[p + 1]) * y + (normal[q + 2] - normal[p + 2]) * z) / l); sum[a] += k; sum[b] += k; of[a]++; of[b]++
  }
  for (let i = 0; i < n; i++) if (of[i]) sum[i] /= of[i]; return sum
}
/** Writes the roundness of all skin (zone 0) into the free byte behind the normal. */
export function bend(p: PackData): PackData {
  const V = p.verts, s8 = (v: number, k: number) => (v << (24 - k * 8) >> 24) / 127
  for (const m of p.meshes) for (const l of m.lods) {
    const P = new Float32Array(l.nv * 3), N = new Float32Array(l.nv * 3)
    for (let i = 0; i < l.nv; i++) { const o = (l.v0 + i) * 6, a = V[o], b = V[o + 1], c = V[o + 3]; P[i * 3] = (a & 65535) / 65535 * m.bsize[0]; P[i * 3 + 1] = (a >>> 16) / 65535 * m.bsize[1]; P[i * 3 + 2] = (b & 65535) / 65535 * m.bsize[2]; for (let k = 0; k < 3; k++) N[i * 3 + k] = s8(c, k) }
    const r = bends(l.nv, P, N, p.index, l.i0, l.ni); for (let i = 0; i < l.nv; i++) { const o = (l.v0 + i) * 6; if ((V[o + 1] >>> 16 & 255) === 0) V[o + 3] = (V[o + 3] & 0xffffff | Math.round(r[i] / ROUND * 255) << 24) >>> 0 }
  }
  return p
}
