// The city in blocks (src/build/blocks.ts): nothing of it is lost or changed by being loaded in parts, and what is loaded follows the rider.
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'
import { test } from 'node:test'
import { BLOCK, blockAt, blockKey, boxOf, gapTo, levelOf, readBlock, readIndex, SIGHT, topSpeed, WHOLE, type FileRec, type Rider } from '../src/build/blocks.ts'
import { farBuilding } from '../src/build/far.ts'
import { City, clean, SLOTS } from '../src/build/plan.ts'
import { fence } from '../src/build/street.ts'
import { Skin } from '../src/build/skin.ts'
import { CityPlan, BLOCK as PIECE, STEP, type House } from '../src/core/citymap.ts'
import { AREAS } from '../src/core/geo.ts'
import { inArea } from '../src/core/join.ts'
const root = new URL('../public/', import.meta.url), baked = existsSync(new URL('world/buildings/index.json', root)), read = (f: string) => JSON.parse(readFileSync(new URL(f, root), 'utf8')), get = async (f: string) => read(f)
const every = (): FileRec[] => AREAS.flatMap(a => { const f = inArea('world/buildings/all.json', a.id); return existsSync(new URL(f, root)) ? read(f) : [] })
const mean = (p: number[][]) => [p.reduce((n, q) => n + q[0], 0) / p.length, p.reduce((n, q) => n + q[1], 0) / p.length]

