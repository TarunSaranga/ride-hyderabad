// The workers get pieces of the height table, not all of it (src/core/relief.ts). Everywhere they ask, the piece must say what the whole table says.
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { test } from 'node:test'
import './ride-world.ts' // lets Node find imports without endings
import { boxOf, groundOf, readBlock, readIndex } from '../src/build/blocks.ts'
import { City } from '../src/build/plan.ts'
import { BLOCK, CityPlan, STEP } from '../src/core/citymap.ts'
import { Ground } from '../src/core/ground.ts'
import { heights, joined } from '../src/core/join.ts'
import { RoadGraph } from '../src/core/roads.ts'
import { cut, heightIn, reader } from '../src/core/relief.ts'
import { bedOf, tileBed } from '../src/ground/decks.ts'
import { buildDecks, withRoads } from '../src/ground/deck.ts'
import { tileRoads, underDecks } from '../src/ground/roads.ts'
import { footing } from '../src/towers/recipe.ts'
const root = new URL('../public/', import.meta.url), baked = existsSync(new URL('world/decks.json', root)), skip = baked ? false : 'not baked'
const get = async (p: string, kind: 'json' | 'bin'): Promise<any> => { const b = readFileSync(new URL(p, root)); return kind === 'json' ? JSON.parse(b.toString()) : b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) }
const G = new Ground(); if (baked) { const H = await heights(get); G.setHeights(H.meta, H.h) }
/** Reads both and compares. */
const both = (f: (x: number, z: number) => number, n = { asked: 0 }) => Object.assign((x: number, z: number) => { const a = G.base(x, z), b = f(x, z); n.asked++; if (!(Math.abs(a - b) < 1e-6)) assert.fail(`${x}, ${z}: ${b} for ${a}`); return b }, { n })
const none = (x: number, z: number) => assert.fail(`no height for ${x}, ${z}`)

