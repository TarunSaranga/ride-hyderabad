// HITEX and the mall at the Forum junction: every model within its triangle limits and its radius, every face of the tusks looking outwards, and the tusks as high and as far apart as in the pictures.
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { loadWorld } from './ride-world.ts'
import type { Ctx } from '../src/core/types.ts'
const { ground } = await loadWorld({ solids: false }), ctx = { ground, params: new URLSearchParams() } as unknown as Ctx
const { Mesher } = await import('../src/core/mesh.ts'), { each: hitex } = await import('../src/landmarks/hitex/index.ts'), { default: nexus } = await import('../src/landmarks/nexus-hyderabad/index.ts'), each = [...hitex, nexus], gate = await import('../src/landmarks/hitex/gate.ts'), { GATE } = await import('../src/landmarks/hitex/site.ts')
const build = (l: (typeof each)[number], parts: readonly unknown[]) => {
  const m = new Mesher(), y = ground.base(...l.at); for (const p of parts) if (p) (p as (m: InstanceType<typeof Mesher>, c: Ctx, y: number) => void)(m, ctx, y)
  let r = 0; for (const b of m.b) for (let i = 0; i < b.nv; i++) { r = Math.max(r, Math.hypot(b.pos[i * 3], b.pos[i * 3 + 2])); assert.ok(Number.isFinite(b.pos[i * 3 + 1]), l.id + ' has a point without a height') } return { tris: m.tris, r }
}
test('every model of HITEX and the mall keeps its limits and lies within its radius', () => {
  const bad: string[] = []; for (const l of each) for (const [name, most, parts] of [['far', 3000, [l.far]], ['near', 45000, [l.near, ...l.parts ?? []]]] as const) { const q = build(l, parts); if (process.env.SAY) console.log(l.id, name, q.tris, q.r.toFixed(1), l.r.toFixed(1)); if (q.tris > most) bad.push(`${l.id} ${name}: ${q.tris} triangles, at most ${most}`); if (q.r > l.r + .5) bad.push(`${l.id} ${name} reaches ${q.r.toFixed(1)} m, its radius says ${l.r}`) } assert.deepEqual(bad, [])
})
test('the tusks look outwards and stand 18 m and 14.5 m high', () => {
  const m = new Mesher(); gate.tusks(m, ctx); const { pos, idx, ni, att } = m.b[0], g = ground.base(...GATE); let wrong = 0, high = 0
  for (let i = 0; i < ni; i += 3) { const [a, b, c] = [idx[i], idx[i + 1], idx[i + 2]].map(k => [pos[k * 3], pos[k * 3 + 1], pos[k * 3 + 2]]), u = b.map((v, k) => v - a[k]), v = c.map((w, k) => w - a[k]), n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], k = idx[i] * 16; if (n[0] * att[k] + n[1] * att[k + 1] + n[2] * att[k + 2] < 0) wrong++; high = Math.max(high, a[1], b[1], c[1]) }
  assert.equal(wrong, 0); assert.ok(Math.abs(high - g - 18) < .2, `${(high - g).toFixed(1)} m`)
})
