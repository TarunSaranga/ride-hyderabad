// Trains on the viaducts: three cars, left-hand running, stops at the stations, turned round at the last one. Where a train is follows
// from the clock alone. What a train looks like: train.ts. Pure.
import { LINES, STATIONS, type Line } from './places.ts'

export { CAR, GOING, LIT, metroShapes, SETS } from './train.ts'

/** One train as other systems see it. */
export interface Train { id: number; x: number; y: number; z: number; /** m/s */ v: number; /** 1 away from Raidurg, -1 towards it */ dir: 1 | -1; /** station it stands in, else -1 */ station: number; /** doors open now, and seconds until it leaves */ doors: boolean; left: number; /** how far the leaves on its left are open, 0 to 1 */ open: number; /** along the line, metres from Raidurg's end */ s: number; /** shut down in a shed: no lamps, no sound */ rest?: boolean }
/** The hours of service: docs/research/landmarks/metro-stations.md, section 9; seconds between trains: LINES in places.ts. guess: 25 s in a station, two minutes to turn round, 60 km/h. */
export const PLAN = { dwell: 25, vmax: 16.5, a: 0.85, track: 2.0, first: 6, last: 23, /** top of the rails above the deck line, as src/ground/deck.ts draws them */ rail: 0.34 }
export class Metro {
  private p: readonly (readonly number[])[]; private cum: Float32Array; len: number; at: number[] = []; legs: { t: number; dur: number; a: number; b: number; stop: number }[] = []; total = 0; trains: Train[] = []; private o = { x: 0, y: 0, z: 0 }
  private line: Line
  constructor(pts: readonly (readonly number[])[], line: Line = LINES[0]) {
    this.line = line; const stops = line.stations.map(k => STATIONS[k]); this.seq = LINES.indexOf(line) * 1e6 /* no two trains have one number */; this.p = pts; this.cum = new Float32Array(pts.length); for (let i = 1; i < pts.length; i++) this.cum[i] = this.cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][2] - pts[i - 1][2]); this.len = this.cum[pts.length - 1]
    this.at = stops.map(q => { let b = 1e9, s = 0; for (let i = 0; i + 1 < pts.length; i++) { const [ax, , az] = pts[i], ux = pts[i + 1][0] - ax, uz = pts[i + 1][2] - az, L2 = ux * ux + uz * uz || 1, k = Math.max(0, Math.min(1, ((q.x - ax) * ux + (q.z - az) * uz) / L2)), d = Math.hypot(ax + ux * k - q.x, az + uz * k - q.z); if (d < b) { b = d; s = this.cum[i] + k * Math.sqrt(L2) } } return s })
    const go = (a: number, b: number) => { const D = Math.abs(b - a), full = PLAN.vmax ** 2 / PLAN.a, dur = D > full ? D / PLAN.vmax + PLAN.vmax / PLAN.a : 2 * Math.sqrt(D / PLAN.a); this.legs.push({ t: this.total, dur, a, b, stop: -1 }); this.total += dur }, stand = (k: number, dur: number) => { this.legs.push({ t: this.total, dur, a: this.at[k], b: this.at[k], stop: line.stations[k] }); this.total += dur }
    const far = this.len - 34, near = Math.min(34, this.len / 2), last = line.through ? -1 : 0; let s = far; for (let k = stops.length - 1; k >= 0; k--) { go(s, this.at[k]); stand(k, k > last ? PLAN.dwell : line.turn); s = this.at[k] } if (line.through) { go(s, near); s = near } for (let k = last + 1; k < stops.length; k++) { go(s, this.at[k]); stand(k, PLAN.dwell); s = this.at[k] } go(s, far)
  }
  /** Point on the line, `side` metres to its right. */
  point(s: number, side: number) { const c = this.cum, p = this.p; s = Math.max(0, Math.min(this.len, s)); let lo = 0, hi = c.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (c[m] <= s) lo = m; else hi = m } const a = p[lo], b = p[hi], L = c[hi] - c[lo] || 1, t = (s - c[lo]) / L, dx = (b[0] - a[0]) / L, dz = (b[2] - a[2]) / L, o = this.o; o.x = a[0] + (b[0] - a[0]) * t - dz * side; o.z = a[2] + (b[2] - a[2]) * t + dx * side; o.y = a[1] + (b[1] - a[1]) * t + PLAN.rail; return o }
  /** Which side of the line a train is on: left of its way; after the turn it crosses over beyond the station. */
  side(s: number, dir: number) { if (dir < 0) return PLAN.track; if (this.line.through) return -PLAN.track; const t = Math.max(0, Math.min(1, (s - this.at[0] - 93) / 52)); return PLAN.track * (1 - 2 * t * t * (3 - 2 * t)) }
  /** When the trains now under way left the far end (seconds, oldest first), and their numbers. */
  private runs: number[] = []; private no: number[] = []; private due = 0; private seq: number; private t0 = -1; private h0 = -1
  private launch(time: number, hour: number) {
    const gap = hour > 7.5 && hour < 11 || hour > 16.5 && hour < 21 ? this.line.peak : this.line.slack, open = hour >= PLAN.first && hour < PLAN.last, dh = Math.abs(hour - this.h0)
    // After the start and after a jump of the clock the line is as if trains had been running all along.
    if (this.t0 < 0 || time < this.t0 || time > this.t0 + 60 || dh > 0.4 && dh < 23.6) { this.runs.length = this.no.length = 0; this.due = (Math.floor(time / gap) + 1) * gap; if (open) for (let t = this.due - Math.ceil(this.total / gap) * gap; t <= time; t += gap) { this.runs.push(t); this.no.push(this.seq++) } }
    else { while (this.runs.length && time > this.runs[0] + this.total) { this.runs.shift(); this.no.shift() } if (time >= this.due) { if (open) { this.runs.push(this.due); this.no.push(this.seq++) } this.due += gap } }
    this.t0 = time; this.h0 = hour
  }
  /** All trains on the line at a moment. The last ones of the evening finish their round. */
  update(time: number, hour: number) {
    this.launch(time, hour); const out = this.trains; let n = 0
    for (let k = this.runs.length - 1; k >= 0; k--) {
      const t = time - this.runs[k]; if (t < 0 || t > this.total) continue; let q = this.legs[0]; for (const l of this.legs) { if (l.t > t) break; q = l } const u = t - q.t, D = Math.abs(q.b - q.a), T = out[n] ??= { id: 0, x: 0, y: 0, z: 0, v: 0, dir: 1, station: -1, doors: false, left: 0, open: 0, s: 0 }; n++
      let d = 0, v = 0; if (q.stop < 0) { const r = Math.min(PLAN.vmax / PLAN.a, q.dur / 2), top = r * PLAN.a; if (u < r) { d = PLAN.a * u * u / 2; v = PLAN.a * u } else if (u > q.dur - r) { const w = q.dur - u; d = D - PLAN.a * w * w / 2; v = PLAN.a * w } else { d = PLAN.a * r * r / 2 + top * (u - r); v = top } }
      const back = this.legs.length / 2, j = this.legs.indexOf(q); T.id = this.no[k]; T.dir = j < back - 0.5 && !(!this.line.through && q.stop === this.line.stations[0] && u > q.dur / 2) ? -1 : 1; T.s = q.a + Math.sign(q.b - q.a) * d; T.v = v; T.station = q.stop; T.left = q.stop >= 0 ? q.dur - u : 0; T.open = q.stop < 0 ? 0 : Math.max(0, Math.min(1, (u - 1.2) / 1.8, (q.dur - u - 1.5) / 2)); T.doors = T.open >= 1; const p = this.point(T.s, this.side(T.s, T.dir)); T.x = p.x; T.y = p.y; T.z = p.z
    }
    out.length = n; return out
  }
}
/** What the rolling sound needs of src/audio/api.ts. */
interface Player { loopAt(name: string, x: number, y: number, z: number, o: { ref: number; max: number; gain: number; prio: number }): number; move(h: number, x: number, y: number, z: number): void; level(h: number, gain: number, rate: number): void; stop(h: number): void }
/** One rolling sound for every train within 330 m. It ends when the train is too far away and also when the train is no longer there: at the end of the line, or after a jump of the clock, when all trains are others. */
export class Rolling {
  private on: { id: number; h: number; seen: number }[] = []; private turn = 0
  get count() { return this.on.length }
  step(all: readonly { id: number; x: number; y: number; z: number; v: number; rest?: boolean }[], a: Player, px: number, pz: number) {
    const now = ++this.turn, on = this.on; for (let k = 0; k < all.length; k++) {
      const t = all[k]; if (t.rest || Math.hypot(t.x - px, t.z - pz) >= 330) continue; let q = -1; for (let n = 0; n < on.length; n++) if (on[n].id === t.id) { q = n; break }
      if (q < 0) { const h = a.loopAt('metro_roll', t.x, t.y, t.z, { ref: 14, max: 330, gain: 0, prio: 2 }); if (!h) continue; q = on.push({ id: t.id, h, seen: now }) - 1 }
      const e = on[q]; e.seen = now; a.move(e.h, t.x, t.y, t.z); a.level(e.h, 0.85 * Math.min(1.2, t.v / 12), 0.8 + 0.25 * t.v / 14)
    }
    for (let n = on.length - 1; n >= 0; n--) if (on[n].seen !== now) { a.stop(on[n].h); on[n] = on[on.length - 1]; on.pop() }
  }
}
