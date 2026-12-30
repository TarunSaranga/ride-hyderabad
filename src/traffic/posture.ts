// How people hold themselves on two-wheelers and in autos: which foot goes down at a stop and when, where they look, who talks to whom, how the body goes along with
// brakes and bends. The numbers go to src/people/astride.ts, which bends the body. All shares, times and angles are guesses, by eye. Pure: tested in node.
import { still, type Sit } from '../people/astride.ts'

/** Numbers for a kind of machine: where its rider puts a foot, m; how far it then leans, rad. */
interface Stance { wide: number; ahead: number; aside: number; drop: number; fore: number; lean: number; /** share of riders who put both feet down */ both: number; /** ... who take the left hand off the bar while they wait */ lap: number }
export const STANCE: Record<string, Stance> = {
  ride_scooter: { wide: 0.3, ahead: 0.2, aside: 0.03, drop: 0.015, fore: 0.02, lean: 0.05, both: 0.3, lap: 0.4 }, ride_bike: { wide: 0.32, ahead: 0.12, aside: 0.03, drop: 0.015, fore: 0, lean: 0.06, both: 0.12, lap: 0.45 },
  ride_classic: { wide: 0.34, ahead: 0.12, aside: 0.03, drop: 0.015, fore: 0, lean: 0.06, both: 0.12, lap: 0.45 }, ride_cycle: { wide: 0.26, ahead: 0.25, aside: 0.06, drop: 0.09, fore: 0.17, lean: 0.15, both: 0, lap: 0 },
}
const hash = (a: number, b: number) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v) }
const clamp = (v: number, a: number, b: number) => v < a ? a : v > b ? b : v
/** What is known of the vehicle now. */
export interface Going { /** time and seconds since the last picture */ t: number; dt: number; /** m/s, m/s² forward */ v: number; acc: number; /** turning, rad/s to the right; lean to the right, rad; bars, rad to the right */ turn: number; lean: number; bars: number; /** indicator: -1 left, 1 right */ ind: number; seed: number; /** the player: way to them, rad to the right of straight ahead, and metres */ way: number; near: number }
/** Who sits there. */ export const SEAT = { RIDER: 0, BEHIND: 1, DRIVER: 2, FARE: 3 } as const

export class Posture {
  /** how far each foot is down (left, right), 0..1 */ readonly foot: Float32Array; /** seconds it has stood */ readonly stood: Float32Array; /** how far the machine leans on the foot, rad to the right */ readonly prop: Float32Array; readonly lap: Float32Array
  /** how far the bars are turned while it stands, rad to the right */ readonly rest: Float32Array
  /** who talks now: 0 nobody, 1 rider, 2 who sits behind */ readonly says: Uint8Array
  private side: Int8Array; private stops: Uint8Array; private hang: Float32Array; private lurch: Float32Array; private was: Int8Array; private seats: number
  private look: Float32Array; private nod: Float32Array; private toLook: Float32Array; private toNod: Float32Array; private next: Float32Array; private count: Uint16Array
  /** the answer of sit() */ readonly s: Sit = still()
  constructor(cap: number, seats: number) { const f = (n = cap) => new Float32Array(n), q = cap * seats; this.seats = seats; this.foot = f(cap * 2); this.stood = f(); this.prop = f(); this.lap = f(); this.rest = f(); this.says = new Uint8Array(cap); this.side = new Int8Array(cap); this.stops = new Uint8Array(cap); this.hang = f(); this.lurch = f(); this.was = new Int8Array(cap); this.look = f(q); this.nod = f(q); this.toLook = f(q); this.toNod = f(q); this.next = f(q); this.count = new Uint16Array(q) }
  /** Somebody new in place i. */
  forget(i: number) { this.foot[i * 2] = this.foot[i * 2 + 1] = this.stood[i] = this.prop[i] = this.lap[i] = this.rest[i] = this.hang[i] = this.lurch[i] = 0; this.says[i] = this.stops[i] = 0; this.was[i] = this.side[i] = 0; const o = i * this.seats; for (const a of [this.look, this.nod, this.toLook, this.toNod, this.next]) a.fill(0, o, o + this.seats) }

