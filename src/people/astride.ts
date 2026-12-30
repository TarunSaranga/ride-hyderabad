// People on machines near by. Their clips hold one pose per kind of machine; here that pose is taken as it is and put right in every picture: a foot goes down to
// the road at a stop, hands go with the bars, the back leans and turns, the head looks where posture.ts (traffic) wants it. With nothing wished for it gives the
// clip itself, so nobody jumps when they come near. The finished bones go into the table that the shader also reads for bodies that have gone limp (limp.ts), so
// there is no shader text for it. Pure numbers, no three.js: tested in node.
//
// Space: the origin is the point where the person touches the seat, x right, y up, z back, in the frame of the machine (it leans with it).
import { ARM, B, LEG, NB, PARENT } from '../bike/rig.ts'
import type { ClipInfo, SkelInfo } from './pack.ts'

/** What somebody on a machine does now; angles in radians, 0 = as in the clip. */
export interface Sit {
  /** chest: back (+) or down over the bars (-), turned and leaned to the right */ pitch: number; yaw: number; roll: number
  /** head, on top of the chest: up, right, leaned right */ nod: number; look: number; tip: number
  /** how far the bars are turned to the right, and the line they turn about: a point (height, back) and how far its top leans back */ bars: number; axisY: number; axisZ: number; rake: number
  /** 0 foot on its rest .. 1 on the road, left and right; how high over the road it still hangs, m */ footL: number; footR: number; hang: number
  /** the road below the seat: its height, and how much higher it is to the right (tangent) */ road: number; slope: number
  /** how far off the middle a foot comes down, and how far before the seat, m */ wide: number; ahead: number
  /** body moved towards the foot that is down: aside, down, ahead, m (off the saddle of a bicycle) */ aside: number; drop: number; fore: number
  /** 0 left hand on the bar .. 1 on the thigh */ lap: number
}
export const still = (): Sit => ({ pitch: 0, yaw: 0, roll: 0, nod: 0, look: 0, tip: 0, bars: 0, axisY: 0, axisZ: -0.55, rake: 0.42, footL: 0, footR: 0, hang: 0, road: -0.8, slope: 0, wide: 0.3, ahead: 0.14, aside: 0.03, drop: 0.015, fore: 0, lap: 0 })
export interface Clips { anim: Uint16Array; rows: number; skels: SkelInfo[] }

const half = (v: number) => { const s = v & 0x8000 ? -1 : 1, e = v >> 10 & 31, m = v & 1023; return s * (e ? 2 ** (e - 15) * (1 + m / 1024) : m * 2 ** -24) }
const clamp = (v: number, a: number, b: number) => v < a ? a : v > b ? b : v, ease = (t: number) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t) }
/** A bone and all that hang on it. */
const KIDS = Array.from({ length: NB }, (_, b) => Array.from({ length: NB }, (_, k) => k).filter(k => { for (let q = k; q >= 0; q = PARENT[q]) if (q === b) return true; return false }))
/** Numbers a pose takes: joints, then turns. */ const POSE = NB * 7, NOTE = NB * 3, SKIRT = 28

export class Astride {
  /** the finished bones, 256 numbers a body, as in limp.ts */ readonly rows: Float32Array; readonly max: number
  /** bodies in this picture */ n = 0
  /** the last pose: joints (x y z) and turns (x y z w) */ readonly P = new Float64Array(NB * 3); readonly Q = new Float64Array(NB * 4)
  /** how far the last foot that went down stayed off its place, m */ miss = 0
  private C: Clips; private known = new Map<number, Float32Array>(); private laps = new Map<SkelInfo, Float32Array | null>()
  private at = new Float64Array(28) // wrists and ankles of the clip: place and turn of left hand, right hand, left foot, right foot
  constructor(clips: Clips, max = 40, rows: Float32Array = new Float32Array(max * NB * 8)) { this.C = clips; this.max = max; this.rows = rows }
  begin() { this.n = 0 }

