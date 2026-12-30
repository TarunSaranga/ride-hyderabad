// The sheet of a lake reaches a square past the shore, under the banks. Behind a dam the land can lie lower than the water: `dry` keeps the sheet away from there.
import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { sheet, type Body, type Sheet } from '../src/water/shape.ts'

const W = new URL('../public/world/areas/ameenpur/', import.meta.url), CELL = 16
const squares = (s: Sheet) => { const o = new Set<string>(); for (let k = 0; k < s.index.length; k += 6) o.add(`${s.pos[s.index[k] * 3] / CELL},${s.pos[s.index[k] * 3 + 2] / CELL}`); return o }
test('squares named in `dry` get no water, all others stay', () => {
  const b: Body = { name: 'tank', y: 5, rings: [[[3, 3], [60, 3], [60, 60], [3, 60]]] }, all = squares(sheet(b)), cut = squares(sheet({ ...b, dry: [[4, 0], [4, 1]] }))
  assert.ok(all.has('4,0') && all.has('4,1')); assert.equal(cut.size, all.size - 2); assert.ok(!cut.has('4,0') && !cut.has('4,1'))
})
test('no water stands in the fields below the dam of Ameenpur Lake', { skip: !existsSync(new URL('water.json', W)) }, () => {
  const lake = (JSON.parse(readFileSync(new URL('water.json', W), 'utf8')) as Body[]).find(b => b.dry?.length)!, m = JSON.parse(readFileSync(new URL('height.json', W), 'utf8')), raw = readFileSync(new URL('height.bin', W)), h = new Int16Array(raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.length)), S = squares(sheet(lake))
  assert.equal(lake.name, 'Ameenpur Lake')
  // the foot of the dam, 25 to 60 m behind its crest (pipeline/ameenpur/facts.py)
  let low = 0; for (const [x, z] of [[-6085, -9300], [-6000, -9245], [-5945, -9190], [-5910, -9140]]) for (const d of [0, 14, 28]) { const X = x - d * .8, Z = z + d * .6, y = h[Math.round((Z - m.z0) / m.step) * m.nx + Math.round((X - m.x0) / m.step)] / 100; if (y < lake.y) low++; assert.ok(!S.has(`${Math.floor(X / CELL)},${Math.floor(Z / CELL)}`), `water over the field at ${X.toFixed(0)}, ${Z.toFixed(0)}`) }
  assert.ok(low > 6, `${low} of 12 places lie lower than the lake`)
})
