// What the build finds out about the landmarks beforehand (tools/census.ts) must be what the game would find out by loading them all, and only those within sight are loaded.
import assert from 'node:assert/strict'
import { readdirSync } from 'node:fs'
import { test } from 'node:test'
import { AREAS } from '../src/core/geo.ts'
import { lotsOf, within } from '../src/landmarks/census.ts'
import { SIGHT } from '../src/landmarks/plan.ts'
import { census } from '../tools/census.ts'
const c = await census(() => {}), folders = readdirSync('src/landmarks', { withFileTypes: true }).filter(d => d.isDirectory() && readdirSync(`src/landmarks/${d.name}`).includes('index.ts')).map(d => d.name)
test('every landmark is known with its places, and what it replaces', () => {
  assert.deepEqual(c.places.map(p => p.folder).sort(), folders.sort()); for (const p of c.places) { assert.ok(p.at.length, `${p.folder}: no place, so it is always loaded`); for (const q of p.at) assert.ok(q.every(Number.isFinite), p.folder) }
  assert.ok(c.towers.length > 20 && c.houses.length > 200); assert.equal(new Set(c.houses).size, c.houses.length)
})
test('each folder is in one bundle, and whatever can be seen is loaded wherever one stands', () => {
  const lots = lotsOf(folders, c); assert.deepEqual(lots.flatMap(l => l.folders).sort(), [...folders].sort()); let most = 0, sum = 0, n = 0
  for (const { box: b } of AREAS) for (const x of [b[0], (b[0] + b[2]) / 2, b[2]]) for (const z of [b[1], (b[1] + b[3]) / 2, b[3]]) {
    const here = new Set(lots.filter(l => within(l, x, z, SIGHT + 1000)).flatMap(l => l.folders)); for (const p of c.places) if (p.at.some(q => Math.hypot(q[0] - x, q[1] - z) - q[2] < SIGHT)) assert.ok(here.has(p.folder), p.folder); most = Math.max(most, here.size); sum += here.size; n++
  }
  console.log(`${folders.length} folders in ${lots.length} bundles; loaded: ${Math.round(sum / n)} on average, ${most} at most`); assert.ok(sum / n < folders.length)
})
test('without a census everything is loaded at once, as before', () => { const l = lotsOf(folders, null); assert.equal(l.length, 1); assert.ok(within(l[0], 1e6, 1e6, 1)) })
