// Feet on slopes, kerbs and steps. The clips are recorded on a level floor and sim.ts gives each person one height, so without this one foot hangs
// in the air and the other is in the ground wherever it is not level. Here each foot gets the height and tilt of the ground under it, the knee
// bends as far as it must, and the body comes down until the lower foot reaches. The clip stays what it is: only turns and shifts of the leg bones
// come out, which the shader adds to the finished pose (feet-shader.ts). Pure numbers, no three.js: tested in node.
//
// A foot that stands keeps its place, so the ground is asked for once. A foot in the air already knows where it will come down: it rises early
// to get onto a kerb and stays up long to get off one, instead of jumping when it crosses the edge.
//
// Near by, a foot that stands also keeps its place on the ground (`hold`), whatever the clip under it does: nobody glides while they slow down, turn
// or change their walk. Who stands and turns leaves both feet where they are until the legs are twisted too far, then puts one after the other round.
import type { ClipInfo, SkelInfo } from './pack.ts'
import { LEG, NB } from '../bike/rig.ts'
import { SURF, SURFACES } from '../core/surfaces.ts'

/** people whose legs can be corrected at once; numbers for each: rotation and shift (four each) of bones 20 to 31 */
export const SLOTS = 96, WIDE = 24
const FIRST = 20, ROW = WIDE * 4, HIP = 0, KNEE = 3, ANKLE = 6, TOE = 9, SIDE = 12
/** guess: more than this up or down is a wall or a drop and not a step, m; steepest tilt of a foot (tangent) */ const STEP = 0.45, STEEP = 0.45
/** ends of a shoe from the middle between ankle and ball, size 1, m */ const HEEL = -0.1, TIP = 0.13
/** below this nobody sees it, m and tangent */ const FLAT = 0.003
/** guess: nobody lets their body down faster than this at a kerb, m/s */ const DROP = 1.2
/** guess: a foot is held this far from where the clip has it, m, and turned this far against the body, rad; more and it slides */ const REACH = 0.16, TWIST = 0.9
/** guess: who stands takes a step when a foot is this far off, m and rad, and how high it is lifted, m */ const AWAY = 0.1, TURNED = 0.65, LIFT = 0.055
const wrap = (a: number) => a - Math.round(a / 6.283185307) * 6.283185307
export interface Under { y: number; nx: number; ny: number; nz: number }
/** What is needed of the crowd (sim.ts). */
export interface Walkers { x: ArrayLike<number>; y: ArrayLike<number>; z: ArrayLike<number>; h: ArrayLike<number>; vx: ArrayLike<number>; vz: ArrayLike<number>; serial: ArrayLike<number> }
export interface Bodies { anim: Uint16Array; rows: number; skels: SkelInfo[] }
/** When each foot of a walk stands and flies. All arrays: left foot n frames, then right foot. */
export interface Gait { n: number; /** frames until it comes down, 0 while it stands */ wait: Float32Array; /** frames this step takes */ air: Float32Array; /** where its middle comes to rest (x, z), size 1, seen from the body as it touches down */ at: Float32Array }

const half = (v: number) => { const s = v & 0x8000 ? -1 : 1, e = v >> 10 & 31, m = v & 1023; return s * (e ? 2 ** (e - 15) * (1 + m / 1024) : m * 2 ** -24) }
const clamp = (v: number, a: number, b: number) => v < a ? a : v > b ? b : v, ease = (t: number) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t) }

const RAISE = SURFACES.map(s => s.raise), HOLE = SURF.hole
/** What is needed of the game's ground (core/ground.ts). */
export interface Floor { at(x: number, z: number, y: number): Under & { surface: number; deck: number }; surfaceAt(x: number, z: number): number }
/** A raised slab of a bus shelter (sim.ts, `pads`). */ export interface Slab { x: number; z: number; h: number; w: number; d: number; up: number }
/**
 * The ground as shoes meet it. The game's ground knows kerbs in squares of 25 cm: enough for a wheel, but the edge zigzags round the one that is drawn, by 8 cm in the middle and 21 cm at the
 * worst tenth of 321 places round (-60, 255), so a shoe would stand inside the stone. A vote of the 4 x 4 squares round a point follows the drawn edge to 4 and 8 cm. Slabs that are not in the data lie on top.
 */