  /** Once a picture for every vehicle that is drawn. `clip`: how its rider sits; pair: somebody sits behind (or in the back of an auto). */
  go(i: number, g: Going, clip: string, pair: boolean) {
    const q = STANCE[clip], dt = g.dt, u = g.seed; if (q) {
      const new_ = this.stood[i] === 0 && this.foot[i * 2] + this.foot[i * 2 + 1] === 0, slow = g.v < (this.stood[i] > 0 ? 0.9 : g.acc < -0.6 ? 1.1 : 0.4); if (slow) { if (this.stood[i] === 0 && new_) { this.stops[i]++; const r = hash(u * 91, this.stops[i]); this.side[i] = r < q.both ? 0 : r < q.both + (1 - q.both) * 0.82 ? -1 : 1; const a = hash(u * 13, this.stops[i]) * 2 - 1; this.rest[i] = a * Math.abs(a) * 0.38 /* most keep them straight, a few let them drop to one side */ } this.stood[i] += dt || 1e-4 } else this.stood[i] = 0
      for (const k of [0, 1]) { const o = i * 2 + k, want = slow && this.side[i] !== (k ? -1 : 1) ? 1 : 0; this.foot[o] += clamp(want - this.foot[o], -dt * 2.4, dt * 3) }
      this.hang[i] += (clamp((g.v - 0.12) * 0.12, 0, 0.07) - this.hang[i]) * Math.min(1, dt * 8); this.prop[i] += ((slow ? this.side[i] * q.lean : 0) - this.prop[i]) * (1 - Math.exp(-dt * 5))
      const rest = slow && g.v < 0.2 && this.stood[i] > 1.2 + 3 * hash(u, 5) && hash(u * 37, this.stops[i]) < q.lap; this.lap[i] = clamp(this.lap[i] + (rest ? dt * 1.5 : -dt * 3), 0, 1)
    } else this.stood[i] = g.v < 0.3 ? this.stood[i] + dt : 0
    this.lurch[i] += (clamp(g.acc * 0.035, -0.13, 0.05) - 0.04 * clamp((g.v - 9) / 8, 0, 1) + (q ? 0.05 * clamp(this.stood[i] - 1, 0, 1) : 0) - this.lurch[i]) * (1 - Math.exp(-dt * 5))
    // two who know each other: bouts of 5 to 9 seconds, about half of them silent; at speed the wind is too loud for most
    const T = 5 + 4 * hash(u, 11), k = Math.floor(g.t / T + u * 50), r = hash(u * 17, k); this.says[i] = pair && hash(u, 3) < 0.65 && g.t / T + u * 50 - k < 0.86 && (g.v < 7 || r > 0.2 && r < 0.36) ? r < 0.28 ? 2 : r < 0.5 ? 1 : 0 : 0
  }

