// Gestures (src/people/gestures.ts): recorded once, lent to all bodies, laid over a walk. Skipped when public/assets/people is missing.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import { read, type ClipInfo, type PackData, type SkelInfo } from '../src/people/pack.ts'
import { extra, pose, sole, unpack } from '../src/people/extra.ts'
import { LENT } from '../src/people/gestures.ts'
import { hems } from '../src/people/hem.ts'
import { rot } from '../src/people/standin.ts'
import { turned } from '../src/people/life.ts'
const opt = { skip: !existsSync('public/assets/people/people.json') }
const A: any = { json: async (p: string) => JSON.parse(readFileSync('public/' + p, 'utf8')), bin: async (p: string) => { const b = gunzipSync(readFileSync('public/' + p)); return b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) }, image: async () => null }
let P: PackData; const get = async () => P ??= extra(await read(A, 'people')), clip = (s: SkelInfo, n: string) => s.clips.find(c => c.name === n)!, at = (p: PackData, s: SkelInfo, c: ClipInfo, k: number) => pose(s, unpack(p, s, c.row0 + k)).at
const HAND = [11, 18], ONCE = LENT.filter(n => n !== 'hips'), grown = (p: PackData) => p.skels.slice(0, 2), far = (a: ArrayLike<number>, b: ArrayLike<number>) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2])
test('everybody has every gesture, and each one ends as it began, hands down', opt, async () => {
  const p = await get(); for (const s of p.skels) for (const n of [...ONCE, 'there_r']) {
    const c = clip(s, n); assert.ok(c, `${s.name} ${n}`); assert.ok(!c.loop && c.dur > .8 && c.dur < 7.5, `${s.name} ${n} takes ${c.dur.toFixed(1)} s`); const a = at(p, s, c, 0), b = at(p, s, c, c.n - 1)
    for (const h of HAND) { assert.ok(a[h][1] < a[7][1] - .3 && b[h][1] < b[7][1] - .3, `${s.name} ${n}: a hand is still up`); assert.ok(far(a[h], b[h]) < (n === 'pick' ? .2 : .16), `${s.name} ${n}: hand ${h} ends ${(far(a[h], b[h]) * 100).toFixed(0)} cm from where it began`) }
  }
})
test('who gestures keeps the feet on the ground', opt, async () => {
  const p = await get(); for (const s of p.skels) for (const n of [...ONCE, 'there_r', 'hips']) { const c = clip(s, n), a = at(p, s, c, 0); let low = 9, high = -9, slide = 0
    for (let k = 0; k < c.n; k++) { const q = at(p, s, c, k), g = Math.min(sole(s, q, 0), sole(s, q, 1)); low = Math.min(low, g); high = Math.max(high, g); if (n !== 'pick') for (const t of [23, 27]) slide = Math.max(slide, Math.hypot(q[t][0] - a[t][0], q[t][2] - a[t][2])) }
    assert.ok(low > -.025 && high < .035, `${s.name} ${n}: the soles are between ${(low * 100).toFixed(1)} and ${(high * 100).toFixed(1)} cm`); assert.ok(slide < (n === 'ask' ? .19 /* a small step towards the other */ : .07), `${s.name} ${n}: a foot slides ${(slide * 100).toFixed(1)} cm`) }
})
test('a gesture shows what it is meant to', opt, async () => {
  const p = await get(), all = (s: SkelInfo, n: string, f: (q: ReturnType<typeof at>) => number) => Array.from({ length: clip(s, n).n }, (_, k) => f(at(p, s, clip(s, n), k)))
  for (const s of grown(p)) { const tall = s.rest[5 * 3 + 1]
    const L = all(s, 'there', q => q[11][0] - q[0][0]), R = all(s, 'there_r', q => q[18][0] - q[0][0]); assert.ok(Math.max(...L.map(Math.abs)) > .25, 'points far out'); L.forEach((v, k) => assert.ok(Math.abs(v + R[k]) < .03, `${s.name}: the other side is the mirror image, frame ${k}: ${v.toFixed(2)} and ${R[k].toFixed(2)}`))
    assert.ok(Math.min(...all(s, 'pick', q => Math.min(q[11][1], q[18][1]))) < .32 * tall / 1.55, `${s.name}: the hand reaches the ground`)
    assert.ok(Math.max(...all(s, 'watch', q => q[11][1])) - at(p, s, clip(s, 'watch'), 0)[11][1] > .3, `${s.name}: lifts the watch`); assert.ok(Math.max(...all(s, 'yawn', q => Math.max(q[11][1], q[18][1]) - q[4][1])) > -.02, `${s.name}: hand before the mouth`) }
})
test('talking on the way changes the arms, not the feet, and begins and ends as the plain walk', opt, async () => {
  const p = await get(); for (const s of p.skels) for (const n of ['walk_tell', 'walk_ask']) { const c = clip(s, n), w = clip(s, s.name === 'f' ? 'walk_f' : 'walk') ?? clip(s, 'walk'), laps = c.n / w.n; assert.ok(Number.isInteger(laps) && laps >= 3 && c.loop, `${s.name} ${n}: ${laps} rounds`); assert.ok(Math.abs(c.speed - w.speed) < 1e-6); let arms = 0
    for (let k = 0; k < c.n; k++) { const a = at(p, s, c, k), b = at(p, s, w, k % w.n); for (const t of [22, 23, 26, 27]) assert.ok(far(a[t], b[t]) < .004, `${s.name} ${n} frame ${k}: a foot is elsewhere`); const d = Math.max(...HAND.map(h => far(a[h], b[h]))); arms = Math.max(arms, d); if (k < w.n || k === c.n - 1) assert.ok(d < .03, `${s.name} ${n} frame ${k}: ${(d * 100).toFixed(0)} cm`) }
    assert.ok(arms > .2, `${s.name} ${n}: one sees nothing`) }
})
test('chest and eyes travel in front of the point of the seed and leave the seed alone', () => {
  const chest = (v: number) => { const c = Math.floor(Math.floor(v) / 16); return c > .5 ? (c - 256) / 250 * 1.2 : 0 }, eyes = (v: number) => { const c = Math.floor(v); return c > .5 ? (c - Math.floor(c / 16) * 16 - 8) / 7 : 0 } // the same sums as in the shader
  for (const seed of [0, .123, .5, .999]) for (let a = -1.4; a <= 1.4; a += .07) for (let e = -1.2; e <= 1.2; e += .1) { const v = Math.fround(seed + turned(a, e)), A = Math.max(-1.2, Math.min(1.2, a)), E = Math.max(-1, Math.min(1, e)); assert.ok(Math.abs(v - Math.floor(v) - seed) < 6e-4, `seed ${seed} became ${v - Math.floor(v)}`); assert.ok(Math.abs(chest(v) - A) < .0031, `chest ${a.toFixed(2)} became ${chest(v).toFixed(3)}`); assert.ok(Math.abs(eyes(v) - E) < .073, `eyes ${e.toFixed(1)} became ${eyes(v).toFixed(2)}`) }
  assert.equal(turned(0, 0), 0); assert.equal(turned(.001, .01), 0)
})
test('cloth hangs round the legs as in the baked clips', opt, async () => {
  const p = await get(), s = p.skels[0]; let worst = 0, all = 0, n = 0; for (const name of ['shrug', 'tell', 'vast', 'there', 'watch']) { const c = clip(s, name), L = Array.from({ length: c.n }, (_, k) => unpack(p, s, c.row0 + k)), baked = L.map(f => pose(s, f)), made = L.map(f => ({ local: [...f.local], hip: f.hip })); hems(s, made, c.n / c.dur)
    made.forEach((f, k) => { const m = pose(s, f); for (let b = 28; b < 32; b++) { const v = far(m.at[b], baked[k].at[b]); worst = Math.max(worst, v); all += v; n++ } }) }
  assert.ok(all / n < .012 && worst < .05, `a panel is ${(all / n * 1000).toFixed(0)} mm off on average, ${(worst * 100).toFixed(1)} cm at worst`)
  for (const q of p.skels) for (const name of ['tell', 'vast', 'there_r', 'walk_tell']) { const c = clip(q, name); for (let k = 0; k < c.n; k++) { const { g, at } = pose(q, unpack(p, q, c.row0 + k)), knee = Math.min(at[21][2], at[25][2]), front = at[28], j = [0, q.rest[64] - q.rest[1], q.rest[65] - .1 - q.rest[2]], r = rot(g[28], j as any); assert.ok(front[2] + r[2] < knee - .02, `${q.name} ${name} frame ${k}: the knee is ${((front[2] + r[2] - knee) * 100).toFixed(0)} cm through the cloth`) } }
})
