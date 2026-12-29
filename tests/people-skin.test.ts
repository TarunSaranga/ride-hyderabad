// How round the skin is, for the light that spreads in it (src/people/bend.ts). Run: node --test tests/people-skin.test.ts
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import { bend, bends, ROUND } from '../src/people/bend.ts'
import type { PackData } from '../src/people/pack.ts'

/** A ball of radius r (metres). */
function ball(r: number) {
  const P: number[] = [], N: number[] = [], I: number[] = [], A = 24, B = 12
  for (let j = 0; j <= B; j++) for (let i = 0; i <= A; i++) { const a = i / A * 2 * Math.PI, b = j / B * Math.PI, n = [Math.sin(b) * Math.cos(a), Math.cos(b), Math.sin(b) * Math.sin(a)]; N.push(...n); P.push(...n.map(v => v * r)) }
  for (let j = 0; j < B; j++) for (let i = 0; i < A; i++) { const a = j * (A + 1) + i, b = a + A + 1; I.push(a, a + 1, b, a + 1, b + 1, b) }
  return bends(P.length / 3, P, N, I)
}
test('a ball is as round as one over its radius', () => { for (const r of [0.1, 0.02, 0.008]) for (const k of ball(r)) assert.ok(Math.abs(k * r - 1) < 0.02, `radius ${r}: ${k}`) })
test('a flat sheet is not round at all', () => assert.deepEqual([...bends(3, [0, 0, 0, 1, 0, 0, 0, 0, 1], [0, 1, 0, 0, 1, 0, 0, 1, 0], [0, 1, 2])], [0, 0, 0]))
test('people: fingers are rounder than foreheads, only skin is written, normals stay', () => {
  const j = JSON.parse(readFileSync('public/assets/people/people.json', 'utf8')), raw = readFileSync('public/assets/people/' + j.mesh.file), b = raw[0] === 31 ? gunzipSync(raw) : raw, buf = b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) as ArrayBuffer
  const before = new Uint32Array(buf, 0, j.mesh.vertices * 6), verts = before.slice(), t0 = performance.now(); bend({ verts, index: new Uint16Array(buf, j.mesh.indexOffset, j.mesh.indices), meshes: j.meshes.map((m: any) => ({ ...m, bmin: m.box.min, bsize: m.box.size })) } as PackData); const ms = performance.now() - t0
  const got: Record<string, number[]> = { hand: [], head: [] }
  for (let o = 0; o < verts.length; o += 6) {
    assert.equal(verts[o + 3] & 0xffffff, before[o + 3] & 0xffffff); const zone = verts[o + 1] >>> 16 & 255, k = (verts[o + 3] >>> 24) / 255 * ROUND, bone = verts[o + 4] & 255; if (zone) { assert.equal(k, 0); continue }
    if ([10, 11, 12, 17, 18, 19].includes(bone)) got.hand.push(k); else if (bone === 5) got.head.push(k)
  }
  const mid = (l: number[]) => l.sort((a, b) => a - b)[l.length >> 1]; console.log(`hand ${mid(got.hand).toFixed(0)} / m, head ${mid(got.head).toFixed(0)} / m, ${ms.toFixed(0)} ms`); assert.ok(mid(got.hand) > 1.3 * mid(got.head))
})
