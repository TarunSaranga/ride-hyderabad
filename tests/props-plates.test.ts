// Street names on the green boards: the atlas has fewer places than the map has names, so names come and go with the rider.
import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import './props-loader.mjs'
import { AREAS } from '../src/core/geo.ts'
import { inArea, joinNames } from '../src/core/join.ts'
import { PROPS, PROP0 } from '../src/core/kinds.ts'
import { Packed } from '../src/props/pack.ts'
const { Slots } = await import('../src/props/plates.ts'), { NAMES } = await import('../src/props/atlas-layout.ts'), { Town } = await import('../src/props/town.ts')
const { uniform } = await import('three/tsl'), { Vector2 } = await import('three/webgpu'), { Field } = await import('../src/props/field.ts'), { buildLibrary } = await import('../src/props/kit.ts'), { SHAPES } = await import('../src/props/kinds/index.ts'), { Solids } = await import('../src/core/solids.ts'), { Movers } = await import('../src/core/movers.ts')
const raw = (p: string) => { const b = readFileSync('public/' + p); return b[0] === 0x1f && b[1] === 0x8b ? gunzipSync(b) : b }, skip = existsSync('public/world/scatter/props.bin') ? false : 'no baked scatter'
/** Tiles of the whole map with the numbers of the names on their boards. */
const map = () => {
  const J = joinNames(AREAS.map(a => JSON.parse(String(raw(inArea('world/scatter/props_names.json', a.id)))))), tiles = new Map<string, number[]>()
  AREAS.forEach((a, k) => { const b = raw(inArea('world/scatter/props.bin', a.id)), P = new Packed(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) as ArrayBuffer); for (const key of P.tiles.keys()) for (const r of P.rows(key)) if (PROPS[r[0] - PROP0] === 'name_board') tiles.set(key, [...tiles.get(key) ?? [], J.to[k][r[8] ?? 0]]) })
  return { names: J.names, tiles }
}
test('a name keeps its place while a board shows it, and after that until the place is needed', () => {
  const s = new Slots(4), a = s.take(7), b = s.take(8), c = s.take(9); assert.equal(new Set([a, b, c]).size, 3); assert.equal(s.take(7), a); assert.deepEqual([s.next(), s.next(), s.next(), s.next()], [a, b, c, -1])
  assert.equal(s.take(10), s.plain); assert.equal(s.short, 1); s.give(s.plain) // all are taken: a board without a name, and nobody loses theirs
  s.give(a); assert.equal(s.take(10), s.plain); s.give(a); s.give(b); assert.equal(s.take(7), a); assert.equal(s.next(), -1) // 7 is back again without drawing
  assert.equal(s.take(10), b); assert.equal(s.next(), b); s.give(b); assert.equal(s.take(8), b); assert.equal(s.next(), b)
})
test('a name whose board left before it was drawn is drawn when it comes back', () => { const s = new Slots(4), a = s.take(1); s.give(a); assert.equal(s.next(), -1); const b = s.take(1); assert.equal(s.next(), b) })
test('there are places enough wherever the rider is, and every board gets its own name', { skip }, () => {
  const { names, tiles } = map(), s = new Slots(NAMES.max), held = new Map<string, number[]>(), shows = new Map<number, number>(); let most = 0
  const cells = [...tiles.keys()].map(k => k.split('_').map(Number)).sort((a, b) => a[1] - b[1] || (a[1] % 2 ? b[0] - a[0] : a[0] - b[0])) // over the whole map, line by line
  for (const [i, j] of cells) {
    const want = new Set<string>(); for (let v = -3; v <= 3; v++) for (let u = -3; u <= 3; u++) want.add(i + u + '_' + (j + v)) // 900 m each way, twice as far as near tiles go
    for (const [k, l] of held) if (!want.has(k)) { l.forEach(p => s.give(p)); held.delete(k) }
    for (const k of want) if (!held.has(k) && tiles.has(k)) held.set(k, tiles.get(k)!.map(n => s.take(n)))
    for (let p; (p = s.next()) >= 0;) shows.set(p, (s as any).held[p])
    for (const [k, l] of held) tiles.get(k)!.forEach((n, q) => assert.equal(shows.get(l[q]), n, `${names[n][1]} in tile ${k}`)); most = Math.max(most, new Set([...held.values()].flat()).size)
  }
  assert.equal(s.short, 0); console.log(`${names.length} street names on the map, at most ${most} of ${NAMES.max - 1} places taken`)
})
test('tiles take places for their boards and give them back', { skip }, async () => {
  const b = raw('world/scatter/props.bin'), pack = b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) as ArrayBuffer, P = new Packed(pack), boards = (k: string) => P.rows(k).filter(r => PROPS[r[0] - PROP0] === 'name_board').length
  const [key, own] = [...P.tiles.keys()].map(k => [k, boards(k)] as const).sort((a, b) => b[1] - a[1])[0], [i, j] = key.split('_').map(Number)
  const ctx: any = { solids: new Solids(), movers: new Movers(), time: 0, scene: { add() {} }, quality: { level: 2 }, env: { hour: 11, night: 0, wet: 0, u: { wind: uniform(new Vector2()), time: uniform(0), night: uniform(0) } }, player: { x: 1e5, y: 0, z: 1e5 }, bus: { emit() {} }, ground: { at: () => ({ y: 0, nx: 0, ny: 1, nz: 0, surface: 1, deck: -1 }) }, assets: { bin: async () => pack } }
  const F = new Field(buildLibrary(SHAPES)), town = new Town(ctx, F), users = () => (town.plates as any).users.reduce((a: number, n: number) => a + n, 0) as number
  assert.ok(own > 3, `the busiest tile has ${own}`); const go = (lod: number, on = true) => town.tile({ key, i, j, lod } as any, on)
  for (let n = 0; n < 2; n++) { await go(0); assert.equal(users(), own); await go(1); assert.equal(users(), 0); await go(0); assert.equal(users(), own); await go(0, false); assert.equal(users(), 0) }
})
