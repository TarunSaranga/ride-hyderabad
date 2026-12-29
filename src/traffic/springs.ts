// The springs of the traffic: wheels roll over speed breakers and follow the road, the body above them bounces, pitches and rolls. Pure, no three.js.
//
// Three springs a vehicle: up and down (measured in the middle between the axles), nose up and down, side to side. Each is solved exactly over the time of a
// picture, so it can never blow up, however long that picture took. What pushes them: a change in the speed at which the road lifts or tilts the wheels,
// and where the body wants to be when the driver brakes, pulls away or turns. The simulation knows nothing of this file: places, speeds and gaps stay as they are.
import { SURFACES } from '../core/surfaces.ts'
import { dive, type VType } from './types.ts'

/** What it needs to know of the road. */
export interface Road { base(x: number, z: number): number; surfaceAt(x: number, z: number): number; at(x: number, z: number, y: number): { deck: number } }
/** Where the vehicles are: the arrays of the simulation. */
export interface Moving { x: ArrayLike<number>; y: ArrayLike<number>; z: ArrayLike<number>; hx: ArrayLike<number>; hz: ArrayLike<number>; v: ArrayLike<number>; acc: ArrayLike<number>; pitch: ArrayLike<number>; bank: ArrayLike<number> }

/**
 * Bounces a second, share of critical damping, metres a wheel can go up into the body.
 * scooter, bike: the player's own machines, from the springs, dampers and masses in src/bike/params.ts (2.2 Hz, 0.46 to 0.50).
 * Cars: 0.5 to 1.5 Hz (OptimumG, Springs & Dampers 1), a measured one 1.75 Hz (Oxford Brookes, docs/research/traffic-sim.md). Lorries: about 3 Hz (Caltrans); buses on air 1 Hz, on leaf springs more.
 * guess: the exact figure within these ranges, the damping of everything with four wheels, everything about autos and goods three-wheelers (short, stiff springs), all travels.
 */
const SPRINGS: Record<string, readonly [number, number, number]> = {
  scooter: [2.2, 0.46, 0.07], bike: [2.2, 0.48, 0.08], auto: [2.3, 0.25, 0.055],
  hatch: [1.6, 0.3, 0.065], sedan: [1.5, 0.3, 0.065], suv: [1.55, 0.28, 0.075],
  bus: [1.6, 0.22, 0.08], van: [1.8, 0.22, 0.08], lcv: [2.3, 0.24, 0.06], truck: [2.8, 0.2, 0.07],
  // a bicycle has none: its frame goes where the wheels go
}
/** The same car as measured: 1.75 Hz up and down, 2 Hz nose, 2.5 Hz side to side. */
const MODES = [1, 2 / 1.75, 2.5 / 1.75]
/** Metres from the eye within which the road shakes them, and where that begins to fade. */
const FAR = 95, FULL = 70
/**
 * Waves in the road, metres long. surfaces.ts gives the height of one length of wave for each surface; the others follow from the usual spectrum of roads (ISO 8608, exponent 2): height grows with the square root of the
 * length. 0.43: how high the noise below stands on average (one sigma). Nobody drives at speed where waves would be over 2 cm.
 */
