// What moved since the last picture, for upscaling and motion blur (velocity.ts): the camera, the rider with his machine, and the vehicles, people and animals near by. Only sums, no graphics, so tests can run it.
import type { Movers } from './movers'
/** Boxes that move by themselves, the rider's not counted. guess: enough for a full junction with its people. Each costs only the pixels it covers (velocity.ts). */
export const BOXES = 192
/** Seconds the shutter stays open: half a frame of a film at 24 pictures a second would be 1/48, which smears a road at town speed too much for a game. guess: chosen by eye. */
export const SHUTTER = 1 / 110
/** Vehicles further away than this many metres are taken for standing still. A car at town speed moves less than half a pixel there. */
const FAR = 160, RAD = Math.PI / 180
export interface Eye { position: { x: number; y: number; z: number }; matrixWorld: { elements: ArrayLike<number> } }
interface Rider { x: number; y: number; z: number; /** compass degrees */ heading: number; lean: number; mode: string }
/** Place and axes (right, up, back) of something stiff, as 3 x 3 columns. */
interface Pose { x: number; y: number; z: number; m: number[] }
const pose = (): Pose => ({ x: 0, y: 0, z: 0, m: new Array(9).fill(0) })
const set = (a: Pose, x: number, y: number, z: number) => { a.x = x; a.y = y; a.z = z; return a }
/** out = A * transposed B, both 3 x 3 columns: the turn that takes B's axes to A's. */
const turn = (A: number[], B: number[], out: Float32Array) => { for (let c = 0; c < 3; c++) for (let r = 0; r < 3; r++) out[c * 3 + r] = A[r] * B[c] + A[3 + r] * B[3 + c] + A[6 + r] * B[6 + c] }
export class Motion {
  /** false: nothing to blur, because time stands still, the camera jumped, or this is the first picture */ on = false; /** the camera jumped, or this is the first picture */ cut = true; /** what the way since the last picture is multiplied with to get the way while the shutter is open */ share = 0
  /** Points are measured from the camera of now, in the world's axes. The camera of the last picture: how far this one has come since (`step`), and its axes. */ readonly step = [0, 0, 0]; readonly was = new Float32Array(9)
  /** The rider's box: middle of its foot and half length; sine and minus cosine of the heading, half width, height; slope of the ground under it, 1 when on foot. */ readonly rider = new Float32Array(12)
  /** where a point p of him was: turn * (p - foot) + from */ readonly turn = new Float32Array(9); readonly from = [0, 0, 0]
  /** three times four numbers to a box: as the rider's, then the way it came since the last picture */ readonly boxes = new Float32Array(BOXES * 12); n = 0
  private eye = pose(); private old = pose(); private me = pose(); private mine = pose(); private time = NaN; private speed: number[] | null = null; private near: { i: number; d: number }[] = []
  update(cam: Eye, p: Rider, movers: Movers, time: number, slope: { gx: number; gz: number } | null) {
    const dt = time - this.time, e = cam.matrixWorld.elements, c = cam.position; this.time = time; this.on = this.cut = false; this.n = 0
    if (dt === 0) return // paused: the last picture's camera is not touched, so that riding on does not start with a leap
    let t = this.old; this.old = this.eye; this.eye = t; set(t, c.x, c.y, c.z); for (let k = 0; k < 3; k++) for (let r = 0; r < 3; r++) t.m[k * 3 + r] = e[k * 4 + r]
    t = this.mine; this.mine = this.me; this.me = t; set(t, p.x, p.y, p.z); const h = p.heading * RAD, s = Math.sin(h), k = -Math.cos(h), cl = Math.cos(p.lean), sl = Math.sin(p.lean); t.m[0] = -k * cl; t.m[1] = -sl; t.m[2] = s * cl; t.m[3] = -k * sl; t.m[4] = cl; t.m[5] = s * sl; t.m[6] = -s; t.m[7] = 0; t.m[8] = -k
    const a = this.eye, b = this.old, d = this.step, known = this.speed; for (const [i, v] of [a.x - b.x, a.y - b.y, a.z - b.z].entries()) d[i] = v
    // A change of view, a teleport or a look over the shoulder is a cut and no movement: the camera is over a metre from where its speed would have taken it, or turned by more than 25 degrees.
    const good = dt > 0 && dt < 0.25, cut = !good || !known || Math.hypot(d[0] - known[0] * dt, d[1] - known[1] * dt, d[2] - known[2] * dt) > 1 || a.m[6] * b.m[6] + a.m[7] * b.m[7] + a.m[8] * b.m[8] < 0.906
    this.speed = good && Math.hypot(...d) < 400 * dt ? d.map(v => v / dt) : null; this.cut = cut; if (cut) return
    this.on = true; this.share = SHUTTER / dt; this.was.set(b.m)
    const M = this.me, O = this.mine, R = this.rider, walk = p.mode === 'walk', jump = Math.hypot(M.x - O.x, M.y - O.y, M.z - O.z) > 100 * dt + 0.5
    turn(jump ? M.m : O.m, M.m, this.turn); const o = jump ? M : O; this.from[0] = o.x - a.x; this.from[1] = o.y - a.y; this.from[2] = o.z - a.z
    R[0] = M.x - a.x; R[1] = M.y - a.y; R[2] = M.z - a.z; R[3] = p.mode === 'free' ? -1 : walk ? 0.6 : 1.35; R[4] = s; R[5] = k; R[6] = walk ? 0.6 : 0.8; R[7] = 2.1; R[8] = slope?.gx ?? 0; R[9] = slope?.gz ?? 0; R[10] = walk ? 1 : 0
    // The nearest of those that move and are not behind the camera.
    const q = movers.d, F = movers.stride, near = this.near; near.length = 0
    movers.each(a.x, a.z, FAR, i => { const j = i * F, x = q[j] - a.x, z = q[j + 2] - a.z, l = Math.hypot(x, z); if (l < FAR && Math.hypot(q[j + 7], q[j + 8]) > 0.4 && x * a.m[6] + z * a.m[8] < q[j + 4] + 1) near.push({ i, d: l / (1 + q[j + 4]) }) })
    near.sort((x, y) => x.d - y.d); this.n = Math.min(BOXES, near.length); const B = this.boxes
    for (let i = 0; i < this.n; i++) { const j = near[i].i * F, w = i * 12; B[w] = q[j] - a.x; B[w + 1] = q[j + 1] - a.y; B[w + 2] = q[j + 2] - a.z; B[w + 3] = q[j + 4] + 0.12; B[w + 4] = Math.sin(q[j + 3]); B[w + 5] = -Math.cos(q[j + 3]); B[w + 6] = q[j + 5] + 0.12; B[w + 7] = q[j + 6] + 0.2; B[w + 8] = q[j + 7] * dt; B[w + 9] = 0; B[w + 10] = q[j + 8] * dt }
  }
}
