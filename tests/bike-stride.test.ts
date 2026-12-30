// The player's recorded walk (src/bike/stride.ts): feet that stay where they stand, no jerks when the keys change, kerbs, sideways and backwards, and the bat and
// fists where the blows of onfoot.ts expect them.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { gunzipSync } from 'node:zlib'
import { BLOW, LAND, OnFoot, type FootWorld, type Wish } from '../src/bike/onfoot.ts'
import { ARM, B, LEG, Rig } from '../src/bike/rig.ts'
import { Stride } from '../src/bike/stride.ts'
import { extra } from '../src/people/extra.ts'
import { read } from '../src/people/pack.ts'

const file = (p: string) => readFileSync(new URL('../public/' + p, import.meta.url)), buf = (b: Buffer) => b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength)
const assets: any = { json: async (p: string) => JSON.parse(file(p).toString()), bin: async (p: string) => { const b = file(p); return buf(b[0] === 0x1f && b[1] === 0x8b ? gunzipSync(b) : b) }, image: async () => null }
const pack = extra(await read(assets, 'people')) /* as the game has it */, rest = Float64Array.from(pack.skels[0].rest), TOE = rest[B.toe * 3 + 1], DT = 1 / 60
type Keys = readonly [number, Partial<Wish>]
/** level ground, with a kerb of `up` metres beyond z = -4 */
const world = (up = 0) => ({ ground: { at: (_x: number, z: number) => ({ y: z < -4 ? up : 0, nx: 0, ny: 1, nz: 0, surface: 0, deck: 0 }), surfaceAt: () => 0 }, solids: { data: new Float32Array(0), query: () => ({ n: 0, idx: new Int32Array(0) }) }, movers: { d: new Float32Array(0), n: 0, stride: 12 } }) as unknown as FootWorld
interface Shot { t: number; f: OnFoot; g: Rig; /** a joint in the world */ at(b: number): number[]; carries: number[] }
/** Holds keys for so many seconds each and shows every picture. */
function play(plan: readonly Keys[], each: (s: Shot, part: number) => void, W = world(), own = true, wait = .7) {
  const f = new OnFoot(), g = new Rig(rest.slice()), S = own ? Stride.from(pack, W.ground as any)! : null; f.stride = S; f.start(0, 0, 0, 0); let t = 0
  const at = (b: number) => { const s = Math.sin(f.yaw), c = Math.cos(f.yaw), P = g.P, o = b * 3; return [f.x + P[o] * c - P[o + 2] * s, f.y + P[o + 1], f.z + P[o] * s + P[o + 2] * c] }
  ;[[wait, {}] as Keys, ...plan].forEach(([secs, w], part) => { for (let k = 0; k < Math.round(secs / DT); k++, t += DT) { for (let q = 0; q < 2; q++) f.step(DT / 2, { ahead: 0, right: 0, run: false, lock: false, ...w }, W); f.walk(DT, W); f.pose(g); each({ t, f, g, at, carries: S ? [0, 1].map(s => (S as any).feet.carries(s)) : [1, 1] }, part) } }); return f
}
const far = (a: number[], b: number[]) => Math.hypot(a[0] - b[0], a[2] - b[2])
/** How far feet that carry slide on the road, m for each second of the last part, and the furthest in one picture. */
function slide(plan: readonly Keys[], wait = .7) {
  const old: (number[] | null)[] = [null, null]; let sum = 0, n = 0, most = 0
  play(plan, (s, part) => { for (const k of [0, 1]) { const b = B.toe + k * LEG, p = s.at(b), was = old[k]; if (part === plan.length) { if (!k) n++; if (was && s.carries[k] > .999 && p[1] < TOE + .012 && was[1] < TOE + .012) { const d = far(p, was); sum += d; most = Math.max(most, d) } } old[k] = p } }, world(), true, wait); return [sum / n / DT, most]
}

