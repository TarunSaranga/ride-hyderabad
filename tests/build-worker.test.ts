// The real worker, without a browser: it waits for the claims of the landmarks, makes blocks far and whole, draws and collides accordingly, and forgets a block that is dropped.
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { test } from 'node:test'
const MAP = JSON.parse(readFileSync(new URL('../src/core/areas.json', import.meta.url), 'utf8')), root = new URL('../public/', import.meta.url), G = globalThis as any
test('the worker makes a block far and whole, and leaves out what landmarks take over and nothing else', async t => {
  if (!existsSync(new URL('world/buildings/all.json', root))) return t.skip('not baked')
  // every area of the one map: HITEC City's tables lie in world/, those of the others in world/areas/<id>/
  const every = (f: string) => ['world/', ...MAP.areas.slice(1).map((q: any) => `world/areas/${q.id}/`)].map(d => new URL(d + f, root)).filter(u => existsSync(u)).map(u => JSON.parse(readFileSync(u, 'utf8')))
  G.fetch = async (u: string) => ({ ok: true, headers: { get: () => 'application/json' }, arrayBuffer: async () => { const b = readFileSync(new URL(u.slice(2), root)); return b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) } })
  const got: any[] = [], wait: [string, (m: any) => void][] = [], next = (k: string) => new Promise<any>(ok => { const i = got.findIndex(m => m.t === k); if (i >= 0) ok(got.splice(i, 1)[0]); else wait.push([k, ok]) })
  G.postMessage = (m: any) => { const i = wait.findIndex(w => w[0] === m.t); if (i >= 0) wait.splice(i, 1)[0][1](m); else got.push(m) }; G.onmessage = null
  await import('../src/build/worker.ts'); const send = (data: any) => G.onmessage({ data })
  const recs = every('buildings/all.json').flat() as any[], { readIndex, blockAt, blockKey } = await import('../src/build/blocks.ts'), { clean } = await import('../src/build/plan.ts'), town = await readIndex(async f => JSON.parse(readFileSync(new URL(f, root), 'utf8')))
  const failed = Promise.race([next('failed'), next('lost')]).then(m => { throw new Error(m.error) }), come = (k: string) => Promise.race([next(k), failed]); send({ t: 'init', base: 'x/', special: town.special, scale: 0, letters: false })
  const ikea = recs.filter(r => r.lm === 'ikea'), west = recs.filter(r => r.lm === 'westin'), towers = new Set(every('towers.json').flatMap((q: any) => q.towers.map((w: any) => w.id))); assert(west.length > 1 && ikea.length === 1)
  // IKEA covered whole; of the Westin only the first of its buildings.
  const cells = (r: any) => { const X = r.p.map((q: any) => q[0]), Z = r.p.map((q: any) => q[1]), o: number[] = []; for (let u = Math.floor(Math.min(...X) / 3); u * 3 <= Math.max(...X); u++) for (let v = Math.floor(Math.min(...Z) / 3); v * 3 <= Math.max(...Z); v++) o.push(u, v, r.y + r.h); return o }
  send({ t: 'claims', list: [{ folder: 'ikea', ids: ['lm:ikea'], tops: Float32Array.from(cells(ikea[0])) }, { folder: 'westin', ids: ['lm:westin'], tops: Float32Array.from(cells(west[0])) }] }); await come('ready')
  const mid = (r: any) => [0, 1].map(k => clean(r.p).p.reduce((n: number, q: any) => n + q[k], 0) / clean(r.p).p.length) as [number, number], home = (r: any) => blockKey(...blockAt(...mid(r))), keys = [...new Set([home(ikea[0]), ...west.map(home)])]
  let left = 0, plain = 0, slot = 5; for (const k of keys) {
    const b = town.blocks.find(b => blockKey(b.i, b.j) === k)!, mine = recs.filter(r => home(r) === k); send({ t: 'far', block: k, files: b.files, slot: -1 }); const far = await come('far'); send({ t: 'whole', block: k, files: b.files, slot }); const w = await come('whole')
    assert.equal(w.n, mine.length); assert.equal(w.count.reduce((a: number, b: number) => a + b, 0), w.n - w.left); left += w.left; plain += mine.filter(r => towers.has(r.id)).length
    assert(w.quarters.length && w.quarters.length <= 4 && w.quarters.every((q: any) => q.skin.ni > 0 && q.cells.every((c: number) => c >> 8 === slot)), 'every cell bears the number of the place'); assert(far.skin.ni > 0 && far.skin.ni < w.quarters.reduce((n: number, q: any) => n + q.skin.ni, 0) * 0.6, 'the far mesh is much lighter')
    // Walls to run into and close detail for the fullest cell; nothing more once the block has been dropped.
    const c = w.count.indexOf(Math.max(...w.count)), ask = (t: string, id: number) => { send({ t, id, block: k, key: 0, list: [slot << 8 | c] }); return come('made') }; assert((await ask('solids', 1)).walls.length >= 7 * 3); assert((await ask('close', 2)).skin?.ni > 0)
    send({ t: 'drop', block: k }); const none = await ask('solids', 3); assert.equal(none.id, 3); assert.equal(none.walls.length, 0); slot++
  }
  t.diagnostic(`${left} left out of ${keys.length} blocks, ${plain} of them towers`); assert(left >= plain + 2 && left <= plain + 1 + west.length)
})
