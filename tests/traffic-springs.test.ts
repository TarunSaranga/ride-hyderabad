// The springs of the traffic: over a breaker, on the brakes, standing, after a jump, and that nobody is thrown about in real streets.
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { test } from 'node:test'
import { Bumps } from '../src/bike/physics.ts'
import { VEHICLES } from '../src/bike/params.ts'
import { Ground } from '../src/core/ground.ts'
import { Net, roadSurface } from '../src/traffic/net.ts'
import { SIGNALS } from '../src/traffic/places.ts'
import { Signals } from '../src/traffic/signals.ts'
import { TrafficSim } from '../src/traffic/sim.ts'
import { type Road, Springs, waves } from '../src/traffic/springs.ts'
import { K, TYPES } from '../src/traffic/types.ts'
import { loadGraph, marks } from './traffic-soak.ts'

const FLAT: Road = { base: () => 0, surfaceAt: () => 1, at: () => ({ deck: -1 }) }, HUMP = new Bumps([[0, 0, 0, 8, 0.9, 0.07]])
/** One vehicle that drives north at v m/s over a breaker at z = 0, from z = `from`. */
function drive(type: number, v: number, dt: number, seconds: number, opt: { road?: Road | null; bumps?: Bumps | null; from?: number; y?: number; acc?: (t: number) => number; each?: (sp: Springs, t: number, z: number) => void } = {}) {
  const one = (x: number) => new Float32Array([x]), s = { x: one(0), y: one(opt.y ?? 0), z: one(opt.from ?? 8), hx: one(0), hz: one(-1), v: one(v), acc: one(0), pitch: one(0), bank: one(0) }, sp = new Springs(1, TYPES, opt.road === undefined ? FLAT : opt.road, opt.bumps === undefined ? HUMP : opt.bumps)
  for (let t = 0; t < seconds; t += dt) { s.acc[0] = opt.acc?.(t) ?? 0; s.z[0] -= v * dt; sp.begin(dt); sp.step(0, type, s, 5, 0); opt.each?.(sp, t, s.z[0]) } return sp
}
const calm: Road = { ...FLAT, surfaceAt: () => 200 } // no such surface: no waves
const swing = (type: number, v: number, dt = 1 / 120) => { let up = 0, nose = 0, last = 0, turns = 0, was = 0; drive(type, v, dt, 12 / v + 1.5, { road: calm, each: (sp, _t, z) => { up = Math.max(up, Math.abs(sp.up[0])); nose = Math.max(nose, Math.abs(sp.nose[0])); if (z < -4) { const d = Math.sign(sp.nose[0] - last); if (d && was && d !== was && Math.abs(sp.nose[0]) > 1e-4) turns++; was = d || was } last = sp.nose[0] } }); return { up, nose, turns } }