  /** Joints and turns of one row of the pack; unpacked when first asked for. */
  private row(sk: SkelInfo, r: number) {
    let p = this.known.get(r); if (p) return p; p = new Float32Array(POSE); const A = this.C.anim, R = sk.rest
    for (let b = 0; b < NB; b++) {
      const a = (r * NB + b) * 8, x = half(A[a]), y = half(A[a + 1]), z = half(A[a + 2]), w = half(A[a + 3]), e = half(A[a + 4]), f = half(A[a + 5]), g = half(A[a + 6]), h = half(A[a + 7]), X = R[b * 3], Y = R[b * 3 + 1], Z = R[b * 3 + 2], tx = 2 * (y * Z - z * Y), ty = 2 * (z * X - x * Z), tz = 2 * (x * Y - y * X), i = b * 3, o = NOTE + b * 4
      p[i] = X + w * tx + y * tz - z * ty + 2 * (e * w - h * x + y * g - z * f); p[i + 1] = Y + w * ty + z * tx - x * tz + 2 * (f * w - h * y + z * e - x * g); p[i + 2] = Z + w * tz + x * ty - y * tx + 2 * (g * w - h * z + x * f - y * e); p[o] = x; p[o + 1] = y; p[o + 2] = z; p[o + 3] = w
    } this.known.set(r, p); return p
  }
  /** The clip as it is at `phase` (0..1). */
  clip(sk: SkelInfo, c: ClipInfo, phase: number) {
    const f = (phase - Math.floor(phase)) * c.n, k = Math.floor(f), m = f - k, a = this.row(sk, sk.row0 + c.row0 + k), b = m > 0.01 ? this.row(sk, sk.row0 + c.row0 + k + 1) : a, P = this.P, Q = this.Q
    for (let i = 0; i < NOTE; i++) P[i] = a[i] + (b[i] - a[i]) * m
    for (let i = 0; i < NB * 4; i += 4) { const o = NOTE + i, s = a[o] * b[o] + a[o + 1] * b[o + 1] + a[o + 2] * b[o + 2] + a[o + 3] * b[o + 3] < 0 ? -m : m, n = 1 - m, x = a[o] * n + b[o] * s, y = a[o + 1] * n + b[o + 1] * s, z = a[o + 2] * n + b[o + 2] * s, w = a[o + 3] * n + b[o + 3] * s, l = 1 / Math.hypot(x, y, z, w); Q[i] = x * l; Q[i + 1] = y * l; Q[i + 2] = z * l; Q[i + 3] = w * l }
  }
  /** Turns bone b and all that hang on it about a point. */
  private spin(b: number, px: number, py: number, pz: number, x: number, y: number, z: number, w: number) {
    const P = this.P, Q = this.Q; for (const k of KIDS[b]) {
      const o = k * 3, i = k * 4, vx = P[o] - px, vy = P[o + 1] - py, vz = P[o + 2] - pz, tx = 2 * (y * vz - z * vy), ty = 2 * (z * vx - x * vz), tz = 2 * (x * vy - y * vx); P[o] = px + vx + w * tx + y * tz - z * ty; P[o + 1] = py + vy + w * ty + z * tx - x * tz; P[o + 2] = pz + vz + w * tz + x * ty - y * tx
      const a = Q[i], c = Q[i + 1], d = Q[i + 2], e = Q[i + 3]; Q[i] = w * a + x * e + y * d - z * c; Q[i + 1] = w * c - x * d + y * e + z * a; Q[i + 2] = w * d + x * c - y * a + z * e; Q[i + 3] = w * e - x * a - y * c - z * d
    }
  }
  /** Bends the body at joint b: up (nose up), right, leaned right. */
  private bend(b: number, pitch: number, yaw: number, roll: number) {
    if (!pitch && !yaw && !roll) return; const c1 = Math.cos(pitch / 2), s1 = Math.sin(pitch / 2), c2 = Math.cos(yaw / 2), s2 = -Math.sin(yaw / 2), c3 = Math.cos(roll / 2), s3 = -Math.sin(roll / 2), P = this.P, o = b * 3
    this.spin(b, P[o], P[o + 1], P[o + 2], s1 * c2 * c3 + c1 * s2 * s3, c1 * s2 * c3 - s1 * c2 * s3, c1 * c2 * s3 - s1 * s2 * c3, c1 * c2 * c3 + s1 * s2 * s3)
  }
  /** The shortest turn of bone b about its joint that takes direction a to direction n. */
  private swing(b: number, ax: number, ay: number, az: number, nx: number, ny: number, nz: number) {
    const x = ay * nz - az * ny, y = az * nx - ax * nz, z = ax * ny - ay * nx, w = ax * nx + ay * ny + az * nz + Math.sqrt((ax * ax + ay * ay + az * az) * (nx * nx + ny * ny + nz * nz)), l = 1 / (Math.hypot(x, y, z, w) || 1), P = this.P, o = b * 3; this.spin(b, P[o], P[o + 1], P[o + 2], x * l, y * l, z * l, w * l)
  }
  /** Gives bone b (and what hangs on it) the turn (x, y, z, w). */
  private face(b: number, x: number, y: number, z: number, w: number) {
    const Q = this.Q, i = b * 4, a = -Q[i], c = -Q[i + 1], d = -Q[i + 2], e = Q[i + 3], P = this.P, o = b * 3; this.spin(b, P[o], P[o + 1], P[o + 2], w * a + x * e + y * d - z * c, w * c - x * d + y * e + z * a, w * d + x * c - y * a + z * e, w * e - x * a - y * c - z * d)
  }
  /** Bends the limb a, m, e so that e comes to t; m stays on the side it is on, pushed towards k. Returns how much is missing, m. */
  private bring(a: number, m: number, e: number, tx: number, ty: number, tz: number, kx: number, ky: number, kz: number) {
    const P = this.P, i = a * 3, j = m * 3, k = e * 3, ux = P[j] - P[i], uy = P[j + 1] - P[i + 1], uz = P[j + 2] - P[i + 2], vx = P[k] - P[i], vy = P[k + 1] - P[i + 1], vz = P[k + 2] - P[i + 2], l1 = Math.hypot(ux, uy, uz), l2 = Math.hypot(vx - ux, vy - uy, vz - uz)
    let dx = tx - P[i], dy = ty - P[i + 1], dz = tz - P[i + 2]; const D = Math.hypot(dx, dy, dz) || 1e-6, d = clamp(D, Math.abs(l1 - l2) + 0.03, Math.max((l1 + l2) * 0.995, Math.hypot(vx, vy, vz))); dx /= D; dy /= D; dz /= D
    let p = (ux * vx + uy * vy + uz * vz) / (vx * vx + vy * vy + vz * vz || 1e-6), ex = ux - vx * p + kx, ey = uy - vy * p + ky, ez = uz - vz * p + kz; p = ex * dx + ey * dy + ez * dz; ex -= dx * p; ey -= dy * p; ez -= dz * p; p = 1 / (Math.hypot(ex, ey, ez) || 1e-6)
    const u = (l1 * l1 - l2 * l2 + d * d) / (2 * d), r = Math.sqrt(Math.max(0, l1 * l1 - u * u)) * p, nx = dx * u + ex * r, ny = dy * u + ey * r, nz = dz * u + ez * r
    this.swing(a, ux, uy, uz, nx, ny, nz); this.swing(m, P[k] - P[j], P[k + 1] - P[j + 1], P[k + 2] - P[j + 2], dx * d - nx, dy * d - ny, dz * d - nz); return Math.max(0, D - d)
  }
  /** Left hand against the left thigh, from the clip of who sits behind with the hands there: place and turn seen from the thigh. */
  private lap(sk: SkelInfo) {
    let l = this.laps.get(sk); if (l !== undefined) return l; const c = sk.clips.find(q => q.name === 'pillion'); l = null
    if (c) { const p = this.row(sk, sk.row0 + c.row0), t = NOTE + B.thigh * 4, h = NOTE + B.hand * 4, x = -p[t], y = -p[t + 1], z = -p[t + 2], w = p[t + 3], vx = p[B.hand * 3] - p[B.thigh * 3], vy = p[B.hand * 3 + 1] - p[B.thigh * 3 + 1], vz = p[B.hand * 3 + 2] - p[B.thigh * 3 + 2], tx = 2 * (y * vz - z * vy), ty = 2 * (z * vx - x * vz), tz = 2 * (x * vy - y * vx), a = p[h], b = p[h + 1], d = p[h + 2], e = p[h + 3]
      l = Float32Array.of(vx + w * tx + y * tz - z * ty, vy + w * ty + z * tx - x * tz, vz + w * tz + x * ty - y * tx, w * a + x * e + y * d - z * b, w * b - x * d + y * e + z * a, w * d + x * b - y * a + z * e, w * e - x * a - y * b - z * d) }
    this.laps.set(sk, l); return l
  }
  private q = new Float64Array(4)
  /** q = a share k of the way from turn a to turn b */
  private between(ax: number, ay: number, az: number, aw: number, bx: number, by: number, bz: number, bw: number, k: number) { const s = ax * bx + ay * by + az * bz + aw * bw < 0 ? -k : k, m = 1 - k, x = ax * m + bx * s, y = ay * m + by * s, z = az * m + bz * s, w = aw * m + bw * s, l = 1 / (Math.hypot(x, y, z, w) || 1), q = this.q; q[0] = x * l; q[1] = y * l; q[2] = z * l; q[3] = w * l }

