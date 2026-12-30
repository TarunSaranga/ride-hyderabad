// The heights of the areas come and go with the rider (src/core/terrain.ts). Where they are, the ground is exactly what it was with all of them loaded.
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { test } from 'node:test'
import { gunzipSync } from 'node:zlib'
import { AREAS } from '../src/core/geo.ts'
import { Ground } from '../src/core/ground.ts'
import { heights } from '../src/core/join.ts'
import { cut } from '../src/core/relief.ts'
import { IN, OUT, Terrain } from '../src/core/terrain.ts'
const root = new URL('../public/', import.meta.url), skip = existsSync(new URL('world/around.bin', root)) ? false : 'not baked'
let fail = (_p: string) => false; const read: string[] = []
const get = async (p: string, kind: 'json' | 'bin'): Promise<any> => { read.push(p); if (fail(p)) throw new Error('no line'); const f = readFileSync(new URL(p, root)), b = f[0] === 0x1f && f[1] === 0x8b ? gunzipSync(f) : f; return kind === 'json' ? JSON.parse(b.toString()) : b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) }
const W = new Ground(); if (!skip) { const H = await heights(get); W.setHeights(H.meta, H.h) }
const mid = (id: string) => { const b = AREAS.find(a => a.id === id)!.box; return [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2] as const }, soon = () => new Promise(f => setTimeout(f, 20))
/** The largest difference to the whole table over an area. */
const off = (g: Ground, b: readonly number[], step = 9.7) => { let m = 0; for (let x = b[0]; x <= b[2]; x += step) for (let z = b[1]; z <= b[3]; z += step) m = Math.max(m, Math.abs(g.base(x, z) - W.base(x, z))); return m }

