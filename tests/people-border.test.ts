// Where a road leaves the map, only the rider is held back: people and dogs walk on over the border. Run: node --test tests/people-border.test.ts
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { AREAS } from '../src/core/geo.ts'
import { Crowd, ST, type SimWorld, type Rider } from '../src/people/sim.ts'
import { Animals, BEAST, DO } from '../src/people/animals.ts'
import { beyond, type NetEdge } from '../src/people/net.ts'
import { PLACE } from '../src/people/day.ts'
/** These streets lie on the eastern border of the area that reaches farthest east, halfway along it: no other area can begin beside them there. */
const [, NORTH, EAST, SOUTH] = AREAS.reduce((a, b) => b.box[2] > a.box[2] ? b : a).box, MID = (NORTH + SOUTH) / 2

/** One street, 7 m wide with a footpath on each side, that ends on the eastern border; the ground is unknown beyond it. */
function street() {
  const L = 200, x0 = EAST - L, pts: [number, number, number][] = []; for (let k = 0; k <= 20; k++) pts.push([x0 + L * k / 20, 0, MID])
  const edges: NetEdge[] = [{ id: 0, a: 0, b: 1, pts, w: 7, oneway: false, cls: 'residential', len: L, cum: Float32Array.from(pts.map((_, k) => L * k / 20)), bridge: false, tunnel: false, layer: 0, lanes: 2 }]
  const surf = (x: number, z: number) => x > EAST ? -1 : Math.abs(z - MID) < 3.5 ? 1 : Math.abs(z - MID) < 6 ? 6 : 14
  return { nodes: [[x0, 0, MID, 0], [EAST, 0, MID, 8]], edges, surf, height: (x: number) => x > EAST ? -40 : 0, deck: () => -1, deckWalk: () => [0, 0, 0], under: (x: number, _y: number, z: number) => surf(x, z), push: () => false, signal: () => 0, feel: (_x: number, _z: number, _c: string, _b: boolean, out: Float32Array) => { out.fill(0); out[PLACE.ROAD] = 1; out[PLACE.OFFICE] = 1; out[PLACE.FOOD] = 1 } } as unknown as SimWorld
}
const rider = (): Rider => { const x = EAST - 40; return { x, y: 0, z: MID, vx: 0, vz: 0, speed: 0, heading: Math.PI / 2, crash: false, free: false, cx: x, cz: MID, fx: 1, fz: 0 } }

test('people walk out over the border and in again, nobody stops or turns there', () => {
  let went = 0, entered = 0, far = 0, worst = 0, low = 0, popped = 0
  for (const seed of [3, 4]) {      // of eight crowds between 1 and 20 people went out in three minutes, so one crowd alone says little
  const c = new Crowd(street(), { max: 60, radius: 150, seed }), r = rider(), key = (i: number) => i * 1e6 + c.serial[i], from = new Map<number, number>(), still = new Map<number, number>(), out = new Set<number>(), came = new Set<number>()
  for (let f = 0; f < 60 * 180; f++) {
    c.update(1 / 60, r, 13, 0)
    for (let i = 0; i < c.max; i++) { if (!c.st[i]) continue; const k = key(i), d = beyond(c.x[i], c.z[i]); if (!from.has(k)) { from.set(k, d); if (f > 240 && d > -5 && d < 5 && Math.hypot(c.x[i] - r.x, c.z[i] - r.z) < 88) popped++ }
      if (d > 5 && from.get(k)! < 0) out.add(k); if (from.get(k)! >= 5 && d < -8) came.add(k); far = Math.max(far, d); if (d > 0) low = Math.min(low, c.y[i])
      if (d > -3 && (c.st[i] === ST.WALK || c.st[i] === ST.PATH) && c.fadeTo[i]) { const s = Math.hypot(c.vx[i], c.vz[i]) < 0.1 ? (still.get(k) ?? 0) + 1 / 60 : 0; still.set(k, s); worst = Math.max(worst, s) } }
  }
  went += out.size; entered += came.size }
  console.log('went out', went, 'came in', entered, 'farthest', far.toFixed(0), 'm; stood at the border', worst.toFixed(1), 's')
  assert.ok(went > 8, 'went out: ' + went); assert.ok(entered > 4, 'came in: ' + entered); assert.ok(far > 40 && far < 70, 'farthest ' + far); assert.ok(worst < 1, 'stood for ' + worst); assert.ok(low > -0.5, 'sank to ' + low); assert.equal(popped, 0)
})
test('a dog at the border goes on over it and is taken away out there', () => {
  const c = new Crowd(street(), { max: 10, radius: 150, seed: 3 }), r = rider(), a = new Animals(c, 0); c.update(1 / 60, r, 13, 0); a.update(1 / 60, r, 13, 0)
  const i = (a as any).make(BEAST.DOG, EAST + 0.5, 0, MID + 5, 0, false); a.todo[i] = DO.STAND; let far = 0, gone = -1; for (let f = 0; f < 60 * 120 && gone < 0; f++) { a.update(1 / 60, r, 13, 0); if (!a.kind[i]) gone = f / 60; else { far = Math.max(far, beyond(a.x[i], a.z[i])); assert.ok(a.y[i] > -0.5) } }
  assert.ok(far > 30 && far < 70, 'farthest ' + far); assert.ok(gone > 0, 'still there')
})
