// Feet stand on the ground where it is not level (src/people/feet.ts), with the real skeletons and clips. Skipped when public/assets/people is missing.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import { read, type PackData } from '../src/people/pack.ts'
import { extra, pose, unpack } from '../src/people/extra.ts'
import { Feet, WIDE, pack, tread } from '../src/people/feet.ts'
import { SURF, SURFACES } from '../src/core/surfaces.ts'
const opt = { skip: !existsSync('public/assets/people/people.json') }, DT = 1 / 60
const A: any = { json: async (p: string) => JSON.parse(readFileSync('public/' + p, 'utf8')), bin: async (p: string) => { const b = gunzipSync(readFileSync('public/' + p)); return b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) }, image: async () => null }
let P: PackData; const get = async () => P ??= extra(await read(A, 'people'))
type Height = (x: number, z: number) => number
/** Ground like that of the game: height as it is, tilt without kerbs. */
const land = (h: Height, base: Height = h) => (x: number, z: number) => { const dx = base(x + .5, z) - base(x - .5, z), dz = base(x, z + .5) - base(x, z - .5), n = 1 / Math.hypot(dx, 1, dz); return { y: h(x, z), nx: -dx * n, ny: n, nz: -dz * n } }
const rot = (q: ArrayLike<number>, o: number, v: number[]) => { const [x, y, z, w] = [q[o], q[o + 1], q[o + 2], q[o + 3]], a = 2 * (y * v[2] - z * v[1]), b = 2 * (z * v[0] - x * v[2]), c = 2 * (x * v[1] - y * v[0]); return [v[0] + w * a + y * c - z * b, v[1] + w * b + z * a - x * c, v[2] + w * c + x * b - y * a] }
/** One walker over some ground: moves and plays the clip as sim.ts does, and gives the places of the joints 20 to 27 as the shader draws them, in the world. */
class Walker {
  c = { x: [0], y: [0], z: [0], h: [0], vx: [0], vz: [0], serial: [1] }; F: Feet; phase = 0; p: PackData; sk; clip; size: number; h: Height; calls = 0; mark = 0; J: number[][] = []; /** without feet.ts */ J0: number[][] = []; /** middle of the sole at its heel and its ball */ soles: number[][][] = []; /** and how high the clip has the lower of them over a level floor */ own = [0, 0]; stand = [true, true]
  constructor(p: PackData, skel: number, clip: string, h: Height, base?: Height, o: { size?: number; x?: number; z?: number; heading?: number; v?: number; phase?: number } = {}) {
    this.p = p; this.sk = p.skels[skel]; this.clip = this.sk.clips.find(k => k.name === clip)!; this.size = o.size ?? 1; this.h = h; const g = land(h, base); this.F = new Feet(p, 1, (x, z) => { this.calls++; return g(x, z) }); const c = this.c, v = o.v ?? this.clip.speed * this.size
    c.x[0] = o.x ?? 0; c.z[0] = o.z ?? 0; c.h[0] = o.heading ?? 0; c.vx[0] = Math.sin(c.h[0]) * v; c.vz[0] = -Math.cos(c.h[0]) * v; c.y[0] = h(c.x[0], c.z[0]); this.phase = o.phase ?? 0
  }
  step(dt = DT, want = 1) {
    const { c, clip, sk, size, F } = this, v = Math.hypot(c.vx[0], c.vz[0]); c.x[0] += c.vx[0] * dt; c.z[0] += c.vz[0] * dt; c.y[0] += (this.h(c.x[0], c.z[0]) - c.y[0]) * Math.min(1, dt * 14); this.phase = (this.phase + (clip.speed > 0 ? dt * v / (clip.speed * size * clip.dur) : dt / clip.dur)) % 1
    const f = this.phase * clip.n, r = sk.row0 + clip.row0 + f; F.begin(); this.mark = F.step(0, c, sk, clip, clip, this.phase, this.phase, r, r, 1, size, want, dt)
    const k = Math.floor(f), a = pose(sk, unpack(this.p, sk, clip.row0 + k)), b = pose(sk, unpack(this.p, sk, clip.row0 + k + 1)), C = Math.cos(c.h[0]), S = Math.sin(c.h[0]), world = (v: number[], y: number) => [v[0] * C - v[2] * S + c.x[0], v[1] + y, v[0] * S + v[2] * C + c.z[0]], D = F.data, o = (this.mark - 1) * WIDE * 4
    const fix = (n: number, v: number[]) => { if (!this.mark) return v; const q = o + n * 8, r = rot(D, q, v); return [r[0] + D[q + 4], r[1] + D[q + 5], r[2] + D[q + 6]] }, at = (n: number, q: any[] = a.at, w: any[] = b.at) => [0, 1, 2].map(e => (q[20 + n][e] * (1 - f + k) + w[20 + n][e] * (f - k)) * size)
    this.J = []; this.J0 = []; for (let n = 0; n < 8; n++) { this.J.push(world(fix(n, at(n)), F.y)); this.J0.push(world(at(n), c.y[0])) }
    this.soles = [0, 1].map(s => [22, 23].map(j => { const l = s * 4, R = sk.rest, m = [0, 1, 2].map(e => (R[(j + l) * 3 + e] - R[(22 + l) * 3 + e]) * (e === 1 ? 0 : 1)); m[1] = -R[(22 + l) * 3 + 1]; const p0 = a.at[22 + l], g = rot(a.g[22 + l], 0, m); const e0 = [0, 1, 2].map(e => (p0[e] + g[e]) * size); this.own[s] = j === 22 ? e0[1] : Math.min(this.own[s], e0[1]); return world(fix(2 + l, e0), F.y) }))
    const g = F.gait(sk, clip); this.stand = [0, 1].map(s => !g || g.wait[s * g.n + k] === 0)
  }
}
const long = (a: number[], b: number[]) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2])
/** Legs whole? Same length of bones, knee in front of the straight line from hip to ankle. */
function whole(w: Walker, tag: string) {
  for (const s of [0, 4]) for (const n of [0, 1]) assert.ok(Math.abs(long(w.J[s + n], w.J[s + n + 1]) - long(w.J0[s + n], w.J0[s + n + 1])) < .004, `${tag}: bone ${20 + s + n} changes its length`)
  const h = w.c.h[0], f = [Math.sin(h), -Math.cos(h)]; for (const s of [0, 4]) { const [a, k, e] = w.J.slice(s, s + 3), t = (a[1] - k[1]) / (a[1] - e[1]), d = (k[0] - a[0] - (e[0] - a[0]) * t) * f[0] + (k[2] - a[2] - (e[2] - a[2]) * t) * f[1]; assert.ok(d > -.03, `${tag}: knee ${s ? 'right' : 'left'} bends ${(-d * 100).toFixed(1)} cm backwards`) }
}
/** How far foot s is off the height the clip gives it over the ground: with and without feet.ts. */
const foot = (w: Walker, s: number) => { const g = w.soles[s].map(q => q[1] - w.h(q[0], q[2])); return Math.min(...g) - w.own[s] }
const plain = (w: Walker, s: number) => { const l = s * 4, m = [w.J0[2 + l], w.J0[3 + l]], R = w.sk.rest; return Math.min(...m.map((q, k) => q[1] - R[(22 + l + k) * 3 + 1] * w.size - w.h(q[0], q[2]))) - Math.min(w.J0[2 + l][1] - R[(22 + l) * 3 + 1] * w.size, w.J0[3 + l][1] - R[(23 + l) * 3 + 1] * w.size) + w.c.y[0] }

