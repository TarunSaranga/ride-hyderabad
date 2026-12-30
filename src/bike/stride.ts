// The player's own walk, jog and run. The recordings are the ones the crowd walks with (public/assets/people): the player's body has the same skeleton,
// so their turns fit as they are. Feet are held on the road, on kerbs and on slopes by people/feet.ts, as the crowd's are. What a recording cannot know
// comes on top: he leans into a start and into a bend, sinks after a drop, looks where the camera looks, and walks sideways and backwards in first person.
// Pure numbers, no three.js: node tests it. onfoot.ts says where he goes and lays blows and the bat over this.
// guess: how far he leans, how quickly one walk becomes another.
import { ARM, B, LEG, NB, SAVED, type Rig } from './rig.ts'
import { Feet, tread, type Floor, type Slab } from '../people/feet.ts'
import { steps } from '../people/gait.ts'
import type { ClipInfo, PackData, SkelInfo } from '../people/pack.ts'
const clamp = (v: number, a: number, b: number) => v < a ? a : v > b ? b : v, wrap = (a: number) => a - Math.round(a / 6.283185307) * 6.283185307, frac = (v: number) => v - Math.floor(v), ease = (t: number) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t) }
const half = (v: number) => { const s = v & 0x8000 ? -1 : 1, e = v >> 10 & 31, m = v & 1023; return s * (e ? 2 ** (e - 15) * (1 + m / 1024) : m * 2 ** -24) }
/** the recordings he uses; the last two are played backwards */ const WANT = ['idle', 'idle2', 'wait', 'stroll', 'walk', 'brisk', 'jog', 'run', 'brisk', 'jog'] as const
const STAND = 0, OTHER = 1, ROUND = 2, STROLL = 3, WALK = 4, BRISK = 5, JOGS = 6, RUNS = 7, BACK = 8, HURRY = 9
/** how quickly one becomes the next, 1/s (all but done after 6 over this): to stand, to set off, from walk to walk, from one way to stand to another */ const HALT = 14, OFF = 22, TURN = 20, SHIFT = 7
/** m/s: who stops from a run takes the step he is in to the end and stands only when he is slower than this */ const BRAKE = 1.9
/** steps a second he does not go beyond when he sets off */ const QUICK = 1.9
/** hips to head and arms: everything but the legs */ const UP = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19]
/** What it needs to know about where he is and goes. */
export interface Mover { x: number; y: number; z: number; yaw: number; cam: number; air: boolean; /** m/s he means to go */ goal: number; /** and which way, rad */ course: number; /** he may go another way than he faces */ askew: boolean }

export class Stride {
  /** how far the body stands above the place onfoot.ts has for it, m */ dy = 0
  /** pairs of steps since a left foot was far ahead: 0 left ahead, .5 right ahead */ get pair() { return this.sp[this.a] ? this.count(this.a, this.pa) : this.sp[this.b] && this.m < 1 ? this.count(this.b, this.pb) : 0 }
  /** which recording, for tests */ get doing() { return WANT[this.a] + (this.a >= BACK ? ' back' : '') }
  private sk: SkelInfo; private C: ClipInfo[]; private feet: Feet; /** joints and turns of each row */ private rows: Float32Array[] = []; private sp: number[]; private len: number[]; private foot: number[]; private laps: number[]; /** metres on the road for each metre of the recording, by frame */ private pace: Float32Array[] = []
  private a = STAND; private b = STAND; /** share of the first; a spring takes it to 1, so that a change of mind does not jerk */ private m = 1; private mv = 0; private fade = 1; private pa = 0; private pb = 0; private odd = 0; private still = 0; private stuck = 0; private row = 0
  private vx = 0; private vz = 0; private lx = NaN; private lz = 0; private v = 0; private lean = 0; private bank = 0; private delta = 0; private back = false; private look = 0; private dip = 0; private fell = 0; private ly = 0
  private W = { x: new Float64Array(1), y: new Float64Array(1), z: new Float64Array(1), h: new Float64Array(1), vx: new Float64Array(1), vz: new Float64Array(1), serial: new Float64Array(1) }
  private A = new Float64Array(6); private F = new Float64Array(16); private K = new Float64Array(6); private T = new Float64Array(SAVED); private far = [0, 0]; /** ground under each foot, seen from the body */ private floor = [0, 0]

