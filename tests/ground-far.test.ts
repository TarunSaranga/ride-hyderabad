// The distant view: the baked files fit the areas of today, no box stands where the game draws the houses itself, and the ground has no step where an area ends.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { gunzipSync } from 'node:zlib'
import { AREAS, hasTile, inside, TILE } from '../src/core/geo.ts'
import { inArea, joinHeights } from '../src/core/join.ts'
import { away, country, groups, pictured, REACH, RING, RS, TILES } from '../src/ground/far/frame.ts'
const from = process.env.FAR_FROM // the areas' own tables from another tree's public/world, as in src/ground/bake/far_bake.py
const root = fileURLToPath(new URL('..', import.meta.url)), file = (p: string) => from && p.startsWith('public/world/') && existsSync(from + p.slice(12)) && !p.includes('around') ? from + p.slice(12) : root + p, raw = (p: string) => { const b = readFileSync(file(p)), q = b[0] === 0x1f && b[1] === 0x8b ? gunzipSync(b) : b; return q.buffer.slice(q.byteOffset, q.byteOffset + q.length) as ArrayBuffer }, json = (p: string) => JSON.parse(Buffer.from(raw(p)).toString())
const areas = AREAS.filter(a => existsSync(file('public/' + inArea('world/height.json', a.id)))), heights = areas.map(a => ({ meta: json('public/' + inArea('world/height.json', a.id)), h: new Int16Array(raw('public/' + inArea('world/height.bin', a.id))), box: [...a.box] }))
const around = () => ({ meta: json('public/world/around.json'), h: new Int16Array(raw('public/world/around.bin')) })