test('a piece of the table reads like the whole one, also at the end of the map and beyond', { skip }, () => {
  const x1 = G.x0 + (G.nx - 1) * G.step, z1 = G.z0 + (G.nz - 1) * G.step; let s = 1; const r = () => (s = s * 16807 % 2147483647) / 2147483647
  for (const [x, z] of [[G.x0, G.z0], [x1 - 200, z1 - 200], [0, 0], [G.x0 - 300, 0], [x1 + 100, z1 + 100], [0, z1 - 1], [777.7, -123.4]]) { const p = cut(G, x, z, x + 256, z + 256, 24), f = both((x, z) => heightIn(p, x, z)); assert.ok(p.nx * p.nz <= 80 * 80); for (let k = 0; k < 2000; k++) f(x - 24 + r() * 304, z - 24 + r() * 304); f(x + 280, z + 280); f(x - 24, z - 24) }
  for (const [i, j] of [[0, 0], [-3, 2], [5, -4]]) { const p = tileBed(G, i, j), f = both((x, z) => heightIn(p, x, z)); for (let x = -20; x <= 276; x += 2) for (let z = -20; z <= 276; z += 2) f(i * 256 + x, j * 256 + z) }
})
test('all flyovers stand on the heights that are sent along', { skip }, async t => {
  const E = (await joined('world/roads.json', get)).edges, D = withRoads(await joined('world/decks.json', get), E), bed = bedOf(G, D), f = both(reader(bed, none)), under = E.filter((e: any) => !e.bridge && !e.tunnel && !(e.layer > 0) && e.cls !== 'foot')
  buildDecks(D, under, f); buildDecks(D, under, f, undefined, true); let n = 0; for (const p of bed.values()) n += p.h.byteLength; t.diagnostic(`${f.n.asked} heights, ${bed.size} squares, ${(n / 1e6).toFixed(2)} MB instead of ${(G.bytes / 1e6).toFixed(1)}`)
})
test('so do all towers with their plots, near and far', { skip }, async t => {
  const { plan, walls, build, FAR, HULL, INFO, NEAR, CLOSE, newExtra } = await import('../src/towers/kit.ts'), { Mesher } = await import('../src/core/mesh.ts'), { TEX } = await import('../src/core/texindex.ts')
  const T = (await joined('world/towers.json', get)).towers, bed = footing(G, T), f = both(reader(bed, none)); let n = 0; for (const p of bed.values()) n += p.h.byteLength
  for (const q of T) { const p = plan(q, f); walls(p, f); for (const lv of [FAR, HULL, NEAR, CLOSE]) build(new Mesher(), p, lv, f, TEX); build(new Mesher(), p, INFO, f, TEX, newExtra()) } t.diagnostic(`${f.n.asked} heights, ${(n / 1e6).toFixed(2)} MB`)
})
test('every block of houses, its rim included, stands inside its piece with room to spare', { skip }, async t => {
  const town = await readIndex(get), roads = new RoadGraph(); roads.load(await joined('world/roads.json', get)); let most = 0, bytes = 0
  for (const b of town.blocks) {
    const g = groundOf(G, b.i, b.j), q = boxOf(b.i, b.j), f = both((x, z) => heightIn(g, x, z)), city = new City(0); bytes = Math.max(bytes, g.h.byteLength)
    city.roads = roads; city.ground = (x, z) => { most = Math.max(most, q.x0 - x, x - q.x1, q.z0 - z, z - q.z1); return f(x, z) }; city.add(await readBlock(b, get)); for (let k = 0; k < city.recs.length; k++) if (!(city.recs[k] as any).rim) city.plan(k)
  }
  assert.ok(most < 170, `${most} m over the edge`); t.diagnostic(`up to ${most.toFixed()} m over the edge, ${(bytes / 1e6).toFixed(2)} MB a block`)
})
test('the map for reflections has the same ground', { skip }, () => {
  const whole = new CityPlan([], [], null, { ...cut(G, G.x0, G.z0, G.x0 + G.nx * 4, G.z0 + G.nz * 4) }), part = new CityPlan([], [], null, () => 0), n = BLOCK / STEP
  for (const [i, j] of [[0, 0], [-3, 1], [2, -7], ...[[G.x0, G.z0]].map(([x, z]) => [Math.floor(x / BLOCK), Math.floor(z / BLOCK)])]) assert.deepEqual(part.piece(i * n, j * n, n, n, cut(G, i * BLOCK, j * BLOCK, (i + 1) * BLOCK, (j + 1) * BLOCK)), whole.piece(i * n, j * n, n, n), `${i}, ${j}`)
})
test('flyovers built with the roads that are sent along are the same as with all roads', { skip }, async t => {
  const all = new RoadGraph(); all.load(await joined('world/roads.json', get)); const D = withRoads(await joined('world/decks.json', get), all.edges), some = underDecks(all, D), every = all.edges.filter(e => !e.bridge && !e.tunnel && !(e.layer > 0) && e.cls !== 'foot'), f = (x: number, z: number) => G.base(x, z)
  const [a, b] = [every, some].map(u => buildDecks(D, u, f)); assert.deepEqual(b.walls, a.walls); assert.deepEqual(b.posts, a.posts); assert.equal(b.chunks.length, a.chunks.length); a.chunks.forEach((c, k) => { assert.deepEqual(b.chunks[k].mesh.pos, c.mesh.pos); assert.deepEqual(b.chunks[k].mesh.index, c.mesh.index) }); t.diagnostic(`${some.length} of ${every.length} roads`)
})
test('every tile gets the roads that have a point in it, in the order of their numbers', { skip }, async t => {
  const all = new RoadGraph(); all.load(await joined('world/roads.json', get)); const want = new Map<string, number[]>(); all.edges.forEach((e, id) => { for (const k of new Set(e.pts.map(p => `${Math.floor(p[0] / 256)}_${Math.floor(p[2] / 256)}`))) { const l = want.get(k); if (l) l.push(id); else want.set(k, [id]) } })
  let most = 0; for (const [k, ids] of want) { const [i, j] = k.split('_').map(Number), l = tileRoads(all, i, j); assert.deepEqual(l.map(e => e.id), ids, k); most = Math.max(most, l.length); structuredClone(l) } t.diagnostic(`${want.size} tiles, at most ${most} roads in one`)
})
