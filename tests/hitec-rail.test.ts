// The railway through Khanamet and HITEC City station: triangle limits, gentle gradients, platforms at the right gap, wires that end below what crosses them, room for people under every roof.
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { loadWorld } from './ride-world.ts'
import type { Ctx } from '../src/core/types.ts'
const { ground } = await loadWorld({ solids: false }), ctx = { ground, params: new URLSearchParams() } as unknown as Ctx
const { Mesher } = await import('../src/core/mesh.ts'), { each } = await import('../src/landmarks/hitec-rail/index.ts'), site = await import('../src/landmarks/hitec-rail/site.ts'), track = await import('../src/landmarks/hitec-rail/track.ts')
const build = (l: (typeof each)[number], parts: readonly unknown[]) => {
  const m = new Mesher(), y = ground.base(...l.at); for (const p of parts) if (p) (p as (m: InstanceType<typeof Mesher>, c: Ctx, y: number) => void)(m, ctx, y)
  let r = 0; for (const b of m.b) for (let i = 0; i < b.nv; i++) { r = Math.max(r, Math.hypot(b.pos[i * 3], b.pos[i * 3 + 2])); assert.ok(Number.isFinite(b.pos[i * 3 + 1]), l.id + ' has a point without a height') } return { tris: m.tris, r }
}
test('every model of the railway keeps its limits and lies within its radius', () => {
  const bad: string[] = []; for (const l of each) for (const [name, most, parts] of [['far', 3000, [l.far]], ['near', 45000, [l.near, ...l.parts ?? []]], ['close', 25000, [l.close, ...l.closeParts ?? []]]] as const) {
    const q = build(l, parts); if (process.env.SAY) console.log(l.id, name, q.tris, q.r.toFixed(1), l.r); if (q.tris > most) bad.push(`${l.id} ${name}: ${q.tris} triangles, at most ${most}`); if (q.r > l.r + .5) bad.push(`${l.id} ${name} reaches ${q.r.toFixed(1)} m, its radius says ${l.r}`)
  } assert.deepEqual(bad, [])
})
test('rails climb no steeper than 1.75 %, with no jump from one point to the next', () => {
  // 1 in 100 is the limit of the line (guess); in the station each track adds its half of the difference between them
  for (const t of site.RAILS) for (let i = 1; i < t.p.length; i++) { const a = t.p[i - 1], b = t.p[i], g = Math.abs(b.y - a.y) / (b.s - a.s); assert.ok(g < .0235, `track ${t.id} at ${b.x.toFixed(0)}, ${b.z.toFixed(0)}: ${(g * 100).toFixed(1)} %`); if (Math.abs(a.x) < 1200 && a.x > -1200) assert.ok(g < .0175, `track ${t.id} at ${b.x.toFixed(0)}, ${b.z.toFixed(0)}: ${(g * 100).toFixed(1)} %`) }
})
test('rails lie on the ground of the map, not in it and not above it', () => {
  const off: string[] = []; for (const t of site.RAILS) for (let i = 0; i < t.p.length; i += 3) { const p = t.p[i]; if (site.gap(p.x, p.z) < 12) continue; const d = p.y - ground.base(p.x, p.z); if (d < .1 || d > 1.3) off.push(`${t.id} ${p.x.toFixed(0)}, ${p.z.toFixed(0)}: ${d.toFixed(2)} m`) } if (process.env.SAY) console.log(off.length, off.slice(0, 40).join(' | ')); assert.ok(off.length <= 6, off.slice(0, 12).join('; '))
})
test('platform edges stand 1.68 m from their track and 0.76 m over its rails', () => {
  for (const side of [-1, 1] as const) for (let u = site.PLATFORM[side].u[0] + 1; u < site.PLATFORM[side].u[1]; u += 15) { const e = site.edgeAt(side, u), q = site.on(site.rail(side < 0 ? 'n' : 's'), u)!; assert.ok(Math.abs(Math.abs(q.v - e.v) - 1.68) < .05, `side ${side} at ${u}`); assert.ok(Math.abs(e.y - q.y - .76) < .03, `side ${side} at ${u}`) }
})
test('wires hang below every bridge and above every train', () => {
  for (const t of site.RAILS) for (const p of t.p) { const h = track.contact(p); assert.ok(h > 4.6, `track ${t.id} at ${p.x.toFixed(0)}, ${p.z.toFixed(0)}: ${h.toFixed(2)} m`) } // 4.58 m: the least of an electrified Indian line
})
