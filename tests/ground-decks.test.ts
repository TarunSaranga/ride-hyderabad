// Flyovers in squares (src/ground/decks.ts): built one by one they are exactly those of the whole city, and what is loaded follows the rider.
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { test } from 'node:test'
import { TARGETS } from '../src/bike/params.ts'
import { Ground } from '../src/core/ground.ts'
import { heights, joined } from '../src/core/join.ts'
import { gapOf, rankOf, type Rank } from '../src/ground/decks.ts'
import { buildDecks, CHUNK, deckSquares, solidsIn, withRoads } from '../src/ground/deck.ts'
const root = new URL('../public/', import.meta.url), baked = existsSync(new URL('world/decks.json', root)), get = async (p: string, kind: 'json' | 'bin'): Promise<any> => { const b = readFileSync(new URL(p, root)); return kind === 'json' ? JSON.parse(b.toString()) : b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) }

test('every square of flyovers comes out the same alone as with the whole city', async t => {
  if (!baked) return t.skip('not baked')
  const E = (await joined('world/roads.json', get)).edges, D = withRoads(await joined('world/decks.json', get), E), H = await heights(get), G = new Ground(); G.setHeights(H.meta, H.h)
  const under = E.filter((e: any) => !e.bridge && !e.tunnel && !(e.layer > 0) && e.cls !== 'foot'), high = (x: number, z: number) => G.base(x, z), all = buildDecks(D, under, high), squares = deckSquares(D), left = new Set(all.chunks.map(c => c.key + c.cable)); let walls = 0, posts = 0
  for (const [key, ids] of squares) {
    const one = buildDecks(ids.map(i => D[i]), under, high, { keys: new Set([key]), ids }), s = solidsIn(key, one.walls, one.posts), S = solidsIn(key, all.walls, all.posts); walls += s.walls.length / 6; posts += s.posts.length / 5; assert.deepEqual(s, S, `walls of ${key}`)
    for (const c of one.chunks) { const q = all.chunks.find(q => q.key === c.key && q.cable === c.cable); assert.ok(q && left.delete(c.key + c.cable), key); for (const k of ['pos', 'nrm', 'a', 'b', 'c', 'index'] as const) assert.ok(Buffer.from(c.mesh[k].buffer).equals(Buffer.from(q.mesh[k].buffer)), `${k} of ${key}`) }
  }
  assert.equal(left.size, 0, 'pieces that no square has'); assert.equal(walls, all.walls.length / 6); assert.equal(posts, all.posts.length / 5)
  // Two neighbours in one go are the same as well: that is how the worker is asked.
  const [a, b] = [...squares.keys()], ids = [...new Set([...squares.get(a)!, ...squares.get(b)!])].sort((p, q) => p - q), two = buildDecks(ids.map(i => D[i]), under, high, { keys: new Set([a, b]), ids }); for (const c of two.chunks) assert.deepEqual(c.mesh.index, all.chunks.find(q => q.key === c.key && q.cable === c.cable)!.mesh.index)
  const low = buildDecks(D, under, high, undefined, true), tris = (l: typeof all) => l.chunks.reduce((n, c) => n + (c.cable ? 0 : c.mesh.index.length / 3), 0); t.diagnostic(`${squares.size} squares; coarse ${Math.round(tris(low))} of ${Math.round(tris(all))} triangles`); assert.ok(tris(low) < tris(all) * 0.65)
})
test('a square has its walls before the fastest rider is there, and does not come and go at a limit', () => {
  const top = Math.max(...Object.values(TARGETS).map(q => q.top.value)) / 3.6; let was: Rank = 3, walls = -1
  for (let d = 5000; d > 0; d -= top / 2) { const r = rankOf(gapOf('0_0', { x: -d, z: 100, vx: top, vz: 0 }), 230, 3000, was); assert.ok(r <= was); if (r === 0 && walls < 0) walls = d; was = r } assert.ok(walls / top > 8, `${walls} m`)
  for (const at of [290, 900, 3000]) { let r: Rank = 3, n = 0; for (let k = 0; k < 50; k++) { const q = rankOf(at + (k % 2 ? 35 : -35), 230, 3000, r); if (q !== r) n++; r = q } assert.ok(n <= 2, `${n} changes at ${at}`) }
  assert.equal(gapOf('1_0', { x: 0, z: CHUNK / 2, vx: 0, vz: 0 }), CHUNK)
})
