// Namaste and the sway of the head (src/people/local.ts), who uses them (sim.ts), and how walkers lean when they set off and stop.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import { read, type ClipInfo, type PackData, type SkelInfo } from '../src/people/pack.ts'
import { extra, pose, sole, unpack } from '../src/people/extra.ts'
import { rot } from '../src/people/standin.ts'
import { leant } from '../src/people/life.ts'
import { ACT, CLIP, Crowd, GEAR, ST } from '../src/people/sim.ts'
import { ROLE } from '../src/people/day.ts'
import { rider, run, town } from './people-town.ts'
const opt = { skip: !existsSync('public/assets/people/people.json') }, DEG = 180 / Math.PI
const A: any = { json: async (p: string) => JSON.parse(readFileSync('public/' + p, 'utf8')), bin: async (p: string) => { const b = gunzipSync(readFileSync('public/' + p)); return b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) }, image: async () => null }
let P: PackData; const get = async () => P ??= extra(await read(A, 'people')), clip = (s: SkelInfo, n: string) => s.clips.find(c => c.name === n)!, all = (p: PackData, s: SkelInfo, c: ClipInfo) => Array.from({ length: c.n }, (_, k) => pose(s, unpack(p, s, c.row0 + k)))
const far = (a: ArrayLike<number>, b: ArrayLike<number>) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2])

test('a namaste: palms together in front of the chest, fingers up, a small bow, and the hands down again', opt, async () => {
  const p = await get(); for (const s of p.skels) {
    const c = clip(s, 'namaste'), F = all(p, s, c), k = s.height / 1.7, together = F.map((f, i) => far(f.at[11], f.at[18]) < .06 * k ? i : -1).filter(i => i >= 0); assert.ok(together.length > .45 * 30 && together.length < 1.4 * 30, `${s.name}: together for ${together.length} pictures`)
    for (const i of together) { const { at, g } = F[i]; for (const h of [11, 18]) { assert.ok(at[h][1] > at[h - 2][1] && at[h][1] < at[4][1], `${s.name}: wrists between elbow and neck`); assert.ok(at[h][2] < at[3][2] - .1 * k, 'in front of the chest'); const a = [0, 1, 2].map(q => s.rest[(h + 1) * 3 + q] - s.rest[h * 3 + q]), l = Math.hypot(...a), up = rot(g[h], a as [number, number, number]); assert.ok(up[1] / l > .85, `${s.name}: fingers point up, ${(up[1] / l).toFixed(2)}`) } }
    for (const f of [F[0], F[c.n - 1]]) for (const h of [11, 18]) assert.ok(f.at[h][1] < f.at[7][1] - .3 * k, `${s.name}: hands down at both ends`)
    const nod = F.map(f => Math.asin(-rot(f.g[5], [0, 0, -1])[1]) * DEG), low = Math.max(...nod) - nod[0]; assert.ok(low > 12 && low < 30, `${s.name}: the head bows by ${low.toFixed(0)} degrees`)
    for (let i = 1; i < c.n; i++) for (const h of [11, 18]) assert.ok(far(F[i].at[h], F[i - 1].at[h]) < .09 * k, `${s.name}: the hands do not jump`)
  }
})
test('a sway of the head goes to both sides several times, and only the head moves', opt, async () => {
  const p = await get(); for (const s of p.skels) {
    const c = clip(s, 'wobble'), idle = clip(s, 'idle'), F = all(p, s, c), I = Array.from({ length: c.n }, (_, k) => pose(s, unpack(p, s, idle.row0 + k % idle.n))), roll = F.map((f, k) => (Math.asin(rot(f.g[5], [1, 0, 0])[1]) - Math.asin(rot(I[k].g[5], [1, 0, 0])[1])) * DEG)
    assert.ok(Math.max(...roll) > 8 && Math.min(...roll) < -8 && Math.max(...roll.map(Math.abs)) < 14, `${s.name}: from ${Math.min(...roll).toFixed(0)} to ${Math.max(...roll).toFixed(0)} degrees`); let turns = 0, last = 0; for (const r of roll) if (Math.abs(r) > 2 && Math.sign(r) !== last) { last = Math.sign(r); turns++ } assert.ok(turns >= 4 && turns <= 7, `${turns} sides`)
    F.forEach((f, k) => { for (const b of [3, 11, 18, 22, 26]) assert.ok(far(f.at[b], I[k].at[b]) < .004, `${s.name}: bone ${b} stays`) }); assert.ok(Math.abs(roll[0]) < .5 && Math.abs(roll[c.n - 1]) < .5)
  }
})
test('both keep the feet where they are', opt, async () => {
  const p = await get(); for (const s of p.skels) for (const n of ['namaste', 'wobble']) { const F = all(p, s, clip(s, n)); for (const f of F) { const low = Math.min(sole(s, f.at, 0), sole(s, f.at, 1)); assert.ok(low > -.02 && low < .03, `${s.name} ${n}: ${(low * 100).toFixed(1)} cm`); for (const t of [23, 27]) assert.ok(Math.hypot(f.at[t][0] - F[0].at[t][0], f.at[t][2] - F[0].at[t][2]) < .03) } }
})

