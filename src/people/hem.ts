// Skirts, sarees, lungis and kurtas hang on four stiff panels round the knees (bones 28 to 31: front, back, left, right). For a pose that is made while loading
// they are laid round the legs here, as tools/assets-people/motion.py does for the baked ones: front and back turn towards the leading leg, lie on the knees and
// lean out far enough to clear every part of the foot at the height where it is; the sides go with their own leg. Pure: node can test it.
import type { SkelInfo } from './pack.ts'
import { pose, type Frame } from './extra.ts'
import { mul, rot, type Q, type V } from './standin.ts'
const clamp = (v: number, a: number, b: number) => v < a ? a : v > b ? b : v, conj = (q: Q): Q => [-q[0], -q[1], -q[2], q[3]]
/** Evens out a row of numbers over time; the ends count on. */
function calm(x: number[], w: number) {
  const r = Math.max(1, Math.ceil(w * 4)), k = Array.from({ length: r * 2 + 1 }, (_, i) => Math.exp(-(((i - r) / w) ** 2) / 2)), sum = k.reduce((a, b) => a + b, 0); return x.map((_, i) => k.reduce((s, v, j) => s + v * x[clamp(i + j - r, 0, x.length - 1)], 0) / sum)
}
const calmed = (l: V[], w: number): V[] => { const c = [0, 1, 2].map(k => calm(l.map(v => v[k]), w)); return l.map((_, i) => [c[0][i], c[1][i], c[2][i]]) }
/** points of ankle and toe that the cloth must clear: from the ankle (0) or the toe joint (1) */
const FRONT: [0 | 1, V][] = [[1, [0, .035, 0]], [1, [0, .02, -.045]], [1, [0, .005, -.085]], [0, [0, .02, -.045]], [0, [0, .16, -.045]]], BACK: [0 | 1, V][] = [[0, [0, -.045, .065]], [0, [0, .02, .06]], [0, [0, .09, .06]], [0, [0, .2, .07]]]

/** Lays the four panels round the legs in all pictures of a clip that is played once, at `fps` pictures a second. */
export function hems(s: SkelInfo, frames: Frame[], fps: number) {
  const J = (b: number): V => [s.rest[b * 3], s.rest[b * 3 + 1], s.rest[b * 3 + 2]], P = frames.map(f => pose(s, f)), w = fps / 30, k0 = J(21)[1], zk = J(21)[2], za = J(22)[2], out = .10, panels: { U: V[]; R: Q[]; rest: V }[] = []
  for (const side of [-1, 1]) { const U: V[] = [], turn: number[] = [], lean: number[] = []
    for (const { g, at } of P) {
      const [L, R, A, B] = [at[21], at[25], at[22], at[26]], mid = (L[0] + R[0]) / 2, wide = Math.max(R[0] - L[0], .12), sl = clamp(.275 * (R[2] - L[2] + B[2] - A[2]) / wide, -.62, .62), a = side * (L[2] - sl * (L[0] - mid)), b = side * (R[2] - sl * (R[0] - mid)), hi = Math.max(a, b)
      const top = hi + Math.log(Math.exp((a - hi) / .025) + Math.exp((b - hi) / .025)) * .025 - Math.LN2 * .025 * Math.exp(-(((a - b) / .05) ** 2)), wl = 1 / (1 + Math.exp(side * (R[2] - L[2]) / .035)), y = L[1] * wl + R[1] * (1 - wl); let most = -.05
      for (const [ankle, toe] of [[22, 23], [26, 27]]) { const pts = (side < 0 ? FRONT : BACK).map(([t, v]): V => { const j = t ? toe : ankle, d = rot(g[j], v); return [at[j][0] + d[0], at[j][1] + d[1], at[j][2] + d[2]] })
        if (side < 0) { const d = rot(g[ankle], [0, .02, -.02]), p = pts[0]; pts.push([(at[ankle][0] + d[0] + p[0]) / 2, (at[ankle][1] + d[1] + p[1]) / 2, (at[ankle][2] + d[2] + p[2]) / 2]) }
        for (const p of pts) { const near = clamp((p[1] - .045) / .05, 0, 1), need = Math.atan2(side * (p[2] - sl * (p[0] - mid)) - top - out + (side > 0 ? .05 : .03), Math.max(y - p[1], .1)); most = Math.max(most, near * clamp(need, -.05, side > 0 ? .68 : .66) - (1 - near) * .05) } }
      U.push([mid, y, side * (top + out)]); turn.push(sl); lean.push(most)
    }
    const even = calm(lean, w), l = calm(lean.map((v, i) => Math.max(v, even[i])), .8 * w), t = calm(turn, w); panels.push({ U: calmed(U, w), rest: [0, k0, zk + side * out], R: l.map((v, i) => { const y = -Math.atan(t[i]) / 2, x = -side * v / 2; return mul([0, Math.sin(y), 0, Math.cos(y)], [Math.sin(x), 0, 0, Math.cos(x)]) }) })
  }
  for (const [k, side] of [[0, -1], [1, 1]]) { const U: V[] = [], D: V[] = []
    for (const { at } of P) { const K = [at[21], at[25]], A = [at[22], at[26]], x = side * Math.max(side * K[k][0], .03), xd = side * clamp(side * A[k][0] - side * x, -.12, .12), mix = (p: V[]) => p[k][2] * .7 + (p[0][2] + p[1][2]) * .15, z = mix(K), dz = clamp(mix(A) - z - (za - zk), -.28, .28); U.push([x + side * out, K[k][1], z]); D.push([xd, -Math.sqrt(Math.max(.16 - dz * dz - xd * xd, .02)), dz]) }
    panels.push({ U: calmed(U, w), rest: [side * (Math.abs(J(21)[0]) + out), k0, zk], R: calmed(D, w).map((d): Q => { const l = Math.hypot(...d), c = -d[1] / l, q: Q = [-d[2] / l, 0, d[0] / l, 1 + c], n = Math.hypot(...q); return [q[0] / n, q[1] / n, q[2] / n, q[3] / n] }) })
  }
  frames.forEach((f, i) => { const back = conj(f.local[0]); f.hem = []; panels.forEach(({ U, R, rest }, k) => { const j = J(28 + k), r = rot(R[i], [j[0] - rest[0], j[1] - rest[1], j[2] - rest[2]]), u = U[i]; f.local[28 + k] = mul(back, R[i]); f.hem![k] = rot(back, [u[0] + r[0] - f.hip[0], u[1] + r[1] - f.hip[1], u[2] + r[2] - f.hip[2]]) }) })
}