  /** null if the pack has not what is needed (the plain figures of standin.ts) */
  static from(pack: PackData | null | undefined, ground: Floor, slabs?: readonly Slab[]) { const s = pack?.skels[0]; return pack && s && !s.parents && WANT.every(n => s.clips.some(c => c.name === n)) ? new Stride(pack, s, ground, slabs) : null }
  private constructor(pack: PackData, s: SkelInfo, ground: Floor, slabs?: readonly Slab[]) {
    let n = 0; const from = WANT.map(w => s.clips.find(c => c.name === w)!), rows = from.reduce((a, c) => a + c.n + 1, 0), anim = new Uint16Array(rows * NB * 8); this.foot = []; this.laps = []
    this.C = from.map((c, k) => {
      const o = n, back = k >= BACK, q = steps(pack, s, c); for (let r = 0; r <= c.n; r++, n++) { const at = (s.row0 + c.row0 + (back ? c.n - r : r)) * NB * 8; anim.set(pack.anim.subarray(at, at + NB * 8), n * NB * 8) }
      this.laps.push(q.laps); this.foot.push(back ? 1 - q.foot : q.foot); return { ...c, row0: o, speed: back ? -c.speed : c.speed }
    })
    this.sk = { name: s.name, row0: 0, clips: this.C, rest: s.rest, height: s.height }; this.sp = this.C.map(c => c.speed); this.len = this.C.map((c, k) => Math.abs(c.speed) * c.dur / this.laps[k])
    for (let r = 0; r < rows; r++) {
      const p = new Float32Array(SAVED), R = s.rest; for (let b = 0; b < NB; b++) {
        const a = (r * NB + b) * 8, x = half(anim[a]), y = half(anim[a + 1]), z = half(anim[a + 2]), w = half(anim[a + 3]), e = half(anim[a + 4]), f = half(anim[a + 5]), g = half(anim[a + 6]), h = half(anim[a + 7]), X = R[b * 3], Y = R[b * 3 + 1], Z = R[b * 3 + 2], tx = 2 * (y * Z - z * Y), ty = 2 * (z * X - x * Z), tz = 2 * (x * Y - y * X), i = b * 3, o = NB * 3 + b * 4
        p[i] = X + w * tx + y * tz - z * ty + 2 * (e * w - h * x + y * g - z * f); p[i + 1] = Y + w * ty + z * tx - x * tz + 2 * (f * w - h * y + z * e - x * g); p[i + 2] = Z + w * tz + x * ty - y * tx + 2 * (g * w - h * z + x * f - y * e); p[o] = x; p[o + 1] = y; p[o + 2] = z; p[o + 3] = w
      } this.rows.push(p)
    }
    this.feet = new Feet({ anim, rows, skels: [this.sk] }, 1, tread(ground, slabs)); this.feet.firm = .6
    // nobody runs evenly: the body slows down when a foot lands and speeds up when it pushes off. The recordings are at one speed, so the time in them goes as fast as the foot that carries wants it
    this.pace = this.C.map((c, k) => {
      const t = new Float32Array(c.n), g = this.feet.gait(this.sk, c), L = this.len[k] * this.laps[k]; if (!g) return t.fill(1); const z = (r: number, s: number) => (this.rows[r][(B.foot + s * LEG) * 3 + 2] + this.rows[r][(B.toe + s * LEG) * 3 + 2]) / 2
      for (let i = 0; i < c.n; i++) { let v = 0, n = 0; for (let s = 0; s < 2; s++) if (!g.wait[s * c.n + i]) { v += (z(c.row0 + i + 1, s) - z(c.row0 + i, s)) * Math.sign(c.speed) * c.n / L; n++ } t[i] = n ? clamp(v / n, .6, 1.4) : 1 }
      for (let q = 0; q < 2; q++) { const o = t.slice(); for (let i = 0; i < c.n; i++) t[i] = (o[(i + c.n - 1) % c.n] + 2 * o[i] + o[(i + 1) % c.n]) / 4 } return t
    })
  }
  /** He stands here now, wherever he was before. */
  start(yaw: number) { this.a = this.b = STAND; this.m = 1; this.mv = 0; this.pa = this.still = this.stuck = this.lean = this.bank = this.delta = this.look = this.dip = this.fell = this.dy = this.low = this.v = this.vx = this.vz = this.row = 0; this.back = false; this.lx = NaN; this.W.h[0] = yaw; this.feet.begin(); this.feet.begin() }