export function tread(g: Floor, slabs?: readonly Slab[]) {
  const up = (i: number, j: number) => { const s = g.surfaceAt((i + 0.5) / 4, (j + 0.5) / 4); return s === HOLE ? NaN : RAISE[s] ?? 0 }
  return (x: number, z: number, y: number): Under => {
    const q = g.at(x, z, y)
    if (q.deck === -1) {
      const r = RAISE[q.surface] ?? 0, u = x * 4 - 0.5, v = z * 4 - 0.5, i = Math.floor(u) - 1, j = Math.floor(v) - 1
      if (up(i, j) !== r || up(i + 3, j) !== r || up(i, j + 3) !== r || up(i + 3, j + 3) !== r) {
        let low = 0, lw = 0, high = 0, hw = 0; for (let a = i; a < i + 4; a++) for (let b = j; b < j + 4; b++) { const w = (2 - Math.abs(u - a)) * (2 - Math.abs(v - b)), h = up(a, b); if (h > 0.1) { high += h * w; hw += w } else { low += h * w; lw += w } }
        const h = hw > lw ? high / hw : low / lw; if (h === h) q.y += h - r
      }
    }
    if (slabs) for (let k = 0; k < slabs.length; k++) { const p = slabs[k], dx = x - p.x, dz = z - p.z; if (dx > 5 || dx < -5 || dz > 5 || dz < -5) continue; const c = Math.cos(p.h), s = Math.sin(p.h); if (Math.abs(dx * c + dz * s) < p.w && Math.abs(dx * s - dz * c) < p.d) { q.y += p.up; break } }
    return q
  }
}

export class Feet {
  /** what the shader reads: SLOTS rows of WIDE texels */ readonly data: Float32Array
  /** rows in use in this picture */ n = 0
  /** after step(): how high the body stands */ y = 0
  private P: Bodies; private ground: (x: number, z: number, y: number) => Under
  private joints: Float32Array; private known: Uint8Array; private gaits = new Map<ClipInfo, Gait | null>()
  private frame = 1; private last: Uint32Array; private who: Uint32Array; private w: Float32Array; private level: Float32Array; private sink: Float32Array
  // for each foot: the ground it stands on or left (x, z, y), height it has now, tilt, and the two places last asked about (x, z, y, slope x, slope z, how far to move)
  private from: Float32Array; private line: Float32Array; private tx: Float32Array; private tz: Float32Array; private spot: Float32Array; private up: Uint8Array; /** how far it is put before or behind the place the clip has for it */ private slip: Float32Array
  // for each foot that is held: where its ball stands (x, z) and which way it points; how far that is from the clip, and was when it was lifted; how far the step is, 0: none
  private pin: Float32Array; private off: Float32Array; private left: Float32Array; private stride: Float32Array; private idle: Float32Array; private was: Float32Array; private spin: Float32Array; private pinned: Uint8Array
  /** for both feet, in the body's frame: shift x, z, turn, lift */ private o = new Float64Array(8)
  private j = new Float64Array(SIDE * 2); private to = new Float64Array(6); private q = new Float64Array(4)
  /** a foot that goes back under the body at this share of the speed of the clip, or faster, stands */ firm = 0.35
  constructor(pack: Bodies, people: number, ground: (x: number, z: number, y: number) => Under, data: Float32Array = new Float32Array(SLOTS * ROW)) {
    this.data = data; this.P = pack; this.ground = ground; this.joints = new Float32Array(pack.rows * SIDE * 2); this.known = new Uint8Array(pack.rows)
    this.last = new Uint32Array(people); this.who = new Uint32Array(people); this.w = new Float32Array(people); this.level = new Float32Array(people); this.sink = new Float32Array(people)
    this.from = new Float32Array(people * 6); this.line = new Float32Array(people * 2); this.tx = new Float32Array(people * 2); this.tz = new Float32Array(people * 2); this.spot = new Float32Array(people * 24); this.up = new Uint8Array(people * 2); this.slip = new Float32Array(people * 2)
    this.pin = new Float32Array(people * 6); this.off = new Float32Array(people * 6); this.left = new Float32Array(people * 6); this.stride = new Float32Array(people * 2); this.idle = new Float32Array(people); this.was = new Float32Array(people); this.spin = new Float32Array(people); this.pinned = new Uint8Array(people)
  }
  /** How much foot s of the last person carries: 1 on the ground, less as long as it is in the air. */
  carries(s: number) { return this.to[s] }
  /** Height of the ground that foot s of person i stands on or comes down to. */
  under(i: number, s: number) { return this.line[i * 2 + s] }
  /** Before the first person of a picture. */
  begin() { this.n = 0; this.frame++ }