test('the files of the blocks are those of the last bake', t => {
  if (!baked) return t.skip('not baked'); const r = spawnSync(process.execPath, [new URL('../src/build/pack.mjs', import.meta.url).pathname, '--check'], { encoding: 'utf8' }); assert.equal(r.status, 0, r.stderr)
})
test('every building is at home in one block, the one it stands in, and unchanged', async t => {
  if (!baked) return t.skip('not baked'); const town = await readIndex(get), all = new Map(every().map(r => [r, 0])), left = new Map<string, FileRec[]>(); for (const r of all.keys()) { if (clean(r.p).p.length < 3) continue; const l = left.get(r.id); if (l) l.push(r); else left.set(r.id, [r]) }
  for (const b of town.blocks) { const l = (await readBlock(b, get)).filter(r => !r.rim); assert.equal(l.length, b.n); for (const r of l) { const mine = left.get(r.id)!, i = mine.findIndex(q => JSON.stringify(q) === JSON.stringify(r)); assert.ok(i >= 0, r.id); mine.splice(i, 1); const [x, z] = mean(clean(r.p).p); assert.equal(blockKey(...blockAt(x, z)), blockKey(b.i, b.j), r.id) } }
  assert.equal([...left.values()].flat().length, 0, 'left over')
})
test('walls and fences come out as if the whole city were there', async t => {
  if (!baked) return t.skip('not baked'); const town = await readIndex(get), whole = new City(); whole.add(every()); const at = new Map(whole.recs.map((r, i) => [r.id, i])); let n = 0
  // Three blocks on the borders of areas and the two fullest: neighbours in other files, and as many as can be.
  const some = [...town.blocks.filter(b => b.files.length > 1).slice(0, 3), ...[...town.blocks].sort((a, b) => b.n - a.n).slice(0, 2)]; assert.equal(some.length, 5)
  for (const b of some) { const part = new City(3); part.add(await readBlock(b, get)); part.recs.forEach((r, i) => { if ((r as FileRec).rim || i % 3) return; const k = at.get(r.id)!, p = part.plan(i), q = whole.plan(k); n++; assert.deepEqual(p.walls, q.walls, r.id); assert.deepEqual([p.foot, p.top, p.lv, p.pal, p.scheme], [q.foot, q.top, q.lv, q.pal, q.scheme], r.id); assert.deepEqual(fence(part, p), fence(whole, q), r.id); assert.equal(p.cell >> 8, 3); }) }
  t.diagnostic(`${n} buildings compared`); assert.ok(n > 1000)
})
test('the far mesh stands where the building stands and is as high', async t => {
  if (!baked) return t.skip('not baked'); const town = await readIndex(get), recs = (await readBlock(town.blocks.reduce((a, b) => a.n > b.n ? a : b), get)).filter(r => !r.rim), city = new City(0); city.add(recs); let far = 0, n = 0
  city.recs.forEach((r, i) => { if (i % 7) return; const s = new Skin(); farBuilding(s, r); const o = s.out(); assert.ok(o, r.id); far += o.ni / 3; const p = city.plan(i), X = r.p.map(q => q[0]), Z = r.p.map(q => q[1]); let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9, y1 = -1e9
    for (let v = 0; v < o.nv; v++) { const x = o.a[v * 6] / 65535 * o.s + o.o[0], y = o.a[v * 6 + 1] / 65535 * o.s + o.o[1], z = o.a[v * 6 + 2] / 65535 * o.s + o.o[2]; x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); y1 = Math.max(y1, y) }
    const e = 0.35; n++; assert.ok(Math.abs(x0 - Math.min(...X)) < e && Math.abs(x1 - Math.max(...X)) < e && Math.abs(z0 - Math.min(...Z)) < e && Math.abs(z1 - Math.max(...Z)) < e, `${r.id} ${[x0, x1, z0, z1]}`); assert.ok(Math.abs(y1 - p.top) < 0.6 , `${r.id}: ${y1} is not ${p.top}`) })
  t.diagnostic(`${(far / n).toFixed(1)} triangles a building`); assert.ok(far / n < 40)
})
const still = (x: number, z: number, v = 0, dx = 0, dz = 0): Rider => ({ x, z, vx: v * dx, vz: v * dz, top: topSpeed('bullet') })
test('a block is whole long before the fastest rider is there, and never flickers at the limit', () => {
  assert.ok(Math.abs(topSpeed('bullet') * 3.6 - 115) < 1 && topSpeed('cycle') < topSpeed('scooter') && topSpeed('bullet', 'walk') === topSpeed('cycle'))
  const b = { i: 0, j: 0 }, box = boxOf(0, 0), top = topSpeed('bullet')
  for (let q = 0; q < 4; q++) {
    let was: 0 | 1 | 2 = 0, whole = -1, seen = -1; for (let d = 9000; d >= 0; d -= 5) { const r = still(box.x0 - d, box.z0 + 500, top, 1, 0), l = levelOf(gapTo(b, r), r, q, 300, was); assert.ok(l >= was, 'coming nearer never takes away'); if (l === 2 && whole < 0) whole = d; if (l && seen < 0) seen = d; was = l }
    assert.ok(whole >= WHOLE[q] + 8 * top - 5 && seen >= SIGHT[q], `quality ${q}: whole at ${whole} m`); assert.ok((whole - WHOLE[q]) / top > 7.8, 'seconds to load it')
    for (const at of [WHOLE[q] + top * 4, SIGHT[q]]) { let l: 0 | 1 | 2 = 0, n = 0; for (let k = 0; k < 60; k++) { const r = still(box.x0 - at + (k % 2 ? 60 : -60), box.z0 + 500), m = levelOf(gapTo(b, r), r, q, 300, l); if (m !== l) n++; l = m } assert.ok(n <= 2, `${n} changes`) }
  }
})
test('there is a place for every whole block, wherever one stands, and only a part of the city is whole', async t => {
  if (!baked) return t.skip('not baked'); const { blocks } = await readIndex(get), n = blocks.reduce((s, b) => s + b.n, 0); let most = 0, share = 0, spots = 0
  for (const c of blocks) for (const [u, v] of [[0, 0], [0.5, 0.5], [0.99, 0.2]]) { const o = boxOf(c.i, c.j), r = still(o.x0 + u * BLOCK, o.z0 + v * BLOCK, topSpeed('bullet'), 0.6, 0.8), on = (q: number) => blocks.filter(b => levelOf(gapTo(b, r), r, q, 300, 2) === 2); most = Math.max(most, on(3).length); share += on(1).reduce((s, b) => s + b.n, 0) / n; spots++ }
  t.diagnostic(`at most ${most} whole blocks at the highest quality; at quality 1 ${(share / spots * 100).toFixed(1)} % of the buildings`); assert.ok(most <= SLOTS, `${most} blocks`); assert.ok(share / spots < 0.35)
})
test('the map for reflections comes out the same from blocks as from the whole list', async t => {
  if (!baked) return t.skip('not baked'); const town = await readIndex(get), flat = { x0: -9000, z0: -9000, nx: 2, nz: 2, step: 18000, h: new Int16Array(4).fill(500) }, towers = AREAS.flatMap(a => { const f = inArea('world/towers.json', a.id); return existsSync(new URL(f, root)) ? read(f).towers : [] })
  const all = new CityPlan(every() as House[], towers, null, flat), part = new CityPlan(town.looks as House[], towers, null, flat, [], [], undefined, undefined, true), n = PIECE / STEP; assert.equal(part.nLooks, all.nLooks); assert.deepEqual(part.looks, all.looks)
  for (const [i, j] of [[0, 0], [-3, 2], [-4, -5]]) {
    const x = i * PIECE, z = j * PIECE, near = town.blocks.filter(b => { const q = boxOf(b.i, b.j); return q.x1 > x - 170 && q.x0 < x + PIECE + 170 && q.z1 > z - 170 && q.z0 < z + PIECE + 170 }); for (const b of near) part.add(blockKey(b.i, b.j), (await readBlock(b, get)).filter(r => !r.rim) as House[])
    const p = part.piece(i * n, j * n, n, n), q = all.piece(i * n, j * n, n, n); for (const k of ['map', 'stack', 'roofs'] as const) { let bad = 0; for (let o = 0; o < q[k].length; o++) if (p[k][o] !== q[k][o]) bad++; assert.ok(bad <= q[k].length * 2e-4, `${k} at ${i},${j}: ${bad} of ${q[k].length} differ`); if (bad) t.diagnostic(`${k} ${i},${j}: ${bad} texels where houses are equally near`) }
    for (const b of near) part.drop(blockKey(b.i, b.j))
  }
  const e = part.piece(0, 0, n, n), none = new CityPlan([], towers, null, flat).piece(0, 0, n, n); assert.deepEqual(e.stack, none.stack, 'what was dropped is gone')
})
test('a house plans the same with the roads round its block as with all roads', async t => {
  if (!baked) return t.skip('not baked')
  const { readFileSync } = await import('node:fs'), { RoadGraph } = await import('../src/core/roads.ts'), { joined } = await import('../src/core/join.ts'), { City } = await import('../src/build/plan.ts'), B = await import('../src/build/blocks.ts')
  const get = async (p: string, kind: 'json' | 'bin'): Promise<any> => { const b = readFileSync(new URL('../public/' + p, import.meta.url)); return kind === 'json' ? JSON.parse(b.toString()) : b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) }
  const all = new RoadGraph(); all.load(await joined('world/roads.json', get)); let n = 0, most = 0
  for (const b of (await B.readIndex(get)).blocks) {
    const piece = B.roadsOf(all, b.i, b.j), recs = await B.readBlock(b, get), C = [all, RoadGraph.of(structuredClone(piece))].map(r => { const c = new City(0); c.roads = r; c.add(structuredClone(recs)); return c }); most = Math.max(most, piece.list.length)
    const own = recs.flatMap((r, k) => (r as any).rim ? [] : [k]); for (const k of own.filter((_, i) => i % 7 === 0)) { const [p, q] = C.map(c => JSON.stringify(c.plan(k), (key, v) => key === 'rec' ? undefined : v)); assert.equal(q, p, recs[k].id); n++ }
  }
  t.diagnostic(`${n} houses; at most ${most} of ${all.edges.length} roads for a block`)
})