const crowd = (seed: number) => new Crowd(town(), { max: 160, radius: 135, seed }) as any
test('the old are greeted with a namaste, the young wave, and whoever carries something uses the head', () => {
  const n = { old: [0, 0], young: [0, 0], other: [0, 0] }; for (const seed of [1, 2, 3, 4]) { const c = crowd(seed); run(c, rider(200, 215), 10, 17); const on = [...Array(c.max).keys()].filter(i => c.st[i] && !(c.gear[i] & (GEAR.CUP | GEAR.PHONE | GEAR.CRATE | GEAR.BROOM | GEAR.UMBRELLA | GEAR.BAG)))
    for (const i of on) for (const j of on) { if (i === j) continue; const h = c.hello(i, j); assert.equal(h, c.hello(i, j), 'the same each time'); assert.ok(h === CLIP.NAMASTE || h === CLIP.WAVE); const k = c.role[j] === ROLE.ELDER ? n.old : c.role[i] === ROLE.ELDER ? null : c.role[i] === ROLE.STUDENT ? n.young : c.child[i] ? null : n.other; if (k) { k[0]++; if (h === CLIP.NAMASTE) k[1]++ } }
    const i = on[0]; c.gear[i] |= GEAR.BAG; assert.equal(c.hello(i, on[1]), CLIP.WOBBLE) }
  const share = (k: number[]) => k[1] / k[0]; assert.ok(share(n.old) > .7 && share(n.young) < .15 && share(n.other) > .2 && share(n.other) < .42, `${share(n.old).toFixed(2)} ${share(n.young).toFixed(2)} ${share(n.other).toFixed(2)}`)
})
test('two who meet greet once, and say goodbye in the same way', () => {
  let met = 0; for (const seed of [1, 2, 3, 4, 5, 6]) { const c = crowd(seed), pairs = new Map<number, { t: number; clips: number[] }>(); run(c, rider(200, 215), 100, 17, 0, () => { for (let i = 0; i < c.max; i++) { if (c.st[i] !== ST.AT || c.act[i] !== ACT.GREET || c.mate[i] < 0) { pairs.delete(i); continue } let q = pairs.get(i); if (!q) { pairs.set(i, q = { t: c.t[i], clips: [] }); met++; assert.ok(q.t > 2) } if (q.clips.at(-1) !== c.ca[i]) q.clips.push(c.ca[i]); const g = q.clips.filter(a => a === CLIP.NAMASTE || a === CLIP.WAVE); assert.ok(g.length <= 2 && new Set(g).size <= 1, `${q.clips}`) } }) }
  assert.ok(met >= 8, `${met} met`)
})
test('yes is a sway of the head more often than a nod', () => {
  let sway = 0, nod = 0; for (const seed of [1, 2, 3]) { const c = crowd(seed), was = new Int16Array(c.max).fill(-1); run(c, rider(200, 215), 80, 17, 0, () => { for (let i = 0; i < c.max; i++) { const a = c.st[i] ? c.ca[i] : -1; if (a !== was[i]) { was[i] = a; if (a === CLIP.WOBBLE) sway++; if (a === CLIP.NOD) nod++ } } }) } assert.ok(sway > 15 && nod > 5 && sway > nod, `${sway} and ${nod}`)
})
test('who sets off leans forward, who brakes leans back, who walks on or stands is upright', () => {
  const start: number[] = [], walk: number[] = [], stand: number[] = []; let back = 0, stops = 0
  for (const seed of [1, 2, 3]) { const c = crowd(seed), still = new Float32Array(c.max), even = new Float32Array(c.max), go = new Float32Array(c.max), top = new Float32Array(c.max), low = new Float32Array(c.max), id = new Int32Array(c.max)
    run(c, rider(200, 215), 90, 17, 0, () => { for (let i = 0; i < c.max; i++) {
      if (!c.st[i] || id[i] !== c.serial[i] || c.pd[i] > 55 || c.st[i] === ST.FALL || c.st[i] === ST.DODGE) { id[i] = c.serial[i]; still[i] = even[i] = go[i] = 0; continue } const v = Math.hypot(c.vx[i], c.vz[i]), L = c.lean[i] * DEG; assert.ok(L > -10 && L < 16, `${L.toFixed(1)}`)
      if (v < .03) { if (even[i] > 1) { stops++; if (low[i] < -1.5) back++ } still[i] += 1 / 60; even[i] = 0; if (still[i] > 1.2) stand.push(Math.abs(L)) } if (v > .9) { if (still[i] > .6) go[i] = 1e-3; still[i] = 0; even[i] += 1 / 60; if (even[i] > 2) walk.push(L); low[i] = 0 } else low[i] = Math.min(low[i], L)
      top[i] = v < .03 ? 0 : Math.max(top[i], L); if (go[i]) { start.push(top[i]); go[i] = 0 } } }) }
  const q = (l: number[], p: number) => l.sort((a, b) => a - b)[Math.floor(p * (l.length - 1))]; assert.ok(start.length > 20, `${start.length} starts`); assert.ok(q(start, .5) > 4 && q(start, .5) < 11, `a start: ${q(start, .5).toFixed(1)} degrees`)
  assert.ok(stops > 20 && back / stops > .6, `${back} of ${stops} lean back`); assert.ok(Math.abs(q(walk, .5)) < .5 && q(walk, .95) < 3, `walking ${q(walk, .5).toFixed(1)}, ${q(walk, .95).toFixed(1)}`); assert.ok(q(stand, .98) < .5, `standing ${q(stand, .98).toFixed(2)}`)
})
test('hurt and lean travel in one number', () => {
  for (const hurt of [0, .3, 1]) for (const lean of [0, .12, -.1, .4]) { const v = Math.fround(leant(hurt, lean)); assert.ok(Math.abs(v % 1 - Math.min(hurt, .999)) < 1e-3); assert.ok(Math.abs((v > 1 ? (Math.floor(v) - 512) / 2000 : 0) - Math.min(.25, lean)) < 6e-4) } assert.equal(leant(0, 0), 0)
})
