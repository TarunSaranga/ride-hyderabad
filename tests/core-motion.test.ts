import test from 'node:test'
import assert from 'node:assert/strict'
import { Matrix4, PerspectiveCamera, Vector3 } from 'three'
import { BOXES, Motion } from '../src/core/motion.ts'
import { Movers, MOVER } from '../src/core/movers.ts'
const DT = 1 / 60, FLAT = { gx: 0, gz: 0 }
/** A camera 5 m behind a rider who goes north (-z) at v m/s, for `n` pictures. */
function ride(v: number, n = 3, o: { cars?: (m: Movers, t: number) => void; late?: (c: PerspectiveCamera, i: number) => void; dt?: number } = {}) {
  const M = new Motion(), cam = new PerspectiveCamera(), movers = new Movers(), dt = o.dt ?? DT, p = { x: 0, y: 0, z: 0, heading: 0, lean: 0, mode: 'ride' }
  for (let i = 0; i < n; i++) { const t = 1 + i * dt; p.z = -v * t; cam.position.set(0, 2, p.z + 5); cam.rotation.set(0, 0, 0); o.late?.(cam, i); cam.updateMatrixWorld(); o.cars?.(movers, t); movers.flip(); M.update(cam, p, movers, t, FLAT) }
  return { M, cam, p, movers }
}
/** Where a point that stood still was, seen by the last camera, as blur.ts works it out. */
const before = (M: Motion, P: Vector3) => { const d = new Vector3(P.x + M.step[0], P.y + M.step[1], P.z + M.step[2]), w = M.was; return new Vector3(d.x * w[0] + d.y * w[1] + d.z * w[2], d.x * w[3] + d.y * w[4] + d.z * w[5], d.x * w[6] + d.y * w[7] + d.z * w[8]) }
const near = (a: number, b: number, what = '') => assert.ok(Math.abs(a - b) < 1e-4, `${what} ${a} is not ${b}`)
test('a house comes nearer by as much as the camera moved', () => { const { M } = ride(15); assert.ok(M.on); near(before(M, new Vector3(3, 0, -20)).z, -20 - 15 * DT) })
test('a turned and moved camera sees a point where three.js says it was', () => {
  const at = (c: PerspectiveCamera, i: number) => { c.position.x += i * 0.1; c.rotation.set(0.02 * i, 0.1 + 0.03 * i, 0.01 * i, 'YXZ') }, { M, cam } = ride(12, 3, { late: at })
  const old = new PerspectiveCamera(); old.position.set(0, 2, -12 * (1 + DT) + 5); at(old, 1); old.updateMatrixWorld(); const point = new Vector3(4, 1, -40), want = point.clone().applyMatrix4(new Matrix4().copy(old.matrixWorld).invert()), got = before(M, point.clone().sub(cam.position)); near(want.distanceTo(got), 0)
})
test('the rider keeps his place in the picture while the camera follows', () => {
  const { M } = ride(20), R = M.rider, q = new Vector3(0.3, 1.2, -0.4), T = M.turn, was = new Vector3(T[0] * q.x + T[3] * q.y + T[6] * q.z + M.from[0], T[1] * q.x + T[4] * q.y + T[7] * q.z + M.from[1], T[2] * q.x + T[5] * q.y + T[8] * q.z + M.from[2])
  const now = new Vector3(R[0] + q.x, R[1] + q.y, R[2] + q.z); near(before(M, was).distanceTo(now), 0)
})
test('a car beside the rider at his speed does not blur, a parked one is no box', () => {
  const { M } = ride(14, 3, { cars: (m, t) => { m.add(3, 0, -14 * t - 4, 0, 2, 0.9, 1.5, 0, -14, MOVER.VEHICLE, 1200, 7); m.add(-3, 0, -30, 0, 2, 0.9, 1.5, 0, 0, MOVER.VEHICLE, 1200, 8) } })
  assert.equal(M.n, 1); const B = M.boxes, P = new Vector3(B[0], 1, B[2]), was = P.clone().sub(new Vector3(B[8], B[9], B[10])); near(before(M, was).distanceTo(P), 0)
})
test('no more boxes than there is room for, the nearest first', () => { const { M } = ride(10, 3, { cars: (m, t) => { for (let i = 0; i < BOXES + 20; i++) m.add(3, 0, -10 * t - 60 + i * 0.25, 0, 2, 0.9, 1.5, 0, -9, MOVER.VEHICLE, 1200, i) } }); assert.equal(M.n, BOXES); assert.ok(M.boxes[2] > M.boxes[(BOXES - 1) * 12 + 2]) })
test('no blur in the first picture, when time stands still, or at a cut', () => {
  assert.equal(ride(15, 1).M.on, false); assert.equal(ride(15, 1).M.cut, true); const a = ride(15); assert.equal(a.M.cut, false); a.M.update(a.cam, a.p, a.movers, 1 + 2 * DT, FLAT); assert.equal(a.M.on, false, 'paused'); assert.equal(a.M.cut, false, 'the last picture still holds')
  assert.equal(ride(15, 5, { late: (c, i) => { if (i === 4) c.position.y += 3 } }).M.on, false, 'another view'); assert.equal(ride(15, 5, { late: (c, i) => { if (i === 4) c.rotation.y = Math.PI } }).M.on, false, 'looking back')
  assert.equal(ride(15, 9, { late: (c, i) => { if (i >= 4) c.position.y += 3 } }).M.on, true, 'and it comes back')
})
test('the smear is as long at 30 pictures a second as at 120', () => { const long = (dt: number) => { const { M } = ride(15, 4, { dt }); return Math.abs(M.step[2]) * M.share }; near(long(1 / 30), long(1 / 120)) })
