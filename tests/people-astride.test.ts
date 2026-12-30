// People on machines near by (src/people/astride.ts): with nothing wished for the clip itself, else hands on the bars, soles on the road, bones as long as they are.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { gunzipSync } from 'node:zlib'
import { ARM, B, LEG, NB, PARENT } from '../src/bike/rig.ts'
import { Astride, still } from '../src/people/astride.ts'
import { read } from '../src/people/pack.ts'

const file = (p: string) => readFileSync(new URL('../public/' + p, import.meta.url)), buf = (b: Buffer) => b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength)
const assets: any = { json: async (p: string) => JSON.parse(file(p).toString()), bin: async (p: string) => { const b = file(p); return buf(b[0] === 0x1f && b[1] === 0x8b ? gunzipSync(b) : b) }, image: async () => null }
const pack = await read(assets, 'people'), M = new Astride(pack), RIDE = ['ride_scooter', 'ride_bike', 'ride_classic', 'ride_cycle'], at = (b: number) => [M.P[b * 3], M.P[b * 3 + 1], M.P[b * 3 + 2]], far = (a: number[], b: number[]) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2])
const each = (f: (sk: (typeof pack.skels)[0], c: (typeof pack.skels)[0]['clips'][0]) => void, names = RIDE) => { for (const sk of pack.skels) for (const n of names) f(sk, sk.clips.find(c => c.name === n)!) }
/** the largest change of a bone's length against the skeleton, m */
const stretch = (sk: (typeof pack.skels)[0]) => { let w = 0; for (let b = 1; b < 28; b++) { const p = PARENT[b], R = sk.rest; w = Math.max(w, Math.abs(far(at(b), at(p)) - Math.hypot(R[b * 3] - R[p * 3], R[b * 3 + 1] - R[p * 3 + 1], R[b * 3 + 2] - R[p * 3 + 2]))) } return w }

test('with nothing wished for it is the clip itself', () => {
  each((sk, c) => { M.clip(sk, c, 0.3); const P = M.P.slice(), Q = M.Q.slice(); M.shape(sk, still()); let d = 0; for (let k = 0; k < NB * 3; k++) d = Math.max(d, Math.abs(P[k] - M.P[k])); for (let k = 0; k < NB * 4; k++) d = Math.max(d, Math.abs(Q[k] - M.Q[k])); assert.ok(d < 0.002, `${sk.name} ${c.name}: ${d}`) }, [...RIDE, 'pillion', 'pillion_side', 'drive_auto'])
})
test('hands turn with the bars, whatever the back does', () => {
  each((sk, c) => {
    M.clip(sk, c, 0); const hands = [0, 1].map(k => at(B.hand + k * ARM)); for (const bars of [-0.4, -0.2, 0.2, 0.4]) for (const pitch of [-0.15, -0.05, 0.04]) {
      M.clip(sk, c, 0); const s = { ...still(), bars, pitch: pitch - Math.abs(bars) * 0.25, yaw: bars * 0.5 /* the shoulders go with them and forward, as posture.ts has it */, axisY: -0.4, axisZ: -0.8, rake: 0.42 }; M.shape(sk, s)
      for (const k of [0, 1]) { const r = (p: number[]) => { const u = [0, Math.cos(s.rake), Math.sin(s.rake)], v = [p[0], p[1] - s.axisY, p[2] - s.axisZ], d = v[1] * u[1] + v[2] * u[2]; return [d, Math.hypot(v[0], v[1] - u[1] * d, v[2] - u[2] * d)] }, a = r(hands[k]), b = r(at(B.hand + k * ARM)); assert.ok(Math.abs(a[0] - b[0]) < 0.04 && Math.abs(a[1] - b[1]) < 0.04, `${sk.name} ${c.name} ${bars}: off the bar by ${a[0] - b[0]} ${a[1] - b[1]}`) }
      const dz = at(B.hand)[2] - at(B.hand + ARM)[2]; assert.ok(bars > 0 ? dz < -0.03 : dz > 0.03, `${c.name}: bars to the ${bars > 0 ? 'right' : 'left'} bring the ${bars > 0 ? 'left' : 'right'} hand forward (${dz})`); assert.ok(stretch(sk) < 0.012, `${stretch(sk)}`)
    }
  })
})
test('a foot that goes down lies on the road, on a slope too', () => {
  const seat: Record<string, number> = { ride_scooter: 0.748, ride_bike: 0.805, ride_classic: 0.8, ride_cycle: 1 }; let worst = 0, high = 0
  each((sk, c) => {
    const cyc = c.name === 'ride_cycle'; if (cyc && sk.name === 'f') return /* crewOf (traffic) puts no woman on a bicycle */; for (const side of [0, 1]) for (const lean of [0.04, 0.07]) {
      M.clip(sk, c, 0); const s = { ...still(), footL: side ? 0 : 1, footR: side ? 1 : 0, road: -seat[c.name], slope: Math.tan((side ? 1 : -1) * (cyc ? lean * 2.4 : lean)), ...(cyc ? { aside: 0.06, drop: 0.09, fore: 0.17, wide: 0.26, ahead: 0.25 } : {}) }; M.shape(sk, s)
      const l = side * LEG, t = at(B.toe + l), sole = sk.rest[(B.toe + l) * 3 + 1], y = t[1] - sole - (s.road + t[0] * s.slope); worst = Math.max(worst, M.miss); high = Math.max(high, Math.abs(y)); assert.ok(Math.abs(y) < 0.05, `${sk.name} ${c.name}: the ball of the foot is ${y.toFixed(3)} m off the road`); assert.ok(stretch(sk) < 0.012)
      assert.ok((side ? 1 : -1) * t[0] > 0.15, 'beside the machine'); const o = (1 - side) * LEG, f = at(B.foot + o); M.clip(sk, c, 0); assert.ok(far(f, at(B.foot + o)) < 0.02, 'the other foot stays where it was')
    }
  }); console.log(`legs too short by ${(worst * 100).toFixed(1)} cm at most, balls of the feet off the road by ${(high * 100).toFixed(1)} cm`)
})
test('the left hand finds the thigh, on the leg that is down too', () => {
  each((sk, c) => { for (const footL of [0, 1]) { M.clip(sk, c, 0); M.shape(sk, { ...still(), lap: 1, footL }); const h = at(B.hand), a = at(B.thigh), b = at(B.shin), u = b.map((v, k) => v - a[k]), t = Math.max(0, Math.min(1, u.reduce((q, v, k) => q + v * (h[k] - a[k]), 0) / u.reduce((q, v) => q + v * v, 0))), d = far(h, a.map((v, k) => v + u[k] * t)); assert.ok(d < 0.2, `${sk.name} ${c.name}: ${d.toFixed(3)} m from the thigh`); assert.ok(stretch(sk) < 0.012) } }, ['ride_scooter', 'ride_bike', 'ride_classic'])
})
test('every way between is smooth: nothing jumps by more than 6 cm in a fiftieth of it', () => {
  each((sk, c) => { let old: Float64Array | null = null; for (let k = 0; k <= 50; k++) { const u = k / 50; M.clip(sk, c, 0); M.shape(sk, { ...still(), footL: u, lap: u, pitch: u * 0.1, look: u, bars: u * 0.4, road: -0.8, slope: -0.06 * u }); if (old) for (let i = 0; i < NB * 3; i++) assert.ok(Math.abs(old[i] - M.P[i]) < 0.06, `${c.name} step ${k}, bone ${Math.floor(i / 3)}: ${Math.abs(old[i] - M.P[i])}`); old = M.P.slice() } })
})
