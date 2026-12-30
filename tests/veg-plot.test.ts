// The planting by area and block (src/veg/plot.ts): the same plants as in the joined list, enough of them unpacked for the eye, and room for them in the table.
import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { AREAS } from '../src/core/geo.ts'
import { inArea, joined } from '../src/core/join.ts'
import { PLANTS } from '../src/core/kinds.ts'
import { open, openJson } from '../src/core/pack.ts'
import { BLOCK, cell, CELL, gap, LATTICE, NONE, rankOf, REACH, ROWS, Rows, SEEN, sheet, span, TALL, type Sheet } from '../src/veg/plot.ts'
const LIST = 'world/scatter/plants_all.bin', get = async (p: string, kind: 'json' | 'bin'): Promise<any> => { const b = readFileSync('public/' + p), a = b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) as ArrayBuffer; return kind === 'json' ? openJson(a) : open(a) }
const own: (Sheet | null)[] = await Promise.all(AREAS.map(async (a, k) => existsSync('public/' + inArea(LIST, a.id)) ? sheet(await get(inArea(LIST, a.id), 'bin'), k) : null))
/** Every plant of these lists as text, the number left out. */
const all = (l: (Sheet | null)[]) => { const o: string[] = []; for (let j = 0; j < LATTICE.nz; j++) for (let i = 0; i < LATTICE.nx; i++) for (const s of l) if (s) cell(s, LATTICE.x0 + i * CELL, LATTICE.z0 + j * CELL, p => o.push([p.x, p.y, p.z, p.kind, p.turn, p.scale, p.bare, p.lop].join())); return o.sort() }
test('the lists of the areas lie inside the tiles of their area', () => { for (const s of own) if (s) { const b = span(s.area); assert.ok(s.x0 >= b[0] && s.z0 >= b[1] && s.x0 + s.nx * CELL <= b[2] && s.z0 + s.nz * CELL <= b[3], AREAS[s.area].id); assert.equal((s.x0 - LATTICE.x0) % CELL, 0); assert.equal((s.z0 - LATTICE.z0) % CELL, 0) } })
test('area by area the same plants stand as in the joined list', async () => { const one = sheet(await joined(LIST, get), 0), a = all(own); let n = 0; const b: string[] = []; for (let j = 0; j < one.nz; j++) for (let i = 0; i < one.nx; i++) { const s = one.first[j * one.nx + i], e = one.first[j * one.nx + i + 1]; n += e - s } // the joined list has given way already; read as area 0 it would do so again, so its cells are read bare
  const [px, pz, lo, hi, kd, hd, sc] = one.plane, lop = new Map(Array.from(one.lopAt, (q, k) => [q, one.lop[k]])); for (let c = 0, i = 0, y = 0; c < one.nx * one.nz; c++) for (; i < one.first[c + 1]; i++) { const d = lo[i] | hi[i] << 8; y += d & 1 ? -(d + 1 >> 1) : d >> 1; b.push([one.x0 + c % one.nx * CELL + (px[i] + 0.5) / 256 * CELL, y / 50, one.z0 + Math.floor(c / one.nx) * CELL + (pz[i] + 0.5) / 256 * CELL, kd[i], hd[i], (sc[i] & 127) / 25, sc[i] > 127, lop.get(i) ?? 0].join()) }
  assert.equal(a.length, n); b.sort(); let bad = 0; for (let i = 0; i < n; i++) if (a[i] !== b[i]) bad++; assert.equal(bad, 0) })
test('a block has every plant that can be seen from where the rider is, and does not come and go at a limit', () => {
  for (const was of [0, 1, 2, 3, 4, 5, 6]) for (let d = 0; d < 3700; d += 7) { const r = rankOf(d, 3700, was); assert.ok(r < NONE); assert.ok(TALL[r] * SEEN <= d, `rank ${r} at ${d} m`) }
  for (const at of [...REACH.slice(1), 3700]) { let r = NONE, n = 0; for (let k = 0; k < 60; k++) { const q = rankOf(at + (k & 1 ? 20 : -20), 3700, r); if (q !== r) n++; r = q } assert.ok(n <= 2, `${n} changes at ${at} m`) }
})
test('the table has room for what the eye reaches, wherever the rider is', () => {
  const meta = JSON.parse(readFileSync('public/assets/veg/veg.json', 'utf8')).plants as { key: string; H: number }[], H: number[] = []; for (const p of PLANTS) H[p.id] = Math.max(0, ...meta.filter(m => m.key === p.key).map(m => m.H))
  const B: { box: number[]; n: number[] }[] = []; for (let z = LATTICE.z0; z < LATTICE.z0 + LATTICE.nz * CELL; z += BLOCK) for (let x = LATTICE.x0; x < LATTICE.x0 + LATTICE.nx * CELL; x += BLOCK) { const n = TALL.map(() => 0); for (const s of own) if (s) for (let j = 0; j < BLOCK; j += CELL) for (let i = 0; i < BLOCK; i += CELL) cell(s, x + i, z + j, p => { for (let r = 0; r < NONE; r++) if (H[p.kind] * p.scale > TALL[r]) n[r]++ }); if (n[0]) B.push({ box: [x, z, x + BLOCK, z + BLOCK], n }) }
  for (const [far, rows] of [[1800, ROWS[0]], [3700, ROWS[1]]]) { let most = 0, at = ''; for (const c of B) { const x = c.box[0] + 256, z = c.box[1] + 256; let n = 0; for (const b of B) { const r = rankOf(gap(b.box, x, z), far, NONE); if (r < NONE) n += Math.ceil(b.n[r] / 512) } if (n > most) { most = n; at = `${x} ${z}` } } console.log(`# far ${far}: at most ${most} of ${rows} rows, at ${at}`); assert.ok(most < rows * 0.85) }
})
test('rows given back are given out again', () => { const r = new Rows(10), a = r.take(4), b = r.take(3), c = r.take(3); assert.equal(r.take(1), -1); r.give(a, 4); r.give(c, 3); assert.equal(r.take(5), -1); r.give(b, 3); assert.equal(r.left, 10); assert.equal(r.take(10), 0) })