test('a breaker lifts the wheels by its height, front axle first', () => {
  const t = TYPES[K.SEDAN], a = t.L / 2 - t.fo; let front = 0, rear = 0, both = 0
  drive(K.SEDAN, 2.3, 1 / 60, 6, { road: calm, each: sp => { const f = sp.lift[0] + sp.grade[0] * a, r = sp.lift[0] + sp.grade[0] * (a - t.wb); front = Math.max(front, f); rear = Math.max(rear, r); both = Math.max(both, Math.min(f, r)) } })
  assert.ok(front > 0.065 && front <= 0.0701, `front ${front}`); assert.ok(rear > 0.065 && rear <= 0.0701, `rear ${rear}`); assert.ok(both < 1e-6, 'one axle after the other')
})
test('everybody with springs bounces over it, nobody further than the springs reach, a bicycle not at all', () => {
  TYPES.forEach((t, k) => { const q = swing(k, t.hump); if (t.key === 'cycle') return assert.equal(q.up + q.nose, 0); assert.ok(q.nose > 0.004, `${t.model} nose ${q.nose}`); assert.ok(q.up + q.nose * t.wb / 2 < 0.12, `${t.model} up ${q.up} nose ${q.nose}`) })
})
test('it swings on behind the breaker and comes to rest', () => {
  assert.ok(swing(K.SEDAN, 2.3).turns >= 1); const sp = drive(K.SEDAN, 2.3, 1 / 60, 9, { road: calm }); assert.ok(Math.abs(sp.up[0]) + Math.abs(sp.nose[0]) < 5e-4, `${sp.up[0]} ${sp.nose[0]}`)
})
test('the same at 30, 60 and 240 pictures a second, and nothing blows up at 4', () => {
  const [a, b, c] = [30, 60, 240].map(f => swing(K.SUV, 3, 1 / f).nose); assert.ok(Math.abs(a - c) < c * 0.25 && Math.abs(b - c) < c * 0.12, `${a} ${b} ${c}`)
  const sp = drive(K.TRUCK, 10, 0.25, 60, { from: 300 }); assert.ok(Number.isFinite(sp.up[0]) && Math.abs(sp.up[0]) < 0.1)
})
test('brakes push the nose down, and it rocks back when they let go', () => {
  let low = 0, high = 0; drive(K.SEDAN, 6, 1 / 60, 5, { road: calm, bumps: null, acc: t => t > 0.5 && t < 2.5 ? -3 : 0, each: (sp, t) => { if (t < 2.5) low = Math.min(low, sp.nose[0]); else high = Math.max(high, sp.nose[0]) } }); assert.ok(low < -0.0138 && low > -0.03, `low ${low}`); assert.ok(high > 0.002, `high ${high}`)
})
test('who stands is still; a jump to another place is no blow', () => {
  drive(K.HATCH, 0, 1 / 60, 3, { each: sp => assert.equal(Math.abs(sp.up[0]) + Math.abs(sp.nose[0]) + Math.abs(sp.side[0]), 0) })
  const one = (x: number) => new Float32Array([x]), s = { x: one(0), y: one(0), z: one(50), hx: one(0), hz: one(-1), v: one(0), acc: one(0), pitch: one(0), bank: one(0) }, sp = new Springs(1, TYPES, calm, null); sp.begin(1 / 60); for (let k = 0; k < 5; k++) sp.step(0, K.SUV, s, 5, 0); s.y[0] = 7; s.x[0] = 90; sp.step(0, K.SUV, s, 5, 0); sp.step(0, K.SUV, s, 5, 0); assert.equal(sp.up[0], 0)
})
test('a breaker under a flyover does not shake those above it, and none far away', () => {
  let most = 0; const each = (sp: Springs) => { most = Math.max(most, sp.lift[0]) }; drive(K.SEDAN, 5, 1 / 60, 4, { road: { ...calm, at: () => ({ deck: 3 }) }, y: 7, each }); assert.equal(most, 0)
  const sp = new Springs(1, TYPES, calm, HUMP), one = (x: number) => new Float32Array([x]); sp.begin(1 / 60); sp.step(0, K.SEDAN, { x: one(0), y: one(0), z: one(TYPES[K.SEDAN].L / 2 - TYPES[K.SEDAN].fo), hx: one(0), hz: one(-1), v: one(3), acc: one(0), pitch: one(0), bank: one(0) }, 200, 0); assert.equal(sp.lift[0], 0)
})
test('waves of the road: the same for ever, a few millimetres on asphalt, more on old asphalt', () => {
  const rms = (id: number) => { let q = 0; for (let k = 0; k < 20000; k++) q += waves(k * 0.37, k * 0.11, id) ** 2; return Math.sqrt(q / 20000) }, a = rms(1), b = rms(2); assert.equal(waves(12.3, 4.5, 1), waves(12.3, 4.5, 1)); assert.ok(a > 0.003 && a < 0.008, `asphalt ${a}`); assert.ok(b > a * 1.8, `old asphalt ${b}`)
})
test('scooters and motorbikes swing like the machines of the player', () => {
  for (const [id, hz, damp] of [['scooter', 2.2, 0.46], ['bullet', 2.2, 0.48]] as const) { const P = VEHICLES[id], m = P.mass - P.muf - P.mur, k = P.kf + P.kr; assert.ok(Math.abs(Math.sqrt(k / m) / 6.2832 - hz) < 0.15, `${id} ${Math.sqrt(k / m) / 6.2832} Hz`); assert.ok(Math.abs((P.cf + P.cr) / 2 / Math.sqrt(k * m) - damp) < 0.05, `${id} ${(P.cf + P.cr) / 2 / Math.sqrt(k * m)}`) }
})

const W = new URL('../public/world/', import.meta.url).pathname, skip = !existsSync(W + 'height.bin') && 'no baked world'
class Tiles extends Map<string, Uint8Array> { get(k: string) { let t = super.get(k); if (!t) { const f = W + `surf/t_${k}.bin`; t = existsSync(f) ? new Uint8Array(readFileSync(f)) : new Uint8Array(1024 * 1024); super.set(k, t) } return t } }
test('half a minute in a real street with breakers: they shake, gently, and it costs next to nothing', { skip }, () => {
  const G = new Ground(), json = (f: string) => JSON.parse(readFileSync(W + f, 'utf8')), meta = json('height.json'), b = readFileSync(W + (meta.file ?? 'height.bin')); G.setHeights(meta, new Int16Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) as ArrayBuffer)); G.setDecks(json('decks.json')); G.surf = new Tiles()
  const net = new Net(loadGraph(W + 'roads.json'), SIGNALS); net.setSurface(roadSurface(G)); const s = new TrafficSim(net, new Signals(net), 150, 2), X = 984, Z = -912; marks(s); s.me.x = X; s.me.z = Z; s.world.hour = 18; s.populate(); s.warm(10)
  const sp = new Springs(s.cap, TYPES, G, new Bumps(json('bumps.json'))), born = new Float64Array(s.cap).fill(-1); let ms = 0, n = 0, over = 0, sum = 0, most = 0
  for (let k = 0; k < 60 * 30; k++) {
    s.step(1 / 60); const t0 = performance.now(); sp.begin(1 / 60); for (let i = 0; i < s.cap; i++) if (s.on[i]) { if (born[i] !== s.born[i]) { born[i] = s.born[i]; sp.forget(i) } sp.step(i, s.type[i], s, Math.hypot(s.x[i] - X, s.z[i] - Z), 0); n++ } ms += performance.now() - t0
    for (let i = 0; i < s.cap; i++) if (s.on[i] && s.v[i] > 0.5) { if (sp.lift[i] > 0.01) over++; const t = TYPES[s.type[i]], q = Math.abs(sp.up[i]) + Math.abs(sp.nose[i]) * t.wb / 2; sum += q; most = Math.max(most, q) }
  }
  assert.ok(over > 100, `${over} pictures on a breaker`); assert.ok(sum / n > 0.001, `mean ${sum / n}`); assert.ok(most < 0.12, `most ${most}`); assert.ok(ms / n * 150 < 0.6, `${(ms / n * 150).toFixed(3)} ms for 150 vehicles`)
})