test('with all areas there, in whatever order they came, every height is that of the whole table', { skip }, async () => {
  for (const order of [AREAS.map((_, k) => k), AREAS.map((_, k) => k).reverse()]) {
    const g = new Ground(), t = new Terrain(g, get, false); await t.start(1e6, 1e6); assert.equal(g.missing.size, AREAS.length); for (const k of order) { g.need!(k); await soon() } assert.equal(g.missing.size, 0)
    assert.deepEqual([g.x0, g.z0, g.nx, g.nz, g.step], [W.x0, W.z0, W.nx, W.nz, W.step]); const a = g.part(0, 0, g.nx, g.nz), b = W.part(0, 0, g.nx, g.nz); let n = 0; for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) n++; assert.equal(n, 0, 'heights that differ')
    for (const { box } of AREAS) { assert.ok(off(g, box) < 0.011); const [x, z] = [(box[0] + box[2]) / 2, (box[1] + box[3]) / 2]; for (const s of [undefined, 9]) assert.equal(g.waterAt(x, z, s), W.waterAt(x, z, s)) }
    assert.deepEqual(cut(g, -300, -300, 500, 200, 24), cut(W, -300, -300, 500, 200, 24))
  }
})
test('at the start there is what lies near, and the rough ground elsewhere is close', { skip }, async t => {
  const [x, z] = mid('hitec'), g = new Ground(), T = new Terrain(g, get, false); read.length = 0; await T.start(x, z); const h = AREAS[0].box
  assert.ok(off(g, h) < 0.011); for (const [k, a] of AREAS.entries()) { const b = a.box, d = Math.hypot(Math.max(b[0] - x, 0, x - b[2]), Math.max(b[1] - z, 0, z - b[3])); assert.equal(g.missing.has(k), d >= IN[1], a.id); const l: number[] = []; for (let x = b[0]; x <= b[2]; x += 13) for (let y = b[1]; y <= b[3]; y += 13) l.push(Math.abs(g.base(x, y) - W.base(x, y))); l.sort((p, q) => p - q); const at = (f: number) => l[Math.floor(l.length * f)]; if (d >= IN[1]) t.diagnostic(`${a.id}: half within ${at(0.5).toFixed(2)} m, 99 % within ${at(0.99).toFixed(2)}, all within ${at(0.99999).toFixed(1)}`); assert.ok(at(0.5) < 0.1 && at(0.99) < 1.5) }
  assert.ok(read.length < 2 + 2 * AREAS.length); t.diagnostic(`${T.stats().mb} MB of ${(W.bytes / 1e6).toFixed(1)}`); assert.ok(!g.knows(...mid('miyapur'), ...mid('miyapur')))
})
test('the rider never comes to an area before its heights, and what is far behind goes', { skip }, async () => {
  const [ax, az] = mid('hitec'), [bx, bz] = mid('miyapur'), L = Math.hypot(bx - ax, bz - az), v = 45, g = new Ground(); let now = 0; const T = new Terrain(g, get, true, AREAS, () => now * 1000); await T.start(ax, az); let given = 0; g.given.push(() => given++)
  for (const way of [1, -1]) for (let s = 0; s <= L; s += v / 2) { now += 0.5; const f = way > 0 ? s / L : 1 - s / L, x = ax + (bx - ax) * f, z = az + (bz - az) * f; T.update(x, z, way * v * (bx - ax) / L, way * v * (bz - az) / L); await new Promise(f => setTimeout(f, 2)); for (const [k, a] of AREAS.entries()) { const d = Math.hypot(Math.max(a.box[0] - x, 0, x - a.box[2]), Math.max(a.box[1] - z, 0, z - a.box[3])); if (d < IN[0] - 200) assert.ok(!g.missing.has(k), `${a.id} at ${d.toFixed()} m`) } }
  assert.ok(given >= 1); now += 200; T.update(ax, az); const m = AREAS.findIndex(a => a.id === 'miyapur'), b = AREAS[m].box; if (Math.hypot(Math.max(b[0] - ax, 0, ax - b[2]), Math.max(b[1] - az, 0, az - b[3])) > IN[0] + OUT) assert.ok(g.missing.has(m)); assert.ok(off(g, AREAS[0].box) < 0.011)
})
test('a file that does not come is asked for again, and nobody waits for ever', { skip }, async () => {
  const say = console.warn; console.warn = () => {}; try {
    const g = new Ground(); let now = 0; const T = new Terrain(g, get, false, AREAS, () => now); fail = p => p.endsWith('height.bin'); await T.start(...mid('hitec')); const at = [...mid('hitec'), ...mid('hitec')] as [number, number, number, number]; assert.ok(!g.knows(...at)); assert.ok(Math.abs(g.base(at[0], at[1]) - W.base(at[0], at[1])) < 1)
    for (let i = 0; i < 4; i++) { now += 1e5; T.update(at[0], at[1]); await soon() } assert.ok(g.knows(...at)); fail = () => false; now += 1e6; T.update(at[0], at[1]); await soon(); assert.ok(off(g, AREAS[0].box) < 0.011)
    // without the rough table everything is loaded, as before
    fail = p => p.includes('around'); const o = new Ground(); await new Terrain(o, get, false).start(0, 0); assert.ok(o.knows(-1e5, -1e5, 1e5, 1e5) && off(o, AREAS[0].box) < 0.011)
  } finally { console.warn = say; fail = () => false }
})
test('the picture of the ground for the shaders holds what lies round the rider, wherever he goes and when better heights come', { skip }, async () => {
  const { NearMap, SIZE } = await import('../src/core/nearmap.ts'), g = new Ground(), T = new Terrain(g, get, false); await T.start(...mid('hitec')); let wrote = 0
  const m = new NearMap(g, false, (i, j, nx, nz) => { wrote++; return g.part(i, j, nx, nz).map(v => (v >> 4) & 255) }), D = m.tex.image.data as unknown as Uint8Array, B = m.box
  const right = (what: string) => { for (let x = Math.ceil(Math.max(B.x, g.x0) / 4) * 4; x < Math.min(B.z, g.x0 + (g.nx - 1) * 4); x += 36) for (let z = Math.ceil(Math.max(B.y, g.z0) / 4) * 4; z < Math.min(B.w, g.z0 + (g.nz - 1) * 4); z += 36) { const i = (x - g.x0) / 4, j = (z - g.z0) / 4; assert.equal(D[((j % SIZE) + SIZE) % SIZE * SIZE + ((i % SIZE) + SIZE) % SIZE], (g.part(i, j, 1, 1)[0] >> 4) & 255, `${what}: ${x}, ${z}`) } }
  m.go(...mid('hitec')); assert.equal(wrote, 256); right('start'); const [x, z] = mid('hitec'); wrote = 0; for (let k = 0; k < 40; k++) m.go(x + (k % 2 ? 100 : -100), z); assert.ok(wrote <= 32, `${wrote} squares written for riding to and fro`)
  for (const f of [0.2, 0.5, 0.8, 1]) { const [a, b] = mid('miyapur'); m.go(x + (a - x) * f, z + (b - z) * f); right('on the way ' + f) } g.need!(AREAS.findIndex(a => a.id === 'miyapur')); await soon(); m.go(...mid('miyapur')); right('exact'); m.go(1e5, 1e5); m.go(x, z); right('back')
})
