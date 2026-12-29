// The areas side by side: what the game puts together out of their files (src/core/join.ts), and the plan for the parts that are still to be built (pipeline/sections.json, docs/SECTIONS.md).
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import { AREAS, areaAt, givesWay, TILE } from '../src/core/geo.ts'
import { joined } from '../src/core/join.ts'
import { Packed } from '../src/props/pack.ts'
const get = async (p: string, kind: string): Promise<any> => { let b = readFileSync('public/' + p); if (b[0] === 0x1f && b[1] === 0x8b) b = gunzipSync(b); return kind === 'json' ? JSON.parse(b.toString()) : b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) }
const place = (id: string, p: string) => id === 'hitec' ? 'world/' + p : `world/areas/${id}/${p}`
/** x and z of every plant of a list. */
const plants = (raw: ArrayBuffer) => { const v = new DataView(raw), n = v.getUint32(4, true), x0 = v.getFloat32(8, true), z0 = v.getFloat32(12, true), nx = v.getFloat32(16, true) / 32, cells = nx * v.getFloat32(20, true) / 32, many = new Uint16Array(raw, 24, cells), px = new Uint8Array(raw, 24 + 2 * cells, n), pz = new Uint8Array(raw, 24 + 2 * cells + n, n), out: [number, number][] = []; let i = 0; for (let c = 0; c < cells; c++) for (const e = i + many[c]; i < e; i++) out.push([x0 + (c % nx) * 32 + (px[i] + 0.5) / 8, z0 + Math.floor(c / nx) * 32 + (pz[i] + 0.5) / 8]); assert.equal(i, n); return out }
const things = (raw: ArrayBuffer) => { const p = new Packed(raw); return [...p.tiles.keys()].flatMap(k => p.rows(k).map(r => [r[1], r[3]] as [number, number])) }
const sum = (l: [number, number][]) => l.reduce((s, [x, z]) => s + x * 3 + z, 0)

test('what an area put beyond its border gives way to the neighbour: every plant and thing of the rest is there, once', async () => {
  for (const [file, read] of [['scatter/plants_all.bin', plants], ['scatter/props.bin', things]] as const) {
    const all = read(await joined('world/' + file, get as any)), stay = (await Promise.all(AREAS.map(async (a, k) => read(await get(place(a.id, file), 'bin')).filter(([x, z]) => !givesWay(k, x, z))))).flat()
    assert.equal(all.length, stay.length, file); assert.ok(Math.abs(sum(all) - sum(stay)) < 1, `${file}: the same places`)
  }
})

const S = JSON.parse(readFileSync('pipeline/sections.json', 'utf8')).areas as { id: string; name: string; round: number; box: number[] }[]
const over = (a: number[], b: number[], m = 0) => Math.min(a[2], b[2]) - Math.max(a[0], b[0]) > m && Math.min(a[3], b[3]) - Math.max(a[1], b[1]) > m
/** Do they touch, be it only at a corner? HITEC City's border lies up to half a metre off the round figure. */
const touch = (a: number[], b: number[]) => over([a[0] - 1, a[1] - 1, a[2] + 1, a[3] + 1], b)
const tiles = (b: number[]) => { const s = new Set<string>(); for (let i = Math.floor(b[0] / TILE); i * TILE < b[2]; i++) for (let j = Math.floor(b[1] / TILE); j * TILE < b[3]; j++) s.add(i + '_' + j); return s }
test('the sections cover each place once, and an area that is built has the box of its section', () => {
  assert.equal(new Set(S.map(s => s.id)).size, S.length); S.forEach((a, i) => S.slice(i + 1).forEach(b => assert.ok(!over(a.box, b.box), `${a.id} and ${b.id} overlap`)))
  for (const s of S) { const a = AREAS.find(a => a.id === s.id); if (a) assert.deepEqual(a.box, s.box, s.id); else for (const b of AREAS) assert.ok(!over(b.box, s.box, 1), `${s.id} lies over ${b.id}`) }
})
test('sections of one round can be built at the same time: they share no border and no tile', () => {
  S.forEach((a, i) => S.slice(i + 1).forEach(b => { if (a.round !== b.round) return; assert.ok(!touch(a.box, b.box), `${a.id} and ${b.id} touch`); const t = tiles(a.box); for (const k of tiles(b.box)) assert.ok(!t.has(k), `${a.id} and ${b.id} share tile ${k}`) }))
})
test('every section touches one of an earlier round or a part of the map that was there before', () => {
  const old = AREAS.filter(a => !S.some(s => s.id === a.id)).map(a => a.box); for (const s of S) assert.ok([...old, ...S.filter(q => q.round < s.round).map(q => q.box)].some(b => touch(b, s.box)), s.id)
  assert.ok(areaAt(0, 0)?.id === 'hitec')
})