test('on level ground nothing is touched', opt, async () => {
  const p = await get(); for (const skel of [0, 1]) for (const clip of ['idle', 'walk_f', 'run', 'talk', 'phone_walk', 'help']) { const w = new Walker(p, skel, clip, () => 3.2); w.c.y[0] = 3.2; for (let t = 0; t < 2; t += DT) { w.step(); assert.equal(w.mark, 0, `${clip} is corrected`); assert.ok(Math.abs(w.F.y - 3.2) < .0031) } assert.ok(w.calls < (clip === 'run' ? 400 : 160), `${clip}: the ground is asked for ${w.calls} times in two seconds`) }
})
test('uphill, downhill and across a slope both feet are on the ground', opt, async () => {
  const p = await get(); for (const skel of [0, 1]) for (const clip of ['idle', 'talk', 'walk', 'walk_f', 'stroll', 'brisk']) for (const slope of [.06, .12, .25]) for (const heading of [0, Math.PI, Math.PI / 2, .7]) { let where = ''
    const w = new Walker(p, skel, clip, (_, z) => -z * slope, undefined, { heading, size: .97 }), tag = `${w.sk.name} ${clip} ${slope * 100} % heading ${heading.toFixed(1)}`; let off = 0, was = 0, deep = 0, last = 0, jerk = 0
    for (let k = 0; k < 300; k++) { w.step(); whole(w, tag); if (k < 30) { last = w.F.y; continue } for (const s of [0, 1]) if (w.stand[s]) { if (Math.abs(foot(w, s)) > off) where = `foot ${s} at ${w.phase.toFixed(2)}`; off = Math.max(off, Math.abs(foot(w, s))); was = Math.max(was, Math.abs(plain(w, s))) } else deep = Math.max(deep, -foot(w, s)); jerk = Math.max(jerk, Math.abs(w.F.y - last) / DT); last = w.F.y }
    if (skel === 0 && slope === .12 && heading !== .7) console.log(`${tag}: foot off the ground ${(was * 100).toFixed(1)} cm before, ${(off * 100).toFixed(1)} cm now (${where}), ${(deep * 100).toFixed(1)} cm deep in the air, body up to ${jerk.toFixed(2)} m/s`)
    assert.ok(w.mark, tag + ': not corrected'); assert.ok(off < .025, `${tag}: ${(off * 100).toFixed(1)} cm off`); assert.ok(deep < .02, `${tag}: ${(deep * 100).toFixed(1)} cm in the ground`)
  }
})
/** Over an edge of 17 cm, the raise of a footpath (core/surfaces.ts), at `turn` to the way; `cell`: as jagged as the raster of the game, 0.25 m. */
const kerb = (up: boolean, turn = 0, cell = 0): Height => (x, z) => { if (cell) { x = (Math.floor(x / cell) + .5) * cell; z = (Math.floor(z / cell) + .5) * cell } return (-z * Math.cos(turn) + x * Math.sin(turn) > 3) === up ? .17 : 0 }
test('up and down a kerb: the foot goes over the edge, the body does not jump', opt, async () => {
  let all = 0, foul = 0, loose = 0; const p = await get(); for (const up of [true, false]) for (const [skel, clip] of [[0, 'walk'], [0, 'brisk'], [0, 'stroll'], [1, 'walk_f'], [1, 'brisk'], [1, 'phone_walk']] as const) for (const [turn, cell] of [[0, 0], [.6, 0], [.6, .25]]) for (let a = 0; a < 10; a++) {
    const h = kerb(up, turn, cell), w = new Walker(p, skel, clip, h, () => 0, { z: a * .08, size: .97 }), tag = `${w.sk.name} ${clip} ${up ? 'up' : 'down'} turned ${turn} cell ${cell} start ${a}`; let fast = 0, before = 0, deep = 0, off = 0, last = 0, y0 = 0; const held = [0, 0]
    for (let k = 0; -w.c.z[0] < 5; k++) {
      w.step(); whole(w, tag); if (k > 20) { fast = Math.max(fast, Math.abs(w.F.y - last) / DT); before = Math.max(before, Math.abs(w.c.y[0] - y0) / DT) } last = w.F.y; y0 = w.c.y[0]
      for (const s of [0, 1]) { held[s] = w.stand[s] ? held[s] + 1 : 0; const ball = w.soles[s][1], d = ball[1] - h(ball[0], ball[2]); if (d < -.05) foul++; if (!cell && !w.stand[s]) deep = Math.max(deep, -d); const f = w.soles[s], T = [-.5, 0, .5, 1, 1.5].map(t => h(f[0][0] + (f[1][0] - f[0][0]) * t, f[0][2] + (f[1][2] - f[0][2]) * t)), one = T.every(t => t === T[0]) /* from heel to toe */; if (held[s] > 6 && one) { const e = Math.abs(foot(w, s)); all++; if (e > .04) loose++; else off = Math.max(off, e) } }
    }
    if (!a && !turn) console.log(`${tag}: body at most ${before.toFixed(2)} m/s before, ${fast.toFixed(2)} now; standing foot ${(off * 100).toFixed(1)} cm off, ball of the foot ${(deep * 100).toFixed(1)} cm in the kerb`)
    assert.ok(fast < 1.3 && fast < before * .6, `${tag}: body ${fast.toFixed(2)} m/s, before ${before.toFixed(2)}`); assert.ok(Math.abs(w.F.y - (up ? .17 : 0)) < .03, `${tag}: stays at ${w.F.y.toFixed(3)}`)
  }
  // Two recorded walks slide back by 12 cm where their end meets their beginning; there a foot now and then ends up on the wrong side of the edge.
  console.log(`of ${all} pictures of a standing foot ${loose} are more than 4 cm off, in ${foul} its ball is in the kerb`); assert.ok(loose < all * .005 && foul < all * .005, `${loose} and ${foul} of ${all}`)
})
test('one foot on the kerb, one on the road', opt, async () => {
  const p = await get(); for (const skel of [0, 1]) for (const clip of ['idle', 'talk', 'phone', 'guard']) for (const left of [true, false]) {
    const w = new Walker(p, skel, clip, x => x < 0 === left ? .17 : 0, () => 0), tag = `${w.sk.name} ${clip} ${left ? 'left' : 'right'} foot up`; for (let k = 0; k < 120; k++) { w.step(); whole(w, tag); for (const s of [0, 1]) assert.ok(Math.abs(foot(w, s)) < .012, `${tag}: foot ${s} is ${(foot(w, s) * 100).toFixed(1)} cm off`) }
    const bend = [0, 4].map(s => long(w.J[s], w.J[s + 2]) / (long(w.J[s], w.J[s + 1]) + long(w.J[s + 1], w.J[s + 2]))); assert.ok(bend[left ? 0 : 1] < bend[left ? 1 : 0] - .03, `${tag}: the upper knee is not the bent one, ${bend.map(b => b.toFixed(3))}`)
  }
})
test('a wall, a drop and the edge of a bridge are no steps', opt, async () => {
  const p = await get(); for (const d of [-6, -.8, .9, 5]) { const w = new Walker(p, 0, 'idle', x => x > 0 ? d : 0, () => 0, { x: -.02 }); w.c.y[0] = 0; for (let k = 0; k < 40; k++) { w.step(); w.c.y[0] = 0 } assert.ok(Math.abs(w.F.y) < .01, `${d} m beside a foot moves the body to ${w.F.y.toFixed(2)}`) }
})
test('nobody pops: it comes and goes little by little, and not at all for those who sit or fall', opt, async () => {
  const p = await get(), w = new Walker(p, 0, 'idle', (x, z) => -z * .2); w.step(); let last = w.F.y; assert.ok(w.mark, 'whoever comes into view stands right at once'); let y: number[][] = w.J, jump = 0
  for (let k = 0; k < 60; k++) { w.step(DT, k < 30 ? 0 : 1); jump = Math.max(jump, ...w.J.map((q, n) => long(q, y[n]))); y = w.J; last = w.F.y } assert.ok(last === last && jump < .012, `a joint jumps ${(jump * 100).toFixed(1)} cm`); const v = new Walker(p, 0, 'idle', (x, z) => -z * .2); v.step(DT, 0); assert.equal(v.mark, 0); assert.equal(v.F.y, v.c.y[0])
})
test('more people than there are rows: the others are drawn as before', opt, async () => {
  const p = await get(), n = 120, a = () => new Array(n).fill(0), c = { x: a(), y: a(), z: a(), h: a(), vx: a(), vz: a(), serial: a() }, sk = p.skels[0], k = sk.clips.find(q => q.name === 'idle')!, F = new Feet(p, n, (x, z) => ({ y: x * .2, nx: -.196, ny: .98, nz: 0 })), r = sk.row0 + k.row0
  F.begin(); const marks = Array.from({ length: n }, (_, i) => F.step(i, c, sk, k, k, 0, 0, r, r, 1, 1, 1, DT)); assert.deepEqual(marks.filter(m => m), Array.from({ length: 96 }, (_, i) => i + 1)); assert.equal(marks[100], 0)
  const f = new Float32Array([pack(96, -.137), pack(0, .3)]); assert.equal(Math.floor(f[0]), 96); assert.ok(Math.abs(f[0] % 1 - .5 + .137) < 1e-4); assert.equal(f[1], 0)
})
test('the edge of a kerb runs straight, not in squares of 25 cm', () => {
  const FOOTPATH = SURF.footpath, ROAD = SURF.asphalt; for (const turn of [0, .3, .6, .785, 1.2]) for (const kind of ['kerb', 'island', 'hole', 'bridge']) {
    const C = Math.cos(turn), S = Math.sin(turn), over = (x: number, z: number) => x * C + z * S - .07, id = (x: number, z: number) => { const d = over(x, z); return kind === 'hole' && d < -.2 ? SURF.hole : d > 0 && (kind !== 'island' || d < .5) ? FOOTPATH : ROAD }
    const surfaceAt = (x: number, z: number) => id((Math.floor(x * 4) + .5) / 4, (Math.floor(z * 4) + .5) / 4), g = { surfaceAt, at: (x: number, z: number) => { const s = surfaceAt(x, z); return { y: 100 + (kind === 'bridge' ? 0 : SURFACES[s].raise), nx: 0, ny: 1, nz: 0, surface: s, deck: kind === 'bridge' ? 3 : -1 } } }, f = tread(g)
    let off = 0, was = 0, high = 0; for (let k = 0; k < 4000; k++) { const x = (k * .618 % 1) * 6 - 3, z = (k * .414 % 1) * 6 - 3, d = over(x, z), y = f(x, z, 100).y - 100, h = g.at(x, z).y - 100; assert.ok(y === 0 || Math.abs(y - .17) < 1e-9, `${kind}: ${y}`); if (kind === 'bridge') { assert.equal(y, 0); continue } if (kind === 'hole') { if (d < -.6 || d > .4) assert.ok(Math.abs(y - h) < 1e-9); continue }
      if (y) high++; const miss = kind === 'island' ? Math.min(Math.abs(d), Math.abs(d - .5)) : Math.abs(d), right = d > 0 && (kind !== 'island' || d < .5); if (y > 0 !== right) off = Math.max(off, miss); if (h > 0 !== right) was = Math.max(was, miss) }
    if (kind === 'kerb') { if (turn) console.log(`edge turned ${turn}: ${(was * 100).toFixed(1)} cm off in squares, ${(off * 100).toFixed(1)} cm now`); assert.ok(off < (turn ? .1 : .13) && off <= was + .001, `turned ${turn}: ${off.toFixed(3)}, in squares ${was.toFixed(3)}`) } if (kind === 'island') assert.ok(high > 100, 'a narrow island is still there')
  }
  const slab = tread({ surfaceAt: () => ROAD, at: () => ({ y: 5, nx: 0, ny: 1, nz: 0, surface: ROAD, deck: -1 }) }, [{ x: 10, z: 10, h: Math.PI / 2, w: 2, d: 1, up: .1 }]); assert.deepEqual([[10, 11.8], [10, 12.2], [10.9, 10], [11.1, 10]].map(([x, z]) => slab(x, z, 5).y), [5.1, 5, 5.1, 5])
})
