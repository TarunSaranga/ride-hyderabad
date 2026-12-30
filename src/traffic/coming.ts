// The roads of the traffic come area by area, long before the rider: for each of them it keeps lanes, junctions and what stands beside it, about 1.5 KB a link. What has come stays. No three.js, no DOM.
import type { Net } from './net.ts'
/** Metres from the border of an area at which its roads are made. The traffic lives within 280 m of the rider; at 45 m/s this leaves 20 s for work that takes one or two. */
export const NEAR = 1200
/** Milliseconds of a frame for it. */ const SLICE = 1.5
export const gap = (b: readonly number[], x: number, z: number) => Math.hypot(Math.max(b[0] - x, 0, x - b[2]), Math.max(b[1] - z, 0, z - b[3]))
export class Coming {
  private net: Net; private boxes: readonly (readonly number[])[]; private after: (from: number, junction: number) => Generator<void>; private now: Generator<void> | null = null
  /** the longest slice so far, ms */ most = 0
  /** `after`: what others do with the new links, in pieces: those from number `from` on, and junctions from `junction` on. */
  constructor(net: Net, boxes: readonly (readonly number[])[], after: (from: number, junction: number) => Generator<void>) { this.net = net; this.boxes = boxes; this.after = after }
  private *one(part: number): Generator<void> { const { net } = this, from = net.nLinks, junction = net.junctions.length; yield* net.add(part); /* no pause here: the traffic must have room for them before its next step */ yield* this.after(from, junction) }
  private next(x: number, z: number, near: number) { let best = -1, d = near; this.boxes.forEach((b, k) => { const g = gap(b, x, z); if (g < d && k < this.net.g.parts.length && !this.net.has.has(k)) { d = g; best = k } }); return best }
  /** Once a frame. */
  step(x: number, z: number) {
    if (!this.now) { const k = this.next(x, z, NEAR); if (k < 0) return; this.now = this.one(k) } const t = performance.now(); while (performance.now() - t < SLICE) if (this.now.next().done) { this.now = null; break } this.most = Math.max(this.most, performance.now() - t)
  }
  /** At once, before the first picture and after a jump: all that is near. */
  all(x: number, z: number) { for (;;) { if (this.now) { for (const _ of { [Symbol.iterator]: () => this.now! }); this.now = null } const k = this.next(x, z, NEAR); if (k < 0) return; this.now = this.one(k) } }
}
