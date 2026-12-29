// What stands behind buildings. A rider in a street sees little of the city: the first rows of houses hide the rest. This file answers, on the main thread and without asking the
// graphics chip, whether a round thing (middle, radius, top) is wholly behind houses as seen from the eye. Whoever draws something asks and leaves it out of the picture, never out of the shadow maps:
// a house nobody sees can still throw its shadow into the street.
//
// How: round the eye lie BINS directions and RINGS distances. Every house enters, for each direction it fills from edge to edge, how steeply one must look up to see over it. A thing is hidden if in every
// direction it touches something nearer reaches at least as high. All roundings go to the side of "visible": a mistake costs triangles, never a hole in the picture. Houses stand on the ground and are
// closed, so nobody looks under or through them; what is open (sheds on posts, parking under a house near by) is not entered.
//
// Directions are "diamond" angles, 0..4 round the circle: they grow with the real angle and need no sine.
/** `?hidden=0` draws everything as before, for comparing. */
export const HIDING = typeof location === 'undefined' || new URLSearchParams(location.search).get('hidden') !== '0'
const BINS = 1024, STEP = 6 /* rings per doubling of the distance */, RINGS = 10 * STEP, PER = BINS / 4, FAR = 700
/** Outlines that hide what is behind them, all of one owner. */
export interface Walls { /** number of corners before each outline, one more than outlines */ at: Uint32Array; /** corners x, z, in order round the house */ p: Float32Array; /** middle x, z, radius, height one cannot look over, and how near the eye must be for the ground floor to stand open (0: never) */ m: Float32Array }
/** Collects outlines; runs in the workers too. */
export class WallList {
  private at = [0]; private p: number[] = []; private m: number[] = []
  /** `open`: closer than this one can look through under the house, so there it hides nothing */ add(poly: readonly (readonly number[])[], top: number, open = 0) {
    let x = 0, z = 0, r = 0; const n = poly.length; if (n < 3) return; for (const q of poly) { x += q[0] / n; z += q[1] / n } for (const q of poly) { r = Math.max(r, Math.hypot(q[0] - x, q[1] - z)); this.p.push(q[0], q[1]) }
    this.at.push(this.p.length / 2); this.m.push(x, z, r, top, open)
  }
  out(): Walls { return { at: new Uint32Array(this.at), p: new Float32Array(this.p), m: new Float32Array(this.m) } }
}
export const wallBuffers = (w: Walls): ArrayBufferLike[] => [w.at.buffer, w.p.buffer, w.m.buffer]
const diamond = (x: number, z: number) => { const a = Math.abs(x) + Math.abs(z); return a === 0 ? 0 : z >= 0 ? (x >= 0 ? z / a : 1 - x / a) : x < 0 ? 2 - z / a : 3 + x / a }
/** Unit vectors along the borders between the directions. */
const DX = new Float64Array(BINS + 1), DZ = new Float64Array(BINS + 1)
for (let i = 0; i <= BINS; i++) { const d = i / PER % 4, q = Math.floor(d), f = d - q, x = [1 - f, -f, f - 1, f][q], z = [f, 1 - f, -f, f - 1][q], l = Math.hypot(x, z); DX[i] = x / l; DZ[i] = z / l }
export class Hidden {
  private sets = new Set<Walls>(); private h = new Float32Array(BINS * RINGS); private x = 0; private y = 0; private z = 0; private known = false; private A = new Float64Array(256)
  /** rises whenever an answer may have changed */ version = 0; /** outlines entered last time, and the milliseconds it took on average */ n = 0; ms = 0
  add(w: Walls) { this.sets.add(w); this.known = false }
  drop(w: Walls) { if (this.sets.delete(w)) this.known = false }
  /** Looks round from a new place; free while the eye stands still. Turning the head changes nothing. */
  look(x: number, y: number, z: number) {
    if (this.known && Math.abs(x - this.x) + Math.abs(y - this.y) + Math.abs(z - this.z) < 0.01) return
    const t = performance.now(); this.x = x; this.y = y; this.z = z; this.known = true; this.version++; this.n = 0; this.h.fill(-Infinity); for (const w of this.sets) this.enter(w)
    const h = this.h; for (let i = BINS, j = 0; i < h.length; i++, j++) if (h[j] > h[i]) h[i] = h[j]; this.ms += (performance.now() - t - this.ms) * 0.05
  }
  private put(bin: number, d: number, s: number) { const k = Math.max(0, Math.ceil(Math.log2(d) * STEP)); if (k >= RINGS) return; const i = k * BINS + bin; if (s > this.h[i]) this.h[i] = s }
  private enter(w: Walls) {
    const { m, at, p } = w, X = this.x, Y = this.y, Z = this.z
    for (let i = 0, o = 0; o < m.length; i++, o += 5) {
      const mx = m[o] - X, mz = m[o + 1] - Z, r = m[o + 2], far = FAR + r; if (mx > far || mx < -far || mz > far || mz < -far) continue; const D = mx * mx + mz * mz; if (D > far * far) continue
      const up = m[o + 3] - Y, a = at[i], n = at[i + 1] - a; if (m[o + 4] && D < (m[o + 4] + r) ** 2 || up <= 0 && D < r * r || n > this.A.length) continue
      // Round the outline: the directions of the corners, one after the other without a jump. It is one piece, so it fills everything between the smallest and the largest.
      const A = this.A; let lo = 0, hi = 0, s = 0, near = Infinity, dmax = 0, px = p[(a + n - 1) * 2] - X, pz = p[(a + n - 1) * 2 + 1] - Z, pa = diamond(px, pz); const first = pa
      for (let k = 0; k < n; k++) {
        const x = p[(a + k) * 2] - X, z = p[(a + k) * 2 + 1] - Z, b = diamond(x, z); let e = b - pa; if (e > 2) e -= 4; else if (e < -2) e += 4; A[k] = e; s += e; if (s < lo) lo = s; if (s > hi) hi = s; const d = x * x + z * z; if (d > dmax) dmax = d
        const ex = x - px, ez = z - pz, u = Math.max(0, Math.min(1, -(px * ex + pz * ez) / (ex * ex + ez * ez || 1))), nx = px + ex * u, nz = pz + ez * u, q = nx * nx + nz * nz; if (q < near) near = q; px = x; pz = z; pa = b
      }
      if (Math.abs(s) > 1 || near < 0.25) continue // the eye is inside, or its nose is at the wall
      this.n++; near = Math.sqrt(near); dmax = Math.sqrt(dmax); const S = up / (up > 0 ? dmax : near); let b0 = Math.ceil((first + lo) * PER), b1 = Math.floor((first + hi) * PER)
      const ring = Math.max(0, Math.ceil(Math.log2(dmax) * STEP)) * BINS, h = this.h; if (ring < h.length) for (let b = b0; b < b1; b++) { const j = ring + (b & BINS - 1); if (S > h[j]) h[j] = S }
      if (up <= 0 || dmax < near * 1.15 || near > 250) continue
      // A long wall is near at one end and far at the other: each direction gets its own distance.
      px = p[(a + n - 1) * 2] - X; pz = p[(a + n - 1) * 2 + 1] - Z; pa = first
      for (let k = 0; k < n; k++) {
        const x = p[(a + k) * 2] - X, z = p[(a + k) * 2 + 1] - Z, e = A[k], c = px * z - pz * x; b0 = Math.ceil((e > 0 ? pa : pa + e) * PER); b1 = Math.floor((e > 0 ? pa + e : pa) * PER)
        if (b1 > b0) { const ex = x - px, ez = z - pz; let was = 0; for (let b = b0; b <= b1; b++) { const q = b & BINS - 1, d = c / (DX[q] * ez - DZ[q] * ex); if (b > b0) { const g = Math.max(d, was); if (g > 0 && g < 1e4) this.put(b - 1 & BINS - 1, g, up / g) } was = d } }
        px = x; pz = z; pa += e
      }
    }
  }
  /** Is a round thing with this top wholly behind houses? Its middle, its radius on the map, its highest point. `room`: metres the eye may move before the next question. */
  covers(x: number, z: number, r: number, top: number, room = 0): boolean {
    const dx = x - this.x, dz = z - this.z, d = Math.sqrt(dx * dx + dz * dz), R = r + room, near = d - R; if (near < 2) return false
    const up = top + room * 0.5 - this.y, s = up / (up > 0 ? near : d + R), k = Math.min(RINGS - 1, Math.floor(Math.log2(near) * STEP)); if (k < 0) return false
    const f = R / d, c = Math.sqrt(1 - f * f), ux = dx * c, uz = dz * c, vx = -dz * f, vz = dx * f, a = Math.floor(diamond(ux - vx, uz - vz) * PER); let b = Math.floor(diamond(ux + vx, uz + vz) * PER); if (b < a) b += BINS
    const h = this.h, o = k * BINS; for (let i = a; i <= b; i++) if (h[o + (i & BINS - 1)] < s) return false; return true
  }
}
/** The one of the game. */
export const hidden = new Hidden()
