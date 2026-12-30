// Legs keep in step when somebody changes their walk, and feet near by stay where they are put down (src/people/gait.ts, sim.ts, feet.ts), with the real
// recordings and the real city. Skipped when public/assets/people or public/world is missing.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import { clipTable, read, type ClipInfo, type PackData, type SkelInfo } from '../src/people/pack.ts'
import { extra, pose, unpack } from '../src/people/extra.ts'
import { paced } from '../src/people/gait.ts'
import { Feet, WIDE } from '../src/people/feet.ts'
import { CLIPS, MAXP, ST, seen, unseen } from '../src/people/sim.ts'
import { city, have, jump } from './people-city.ts'
const opt = { skip: !existsSync('public/assets/people/people.json') }, level = () => ({ y: 0, nx: 0, ny: 1, nz: 0 })
const A: any = { json: async (p: string) => JSON.parse(readFileSync('public/' + p, 'utf8')), bin: async (p: string) => { const b = gunzipSync(readFileSync('public/' + p)); return b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) }, image: async () => null }
let P: PackData; const get = async () => P ??= paced(extra(await read(A, 'people')))
const rows = new Map<number, number[][]>(), joints = (s: SkelInfo, row: number) => { const k = P.skels.indexOf(s) * 1e5 + row; let q = rows.get(k); if (!q) rows.set(k, q = pose(s, unpack(P, s, row)).at as number[][]); return q }
/** Joint b in clip c at share p of its length, size 1. */
const at = (s: SkelInfo, c: ClipInfo, p: number, b: number) => { const f = p * (c.loop ? c.n : c.n - 1), k = Math.floor(f), t = f - k, a = joints(s, c.row0 + k)[b], d = t > 1e-3 ? joints(s, c.row0 + k + 1)[b] : a; return [0, 1, 2].map(e => a[e] * (1 - t) + d[e] * t) }
const rot = (q: ArrayLike<number>, o: number, v: number[]) => { const [x, y, z, w] = [q[o], q[o + 1], q[o + 2], q[o + 3]], a = 2 * (y * v[2] - z * v[1]), b = 2 * (z * v[0] - x * v[2]), c = 2 * (x * v[1] - y * v[0]); return [v[0] + w * a + y * c - z * b, v[1] + w * b + z * a - x * c, v[2] + w * c + x * b - y * a] }
/** Ankle and ball of both feet as they are drawn: corrected by row `mark` of feet.ts, 0: none. Height counts from where they are at rest. */
const FEET = [22, 23, 26, 27], drawn = (F: Feet, mark: number, s: SkelInfo, size: number, x: number, z: number, h: number, J: (b: number) => number[]) => FEET.map(b => {
  let p = J(b).map(v => v * size); if (mark) { const o = (mark - 1) * WIDE * 4 + ((b - 22 & 3) + 2 + (b > 24 ? 4 : 0)) * 8, D = F.data, r = rot(D, o, p); p = [r[0] + D[o + 4], r[1] + D[o + 5] + F.y, r[2] + D[o + 6]] } const C = Math.cos(h), S = Math.sin(h)
  return [p[0] * C - p[2] * S + x, p[1] - s.rest[b * 3 + 1] * size, p[0] * S + p[2] * C + z] })
/** Speed of whichever of the joints on the ground stands stillest, m/s. */
const slide = (a: number[][], b: number[][], dt: number) => { const low = Math.min(...a.map(q => q[1])); return Math.min(...a.map((q, k) => q[1] < low + .02 ? Math.hypot(q[0] - b[k][0], q[2] - b[k][2]) / dt : 9)) }

