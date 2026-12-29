import test from 'node:test'
import assert from 'node:assert/strict'
import { strength } from '../src/sky/shafts.ts'
import { Quality } from '../src/core/quality.ts'
test('shafts of sunlight show with a low sun and mist, and not without a sun', () => {
  const low = strength(12, 1, 0.2, 0.3)
  assert.ok(low > 0.5)
  assert.equal(strength(-3, 1, 0.2, 0.3), 0, 'after sunset')
  assert.equal(strength(12, 1, 1, 0.3), 0, 'full cloud')
  assert.equal(strength(12, 0, 0.2, 0.3), 0, 'behind a cloud')
  assert.ok(strength(60, 1, 0.2, 0.3) < low, 'high sun')
  assert.ok(strength(12, 1, 0.2, 1) > low, 'thick mist')
})
test('weak machines and phones do not draw them', () => {
  const q = new Quality(), at = (l: number) => { q.level = l as 0; return q.p.shafts }
  assert.deepEqual([0, 1, 2, 3].map(at), [false, false, true, true])
  q.on('phone'); assert.equal(at(0), false)
})