test('without the recordings there is no such walk, and the worked out one goes on', () => {
  assert.equal(Stride.from(null, world().ground as any), null); assert.equal(Stride.from({ ...pack, skels: [{ ...pack.skels[0], clips: pack.skels[0].clips.slice(0, 3) }] }, world().ground as any), null)
  play([[1, { ahead: 1, run: true }]], s => { for (const v of s.g.P) assert.ok(Number.isFinite(v)) }, world(), false)
})
test('a foot that carries stays where it is, at every speed and in every direction', () => {
  const ways: Record<string, Partial<Wish>> = { slow: { ahead: .5 }, jog: { ahead: 1 }, run: { ahead: 1, run: true }, bend: { ahead: .7, right: .7, run: true }, back: { ahead: -1, lock: true }, 'back, fast': { ahead: -1, lock: true, run: true }, aside: { right: 1, lock: true }, aslant: { ahead: .7, right: -.7, lock: true } }
  for (const [name, w] of Object.entries(ways)) { const [d, most] = slide([[1, w], [2, w]]); console.log(`${name}: ${(d * 100).toFixed(1)} cm a second, ${(most * 1000).toFixed(0)} mm at most in a picture`); assert.ok(d < .06, `${name} ${d}`); assert.ok(most < .03, `${name} ${most}`) }
})
test('he sets off and stops without sliding far, whichever leg is in front', () => {
  for (const run of [false, true]) { let sum = 0; for (let k = 0; k < 8; k++) { const [d] = slide([[1 + k * .05, { ahead: 1, run }], [1, {}]]); sum += d / 8 } console.log(`${run ? 'run' : 'jog'}, then stop: feet slide ${(sum * 100).toFixed(1)} cm`); assert.ok(sum < (run ? .09 : .04), `${sum}`) }
})
test('he takes the recording that suits', () => {
  const doing = (w: Partial<Wish>, secs = 1.5) => { const f = play([[secs, w]], () => {}); return f.stride!.doing }
  assert.equal(doing({}), 'idle'); assert.equal(doing({ ahead: 1 }), 'jog'); assert.equal(doing({ ahead: 1, run: true }), 'run'); assert.equal(doing({ ahead: .5 }), 'walk'); assert.equal(doing({ ahead: -1, lock: true }), 'brisk back'); assert.equal(doing({ ahead: -1, lock: true, run: true }), 'jog back'); assert.equal(doing({ ahead: -1 }), 'jog') // turned round, not backwards
  let other = 0; play([[24, {}]], s => { if (s.f.stride!.doing !== 'idle') other++ }); assert.ok(other > 100, 'who stands for long does not stand like a post')
})
test('nothing jerks when keys change at any moment', () => {
  const keys: Partial<Wish>[] = [{ ahead: 1 }, {}, { ahead: 1, run: true }, { right: 1 }, { ahead: -1 }, { ahead: .5 }, {}]; let seed = 7, worst = 0, what = ''; const r = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  const plan = Array.from({ length: 200 }, () => [.08 + r() * .7, keys[Math.floor(r() * keys.length)]] as Keys), was: Record<number, number[][]> = {}
  // seen from the hips: how far hands, head and knees are from where they would be if they went on as before, m. The recorded run itself comes to .12, the worked out one to .5
  play(plan, s => { const h = s.g.P.slice(0, 3); for (const b of [B.head, B.hand, B.hand + ARM, B.shin, B.shin + LEG]) { const p = [0, 1, 2].map(k => s.g.P[b * 3 + k] - h[k]), w = was[b] ??= []; if (w.length > 1) { const a = Math.hypot(...p.map((v, k) => v - 2 * w[1][k] + w[0][k])); if (a > worst) { worst = a; what = `bone ${b} at ${s.t.toFixed(2)} s, ${s.f.stride!.doing}` } } w.push(p); if (w.length > 2) w.shift() } })
  console.log(`largest jerk ${(worst * 1000).toFixed(0)} mm: ${what}`); assert.ok(worst < .16, `${worst} ${what}`)
})
test('up a kerb: no foot goes into the stone', () => {
  let low = 9; play([[4, { ahead: 1 }]], s => { for (const k of [0, 1]) { const p = s.at(B.toe + k * LEG), floor = p[2] < -4 ? .15 : 0; if (Math.abs(p[2] + 4) < .12) continue; low = Math.min(low, p[1] - TOE - floor) } }, world(.15)); console.log(`lowest ball ${(low * 1000).toFixed(0)} mm`); assert.ok(low > -.03, `${low}`)
})
test('blows land where they did: hands and bat are worked out while he fights', () => {
  for (const [bat, blow] of [[true, BLOW], [false, LAND]] as const) {
    const at = [true, false].map(own => { const W = world(), f = new OnFoot(), g = new Rig(rest.slice()); if (own) f.stride = Stride.from(pack, W.ground as any); f.start(0, 0, 0, 0); if (bat) f.draw(); const go = (secs: number, w: Partial<Wish> = {}) => { for (let t = 0; t < secs - 1e-6; t += DT) { for (let q = 0; q < 2; q++) f.step(DT / 2, { ahead: 0, right: 0, run: false, lock: false, ...w }, W); f.walk(DT, W); f.pose(g) } }; go(1); f.hit(); go(blow); const h = (bat ? B.hand + ARM : B.hand) * 3; return [g.P[h], g.P[h + 1], g.P[h + 2]] })
    assert.ok(Math.hypot(at[0][0] - at[1][0], at[0][1] - at[1][1], at[0][2] - at[1][2]) < .03, `${bat ? 'bat' : 'fist'}: ${at[0]} against ${at[1]}`)
  }
})
