// How people hold themselves on two-wheelers (src/traffic/posture.ts): a foot is down whenever the machine stands and up when it rides, heads move and stay in their range.
import assert from 'node:assert/strict'
import test from 'node:test'
import { Posture, SEAT, STANCE, type Going } from '../src/traffic/posture.ts'

const going = (o: Partial<Going> = {}): Going => ({ t: 0, dt: 1 / 60, v: 0, acc: 0, turn: 0, lean: 0, bars: 0, ind: 0, seed: 0.37, way: 0, near: 99, ...o })
/** Rides at 8 m/s, brakes at 2.5, stands for `wait` seconds, sets off at 1.8. */
function stop(P: Posture, i: number, clip: string, seed: number, wait: number, each: (g: Going, phase: string) => void, pair = false) {
  const g = going({ seed, v: 8, t: seed * 100 }), end = g.t + 2 + 3.2 + wait + 4, t1 = g.t + 2, t2 = t1 + 3.2 + wait
  while (g.t < end) { g.t += g.dt; g.acc = g.t < t1 ? 0 : g.t < t2 ? (g.v > 0 ? -2.5 : 0) : g.v < 7 ? 1.8 : 0; g.v = Math.max(0, g.v + g.acc * g.dt); P.go(i, g, clip, pair); each(g, g.t < t1 ? 'ride' : g.t < t2 ? 'stop' : 'go') }
}
test('a foot is on the road whenever a two-wheeler stands, and off it when it rides', () => {
  const P = new Posture(300, 3); let left = 0, right = 0, both = 0, hand = 0, i = 0
  for (const clip of Object.keys(STANCE)) for (let n = 0; n < 60; n++, i++) {
    const seed = (n * 0.61803 + 0.013) % 1; let still = 0, feet = '', lap = 0
    stop(P, i, clip, seed, 9, g => {
      const s = P.sit(i, 0, g, SEAT.RIDER, clip, 1); still = g.v < 0.05 ? still + g.dt : 0; if (still > 0.35) { assert.ok(Math.max(s.footL, s.footR) > 0.97, `${clip}: stands on ${s.footL} ${s.footR}`); assert.ok(s.hang < 0.02); feet = (s.footL > 0.9 ? 'l' : '') + (s.footR > 0.9 ? 'r' : ''); lap = Math.max(lap, s.lap) }
      if (g.v > 2.6) { assert.ok(Math.max(s.footL, s.footR) < 0.02, `${clip}: a foot is down at ${g.v.toFixed(1)} m/s`); assert.ok(s.lap === 0, 'both hands on the bars') } for (const k of Object.keys(s) as (keyof typeof s)[]) assert.ok(Number.isFinite(s[k]), k)
    }); if (feet === 'l') left++; else if (feet === 'r') right++; else both++; if (lap > 0.9) hand++
  }
  console.log(`of 240 stops: left foot ${left}, right ${right}, both ${both}; left hand on the thigh ${hand}`); assert.ok(left > right * 2 && right > 10 && both > 10 && hand > 40 && hand < 140)
})
test('the machine leans to the side of the foot, not when both are down', () => {
  const P = new Posture(1, 3); for (let n = 0; n < 40; n++) { P.forget(0); const seed = (n * 0.61803 + 0.4) % 1; stop(P, 0, 'ride_scooter', seed, 5, g => { if (g.v > 0 || P.stood[0] < 3) return; const l = P.foot[0] > 0.9, r = P.foot[1] > 0.9; assert.ok(l && r ? Math.abs(P.prop[0]) < 0.001 : l ? P.prop[0] < -0.04 : P.prop[0] > 0.04) }) }
})
test('heads look about, more while they wait, and never further than a neck can', () => {
  const P = new Posture(60, 3), move = { ride: 0, stop: 0 }, time = { ride: 0, stop: 0 }
  for (let i = 0; i < 60; i++) { let old = 0; stop(P, i, 'ride_bike', (i * 0.61803 + 0.2) % 1, 20, (g, w) => { const s = P.sit(i, 0, g, SEAT.RIDER, 'ride_bike', 1); assert.ok(Math.abs(s.look) < 1.15 && Math.abs(s.yaw) < 0.55, `${s.look} ${s.yaw}`); if (w !== 'go') { move[w as 'ride'] += Math.abs(s.look - old); time[w as 'ride'] += g.dt } old = s.look }) }
  const a = move.ride / time.ride, b = move.stop / time.stop; console.log(`heads turn by ${(a * 57.3).toFixed(0)} degrees a second while riding, ${(b * 57.3).toFixed(0)} while waiting`); assert.ok(b > a && b < 0.6)
})
test('who is about to pull out looks over that shoulder', () => { const P = new Posture(1, 3), g = going({ v: 6 }); let most = 0; for (let k = 0; k < 240; k++) { g.t += g.dt; g.ind = k > 60 ? 1 : 0; P.go(0, g, 'ride_scooter', false); const s = P.sit(0, 0, g, SEAT.RIDER, 'ride_scooter', 1); if (k > 60 && k < 110) most = Math.max(most, s.look + s.yaw) } assert.ok(most > 0.8, `${most}`) })
test('two on one machine talk in turns; at speed hardly', () => {
  const P = new Posture(200, 3), n = { slow: [0, 0, 0], fast: [0, 0, 0] }; for (const [w, v] of [['slow', 0], ['fast', 13]] as const) for (let i = 0; i < 200; i++) { const g = going({ v, seed: (i * 0.61803) % 1, dt: 0.5 }); for (let k = 0; k < 120; k++) { g.t += g.dt; P.go(i, g, 'ride_bike', true); n[w][P.says[i]]++ } }
  const s = n.slow.map(x => x / 24000), f = n.fast.map(x => x / 24000); console.log(`talk: standing ${((s[1] + s[2]) * 100).toFixed(0)} %, at 13 m/s ${((f[1] + f[2]) * 100).toFixed(0)} %`); assert.ok(s[1] > 0.05 && s[2] > 0.08 && s[1] + s[2] < 0.5); assert.ok(f[1] + f[2] < (s[1] + s[2]) / 2)
  for (let i = 0; i < 50; i++) { const g = going({ seed: i / 50 }); for (let k = 0; k < 60; k++) { g.t++; P.go(i, g, 'ride_bike', false); assert.equal(P.says[i], 0, 'nobody talks to themselves') } }
})