  private count(c: number, p: number) { return p * this.laps[c] - this.foot[c] }
  private at(c: number, g: number) { return frac((g + this.foot[c]) / this.laps[c]) }
  /** The recording that suits. */
  private suits(goal: number) {
    const a = this.a; if (goal < .15) return a <= ROUND || this.v > BRAKE ? a : STAND; if (this.back) return goal > (a === HURRY ? 1.9 : 2.2) ? HURRY : BACK
    return goal > (a === RUNS ? 3.4 : 3.8) ? RUNS : goal > (a === JOGS || a === RUNS ? 1.75 : 2) ? JOGS : goal > (a === BRISK ? 1.25 : 1.45) ? BRISK : goal > (a === WALK ? .85 : 1) ? WALK : STROLL
  }
  private play(c: number) {
    const S = this.sp; if (c === this.a) return
    if (this.m < 1) { if (c === this.b) { this.b = this.a; this.a = c; this.m = 1 - this.m; this.mv = -this.mv; const p = this.pa; this.pa = this.pb; this.pb = p; this.fade = S[c] ? OFF : HALT } return } // from two to a third: after they are done
    this.b = this.a; this.pb = this.pa; this.a = c; this.m = this.mv = 0; this.fade = !S[c] ? S[this.b] ? HALT : SHIFT : S[this.b] ? TURN : OFF
    this.pa = !S[c] ? 0 : S[this.b] ? this.at(c, this.count(this.b, this.pb)) : this.at(c, (this.odd ^= 1) ? .2 : .7) // sets off with one leg on its way past the other
  }