  /** Works out one body and puts it into the table; its row there, or -1 when the table is full. */
  pose(sk: SkelInfo, c: ClipInfo, phase: number, s: Sit): number {
    if (this.n >= this.max) return -1; this.clip(sk, c, phase); this.shape(sk, s); this.write(sk, this.n * NB * 8); return this.n++
  }
  /** Puts the pose at hand right. */
  shape(sk: SkelInfo, s: Sit) {
    const P = this.P, Q = this.Q, T = this.at, R = sk.rest; this.miss = 0
    for (let k = 0; k < 4; k++) { const b = k < 2 ? B.hand + k * ARM : B.foot + (k - 2) * LEG, o = k * 7; for (let q = 0; q < 3; q++) T[o + q] = P[b * 3 + q]; for (let q = 0; q < 4; q++) T[o + 3 + q] = Q[b * 4 + q] }
    for (let k = 0; k < 6; k++) { const b = k < 2 ? B.shin + k * LEG : SKIRT + k - 2, o = k * 7; for (let q = 0; q < 3; q++) this.cloth[o + q] = P[b * 3 + q]; for (let q = 0; q < 4; q++) this.cloth[o + 3 + q] = Q[b * 4 + q] }
    const fl = clamp(s.footL, 0, 1), fr = clamp(s.footR, 0, 1), down = Math.max(fl, fr), to = fr - fl
    if (down > 0 && (s.aside || s.drop || s.fore)) { const e = ease(down), x = s.aside * to, y = -s.drop * e, z = -s.fore * e; for (let b = 0; b < NB; b++) { P[b * 3] += x; P[b * 3 + 1] += y; P[b * 3 + 2] += z } }
    // the back bends evenly from the hips up
    this.bend(B.spine1, s.pitch * 0.35, s.yaw * 0.25, s.roll * 0.35); this.bend(B.spine2, s.pitch * 0.35, s.yaw * 0.35, s.roll * 0.35); this.bend(B.chest, s.pitch * 0.3, s.yaw * 0.4, s.roll * 0.3)
    this.bend(B.neck, s.nod * 0.4, s.look * 0.45, s.tip * 0.4); this.bend(B.head, s.nod * 0.6, s.look * 0.55, s.tip * 0.6)
    for (let k = 0; k < 2; k++) {
      const l = k * LEG, o = 14 + k * 7, g = k ? 1 : -1, d = k ? fr : fl, f = B.foot + l, t = B.toe + l; if (d <= 0) { if (down > 0) { this.bring(B.thigh + l, B.shin + l, f, T[o], T[o + 1], T[o + 2], 0, 0, 0); this.face(f, T[o + 3], T[o + 4], T[o + 5], T[o + 6]) } continue }
      const e = ease(d), x = g * s.wide, z = -s.ahead, y = s.road + x * s.slope + s.hang, tilt = Math.atan(s.slope) / 2, ox = R[t * 3] - R[f * 3], oy = 0.012 - R[f * 3 + 1], oz = R[t * 3 + 2] - R[f * 3 + 2], arc = Math.sin(e * Math.PI) * 0.06
      // the sole lies on the road, turned out a little; the heel comes up as far as the leg is too short
      let heel = 0, lo = 0, hi = 0.9, ax = 0, ay = 0, az = 0; const i = (B.thigh + l) * 3, long = Math.hypot(P[(B.shin + l) * 3] - P[i], P[(B.shin + l) * 3 + 1] - P[i + 1], P[(B.shin + l) * 3 + 2] - P[i + 2]) + Math.hypot(P[f * 3] - P[(B.shin + l) * 3], P[f * 3 + 1] - P[(B.shin + l) * 3 + 1], P[f * 3 + 2] - P[(B.shin + l) * 3 + 2])
      for (let n = 0; n < 9; n++) { // first flat, then halving the way to the least lift that reaches: in steps the foot would jerk
        const c1 = Math.cos(heel / 2), s1 = -Math.sin(heel / 2), c2 = Math.cos(0.12), s2 = -g * Math.sin(0.12), c3 = Math.cos(tilt), s3 = Math.sin(tilt); this.between(T[o + 3], T[o + 4], T[o + 5], T[o + 6], s1 * c2 * c3 + c1 * s2 * s3, c1 * s2 * c3 - s1 * c2 * s3, c1 * c2 * s3 - s1 * s2 * c3, c1 * c2 * c3 + s1 * s2 * s3, e)
        const q = this.q, X = q[0], Y = q[1], Z = q[2], W = q[3], tx = 2 * (Y * oz - Z * oy), ty = 2 * (Z * ox - X * oz), tz = 2 * (X * oy - Y * ox), vx = ox + W * tx + Y * tz - Z * ty, vy = oy + W * ty + Z * tx - X * tz, vz = oz + W * tz + X * ty - Y * tx
        ax = T[o] + (x - vx - T[o]) * e + g * arc * 0.5; ay = T[o + 1] + (y - vy - T[o + 1]) * e + arc; az = T[o + 2] + (z - vz - T[o + 2]) * e; const far = Math.hypot(ax - P[i], ay - P[i + 1], az - P[i + 2]) > long * 0.975; if (!n && !far) break; if (far) lo = heel; else hi = heel; heel = (lo + hi) / 2
      }
      this.miss = Math.max(this.miss, this.bring(B.thigh + l, B.shin + l, f, ax, ay, az, g * 0.05 * e, 0, -0.04 * e)); const q = this.q; this.face(f, q[0], q[1], q[2], q[3])
    }
    if (down > 0) this.hems()
    // hands: with the bars about their line, the left one perhaps on the thigh
    const a = -s.bars / 2, S = Math.sin(a), qx = 0, qy = S * Math.cos(s.rake), qz = S * Math.sin(s.rake), qw = Math.cos(a), lap = s.lap > 0 ? this.lap(sk) : null
    for (let k = 0; k < 2; k++) {
      const r = k * ARM, o = k * 7, h = B.hand + r, vx = T[o], vy = T[o + 1] - s.axisY, vz = T[o + 2] - s.axisZ, tx = 2 * (qy * vz - qz * vy), ty = 2 * (qz * vx - qx * vz), tz = 2 * (qx * vy - qy * vx), hx = T[o + 3], hy = T[o + 4], hz = T[o + 5], hw = T[o + 6]
      let x = vx + qw * tx + qy * tz - qz * ty, y = s.axisY + vy + qw * ty + qz * tx - qx * tz, z = s.axisZ + vz + qw * tz + qx * ty - qy * tx, X = qw * hx + qx * hw + qy * hz - qz * hy, Y = qw * hy - qx * hz + qy * hw + qz * hx, Z = qw * hz + qx * hy - qy * hx + qz * hw, W = qw * hw - qx * hx - qy * hy - qz * hz, out = 0
      if (!k && lap) {
        const e = ease(s.lap), i = B.thigh * 4, bx = Q[i], by = Q[i + 1], bz = Q[i + 2], bw = Q[i + 3], ux = 2 * (by * lap[2] - bz * lap[1]), uy = 2 * (bz * lap[0] - bx * lap[2]), uz = 2 * (bx * lap[1] - by * lap[0]), arc = Math.sin(e * Math.PI) * 0.07
        x += (P[B.thigh * 3] + lap[0] + bw * ux + by * uz - bz * uy - x) * e - arc * 0.6; y += (P[B.thigh * 3 + 1] + lap[1] + bw * uy + bz * ux - bx * uz - y) * e + arc; z += (P[B.thigh * 3 + 2] + lap[2] + bw * uz + bx * uy - by * ux - z) * e; out = e
        this.between(X, Y, Z, W, bw * lap[3] + bx * lap[6] + by * lap[5] - bz * lap[4], bw * lap[4] - bx * lap[5] + by * lap[6] + bz * lap[3], bw * lap[5] + bx * lap[4] - by * lap[3] + bz * lap[6], bw * lap[6] - bx * lap[3] - by * lap[4] - bz * lap[5], e); const q = this.q; X = q[0]; Y = q[1]; Z = q[2]; W = q[3]
      }
      this.bring(B.uparm + r, B.fore + r, h, x, y, z, -0.05 * out, -0.03 * out, 0.04 * out); this.face(h, X, Y, Z, W)
    }
  }
  /** shins and hem of the clip: place and turn of left shin, right shin, front, back, left, right */ private cloth = new Float64Array(42)
  /** The hem of a dhoti or a long shirt hangs on four bones at the knees: left and right go with their own shin, front and back lie between the two. */
  private hems() {
    const P = this.P, Q = this.Q, S = this.cloth; for (let j = 0; j < 4; j++) { const i = (SKIRT + j) * 3; P[i] = P[i + 1] = P[i + 2] = Q[(SKIRT + j) * 4] = Q[(SKIRT + j) * 4 + 1] = Q[(SKIRT + j) * 4 + 2] = Q[(SKIRT + j) * 4 + 3] = 0 }
    for (let k = 0; k < 2; k++) {
      const n = B.shin + k * LEG, o = k * 7, a = Q[n * 4], b = Q[n * 4 + 1], c = Q[n * 4 + 2], d = Q[n * 4 + 3], e = -S[o + 3], f = -S[o + 4], g = -S[o + 5], h = S[o + 6], x = d * e + a * h + b * g - c * f, y = d * f - a * g + b * h + c * e, z = d * g + a * f - b * e + c * h, w = d * h - a * e - b * f - c * g // how far the shin has turned
      for (let j = 0; j < 4; j++) {
        const m = j < 2 ? 0.5 : j - 2 === k ? 1 : 0; if (!m) continue; const s = 14 + j * 7, i = (SKIRT + j) * 3, q = (SKIRT + j) * 4, vx = S[s] - S[o], vy = S[s + 1] - S[o + 1], vz = S[s + 2] - S[o + 2], tx = 2 * (y * vz - z * vy), ty = 2 * (z * vx - x * vz), tz = 2 * (x * vy - y * vx); P[i] += m * (P[n * 3] + vx + w * tx + y * tz - z * ty); P[i + 1] += m * (P[n * 3 + 1] + vy + w * ty + z * tx - x * tz); P[i + 2] += m * (P[n * 3 + 2] + vz + w * tz + x * ty - y * tx)
        const A = S[s + 3], C = S[s + 4], D = S[s + 5], E = S[s + 6], X = w * A + x * E + y * D - z * C, Y = w * C - x * D + y * E + z * A, Z = w * D + x * C - y * A + z * E, W = w * E - x * A - y * C - z * D, r = Q[q] * X + Q[q + 1] * Y + Q[q + 2] * Z + Q[q + 3] * W < 0 ? -m : m; Q[q] += X * r; Q[q + 1] += Y * r; Q[q + 2] += Z * r; Q[q + 3] += W * r
      }
    }
    for (let j = 0; j < 4; j++) { const q = (SKIRT + j) * 4, l = 1 / (Math.hypot(Q[q], Q[q + 1], Q[q + 2], Q[q + 3]) || 1); Q[q] *= l; Q[q + 1] *= l; Q[q + 2] *= l; Q[q + 3] *= l }
  }
  /** The bones as the shader wants them: turn and dual part. */
  private write(sk: SkelInfo, at: number) {
    const P = this.P, Q = this.Q, R = sk.rest, D = this.rows
    for (let b = 0; b < NB; b++) {
      const i = b * 4, o = b * 3, k = at + b * 8, x = Q[i], y = Q[i + 1], z = Q[i + 2], w = Q[i + 3], X = R[o], Y = R[o + 1], Z = R[o + 2], ax = 2 * (y * Z - z * Y), ay = 2 * (z * X - x * Z), az = 2 * (x * Y - y * X), tx = P[o] - (X + w * ax + y * az - z * ay), ty = P[o + 1] - (Y + w * ay + z * ax - x * az), tz = P[o + 2] - (Z + w * az + x * ay - y * ax)
      D[k] = x; D[k + 1] = y; D[k + 2] = z; D[k + 3] = w; D[k + 4] = 0.5 * (tx * w + ty * z - tz * y); D[k + 5] = 0.5 * (ty * w + tz * x - tx * z); D[k + 6] = 0.5 * (tz * w + tx * y - ty * x); D[k + 7] = -0.5 * (tx * x + ty * y + tz * z)
    }
  }
}
