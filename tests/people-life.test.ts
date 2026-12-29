// Wind in the clothes, lids and lips: what life.ts works out from the bodies, and who blinks and talks when.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import { read, type MeshInfo, type PackData } from '../src/people/pack.ts'
import { extra } from '../src/people/extra.ts'
import { gear } from '../src/people/gear.ts'
import { BLINKS, MOUTH, enliven, face, lids, mouth } from '../src/people/life.ts'
const opt = { skip: !existsSync('public/assets/people/people.json') }
const A: any = { json: async (p: string) => JSON.parse(readFileSync('public/' + p, 'utf8')), bin: async (p: string) => { const b = gunzipSync(readFileSync('public/' + p)); return b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) }, image: async () => null }
let both: [PackData, PackData]; const get = async () => { if (!both) { const p = extra(await read(A, 'people')); both = [p, enliven(p)] } return both }
type Lod = MeshInfo['lods'][number]
const zone = (p: PackData, v: number) => p.verts[v * 6 + 1] >>> 16 & 255, byte = (p: PackData, v: number) => p.verts[v * 6 + 3] >>> 24, jaw = (p: PackData, v: number) => (p.verts[v * 6] & 7) + (p.verts[v * 6] >>> 16 & 7) * 8
const each = (l: Lod, f: (v: number) => void) => { for (let v = l.v0; v < l.v0 + l.nv; v++) f(v) }, y = (p: PackData, m: MeshInfo, v: number) => (p.verts[v * 6] >>> 16) / 65535 * m.bsize[1] + m.bmin[1]