  /** Hip, knee, ankle and toe of both legs in one row of the animation, size 1; worked out when first asked for. */
  private row(sk: SkelInfo, r: number) {
    const o = r * SIDE * 2, J = this.joints; if (this.known[r]) return o; this.known[r] = 1; const A = this.P.anim, R = sk.rest
    for (let k = 0; k < 8; k++) {
      const b = FIRST + k, a = r * NB * 8 + b * 8, x = half(A[a]), y = half(A[a + 1]), z = half(A[a + 2]), w = half(A[a + 3]), e = half(A[a + 4]), f = half(A[a + 5]), g = half(A[a + 6]), h = half(A[a + 7]), X = R[b * 3], Y = R[b * 3 + 1], Z = R[b * 3 + 2]
      const tx = 2 * (y * Z - z * Y), ty = 2 * (z * X - x * Z), tz = 2 * (x * Y - y * X), i = o + k * 3
      J[i] = X + w * tx + y * tz - z * ty + 2 * (e * w - h * x + y * g - z * f); J[i + 1] = Y + w * ty + z * tx - x * tz + 2 * (f * w - h * y + z * e - x * g); J[i + 2] = Z + w * tz + x * ty - y * tx + 2 * (g * w - h * z + x * f - y * e)
    } return o
  }
  /** Adds row r (it may lie between two) to `j`, w times. */
  private pose(sk: SkelInfo, r: number, w: number) {
    const a = Math.floor(r), f = r - a, J = this.joints, j = this.j; let o = this.row(sk, a); for (let k = 0; k < SIDE * 2; k++) j[k] += J[o + k] * w * (1 - f)
    if (f > 0.001) { o = this.row(sk, a + 1); for (let k = 0; k < SIDE * 2; k++) j[k] += J[o + k] * w * f }
  }
  /** Steps of a clip that walks or runs; null if it stands. A standing foot goes back under the body as fast as the body moves on. Speed below 0: a walk backwards. */
  gait(sk: SkelInfo, c: ClipInfo): Gait | null {
    let g = this.gaits.get(c); if (g !== undefined) return g; g = null
    if (c.speed && c.loop && !c.seat) {
      const n = c.n, J = this.joints, down = new Uint8Array(n * 2), wait = new Float32Array(n * 2), air = new Float32Array(n * 2), at = new Float32Array(n * 4); let steps = 0
      for (let s = 0; s < 2; s++) {
        const D = down.subarray(s * n, s * n + n), l = s * SIDE, ra = sk.rest[(22 + s * LEG) * 3 + 1], rt = sk.rest[(23 + s * LEG) * 3 + 1]
        for (let k = 0; k < n; k++) { const a = this.row(sk, sk.row0 + c.row0 + k) + l, b = this.row(sk, sk.row0 + c.row0 + k + 1) + l, back = (J[b + ANKLE + 2] + J[b + TOE + 2] - J[a + ANKLE + 2] - J[a + TOE + 2]) / 2 * n / c.dur; D[k] = back * Math.sign(c.speed) > this.firm * Math.abs(c.speed) && Math.min(J[a + ANKLE + 1] - ra, J[a + TOE + 1] - rt) < 0.06 ? 1 : 0 }
        for (const v of [0, 1]) for (let k = 0; k < n; k++) { if (D[k] !== v || D[(k + n - 1) % n] === v) continue; let m = 1; while (m < n && D[(k + m) % n] === v) m++; if (m < Math.max(2, n * 0.06)) for (let q = 0; q < m; q++) D[(k + q) % n] = 1 - v } // single frames that waver
        for (let k = 0; k < n; k++) {
          if (D[k]) continue; let m = 1, p = 0; while (m < n && !D[(k + m) % n]) m++; if (m >= n) break; while (!D[(k + n - p - 1) % n]) p++; let r = 1; while (r < n && D[(k + m + r) % n]) r++; r >>= 1; const e = this.row(sk, sk.row0 + c.row0 + (k + m + r) % n) + l, i = s * n + k // halfway through its stand it lies still
          wait[i] = m; air[i] = m + p; at[i * 2] = (J[e + ANKLE] + J[e + TOE]) / 2; at[i * 2 + 1] = (J[e + ANKLE + 2] + J[e + TOE + 2]) / 2 - r / n * c.dur * c.speed; steps++
        }
      } if (steps) g = { n, wait, air, at }
    } this.gaits.set(c, g); return g
  }

