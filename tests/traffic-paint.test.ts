// Car paint: which vehicles have metal flakes in it, that the number arrives where the shader reads it, and that the lacquer stays off what is not lacquered.
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { dressBox, dressVehicle, flakes, ink } from '../src/traffic/looks.ts'
import { PAL } from '../src/traffic/pal.ts'
import { TYPES } from '../src/traffic/types.ts'

const seeds = Array.from({ length: 4000 }, (_, k) => (k + 0.5) / 4000), car = TYPES.find(t => t.car)!, two = TYPES.find(t => t.two && t.key !== 'cycle')!
const dressed = (t: (typeof TYPES)[number]) => seeds.map(u => { const P = new Uint8Array(PAL * 4); dressVehicle(P, 0, t, u, 0); return P }), is = (P: Uint8Array, c: string) => ink(c).every((v, k) => v === P[k])
test('silver and grey always shimmer, white hardly ever', () => {
  const all = dressed(car), silver = all.filter(P => is(P, '#b9bcbe') || is(P, '#7d8285')), white = all.filter(P => is(P, '#e9e9e6')); assert.ok(silver.length > 500 && white.length > 1000, `${silver.length} silver, ${white.length} white`)
  assert.ok(silver.every(P => P[4] >= 0.6 * 255 - 1)); const share = white.filter(P => P[4] > 0).length / white.length; assert.ok(share > 0.04 && share < 0.17, `${share} of the white ones`)
})
test('two-wheelers have shares of their own; buses, lorries and rickshaws are painted plainly', () => {
  assert.ok(dressed(two).some(P => P[4] > 0)); for (const t of TYPES) if (!t.car && !t.two) assert.ok(dressed(t).every(P => P[4] === 0), t.key)
  assert.equal(flakes(car, ink('#123456'), 0), 0) // a colour nobody has listed
})
test('dust and the bands of a bus stay where they were', () => {
  for (const t of TYPES) for (const P of dressed(t).slice(0, 200)) { assert.ok(P[7] > 0, `${t.key}: no dust`); if (t.key === 'bus') assert.equal(P[19], 255) }
})
test('the lacquer begins below a roughness of 0.45: every vehicle has it, the cloth box of a food rider does not', () => {
  for (const t of TYPES) assert.ok(dressed(t).every(P => P[3] > 0 && P[3] / 255 < 0.45), t.key); const P = new Uint8Array(PAL * 8); dressBox(P, 1, 0); assert.ok(P[PAL * 4 + 3] / 255 > 0.45)
})