test('every walk is counted from the left foot far ahead', opt, async () => {
  const p = await get(); let n = 0; for (const s of p.skels) for (const c of s.clips) { if (!(c.speed > 0) || c.seat) continue; n++
    for (let k = 0; k < c.laps!; k++) { const u = (g: number) => { const q = (g + k + c.foot!) / c.laps!; return q - Math.floor(q) }, ahead = (g: number) => at(s, c, u(g), 26)[2] - at(s, c, u(g), 22)[2]; assert.ok(ahead(0) > .12 && ahead(.5) < -.12, `${s.name} ${c.name}: ${ahead(0).toFixed(2)} and ${ahead(.5).toFixed(2)} m`); for (const g of [.25, .75]) assert.ok(Math.abs(ahead(g)) < .22, `${s.name} ${c.name}: legs do not pass at ${g}`) } }
  assert.ok(n > 20, `${n} clips`); for (const u of [0, .2, .5, .93, 1]) assert.ok(Math.abs(seen(unseen(u)) - u) < 1e-9)
})
test('the recorded walks themselves do not slide', opt, async () => {
  const p = await get(); for (const s of p.skels) for (const n of ['walk', 'walk_f', 'stroll', 'brisk']) { const c = s.clips.find(q => q.name === n)!, F = (k: number) => FEET.map(b => { const q = at(s, c, k / 60 % 1, b); return [q[0], q[1] - s.rest[b * 3 + 1], q[2] - k / 60 * c.speed * c.dur] }); let sum = 0; for (let k = 0; k < 60; k++) sum += slide(F(k), F(k + 1), c.dur / 60) / 60; assert.ok(sum < .07, `${s.name} ${n}: ${(sum * 100).toFixed(1)} cm/s`) }
})
test('in the city people keep their walk and their feet stay where they put them', { skip: opt.skip || !have }, async () => {
  const p = await get(), T = clipTable(p), dt = 1 / 30, sum = { on: 0, off: 0, n: 0 }; let walks = 0, swaps = 0
  // six places, taken together: chance decides who walks where, and anything far away, such as one flyover more or less, throws the dice anew; at a single place it is 3.6 to 7.3 changes a minute
  for (const [x, z] of [[-60, 255], [-60, 235], [-40, 255], [-80, 270], [-100, 255], [-60, 300]]) { const q = city(), c = q.c, D = c.clipDur, S = c.clipSpeed, L = c.clipLoop, F = new Feet(p, MAXP, level), size = new Float32Array(MAXP), known = new Uint32Array(MAXP).fill(1e9), flat: any = { x: c.x, y: new Float32Array(MAXP), z: c.z, h: c.h, vx: c.vx, vz: c.vz, serial: c.serial }
  for (let k = 0; k < CLIPS; k++) { const m = p.skels[0].clips[T[0][k]]; D[k] = m.dur; L[k] = m.loop ? 1 : 0; if (S[k] > 0) S[k] = m.speed || S[k] }
  const fit = (i: number) => { known[i] = c.serial[i]; const s = c.fem[i] || c.child[i] ? 1 : 0, sk = p.skels[s]; size[i] = c.tall[i] * 1.7 / sk.height; for (let k = 0, o = i * CLIPS; k < CLIPS; k++, o++) { const m = sk.clips[T[s][k]]; c.stride[o] = S[k] > 0 ? (m.speed || S[k]) * size[i] * m.dur : 0; c.secs[o] = m.dur; c.laps[o] = m.laps ?? 1; c.foot[o] = m.foot ?? 0 } }
  const last = new Map<number, number[][]>(), clip = new Int16Array(MAXP), bare = new Map<number, number[][]>(); q.go(x, z); jump(q, 9); q.r.free = false
  for (let t = 0; t < 25 * 30; t++) { c.update(dt, q.r, 9, 0); q.s.update(c, q.r, false); F.begin()
    for (let i = 0; i < c.max; i++) { if (!c.st[i] || c.st[i] === ST.FALL || c.pd[i] > 45 || c.fade[i] < 1) { last.delete(i); continue } if (known[i] !== c.serial[i]) { fit(i); last.delete(i) }
      const s = c.fem[i] || c.child[i] ? 1 : 0, sk = p.skels[s], a = sk.clips[T[s][c.ca[i]]], b = sk.clips[T[s][c.cb[i]]], m = seen(c.mix[i]), row = (k: ClipInfo, u: number) => sk.row0 + k.row0 + u * (k.loop ? k.n : k.n - 1), mark = F.step(i, flat, sk, a, b, c.pa[i], c.pb[i], row(a, c.pa[i]), row(b, c.pb[i]), m, size[i], 1, dt, 1)
      const J = (n: number) => { const u = at(sk, a, c.pa[i], n), v = m < 1 ? at(sk, b, c.pb[i], n) : u; return u.map((e, k) => e * m + v[k] * (1 - m)) }, now = drawn(F, mark, sk, size[i], c.x[i], c.z[i], c.h[i], J), un = drawn(F, 0, sk, size[i], c.x[i], c.z[i], c.h[i], J)
      if (last.has(i) && S[c.ca[i]] > 0) { walks++; if (clip[i] !== c.ca[i] && S[clip[i]] > 0) swaps++; if (c.st[i] !== ST.DODGE) { sum.on += slide(now, last.get(i)!, dt); sum.off += slide(un, bare.get(i)!, dt); sum.n++ } } last.set(i, now); bare.set(i, un); clip[i] = c.ca[i] } } }
  const a = sum.on / sum.n * 100, b = sum.off / sum.n * 100, per = swaps / (walks * dt / 60); console.log(`walking: feet slide ${a.toFixed(1)} cm/s near by, ${b.toFixed(1)} further off; ${per.toFixed(1)} changes of walk a minute`)
  assert.ok(sum.n > 5000, `${sum.n} looks`); assert.ok(a < 5, `${a.toFixed(1)} cm/s near by`); assert.ok(b < 15, `${b.toFixed(1)} cm/s without feet.ts`); assert.ok(per < 6, `${per.toFixed(1)} changes a minute`)
})
test('who turns on the spot puts one foot after the other round', opt, async () => {
  const p = await get(); for (const s of p.skels) for (const goal of [.4, -1.5, 3]) {
    const c = s.clips.find(q => q.name === 'idle')!, F = new Feet(p, 1, level), W = { x: [0], y: [0], z: [0], h: [0], vx: [0], vz: [0], serial: [1] }, dt = 1 / 60; let last: number[][] | null = null, both = 0, steps = [0, 0], up = [false, false], drag = 0
    for (let k = 0; k < 240; k++) { const d = goal - W.h[0]; W.h[0] += Math.sign(d) * Math.min(Math.abs(d), 2.4 * dt); const u = k * dt / c.dur % 1, r = s.row0 + c.row0 + u * c.n; F.begin(); const m = F.step(0, W, s, c, c, u, u, r, r, 1, 1, 1, dt, 1), f = drawn(F, m, s, 1, 0, 0, W.h[0], b => at(s, c, u, b))
      const air = [f[1][1] > .008, f[3][1] > .008]; if (last) { if (air[0] && air[1]) both++; for (const e of [0, 1]) { if (air[e] && !up[e]) steps[e]++; if (!air[e] && !up[e]) drag = Math.max(drag, Math.hypot(f[e * 2 + 1][0] - last[e * 2 + 1][0], f[e * 2 + 1][2] - last[e * 2 + 1][2])) } } up = air; last = f }
    const o = Math.atan2(last![1][0] - last![0][0], -(last![1][2] - last![0][2])), r = Math.atan2(at(s, c, .5, 23)[0] - at(s, c, .5, 22)[0], -(at(s, c, .5, 23)[2] - at(s, c, .5, 22)[2])), off = o - r - goal
    assert.ok(steps[0] >= 1 && steps[1] >= 1 && steps[0] + steps[1] <= 9, `${s.name} ${goal}: ${steps} steps`); assert.ok(both < 12, `${s.name} ${goal}: ${both} pictures in the air`); assert.ok(drag < .006, `${s.name} ${goal}: a standing foot moves ${(drag * 100).toFixed(1)} cm`); assert.ok(Math.abs(off - Math.round(off / 6.2832) * 6.2832) < .3, `${s.name} ${goal}: ends ${off.toFixed(2)} off`)
  }
})