  /**
   * Asks for the ground under a foot whose middle is at x, z and keeps the answer in `spot` at o; near the last place the plane found there goes on. (ux, uz): the way the foot points, as long as the body's
   * size. What is no step up or down counts as level. If the edge of a kerb lies under the foot, it moves a little so that it stands clearly on one side, as people do; in the `air` the higher side counts.
   */
  private ask(o: number, x: number, z: number, y: number, near: number, again: boolean, ux: number, uz: number, air: boolean) {
    const S = this.spot, dx = x - S[o], dz = z - S[o + 1]; if (!again && dx * dx + dz * dz < near * near) return S[o + 2] + S[o + 3] * dx + S[o + 4] * dz
    S[o] = x; S[o + 1] = z; S[o + 5] = 0; const heel = this.high(x, z, y, ux, uz, HEEL), sx = this.sx, sz = this.sz, tip = this.high(x, z, y, ux, uz, TIP); if (heel === heel && !(tip > heel)) { this.sx = sx; this.sz = sz }
    let h = heel !== heel ? tip !== tip ? y : tip : tip !== tip ? heel : Math.max(heel, tip); S[o + 3] = this.sx; S[o + 4] = this.sz
    if (!air && Math.abs(tip - heel) > 0.05) {
      let a = HEEL, b = TIP; for (let k = 0; k < 3; k++) { const e = (a + b) / 2, q = this.high(x, z, y, ux, uz, e); if (Math.abs(q - heel) < Math.abs(q - tip)) a = e; else b = e } const e = (a + b) / 2, up = tip > heel
      // on: enough of the foot rests on the higher side; else either there with a longer or shorter step, or wholly beside it
      const on = up ? e - 0.03 : -e, off = up ? TIP - e : e - HEEL; if (on > 0) { if (on < off) S[o + 5] = up ? on : -on; else { S[o + 5] = up ? -off : off; h = Math.min(heel, tip) } }
    } return S[o + 2] = h
  }
  private sx = 0; private sz = 0
  /** Height of the ground at e along the foot, less what the slope does up to there; NaN: a wall or a drop. Its slope goes into sx, sz. */
  private high(x: number, z: number, y: number, ux: number, uz: number, e: number) {
    const g = this.ground(x + ux * e, z + uz * e, y); if (Math.abs(g.y - y) > STEP || g.ny < 0.5) { this.sx = this.sz = 0; return NaN } let a = -g.nx / g.ny, b = -g.nz / g.ny; const l = Math.hypot(a, b); if (l > STEEP) { a *= STEEP / l; b *= STEEP / l } this.sx = a; this.sz = b; return g.y - (a * ux + b * uz) * e
  }