  /** Where they look next, and for how long. */
  private glance(o: number, g: Going, what: number, waits: boolean) {
    const n = this.count[o]++, r = hash(g.seed * 53 + o % this.seats, n), a = hash(n, g.seed * 71), b = hash(n + 0.5, g.seed * 29), s = b < 0.5 ? -1 : 1; let look = (a - 0.5) * 0.2, nod = 0, time = waits ? 0.9 + 2.4 * b : 1.5 + 3 * b
    if (g.near < 9 && r > (what === SEAT.RIDER || what === SEAT.DRIVER ? waits ? 0.72 : 0.95 : 0.66) && Math.abs(g.way) < 2.1) { look = g.way; nod = 0.02; time = 1 + 1.6 * b }
    else if (what === SEAT.BEHIND || what === SEAT.FARE) { if (r < 0.32) look = s * 0.3; else if (r < 0.84) { look = s * (0.5 + 0.7 * a); time = 2 + 4 * a } else if (r < 0.92) nod = -0.4 }
    else if (waits) { if (r < 0.42) { /* straight on */ } else if (r < 0.58) { nod = 0.17; look = (a - 0.5) * 0.5 } /* the signal */ else if (r < 0.92) { look = s * (0.55 + 0.6 * a); nod = -0.05 } /* who stands beside */ else nod = -0.42 /* the dials */ }
    else if (r > 0.88) { look = s * 0.45; nod = -0.06; time = 0.5 + 0.3 * a } /* a mirror */ else if (r > 0.78 && g.v < 12) { look = s * (0.4 + 0.3 * a); time = 0.6 + 0.6 * a } else time = 2 + 4 * a
    this.toLook[o] = look; this.toNod[o] = nod; this.next[o] = g.t + time
  }
  /** Seat k of vehicle i; `share`: 1 near by .. 0 where the plain clip takes over. The answer is `s`, valid until the next call. */
  sit(i: number, k: number, g: Going, what: number, clip: string, share: number): Sit {
    const s = this.s, o = i * this.seats + k, q = STANCE[clip], drives = what === SEAT.RIDER || what === SEAT.DRIVER, waits = this.stood[i] > 0.6, says = this.says[i], side = hash(g.seed, 8) < 0.7 ? -1 : 1, me = drives ? 1 : 2, f = i * 2
    if (g.t >= this.next[o] || this.next[o] > g.t + 9) this.glance(o, g, what, waits); if (drives && g.ind !== this.was[i]) { this.was[i] = g.ind; if (g.ind === -1 || g.ind === 1) { this.toLook[o] = g.ind * 1.05; this.toNod[o] = 0; this.next[o] = g.t + 0.75 } } // over the shoulder before they pull out
    let look = this.toLook[o], nod = this.toNod[o], lean = 0
    if (says && k < 2) { const calm = g.v < 2 ? 1 : 0.5; if (drives) { look = side * (says === me ? 0.8 : 0.5) * calm; nod = says === me ? 0.03 : -0.02 } else { look = side * (what === SEAT.FARE ? 0.15 : 0.35); nod = 0; lean = what === SEAT.FARE ? -0.12 : -0.07 } nod += 0.05 * Math.sin(g.t * (says === me ? 4.1 : 2.3) + g.seed * 40) * (says === me ? 1 : 0.6) }
    if (drives) look += clamp(g.turn * 0.8, -0.7, 0.7)
    const e = 1 - Math.exp(-g.dt * 8); this.look[o] += (clamp(look, -1.5, 1.5) - this.look[o]) * e; this.nod[o] += (nod - this.nod[o]) * e; const L = this.look[o], twist = Math.sign(L) * Math.max(0, Math.abs(L) - 0.45) * 0.45, bars = drives && q ? g.bars : 0, w = share
    s.pitch = w * (this.lurch[i] * (drives ? 1 : 0.8) + lean + 0.004 * Math.sin(g.t * 1.7 + g.seed * 60) - Math.abs(bars) * 0.25); s.yaw = w * (twist + bars * 0.5); s.roll = w * -g.lean * 0.14; s.nod = w * (this.nod[o] - this.lurch[i] * 0.7 - lean * 0.6); s.look = w * (L - twist - bars * 0.35); s.tip = w * clamp(-g.lean * 0.5, -0.25, 0.25); s.bars = bars
    if (q && what === SEAT.RIDER) { s.footL = this.foot[f] * w; s.footR = this.foot[f + 1] * w; s.hang = this.hang[i]; s.lap = this.lap[i] * w; s.wide = q.wide; s.ahead = q.ahead; s.aside = q.aside; s.drop = q.drop; s.fore = q.fore } else { s.footL = s.footR = s.lap = s.hang = 0 } return s
  }
}