test('every body has two eyes with lids, a jaw, and teeth behind the lips', opt, async () => {
  const [a, b] = await get(); b.meshes.forEach((m, i) => {
    const l = m.lods[0], was = a.meshes[i].lods[0]; let left = 0, right = 0, chin = 0, most = 0, gum = 0; const x = (v: number) => (b.verts[v * 6] & 65535) / 65535 * m.bsize[0] + m.bmin[0]
    each(l, v => { if (zone(b, v) === 7 && byte(b, v)) x(v) < 0 ? left++ : right++; if (zone(b, v) === 0 && jaw(b, v)) { chin++; most = Math.max(most, jaw(b, v)) } if (zone(b, v) === 23 && v >= l.v0 + was.nv) gum++ })
    assert.ok(left > 15 && right > 15 && Math.abs(left - right) < 12, `${m.id}: ${left} and ${right} points on the eyes`); assert.ok(chin > 40 && most > 55, `${m.id}: ${chin} points on the jaw, the lowest goes ${most} of 63`)
    assert.equal(gum, l.nv - was.nv, m.id); assert.ok(gum > 0, `${m.id} has no teeth`)
  })
})
test('nothing but the head goes down with the jaw, and the crown stays', opt, async () => {
  const [, b] = await get(); for (const m of b.meshes) { let top = -9; each(m.lods[0], v => { if (zone(b, v) === 0) top = Math.max(top, y(b, m, v)) }); each(m.lods[0], v => { if (zone(b, v) || !jaw(b, v)) return; assert.equal(b.verts[v * 6 + 4] & 255, 5, m.id + ': not on the head bone'); assert.ok(y(b, m, v) < top - 0.08 && y(b, m, v) > top - 0.3, m.id) }) }
})
test('cloth hangs loosest at the hem, and sarees looser than shirts', opt, async () => {
  const [, b] = await get(), most = new Map<string, number>(); for (const m of b.meshes) m.lods.forEach((l, k) => { let lo = 9, hem = 0, n = 0, all = 0; each(l, v => { if (zone(b, v) < 1 || zone(b, v) > 3) return; all = Math.max(all, byte(b, v)); lo = Math.min(lo, y(b, m, v)) }); each(l, v => { if (zone(b, v) >= 1 && zone(b, v) <= 3 && y(b, m, v) < lo + 0.06) { hem += byte(b, v); n++ } }); assert.ok(all > 15, `${m.id} ${k} is stiff`); if (!k) most.set(m.id, all / 255); if (/saree/.test(m.id)) assert.ok(hem / n > 120, `${m.id} ${k}: hem ${(hem / n).toFixed(0)}`) })
  assert.ok(Math.min(most.get('saree_silk')!, most.get('saree_cotton')!) > 2 * Math.max(most.get('office_m')!, most.get('tee_jeans')!), JSON.stringify([...most]))
})
test('the rest of the pack stays as it was: skin byte, shapes, triangles, pieces', opt, async () => {
  const [a, b] = await get(); assert.notEqual(a.verts, b.verts); const list = (p: PackData) => [...p.meshes, ...p.pieces]
  list(a).forEach((m, i) => { const w = list(b)[i]; assert.equal(m.id, w.id); m.lods.forEach((l, k) => { const n = w.lods[k], body = i < a.meshes.length, off = n.v0 - l.v0
    for (let v = l.v0; v < l.v0 + l.nv; v++) { const o = v * 6, q = (v + off) * 6, low = body && !k ? 0xfff8fff8 : 0xffffffff; assert.equal((a.verts[o] & low) >>> 0, (b.verts[q] & low) >>> 0); for (const f of [1, 2, 4, 5]) assert.equal(a.verts[o + f], b.verts[q + f]); assert.equal(a.verts[o + 3] & 0xffffff, b.verts[q + 3] & 0xffffff); if (!body || zone(a, v) === 0) assert.equal(a.verts[o + 3], b.verts[q + 3]) }
    for (let t = 0; t < l.ni; t++) assert.equal(a.index[l.i0 + t], b.index[n.i0 + t]); for (let t = 0; t < n.ni; t++) assert.ok(b.index[n.i0 + t] < n.nv) }) })
  assert.ok(gear(b).pack.pieces.length > b.pieces.length)
})
test('people blink as often as they do, for a third of a second, and not all at once', () => {
  for (const [rate, seed] of [[BLINKS.f, 4711], [BLINKS.m, 99], [BLINKS.m * BLINKS.talk, 31337]]) {
    let n = 0, shut = 0, was = 0; const dt = 1 / 120, T = 1200; for (let t = 0; t < T; t += dt) { const s = lids(t, seed, rate); assert.ok(s >= 0 && s <= 1); if (s > 0.5 && was <= 0.5) n++; if (s > 0) shut += dt; was = s }
    const per = n / T * 60; assert.ok(per > rate * 0.95 && per < rate * 1.3, `${per.toFixed(1)} blinks a minute, ${rate} asked for`); assert.ok(shut / n > 0.25 && shut / n < 0.4, `a blink takes ${(shut / n).toFixed(2)} s`)
  }
  let most = 0; for (let t = 0; t < 60; t += 0.05) { let k = 0; for (let i = 0; i < 100; i++) if (lids(t, i * 7919 + 13, 15) > 0.5) k++; most = Math.max(most, k) } assert.ok(most < 20, `${most} of 100 blink together`)
})
test('a mouth opens 2 to 7 times a second in talk, rests between phrases, and is shut in silence', () => {
  let n = 0, was = 0, quiet = 0, k = 0, top = 0; const dt = 1 / 120; for (let t = 0; t < 120; t += dt) { const o = mouth(t, 5, MOUTH.TALK); assert.ok(o >= 0 && o <= 1); assert.equal(mouth(t, 5, MOUTH.SHUT), 0); assert.ok(Math.abs(o - was) < 0.2, 'jumps'); if (o > 0.12 && was <= 0.12) n++; if (!o) quiet++; else top = Math.max(top, o); was = o; k++ }
  const talk = 120 * (1 - quiet / k); assert.ok(n / talk > 2 && n / talk < 7, `${(n / talk).toFixed(1)} a second`); assert.ok(quiet / k > 0.05 && quiet / k < 0.4, `quiet ${(quiet / k).toFixed(2)}`); assert.ok(top > 0.5)
})
test('lids and mouth fit in one number', () => {
  for (const l of [0, 0.3, 1]) for (const o of [0, 0.5, 1]) { const f = face(l, o); assert.ok(f < 4096 && Number.isInteger(f)); assert.ok(Math.abs(f % 64 / 63 - l) < 0.01 && Math.abs(Math.floor(f / 64) / 63 - o) < 0.01) }
  assert.equal(face(0, 0), 0)
})