  /**
   * One person as they are drawn now: a and b are the clips, pa and pb how far they are, ra and rb the rows, m the share of the first. `want` 0..1: how much of this
   * is wished (0 for who sits, lies, or is far away), `hold` 0..1 how much the feet keep their place. Gives 0 if nothing needs a correction, else row + 1; `y` is where to draw the body.
   */
  step(i: number, c: Walkers, sk: SkelInfo, a: ClipInfo, b: ClipInfo, pa: number, pb: number, ra: number, rb: number, m: number, size: number, want: number, dt: number, hold = 0): number {
    const y0 = this.y = c.y[i], seen = this.last[i] === this.frame - 1 && this.who[i] === c.serial[i], was = seen ? this.w[i] : 0, fresh = was <= 0; this.who[i] = c.serial[i]; this.last[i] = this.frame
    const w = this.w[i] = seen ? was + clamp(want - was, -dt * 5, dt * 5) : want; if (w <= 0) return 0 // whoever comes into the picture stands right at once
    const j = this.j; j.fill(0); this.pose(sk, ra, m); if (m < 0.995) this.pose(sk, rb, 1 - m); for (let k = 0; k < SIDE * 2; k++) j[k] *= size
    const x = c.x[i], z = c.z[i], h = c.h[i], C = Math.cos(h), Z = Math.sin(h), vx = c.vx[i], vz = c.vz[i], v = Math.hypot(vx, vz), S = this.spot, L = this.line, main = m > 0.5, clip = main ? a : b, g = this.gait(sk, clip), most = dt * (1.4 + 0.8 * v), soft = 1 - Math.exp(-dt * 10), G = this.from, fx = Z * size, fz = -C * size
    const O = this.o; if (hold > 0 && dt >= 0) this.keep(i, g, (main ? pa : pb), x, z, h, C, Z, size, hold, dt, fresh); else { this.pinned[i] = 0; O.fill(0) }
    const again = (this.frame + i) % 40 === 0; let sink = 0, up = 0, tilt = 0
    for (let s = 0; s < 2; s++) {
      const f = i * 2 + s, l = s * SIDE, o = i * 24 + s * 12, mx = (j[l + ANKLE] + j[l + TOE]) / 2, mz = (j[l + ANKLE + 2] + j[l + TOE + 2]) / 2, X = x + (mx + O[s * 4]) * C - (mz + O[s * 4 + 1]) * Z, Y = z + (mx + O[s * 4]) * Z + (mz + O[s * 4 + 1]) * C
      let wait = 0, air = 1, k = 0; if (g) { const e = (main ? pa : pb) * g.n; k = s * g.n + Math.min(g.n - 1, Math.floor(e)); wait = g.wait[k]; if (wait > 0) { air = g.air[k]; wait = Math.max(0, wait - (e - Math.floor(e))) } }
      if (wait > 0) this.up[f] = 1; else if (this.up[f]) { this.up[f] = 0; if (!fresh) S.copyWithin(o, o + 6, o + 12) } // it comes down where it was going to, and stays there: a hand's breadth beside the edge of a kerb changes nothing any more
      const here = this.ask(o, X, Y, y0, g ? wait > 0 ? 0.05 : 0.2 : 0.06, fresh || again && (!g || wait > 0), fx, fz, wait > 0); let plan = here, nx = S[o + 3], nz = S[o + 4], stand = 1
      if (wait > 0) { // in the air: from where it stood to where it will stand
        const far = wait / g!.n * Math.abs(clip.speed) * clip.dur * size, ux = v > 0.1 ? vx / v : Z, uz = v > 0.1 ? vz / v : -C, ex = g!.at[k * 2] * size, ez = g!.at[k * 2 + 1] * size, next = this.ask(o + 6, x + ux * far + ex * C - ez * Z, z + uz * far + ex * Z + ez * C, y0, 0.05, fresh || again, fx, fz, false), u = 1 - wait / air
        const nX = S[o + 6], nZ = S[o + 7]; if (fresh) { G[f * 3] = X; G[f * 3 + 1] = Y; G[f * 3 + 2] = here }
        // the slope goes on evenly under the foot; only what is left over is a step, taken early on the way up and late on the way down
        const sx = (nx + S[o + 9]) / 2, sz = (nz + S[o + 10]) / 2, rise = next - G[f * 3 + 2] - sx * (nX - G[f * 3]) - sz * (nZ - G[f * 3 + 1]); plan = next - sx * (nX - X) - sz * (nZ - Y) - rise * (1 - (rise > 0 ? ease(u / 0.55) : ease((u - 0.35) / 0.65))); const lift = Math.max(0, Math.min(j[l + ANKLE + 1] - sk.rest[(22 + s * LEG) * 3 + 1] * size, j[l + TOE + 1] - sk.rest[(23 + s * LEG) * 3 + 1] * size)); plan = Math.max(plan, here - Math.max(0, lift - 0.03)) // over the edge, not through it
        if (!fresh) sink = Math.max(sink, Math.min(-rise, L[i * 2 + 1 - s] - next) / 2 * ease(u / 0.8)) // the knee that carries bends before the other foot is down
        nx += (S[o + 9] - nx) * u; nz += (S[o + 10] - nz) * u; stand = ease((u - 0.5) * 2)
      } else { G[f * 3] = X; G[f * 3 + 1] = Y; G[f * 3 + 2] = here }
      const aside = S[wait > 0 ? o + 11 : o + 5] * size; if (fresh) this.slip[f] = aside; else this.slip[f] += clamp(aside - this.slip[f], -dt / 2, dt / 2)
      if (fresh || Math.abs(plan - L[f]) > 0.6) L[f] = plan; else L[f] += clamp(plan - L[f], -most, most); if (fresh) { this.tx[f] = nx; this.tz[f] = nz } else { this.tx[f] += (nx - this.tx[f]) * soft; this.tz[f] += (nz - this.tz[f]) * soft }
      this.to[s] = stand; tilt = Math.max(tilt, Math.abs(this.tx[f]) + Math.abs(this.tz[f])); up += (L[f] - this.tx[f] * (X - x) - this.tz[f] * (Y - z)) / 2 // the ground under the body, as this foot sees it
    }
    // the body goes up and down with both feet, and further down if the lower one does not reach the ground
    const q = i * 2, on = this.level[i] + ((this.tx[q] + this.tx[q + 1]) * vx + (this.tz[q] + this.tz[q + 1]) * vz) / 2 * dt, B = this.level[i] = fresh || Math.abs(up - on) > 0.6 ? up : on + (up - on) * (1 - Math.exp(-dt * 12)), body = y0 + (B - y0) * w; let big = Math.abs(body - y0)
    for (let s = 0; s < 2; s++) { const f = i * 2 + s, l = s * SIDE; big = Math.max(big, Math.abs(L[f] - B) * w, Math.abs(this.tx[f]) * w, Math.abs(this.tz[f]) * w, Math.abs(this.slip[f]) * w, (Math.abs(O[s * 4]) + Math.abs(O[s * 4 + 1])) * w / 2, Math.abs(O[s * 4 + 2]) * w / 8, O[s * 4 + 3] * w); this.aim(l, f, C, Z, body, y0, w); const dx = this.to[0 + 2] - j[l + HIP], dz = this.to[2 + 2] - j[l + HIP + 2], R = this.long(l), d = j[l + HIP + 1] - this.to[1 + 2] - Math.sqrt(Math.max(0, R * R - dx * dx - dz * dz)); sink = Math.max(sink, d * this.to[s]) }
    const D = this.sink[i] = fresh ? Math.min(sink, 0.3) : this.sink[i] + Math.min(Math.max(0, dt * DROP - Math.max(0, on - B)), (Math.min(sink, 0.3) - this.sink[i]) * (1 - Math.exp(-dt * (sink > this.sink[i] ? 12 : 4 - 3.2 * Math.min(1, tilt * 25))))); // on a slope the knees stay a little bent, they do not bob with every step
    this.y = body - D * w
    if (big + D < FLAT || this.n >= SLOTS) { if (this.n >= SLOTS) this.y = y0; return 0 }
    const row = this.n++ * ROW; for (let s = 0; s < 2; s++) { this.aim(s * SIDE, i * 2 + s, C, Z, this.y, y0, w); this.leg(row, s) } this.cloth(row); return this.n
  }
  /** Longest way from hip to ankle: nearly straight, or as straight as the clip has it. */
  private long(l: number) { const j = this.j, a = Math.hypot(j[l + KNEE] - j[l], j[l + KNEE + 1] - j[l + 1], j[l + KNEE + 2] - j[l + 2]), b = Math.hypot(j[l + ANKLE] - j[l + KNEE], j[l + ANKLE + 1] - j[l + KNEE + 1], j[l + ANKLE + 2] - j[l + KNEE + 2]); return Math.max((a + b) * 0.995, Math.hypot(j[l + ANKLE] - j[l], j[l + ANKLE + 1] - j[l + 1], j[l + ANKLE + 2] - j[l + 2])) }
  /** Where the ankle belongs, as seen from a body at height `body`, into to[2..4], and the turn of the foot into q: the level floor under the middle of the foot becomes the ground there. */
  private aim(l: number, f: number, C: number, Z: number, body: number, y0: number, w: number) {
    const j = this.j, t = this.to, q = this.q, O = this.o, e = l ? 4 : 0, sx = (this.tx[f] * C + this.tz[f] * Z) * w, sz = (this.tz[f] * C - this.tx[f] * Z) * w, n = 1 / Math.hypot(sx, 1, sz), W = Math.sqrt((1 + n) / 2) // from (0, 1, 0) to the upright of the ground, (-sx, 1, -sz) * n
    // a foot that is held turns about its ball
    const y = -O[e + 2] * w / 2, S = Math.sin(y), K = Math.cos(y), c2 = K * K - S * S, s2 = 2 * S * K, bx = j[l + TOE] + O[e] * w, bz = j[l + TOE + 2] + O[e + 1] * w, dx = j[l + ANKLE] - j[l + TOE], dz = j[l + ANKLE + 2] - j[l + TOE + 2], ax = bx + dx * c2 + dz * s2, az = bz - dx * s2 + dz * c2
    const Qx = -sz * n / 2 / W, Qz = sx * n / 2 / W, mx = (ax + bx) / 2, mz = (az + bz) / 2, a = ax - mx, b = j[l + ANKLE + 1], c = az - mz, ux = -Qz * b, uy = Qz * a - Qx * c, uz = Qx * b
    q[0] = Qx * K - Qz * S; q[1] = W * S; q[2] = Qz * K + Qx * S; q[3] = W * K
    t[2] = mx + a + 2 * (W * ux - Qz * uy); t[3] = y0 + (this.line[f] - y0) * w - body + b + O[e + 3] * w + 2 * (W * uy + Qz * ux - Qx * uz); t[4] = mz + c + 2 * (W * uz + Qx * uy) - this.slip[f] * w
  }
  /** Both feet of person i against the ground they stand on, into `o`: a walk holds the foot that carries, who stands lifts one when it is too far off. */
  private keep(i: number, g: Gait | null, p: number, x: number, z: number, h: number, C: number, Z: number, size: number, hold: number, dt: number, fresh: boolean) {
    const j = this.j, O = this.o, N = this.pin, D = this.off, U = this.left, T = this.stride, first = fresh || !this.pinned[i]; this.pinned[i] = 1
    const w = first || dt <= 0 ? 0 : wrap(h - this.was[i]) / dt; this.was[i] = h; this.spin[i] = first ? 0 : this.spin[i] + (clamp(w, -4, 4) - this.spin[i]) * Math.min(1, dt * 12); const lead = Math.abs(this.spin[i]) > 0.4 ? this.spin[i] * 0.12 : 0; let far = 0, pick = -1
    for (let s = 0; s < 2; s++) {
      const f = i * 2 + s, k = f * 3, l = s * SIDE, tx = j[l + TOE], tz = j[l + TOE + 2], X = x + tx * C - tz * Z, Y = z + tx * Z + tz * C; let up = 0
      if (first) { D[k] = D[k + 1] = D[k + 2] = T[f] = 0 }
      else if (g) {
        T[f] = 0; if (g.wait[s * g.n + Math.min(g.n - 1, Math.floor(p * g.n))] > 0) { const q = Math.exp(-dt * 12); D[k] *= q; D[k + 1] *= q; D[k + 2] *= q } else { D[k] = N[k] - X; D[k + 1] = N[k + 1] - Y; D[k + 2] = wrap(N[k + 2] - h) } this.idle[i] = 0
      } else if (T[f] > 0) { // on its way
        const t = T[f] = Math.min(1, T[f] + dt * (Math.abs(this.spin[i]) > 1 ? 4.4 : 3.2)), e = 1 - ease(t); D[k] = U[k] * e; D[k + 1] = U[k + 1] * e; D[k + 2] = U[k + 2] * e + lead * (1 - e); up = Math.sin(Math.PI * t) * LIFT * size; if (t >= 1) { T[f] = 0; this.idle[i] = 0 }
      } else { D[k] = N[k] - X; D[k + 1] = N[k + 1] - Y; D[k + 2] = wrap(N[k + 2] - h); const e = Math.hypot(D[k], D[k + 1]) / AWAY / size + Math.abs(D[k + 2]) / TURNED; if (e > far) { far = e; pick = s } }
      const L = Math.hypot(D[k], D[k + 1]), m = REACH * size; if (L > m) { D[k] *= m / L; D[k + 1] *= m / L } D[k + 2] = clamp(D[k + 2], -TWIST, TWIST); N[k] = X + D[k]; N[k + 1] = Y + D[k + 1]; N[k + 2] = h + D[k + 2]
      O[s * 4] = (D[k] * C + D[k + 1] * Z) * hold; O[s * 4 + 1] = (D[k + 1] * C - D[k] * Z) * hold; O[s * 4 + 2] = D[k + 2] * hold; O[s * 4 + 3] = up * hold
    }
    if (g || pick < 0) return; this.idle[i] += dt; const o = T[i * 2 + 1 - pick]; if ((o === 0 || o > 0.7) && far > (this.idle[i] > 0.45 ? 0.3 : 1)) { const f = i * 2 + pick, k = f * 3; U[k] = D[k]; U[k + 1] = D[k + 1]; U[k + 2] = D[k + 2]; T[f] = 1e-6; this.idle[i] = 0 }
  }
  /** Bends leg s so that the ankle comes to to[2..4], the knee staying on the side where the clip has it, and writes thigh, shin, foot and toe. */
  private leg(row: number, s: number) {
    const j = this.j, l = s * SIDE, t = this.to, hx = j[l], hy = j[l + 1], hz = j[l + 2], kx = j[l + KNEE] - hx, ky = j[l + KNEE + 1] - hy, kz = j[l + KNEE + 2] - hz, ax = j[l + ANKLE] - hx, ay = j[l + ANKLE + 1] - hy, az = j[l + ANKLE + 2] - hz
    const l1 = Math.hypot(kx, ky, kz), l2 = Math.hypot(ax - kx, ay - ky, az - kz), A = Math.hypot(ax, ay, az) || 1e-6; let dx = t[2] - hx, dy = t[3] - hy, dz = t[4] - hz; const T = Math.hypot(dx, dy, dz) || 1e-6, d = clamp(T, Math.abs(l1 - l2) + 0.03, this.long(l)); dx /= T; dy /= T; dz /= T
    const Y = -this.o[s * 4 + 2] / 2, cy = Math.cos(Y), sy = Math.sin(Y); let p = (kx * ax + ky * ay + kz * az) / A / A, ex = kx - ax * p, ey = ky - ay * p, ez = kz - az * p - 0.02; { const u = ex * cy + ez * sy; ez = ez * cy - ex * sy; ex = u } // the knee goes half way with the foot
     p = ex * dx + ey * dy + ez * dz; ex -= dx * p; ey -= dy * p; ez -= dz * p; p = 1 / (Math.hypot(ex, ey, ez) || 1e-6)
    const u = (l1 * l1 - l2 * l2 + d * d) / (2 * d), r = Math.sqrt(Math.max(0, l1 * l1 - u * u)) * p, nx = dx * u + ex * r, ny = dy * u + ey * r, nz = dz * u + ez * r, o = row + s * LEG * 8
    this.bone(o, kx, ky, kz, nx, ny, nz, hx, hy, hz, hx, hy, hz); this.bone(o + 8, ax - kx, ay - ky, az - kz, dx * d - nx, dy * d - ny, dz * d - nz, hx + kx, hy + ky, hz + kz, hx + nx, hy + ny, hz + nz)
    const D = this.data, q = this.q; this.put(o + 16, q[0], q[1], q[2], q[3], hx + ax, hy + ay, hz + az, hx + dx * d, hy + dy * d, hz + dz * d); D.copyWithin(o + 24, o + 16, o + 24)
  }
  /** The shortest turn that takes direction a to direction b, about a joint that goes from p to n. */
  private bone(o: number, ax: number, ay: number, az: number, bx: number, by: number, bz: number, px: number, py: number, pz: number, nx: number, ny: number, nz: number) {
    const x = ay * bz - az * by, y = az * bx - ax * bz, z = ax * by - ay * bx, w = ax * bx + ay * by + az * bz + Math.sqrt((ax * ax + ay * ay + az * az) * (bx * bx + by * by + bz * bz)), l = 1 / (Math.hypot(x, y, z, w) || 1); this.put(o, x * l, y * l, z * l, w * l, px, py, pz, nx, ny, nz)
  }
  private put(o: number, x: number, y: number, z: number, w: number, px: number, py: number, pz: number, nx: number, ny: number, nz: number) {
    const D = this.data, tx = 2 * (y * pz - z * py), ty = 2 * (z * px - x * pz), tz = 2 * (x * py - y * px); D[o] = x; D[o + 1] = y; D[o + 2] = z; D[o + 3] = w
    D[o + 4] = nx - px - w * tx - y * tz + z * ty; D[o + 5] = ny - py - w * ty - z * tx + x * tz; D[o + 6] = nz - pz - w * tz - x * ty + y * tx; D[o + 7] = 0
  }
  /** Hems hang on four bones at the height of the knees: front and back go with the leg that is further forward and back, the sides with their own. A foot that is lifted lifts the hem. */
  private cloth(row: number) {
    const D = this.data, j = this.j, M = this.m; for (let s = 0; s < 2; s++) for (const [k, b] of PARTS) { const l = s * SIDE + k, o = row + s * LEG * 8 + b * 8, x = j[l], y = j[l + 1], z = j[l + 2], qx = D[o], qy = D[o + 1], qz = D[o + 2], w = D[o + 3], tx = 2 * (qy * z - qz * y), ty = 2 * (qz * x - qx * z), tz = 2 * (qx * y - qy * x), e = s * 6 + b * 3; M[e] = w * tx + qy * tz - qz * ty + D[o + 4]; M[e + 1] = w * ty + qz * tx - qx * tz + D[o + 5]; M[e + 2] = w * tz + qx * ty - qy * tx + D[o + 6] }
    const lead = ease(0.5 + (j[SIDE + KNEE + 2] - j[KNEE + 2]) / 0.16) // 1: the left knee is in front
    for (let k = 0; k < 4; k++) { const a = k === 0 ? lead : k === 1 ? 1 - lead : k === 2 ? 1 : 0, b = 1 - a, o = row + (8 + k) * 8; D[o] = D[o + 1] = D[o + 2] = 0; D[o + 3] = 1; D[o + 4] = M[0] * a + M[6] * b; D[o + 5] = Math.max(M[1], M[4]) * a + Math.max(M[7], M[10]) * b; D[o + 6] = M[2] * a + M[8] * b; D[o + 7] = 0 }
  }
  private m = new Float64Array(12)
}
const PARTS = [[KNEE, 0], [ANKLE, 1]] as const
/** Row and shift of the body in one number for the free place of a person's row: whole part row + 1, rest how far the body was moved (within half a metre), so that the dark patch on the ground stays there. */
export const pack = (slot: number, shift: number) => slot ? slot + clamp(shift + 0.5, 0, 0.999) : 0
