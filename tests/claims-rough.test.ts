// Far from the rider landmarks stand on the rough ground (src/core/terrain.ts). What they take over must not depend on where the ride began.
import assert from 'node:assert/strict'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { test } from 'node:test'
import { loadWorld } from './ride-world.ts'
import { Mesher } from '../src/core/mesh.ts'
import { Ground } from '../src/core/ground.ts'
import { AREAS } from '../src/core/geo.ts'
import { inArea } from '../src/core/join.ts'
import { askLandmarks, leftOut } from '../src/build/claims.ts'
import { claims, handOver } from '../src/towers/claims.ts'
const pub = new URL('../public/', import.meta.url), dir = new URL('../src/landmarks/', import.meta.url), skip = existsSync(new URL('world/around.bin', pub)) ? false : 'not baked', json = (p: string) => JSON.parse(readFileSync(new URL(p, pub), 'utf8'))
test('landmarks take over the same buildings on rough ground as on exact ground', { skip }, async t => {
  const { ground, roads, solids } = await loadWorld({ solids: false }), rough = new Ground(), b = readFileSync(new URL('world/around.bin', pub)); rough.setCoarse({ ...json('world/around.json'), h: new Int16Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength)) }, 4, AREAS.map(a => a.box)); rough.decks = ground.decks
  const every = (f: string) => AREAS.map(a => inArea(f, a.id)).filter(p => existsSync(new URL(p, pub))).map(json), recs = every('world/buildings/all.json').flat(), towers = every('world/towers.json').flatMap(q => q.towers), carry = [...new Set(recs.flatMap((r: any) => r.lm ? [r.lm] : []))] as string[]
  const files = (f: string) => Object.fromEntries(readdirSync(dir).filter(id => existsSync(new URL(`${id}/${f}`, dir))).map(id => [`./${id}/${f}`, () => import(new URL(`${id}/${f}`, dir).href)])) as any, quiet = () => {}
  const run = async (g: Ground) => {
    const rng = (s: number) => { let a = s || 1; const n = () => (a = Math.imul(a, 48271) >>> 0) / 4294967296; return { next: n, range: (x: number, y: number) => x + n() * (y - x), int: (x: number, y: number) => Math.floor(x + n() * (y - x + 1)), pick: (l: any[]) => l[Math.floor(n() * l.length)] } }
    const ctx: any = { ground: g, roads, solids, env: { hour: 16, night: 0 }, quality: { level: 2, p: {} }, params: new URLSearchParams(), rng }, draw = (l: any) => { const [x, z] = l.at, y = g.base(x, z), m = new Mesher(); l.far(m, ctx, y); return { built: m.out(), x, y, z } }
    return { towers: handOver(towers, await claims(files('ids.ts'), files('index.ts'), ctx.params, draw, quiet)).gone.sort(), houses: [...leftOut(recs as any, await askLandmarks(carry, files('ids.ts'), files('index.ts'), ctx.params, draw, quiet)).gone].sort() }
  }
  const a = await run(ground), c = await run(rough); t.diagnostic(`${a.towers.length} towers, ${a.houses.length} houses`); assert.ok(a.houses.length > 20); assert.deepEqual(c, a)
})