  /** Once a frame. */
  move(dt: number, o: Mover) {
    if (dt <= 0) return; this.dt = dt; const fresh = this.lx !== this.lx, S = this.sp; let vx = fresh ? 0 : (o.x - this.lx) / dt, vz = fresh ? 0 : (o.z - this.lz) / dt; if (Math.hypot(vx, vz) > 14) { vx = vz = 0; this.feet.begin() } this.lx = o.x; this.lz = o.z
    // the world goes on in steps of its own; a picture sees them come one, two, one
    const k = fresh ? 1 : 1 - Math.exp(-dt * 30), ox = this.vx, oz = this.vz; this.vx += (vx - ox) * k; this.vz += (vz - oz) * k; const v = this.v = Math.hypot(this.vx, this.vz), s = Math.sin(o.yaw), c = -Math.cos(o.yaw), ax = (this.vx - ox) / dt, az = (this.vz - oz) / dt, ah = ax * s + az * c, ar = -ax * c + az * s, soft = 1 - Math.exp(-dt * 8)
    this.lean += (clamp(ah * .012, -.15, .16) - this.lean) * soft; this.bank += (clamp(ar * .014, -.2, .2) - this.bank) * soft
    // sideways and backwards: the legs go where he goes, the body looks where he looks
    let to = 0; if (o.askew && (v > .3 || o.goal > .2)) { const a = wrap((v > .3 ? Math.atan2(this.vx, -this.vz) : o.course) - o.yaw); this.back = Math.abs(a) > (this.back ? 1.6 : 1.9); to = this.back ? wrap(a - Math.PI) : a } else if (!o.askew) this.back = false; this.delta += clamp(to - this.delta, -dt * 9, dt * 9)
    this.stuck = o.goal > .3 && v < .3 * o.goal ? this.stuck + dt : 0; const goal = this.stuck > .15 ? v : o.goal; let want = this.suits(goal)
    if (want <= ROUND && this.a <= ROUND) { this.still += dt; if (this.m >= 1 && this.pa * this.C[this.a].dur > this.C[this.a].dur - .8) want = this.a !== STAND ? STAND : this.still > 9 ? (this.odd ^= 1) ? OTHER : ROUND : STAND } else this.still = 0
    this.play(want); const a = this.a, b = this.b, m = this.m, C = this.C; let loose = 1
    if (S[a]) {
      const La = this.len[a], own = this.laps[a] / C[a].dur, L = m < 1 ? S[b] ? La * m + this.len[b] * (1 - m) : La * Math.max(.4, m) : La, t = this.pace[a], e = this.pa * t.length, dg = Math.min(v * dt / L / (1 + (t[Math.floor(e)] * (1 - frac(e)) + t[Math.floor(e + 1) % t.length] * frac(e) - 1) * m), Math.max(own, QUICK) * 1.25 * dt), g = this.count(a, this.pa) + dg; this.pa = this.at(a, g); if (m < 1) this.pb = S[b] ? this.at(b, this.count(b, this.pb) + dg) : frac(this.pb + dt / C[b].dur)
    } else {
      this.pa = frac(this.pa + dt / C[a].dur); if (m < 1) if (S[b]) { // the leg that is on its way still comes down beside the other
        const g = this.count(b, this.pb), past = g + .25 - Math.floor((g + .25) * 2) / 2, left = past < .1 ? 0 : .5 - past, dg = Math.min(left, dt * Math.max(this.laps[b] / C[b].dur, v / this.len[b] / Math.max(.35, 1 - m))); this.pb = this.at(b, g + dg); if (left > .3) loose = .6
      } else this.pb = frac(this.pb + dt / C[b].dur)
    }
    { const w = this.fade * loose, q = Math.exp(-w * dt), e = m - 1, n = this.mv + w * e; this.m = 1 + (e + n * dt) * q; this.mv = (this.mv - n * w * dt) * q; if (this.m > .99) { this.m = 1; this.mv = 0 } } const look = wrap(o.cam - o.yaw), n = 1 - Math.exp(-dt * 5); this.look += ((Math.abs(look) < 2.2 ? clamp(look, -1.1, 1.1) : 0) - this.look) * n
    // a drop: the knees take it
    if (o.air) this.fell = Math.max(this.fell, (this.ly - o.y) / dt); else if (this.fell > 0) { this.dip = clamp(this.fell * .05, 0, .3); this.fell = 0 } this.ly = o.y; this.dip *= Math.exp(-dt * 6)
    const W = this.W, F = this.feet; W.x[0] = o.x; W.y[0] = o.y; W.z[0] = o.z; W.h[0] = o.yaw + this.delta; W.vx[0] = this.vx; W.vz[0] = this.vz; F.begin()
    this.row = F.step(0, W, this.sk, C[this.a], C[this.b], this.pa, this.pb, C[this.a].row0 + this.pa * C[this.a].n, C[this.b].row0 + this.pb * C[this.b].n, this.m, 1, o.air ? 0 : 1, dt, 1); this.dy = F.y - o.y; for (let s = 0; s < 2; s++) this.floor[s] = o.air ? -9 : F.under(0, s) - F.y
  }
  private low = 0; private dt = 0
  /** Lays the pose into the rig, in the frame of the body as onfoot.ts has it: it stands at its place and faces its yaw. `nod`: the camera looks up. */
  lay(g: Rig, nod = 0) {
    const P = g.P, Q = g.Q, R = this.rows, C = this.C, w = this.F, A = this.A, K = this.K, D = this.feet.data, T = this.T; P.fill(0); Q.fill(0); let n = 0
    const ra = C[this.a].row0 + this.pa * C[this.a].n, rb = C[this.b].row0 + this.pb * C[this.b].n, u = this.m; for (const [r, k] of [[ra, u], [rb, 1 - u]] as const) { const i = Math.floor(r), f = r - i; w[n++] = i; w[n++] = k * (1 - f); w[n++] = Math.min(i + 1, R.length - 1); w[n++] = k * f }
    for (let e = 0; e < n; e += 2) { const k = w[e + 1]; if (k < 1e-4) continue; const r = R[w[e]]; for (let i = 0; i < NB * 3; i++) P[i] += r[i] * k; for (let i = 0; i < NB * 4; i += 4) { const o = NB * 3 + i, s = Q[i] * r[o] + Q[i + 1] * r[o + 1] + Q[i + 2] * r[o + 2] + Q[i + 3] * r[o + 3] < 0 ? -k : k; Q[i] += r[o] * s; Q[i + 1] += r[o + 1] * s; Q[i + 2] += r[o + 2] * s; Q[i + 3] += r[o + 3] * s } }
    for (let i = 0; i < NB * 4; i += 4) { const l = 1 / (Math.hypot(Q[i], Q[i + 1], Q[i + 2], Q[i + 3]) || 1); Q[i] *= l; Q[i + 1] *= l; Q[i + 2] *= l; Q[i + 3] *= l }
    // the legs as the ground has them: ankle, knee, turn of the foot
    for (let s = 0; s < 2; s++) {
      const l = s * LEG, h = (B.thigh + l) * 3, f = (B.foot + l) * 3, t = (B.shin + l) * 3; this.far[s] = Math.hypot(P[f] - P[h], P[f + 1] - P[h + 1], P[f + 2] - P[h + 2]); if (this.row) for (let k = 1; k < 4; k++) { const b = B.thigh + l + k, o = (this.row - 1) * 96 + (l + k) * 8, i = b * 4, j = b * 3, x = D[o], y = D[o + 1], z = D[o + 2], e = D[o + 3], X = P[j], Y = P[j + 1], Z = P[j + 2], tx = 2 * (y * Z - z * Y), ty = 2 * (z * X - x * Z), tz = 2 * (x * Y - y * X), a = Q[i], c = Q[i + 1], d = Q[i + 2], q = Q[i + 3]; P[j] = X + e * tx + y * tz - z * ty + D[o + 4]; P[j + 1] = Y + e * ty + z * tx - x * tz + D[o + 5]; P[j + 2] = Z + e * tz + x * ty - y * tx + D[o + 6]; Q[i] = e * a + x * q + y * d - z * c; Q[i + 1] = e * c - x * d + y * q + z * a; Q[i + 2] = e * d + x * c - y * a + z * q; Q[i + 3] = e * q - x * a - y * c - z * d }
      const up = this.floor[s] + this.sk.rest[(B.toe + l) * 3 + 1] - P[(B.toe + l) * 3 + 1]; if (up > 0) { P[f + 1] += up; P[t + 1] += up / 2 } // here and there a recorded toe goes into the ground
    }
    for (let i = 1; i < NB * 3; i += 3) P[i] += this.dy; if (this.delta) g.spin(0, 0, 0, 0, 0, this.delta, 0)
    for (let s = 0; s < 2; s++) { const l = s * LEG, h = (B.thigh + l) * 3, k = (B.shin + l) * 3, f = (B.foot + l) * 3, i = s * 3, dx = P[f] - P[h], dy = P[f + 1] - P[h + 1], dz = P[f + 2] - P[h + 2], q = ((P[k] - P[h]) * dx + (P[k + 1] - P[h + 1]) * dy + (P[k + 2] - P[h + 2]) * dz) / (dx * dx + dy * dy + dz * dz || 1); A[i] = P[f]; A[i + 1] = P[f + 1]; A[i + 2] = P[f + 2]; K[i] = P[k] - P[h] - dx * q + Math.sin(this.delta) * .02; K[i + 1] = P[k + 1] - P[h + 1] - dy * q; K[i + 2] = P[k + 2] - P[h + 2] - dz * q - Math.cos(this.delta) * .02 }
    // hips and what is above them, with the player's own shoulders
    for (const b of UP) g.hang(b); const spare = this.delta * .5; g.spin(0, 0, 0, 0, -this.lean, 0, this.bank, false); g.spin(0, P[0], P[1], P[2], 0, -spare, 0, false); g.bend(B.spine1, 0, -spare * .4, 0); g.bend(B.spine2, 0, -spare * .3, 0); g.bend(B.chest, 0, -spare * .3 + this.look * .12, 0)
    // whoever was recorded running throws the hands up to the eyes: lower in front
    const fast = (this.a === RUNS ? .5 : this.a === JOGS || this.a === HURRY ? .12 : 0) * u + (this.b === RUNS ? .5 : this.b === JOGS || this.b === HURRY ? .12 : 0) * (1 - u); if (fast > 0) for (let s = 0; s < 2; s++) { const b = B.uparm + s * ARM; g.bend(b, -fast * ease((P[b * 3 + 2] - P[(B.hand + s * ARM) * 3 + 2] - .05) / .35), 0, 0) }
    // the head stays quieter than the body and turns to what the camera looks at
    g.save(T); g.head(-.03 + nod, this.look, 0); const o = NB * 3 + B.head * 4, i = B.head * 4, side = Q[i] * T[o] + Q[i + 1] * T[o + 1] + Q[i + 2] * T[o + 2] + Q[i + 3] * T[o + 3] < 0 ? -.35 : .35; let l = 0; for (let k = 0; k < 4; k++) { Q[i + k] = Q[i + k] * .65 + T[o + k] * side; l += Q[i + k] ** 2 } l = 1 / Math.sqrt(l); for (let k = 0; k < 4; k++) Q[i + k] *= l; g.mix(B.chest, B.head, .5, B.neck); g.hang(B.head)
    // down until the foot that carries reaches again, then the knees
    let low = 0; for (let s = 0; s < 2; s++) { g.hang(B.thigh + s * LEG); const h = (B.thigh + s * LEG) * 3, i = s * 3, dx = A[i] - P[h], dz = A[i + 2] - P[h + 2], L = Math.max(this.far[s], g.boneLen(B.thigh, B.shin) * .995 + g.boneLen(B.shin, B.foot) * .995); low = Math.max(low, (P[h + 1] - A[i + 1] - Math.sqrt(Math.max(0, L * L - dx * dx - dz * dz))) * this.feet.carries(s) * (1 - ease((A[i + 1] - this.dy - .13) / .1))) } low = this.low += (Math.min(low, .3) - this.low) * (1 - Math.exp(-this.dt * 16)); low = Math.min(.34, low + this.dip); this.dt = 0 // a heel that is up already comes up further instead
    if (low > 0) { for (const b of UP) P[b * 3 + 1] -= low; P[1] -= low; for (let s = 0; s < 2; s++) P[(B.thigh + s * LEG) * 3 + 1] -= low }
    for (let s = 0; s < 2; s++) {
      // a leg that is quite straight bends with a jerk: one that swings, or pushes off with the heel up, stops a little short of it
      const l = s * LEG, i = s * 3, h = (B.thigh + l) * 3, dx = P[h] - A[i], dy = P[h + 1] - A[i + 1], dz = P[h + 2] - A[i + 2], d = Math.hypot(dx, dy, dz), L = g.boneLen(B.thigh, B.shin) + g.boneLen(B.shin, B.foot), from = L * .95, room = L * .04; if (d > from) { const k = (d - from - room * (1 - Math.exp((from - d) / room))) / d * (1 - this.feet.carries(s) * (1 - ease((A[i + 1] - this.dy - .11) / .1))); A[i] += dx * k; A[i + 1] += dy * k; A[i + 2] += dz * k }
      g.limb(B.thigh + l, B.shin + l, B.foot + l, A[i], A[i + 1], A[i + 2], K[i], K[i + 1], K[i + 2], -1); g.hang(B.toe + l)
    }
    for (let b = 28; b < 32; b++) { g.copy(0, b); g.hang(b) }
  }
}