const WAVES = [3, 6.5, 14], ROUGH = new Float64Array(256 * WAVES.length)
const ASPHALT = 1, PLAIN = SURFACES.find(s => s.id === ASPHALT)!
// Where the raster says kerb, median, water or hole, the traffic is on the asphalt beside or above it.
for (const s of SURFACES) { const q = s.raise > 0 || s.key === 'hole' || s.key === 'water' ? PLAIN : s; WAVES.forEach((l, k) => { ROUGH[s.id * WAVES.length + k] = Math.min(0.02, q.rough * Math.sqrt(l / q.wavelength)) / 0.43 }) }
const hash = (i: number, j: number) => { let h = Math.imul(i, 374761393) ^ Math.imul(j, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 2147483648 - 1 }
/** Smooth noise in -1..1, the same at a place for ever: everybody meets the same dip there. */
function noise(x: number, z: number) { const i = Math.floor(x), j = Math.floor(z), u = x - i, w = z - j, a = u * u * (3 - 2 * u), b = w * w * (3 - 2 * w), p = hash(i, j), q = hash(i, j + 1); return (p + (hash(i + 1, j) - p) * a) * (1 - b) + (q + (hash(i + 1, j + 1) - q) * a) * b }
/** Height of the waves at a place on a surface, metres. */
export function waves(x: number, z: number, surface: number) { let y = 0; for (let k = 0; k < WAVES.length; k++) { const l = 2 / WAVES[k]; y += ROUGH[surface * WAVES.length + k] * noise(x * l + k * 17.3, z * l - k * 9.1) } return y }

/** Numbers of one vehicle: the road's height, slope and cant in the last picture and how fast each was changing, how fast the body moves against the road, and the four heights of the waves. */
const N = 13, LAST = 0, RATE = 3, FLOW = 6, WAVE = 9
/** Solved springs of a kind for this length of picture: four factors for each of the three. */
const M = 12
export class Springs {
  /** The body over the plane of its wheels: metres up in the middle of the model, radians nose up, radians leaning right. */ readonly up: Float32Array; readonly nose: Float32Array; readonly side: Float32Array
  /** The plane of the wheels over that of the simulation, which knows no breakers: metres, slope up to the front, slope down to the right. */ readonly lift: Float32Array; readonly grade: Float32Array; readonly cant: Float32Array
  private mid: Float32Array; private m: Float64Array; private known: Uint8Array; private types: VType[]; private f: Float64Array; private hz: Float64Array; private travel: Float64Array; private dt = -1; private h = new Float64Array(8); private bumps: { at(x: number, z: number): number } | null; private road: Road | null
  constructor(cap: number, types: VType[], road: Road | null, bumps: { at(x: number, z: number): number } | null) {
    const f = () => new Float32Array(cap); this.up = f(); this.nose = f(); this.side = f(); this.lift = f(); this.grade = f(); this.cant = f(); this.mid = f(); this.m = new Float64Array(cap * N); this.known = new Uint8Array(cap)
    this.types = types; this.road = road; this.bumps = bumps; this.f = new Float64Array(types.length * M); this.hz = Float64Array.from(types, t => SPRINGS[t.key]?.[0] ?? 0); this.travel = Float64Array.from(types, t => SPRINGS[t.key]?.[2] ?? 0)
  }
  /** Another vehicle has this place now: it comes without a history. */
  forget(i: number) { this.known[i] = 0; this.up[i] = this.nose[i] = this.side[i] = this.lift[i] = this.grade[i] = this.cant[i] = this.mid[i] = 0; this.m.fill(0, i * N, i * N + N) }
  /** Once a picture, before the vehicles: how far each kind of spring swings in `dt` seconds. */
  begin(dt: number) {
    if (dt === this.dt) return; this.dt = dt
    for (let k = 0; k < this.types.length; k++) { const q = SPRINGS[this.types[k].key]; if (q) for (let j = 0; j < 3; j++) { const w = q[0] * MODES[j] * 2 * Math.PI, d = q[1] * w, a = w * Math.sqrt(1 - q[1] * q[1]), e = Math.exp(-d * dt), c = Math.cos(a * dt) * e, s = Math.sin(a * dt) * e / a, o = k * M + j * 4; this.f[o] = c + d * s; this.f[o + 1] = s; this.f[o + 2] = -w * w * s; this.f[o + 3] = c - d * s } }
  }
  /** Vehicle i of kind `type`, `dist` metres from the eye. `tilt`: how far its body leans out of the bend it drives now, radians to the right. */
  step(i: number, type: number, s: Moving, dist: number, tilt: number) {
    const dt = this.dt, t = this.types[type], m = this.m, h = this.h, o = i * N, near = dist < FULL ? 1 : dist < FAR ? (FAR - dist) / (FAR - FULL) : 0; if (dt <= 0) return
    const x = s.x[i], y = s.y[i], z = s.z[i], hx = s.hx[i], hz = s.hz[i], a = t.L / 2 - t.fo, wb = t.wb, w = t.two ? 0 : t.W * 0.42, half = a - wb / 2, n = w ? 4 : 2; let high = 0
    // Under each wheel, front ones first: a breaker, and the waves unless it stands still.
    if (near) {
      const go = s.v[i] > 0.05, G = this.road, id = !go || !G ? ASPHALT : Math.abs(y - G.base(x, z)) > 1.2 ? ASPHALT /* a flyover: the raster tells what lies under it */ : G.surfaceAt(x, z)
      for (let k = 0; k < n; k++) { const f = k < n / 2 ? a : a - wb, r = w ? (k & 1 ? w : -w) : 0, X = x + hx * f - hz * r, Z = z + hz * f + hx * r, b = this.bumps ? this.bumps.at(X, Z) : 0; h[k] = b * near; if (b > high) high = b; if (go) m[o + WAVE + k] = waves(X, Z, id) * near }
      if (high > 0 && G && G.at(x, z, y).deck >= 0) { h[0] = h[1] = h[2] = h[3] = high = 0 }
    } else m[o + WAVE] = m[o + WAVE + 1] = m[o + WAVE + 2] = m[o + WAVE + 3] = 0
    let grade = 0, cant = 0, over = 0; if (high > 0) { const f = w ? (h[0] + h[1]) / 2 : h[0], r = w ? (h[2] + h[3]) / 2 : h[1]; grade = (f - r) / wb; over = (f + r) / 2; if (w) cant = (h[0] + h[2] - h[1] - h[3]) / (4 * w) }
    this.grade[i] = grade; this.cant[i] = cant; this.lift[i] = over - grade * half; if (!this.hz[type]) return
    const q = o + WAVE, wf = w ? (m[q] + m[q + 1]) / 2 : m[q], wr = w ? (m[q + 2] + m[q + 3]) / 2 : m[q + 1], F = this.f, k0 = type * M, most = this.travel[type]
    h[0] = y + s.pitch[i] * half + over + (wf + wr) / 2; h[1] = s.pitch[i] + grade + (wf - wr) / wb; h[2] = w ? s.bank[i] + cant + (m[q] + m[q + 2] - m[q + 1] - m[q + 3]) / (4 * w) : 0
    h[3] = 0; h[4] = s.v[i] > 0.02 ? dive(s.acc[i], t.big) : 0 /* brakes that hold a standing car tip nothing */; h[5] = w ? tilt : 0
    // New, or put somewhere else: it has always been there.
    if (this.known[i] && Math.abs(h[0] - m[o + LAST]) > 0.4 + s.v[i] * dt * 0.5) this.known[i] = 0
    const known = this.known[i], U = this.mid, V = this.nose, W = this.side; if (!known) { U[i] = 0; V[i] = h[4]; W[i] = h[5]; m[o + FLOW] = m[o + FLOW + 1] = m[o + FLOW + 2] = 0 }
    for (let j = 0; j < 3; j++) {
      const rate = known ? (h[j] - m[o + j]) / dt : 0, kick = known > 1 ? rate - m[o + RATE + j] : 0, to = h[3 + j], at = (j === 0 ? U[i] : j === 1 ? V[i] : W[i]) - to, v = m[o + FLOW + j] - kick, c = k0 + j * 4, next = to + F[c] * at + F[c + 1] * v
      m[o + j] = h[j]; m[o + RATE + j] = rate; m[o + FLOW + j] = F[c + 2] * at + F[c + 3] * v; if (j === 0) U[i] = next; else if (j === 1) V[i] = next; else W[i] = next
    } this.known[i] = known ? 2 : 1
    // The rubber stops: no wheel goes further into the body, and what is left of the blow is halved there.
    const worst = Math.abs(U[i]) + Math.abs(V[i]) * wb / 2 + Math.abs(W[i]) * w; if (worst > most) { const g = most / worst; U[i] *= g; V[i] *= g; W[i] *= g; for (let j = 0; j < 3; j++) m[o + FLOW + j] *= 0.5 }
    this.up[i] = U[i] - V[i] * half
  }
}
