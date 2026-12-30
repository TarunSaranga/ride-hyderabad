// The bars of the two-wheelers turn: what belongs to them is marked in the files, and hands and grips stay together.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { MeshoptDecoder } from 'meshoptimizer'
import { readGlb } from '../src/traffic/glb.ts'
import { BARS, DOOR } from '../src/traffic/library.ts'
const D = new URL('../public/assets/vehicles/', import.meta.url), list: any[] = JSON.parse(readFileSync(new URL('vehicles.json', D), 'utf8')).vehicles
const open = async (f: string, names: string[]) => { await MeshoptDecoder.ready; const b = readFileSync(new URL(f, D)); return readGlb(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) as ArrayBuffer, MeshoptDecoder as any, names) }
const two = list.filter(e => !e.player && e.rider)

test('every two-wheeler of the traffic has a line its bars turn about, close to the front axle', () => {
  assert.equal(two.length, 4)
  for (const e of two) { const s = e.steer, w = e.wheels.find((q: any) => q.steer); assert.ok(s, e.id); const z = s.z + (w.y - s.y) * Math.tan(s.rake); assert.ok(Math.abs(z - w.z) < 0.17 && s.rake > 0.2 && s.rake < 0.6, `${e.id}: ${z - w.z}`) }
  for (const e of list) if (!two.includes(e)) assert.equal(e.steer, undefined, e.id)
})
test('fork, lamp and grips are marked, tank, seat and tail are not', async () => {
  for (const e of two) for (const [f, names] of [[e.file, ['lod0', 'lod1', 'lod2']], ...(e.nearFile ? [[e.nearFile, ['near']]] : [])] as [string, string[]][]) for (const [l, g] of (await open(f, names)).entries()) {
    const at = (x: number, y: number, z: number, part: (p: number) => boolean) => { let d = 9; for (let v = 0; v < g.pos.length / 3; v++) if (part(g.look[v * 4])) d = Math.min(d, Math.hypot(g.pos[v * 3] - x, g.pos[v * 3 + 1] - y, g.pos[v * 3 + 2] - z)); return d }, name = `${f} ${names[l]}`
    let n = 0, back = -9; for (let v = 0; v < g.pos.length / 3; v++) { const p = g.look[v * 4]; assert.ok(p <= DOOR || p === BARS, name); if (p === BARS) { n++; back = Math.max(back, g.pos[v * 3 + 2]) } } assert.ok(n > 30 && back < -0.1, `${name}: ${n} points, back to ${back}`)
    if (l < 2 || names[0] === 'near') for (const q of [e.rider.gripL, e.rider.gripR]) assert.ok(at(q.x, q.y, q.z, p => p === BARS) < 0.1, `${name}: grip ${at(q.x, q.y, q.z, p => p === BARS)}`)
    for (const q of e.lights.tail) assert.ok(at(q.x, q.y, q.z, p => p === 0) < at(q.x, q.y, q.z, p => p === BARS), name)
  }
})