test('the tiles are those that hold map, each shown by one area', () => {
  const k = new Set(TILES.map(t => t.i + '_' + t.j)); assert.equal(k.size, TILES.length); let n = 0; for (let i = -64; i < 64; i++) for (let j = -64; j < 64; j++) if (hasTile(i, j)) { n++; assert.ok(k.has(i + '_' + j), `${i}_${j}`) } assert.equal(n, TILES.length)
  assert.deepEqual(pictured(0), [-9, -10, 9, 10]) // HITEC City's picture is the same as when it was the only area
})
test('two areas say the same height along the border they share, and behind it the later one repeats the earlier', () => {
  const at = ({ meta: m, h }: (typeof heights)[number], x: number, z: number) => { const u = (x - m.x0) / m.step, v = (z - m.z0) / m.step, i = Math.floor(u), j = Math.floor(v), a = u - i, c = v - j; if (i < 0 || j < 0 || i + 1 >= m.nx || j + 1 >= m.nz) return NaN
    const k = j * m.nx + i; return ((h[k] * (1 - a) + h[k + 1] * a) * (1 - c) + (h[k + m.nx] * (1 - a) + h[k + m.nx + 1] * a) * c) / 100 }
  const bad: string[] = []; let shared = 0
  for (const [k, p] of heights.entries()) for (const [n, q] of heights.entries()) if (n > k) for (const [low, high] of [[p, q], [q, p]]) for (const a of [1, 0]) { // a 1: the border runs east and west, `low` lies south of it; 0: north and south, `low` lies east of it
    const o = 1 - a, line = low.box[a], s0 = Math.max(low.box[o], high.box[o]), s1 = Math.min(low.box[o + 2], high.box[o + 2]); if (Math.abs(line - high.box[a + 2]) > 0.01 || s1 - s0 < 8) continue
    let most = 0, where = 0
    for (let s = s0 + 4; s < s1 - 4; s += 4) for (const d of [0, low === p ? 4 : -4]) { const e = a ? Math.abs(at(low, s, line + d) - at(high, s, line + d)) : Math.abs(at(low, line + d, s) - at(high, line + d, s)); if (e > most) { most = e; where = s } } shared++
    if (most > 0.02) bad.push(`${areas[k].id} and ${areas[n].id}: ${most.toFixed(2)} m apart at ${(a ? [where, line] : [line, where]).map(v => v.toFixed(0)).join(', ')}`) }
  assert.ok(shared >= areas.length - 1, `${shared} borders found`); assert.deepEqual(bad, [])
})
test('the country reaches as far as the camera sees, past every border', () => { for (const { box: b } of AREAS) assert.ok(b[0] - RING.x0 >= REACH && b[1] - RING.z0 >= REACH && RING.x1 - b[2] >= REACH && RING.z1 - b[3] >= REACH); for (const v of Object.values(RING)) assert.ok(Number.isInteger(v / TILE)) })
test('the ground of the country fits the frame, leaves the tiles out and meets their rim', () => {
  const far = new Int16Array(raw('src/ground/far/ring.bin')), one = heights[0], own = (x: number, z: number) => { const m = one.meta, i = Math.round((x - m.x0) / m.step), j = Math.round((z - m.z0) / m.step); return i < 0 || j < 0 || i >= m.nx || j >= m.nz ? NaN : one.h[j * m.nx + i] / 100 }
  const c = country((x, z) => { const y = own(x, z); return y === y ? y : TILES.some(t => x >= t.i * TILE && x <= (t.i + 1) * TILE && z >= t.j * TILE && z <= (t.j + 1) * TILE) ? 0 : NaN }, far); let worst = 0
  for (let k = 0; k < c.index.length; k += 3) { const [a, b, d] = [0, 1, 2].map(q => c.index[k + q] * 3), x = (c.pos[a] + c.pos[b] + c.pos[d]) / 3, z = (c.pos[a + 2] + c.pos[b + 2] + c.pos[d + 2]) / 3; if (hasTile(Math.floor(x / TILE), Math.floor(z / TILE))) assert.fail(`country inside the map at ${x}, ${z}`); assert.ok(away(x, z) < REACH + 600) }
  // Along HITEC City's outer border the country's own lattice says what the area says.
  const W = (RING.x1 - RING.x0) / RS + 1; for (let z = -2560; z <= 2560; z += RS) for (const x of [2304]) if (![-1, 1].some(d => hasTile(Math.floor(x / TILE), Math.floor((z + d) / TILE)))) /* not where the next area begins */ worst = Math.max(worst, Math.abs(own(x, z) - far[(z - RING.z0) / RS * W + (x - RING.x0) / RS] / 100)); assert.ok(worst < 0.02, `${worst} m`)
})
// A bank or a terrace of the area itself may run out over its border, narrower than the 16 m of the rough ground outside: what counts is how far the ground outside lies above or below all the area has within 8 m along the border.
test('between the areas the ground goes on without a step', () => {
  const { meta: m, h } = joinHeights(heights, around()), at = (x: number, z: number) => h[Math.round((z - m.z0) / m.step) * m.nx + Math.round((x - m.x0) / m.step)] / 100, off: number[] = []
  for (const { meta: q } of heights) { const x1 = q.x0 + (q.nx - 1) * q.step, z1 = q.z0 + (q.nz - 1) * q.step, near = (x: number, z: number, X: number, Z: number) => { if (X >= m.x0 && Z >= m.z0 && X <= m.x0 + (m.nx - 1) * m.step && Z <= m.z0 + (m.nz - 1) * m.step) { const l: number[] = [], u = X === x ? 4 : 0, v = 4 - u; for (let k = -2; k <= 2; k++) { const p = x + k * u, r = z + k * v; if (p >= q.x0 && p <= x1 && r >= q.z0 && r <= z1) l.push(at(p, r)) } const y = at(X, Z); off.push(Math.max(0, y - Math.max(...l), Math.min(...l) - y)) } }
    for (let x = q.x0; x <= x1; x += 4) { near(x, q.z0, x, q.z0 - 4); near(x, z1, x, z1 + 4) } for (let z = q.z0; z <= z1; z += 4) { near(q.x0, z, q.x0 - 4, z); near(x1, z, x1 + 4, z) } }
  off.sort((a, b) => a - b); const p = (f: number) => off[Math.floor((off.length - 1) * f)] ?? 0; console.log(`# across the borders, 4 m apart: half ${p(0.5).toFixed(2)} m, 99 % ${p(0.99).toFixed(2)} m, most ${p(1).toFixed(2)} m of ${off.length}`); assert.ok(p(0.5) < 0.1 && p(0.99) < 1.2 && p(1) < 4)
})
test('boxes of the skyline: whole groups, none inside an area, none on a house the game draws', () => {
  const b = raw('src/ground/far/blocks.bin'), { counts, rows } = groups(b), n = counts.reduce((s, v) => s + v, 0); assert.equal(rows.length, n * 7); assert.ok(counts.length <= 40 && n > 9000 && n < 30000)
  const cells = new Map<string, number[][]>(); for (const a of AREAS) if (existsSync(file('public/' + inArea('world/buildings/all.json', a.id)))) for (const r of json('public/' + inArea('world/buildings/all.json', a.id)) as { p: number[][] }[]) { const c = [r.p.reduce((s, q) => s + q[0], 0) / r.p.length, r.p.reduce((s, q) => s + q[1], 0) / r.p.length], k = Math.floor(c[0] / 32) + '_' + Math.floor(c[1] / 32), l = cells.get(k); if (l) l.push(c); else cells.set(k, [c]) }
  let twice = 0; for (let k = 0; k < n; k++) { const [x, z, , , w, d] = rows.subarray(k * 7, k * 7 + 6); assert.ok(!inside(x, z) || away(x + 1, z + 1) > 0 || away(x - 1, z - 1) > 0, `box inside an area at ${x}, ${z}`); for (const [cx, cz] of cells.get(Math.floor(x / 32) + '_' + Math.floor(z / 32)) ?? []) if (Math.abs(cx - x) < w / 20 * 0.6 && Math.abs(cz - z) < d / 20 * 0.6) twice++ }
  assert.ok(twice < 5, `${twice} houses would stand twice`)
})
test('every area with tiles has its picture in both sizes', () => { const f = new Set(readdirSync(root + 'src/ground/far')); for (const a of areas) assert.ok(f.has(`over-${a.id}.webp`) && f.has(`over-${a.id}.s.webp`), a.id) })
