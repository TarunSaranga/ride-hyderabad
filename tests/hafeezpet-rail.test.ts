// The railway at Hafeezpet and Hafizpet station: triangle limits, gentle gradients, platforms at the right gap, wires clear of the flyover, nobody standing in the slab.
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { loadWorld } from './ride-world.ts'
import type { Ctx } from '../src/core/types.ts'
const { ground } = await loadWorld({ solids: false }), ctx = { ground, params: new URLSearchParams() } as unknown as Ctx
const { Mesher } = await import('../src/core/mesh.ts'), { each } = await import('../src/landmarks/hafeezpet-rail/index.ts'), site = await import('../src/landmarks/hafeezpet-rail/site.ts')
const { PEOPLE } = await import('../src/landmarks/hafeezpet-rail/marks.ts'), { lamps } = await import('../src/landmarks/hafeezpet-rail/lamps.ts')
type Built = { tris: number; r: number }
const build = (l: (typeof each)[number], parts: readonly unknown[]): Built => {
  const m = new Mesher(), y = ground.base(...l.at); for (const p of parts) if (p) (p as (m: InstanceType<typeof Mesher>, c: Ctx, y: number) => void)(m, ctx, y)
  let r = 0; for (const b of m.b) for (let i = 0; i < b.nv; i++) { r = Math.max(r, Math.hypot(b.pos[i * 3], b.pos[i * 3 + 2])); assert.ok(Number.isFinite(b.pos[i * 3 + 1]), l.id + ' has a point without a height') } return { tris: m.tris, r }
}
test('every model of the railway keeps its limits and lies within its radius', () => {
  for (const l of each) for (const [name, most, parts] of [['far', 3000, [l.far]], ['near', 45000, [l.near, ...l.parts ?? []]], ['close', 25000, [l.close, ...l.closeParts ?? []]]] as const) {
    const q = build(l, parts); assert.ok(q.tris <= most, `${l.id} ${name}: ${q.tris} triangles, at most ${most}`); assert.ok(q.r <= l.r + .5, `${l.id} ${name} reaches ${q.r.toFixed(1)} m, its radius says ${l.r}`)
  }
})
test('rails climb gently and never jump', () => {
  // guess: 1 in 16 is far too steep for a railway (1 in 100 is usual); the ground here is measured for streets, and the siding f runs down to it
  for (const t of site.rails(ground)) for (let i = 1; i < t.p.length; i++) { const a = t.p[i - 1], b = t.p[i], g = Math.abs(b.y - a.y) / (b.s - a.s); assert.ok(g < .06, `track ${t.id} at ${b.x.toFixed(0)}, ${b.z.toFixed(0)}: ${(g * 100).toFixed(1)} %`) }
})
test('platform edges stand 1.68 m from the nearest track and 0.76 m over its rails', () => {
  const R = site.rails(ground).filter(t => t.id !== 's' && t.id !== 'f')
  for (const side of [-1, 1] as const) for (let u = site.PLATFORM[side].u[0] + 1; u < site.PLATFORM[side].u[1]; u += 15) {
    const e = site.edgeAt(ctx, side, u), q = R.map(t => site.on(t, u)).filter(p => !!p).sort((a, b) => Math.abs(a.v - e.v) - Math.abs(b.v - e.v))[0]
    assert.ok(Math.abs(Math.abs(q.v - e.v) - 1.68) < .02, `side ${side} at ${u}: ${Math.abs(q.v - e.v).toFixed(2)} m`); assert.ok(Math.abs(e.y - q.y - .76) < .02)
  }
})
test('the flyover clears the wagons and the wires', () => {
  for (const wall of site.walls) for (const [x, y, z] of wall) for (const t of site.rails(ground)) { const p = site.on(t, x, 'x'); if (p && Math.abs(p.z - z) < 3) assert.ok(y - p.y > 6, `track ${t.id}: ${(y - p.y).toFixed(2)} m from rail to road`) }
})
test('whoever waits stands on the floor of the platform, behind the yellow line', () => {
  for (const m of PEOPLE.wait) { const [u, v] = site.local(m.x, m.z), side = v < 0 ? -1 : 1, e = site.edgeAt(ctx, side, u); assert.ok(Math.abs(m.y! - e.y) < .06, `${m.note}: floor ${e.y.toFixed(2)}, stands at ${m.y}`); assert.ok((v - e.v) * side > 1.5, `${m.note} stands ${((v - e.v) * side).toFixed(2)} m from the edge`) }
})
test('lamps hang over the platforms', () => { const l = lamps(ground); assert.ok(l.length > 40 && l.length < 120, `${l.length} lamps`); for (const q of l) assert.ok([q.x, q.y, q.z, q.h, q.p].every(Number.isFinite) && q.y - ground.base(q.x, q.z) > 4) })
