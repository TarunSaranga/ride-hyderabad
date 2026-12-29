import test from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { CityPlan, type House } from '../src/core/citymap.ts'
import { bake } from '../src/core/lightmap-bake.ts'
import { type Baked, BLOCK, COARSE, fileOf, FINE, GROUND, hasBlock, HEIGHTS, LAYERS, pack, unpack, WALLS } from '../src/core/lightmap-file.ts'
import { BOUNDS } from '../src/core/geo.ts'
// The baked light (src/core/lightmap-bake.ts): does it agree with what can be worked out by hand, and is there a file for every part of the map?
const row = (id: string, x0: number, x1: number, h: number): House => ({ id, p: [[x0, -400], [x1, -400], [x1, 900], [x0, 900]], y: 5, h, lv: Math.round(h / 4), use: 'apartments', style: 'house', seed: 1, col: 0 })
const flat = { x0: -2300, z0: -2500, nx: 2, nz: 2, step: 5000, h: new Int16Array(4).fill(500) }, city = (l: House[]) => bake(new CityPlan(l, [], null, flat), 0, 0)
const ground = (b: Baked, x: number, z: number) => b.ground[Math.floor(z / FINE) * GROUND + Math.floor(x / FINE)] / 255, wall = (b: Baked, layer: number, dir: number, x: number, z: number) => b.walls[((layer * WALLS + Math.floor(z / COARSE)) * WALLS + Math.floor(x / COARSE)) * 4 + dir] / 255
// A long street from north to south, 16 m wide (x 200 to 216), between two rows 24 m high.
const street = city([row('west', 160, 200, 24), row('east', 216, 256, 24)]), open = city([])

test('in the open everything sees the whole sky', () => { assert.ok(open.ground.every(v => v === 255)); for (let l = 0; l < HEIGHTS.length; l++) for (let d = 0; d < 4; d++) assert.ok(wall(open, l, d, 250, 250) > 0.99) })
test('the middle of a long street sees what the formula says', () => {
  // Between two endless walls level ground sees sin(a) of the sky, a = the angle from straight up to the roof line. Baked at 206 (6 m and 10 m from the walls).
  const want = (6 / Math.hypot(6, 24) + 10 / Math.hypot(10, 24)) / 2, got = ground(street, 206, 256); assert.ok(Math.abs(got - want) < 0.06, `${got.toFixed(3)} is not ${want.toFixed(3)}`)
})
test('walls: dim at the foot, brighter higher up, and only on the side of the street', () => {
  const foot = wall(street, 0, 0, 196, 256), up = wall(street, 1, 0, 196, 256), over = wall(street, 2, 0, 196, 256); assert.ok(foot < up && up < over, `${foot} ${up} ${over}`); assert.ok(foot < 0.45 && over > 0.97)
  assert.ok(wall(street, 0, 2, 164, 256) > 0.97, 'the back of the western row looks over open land'); assert.ok(wall(street, 0, 0, 252, 256) > 0.97, 'so does the back of the eastern row')
})
test('blocks fit together: a house across the border still shades', () => { const b = bake(new CityPlan([row('beyond', -30, -4, 40)], [], null, flat), 0, 0); assert.ok(ground(b, 2, 256) < 0.75); assert.ok(ground(b, 400, 256) > 0.99) })
test('packing loses less than one can see', () => { const b = unpack(pack(street).buffer as ArrayBuffer); street.ground.forEach((v, i) => assert.ok(Math.abs(v - b.ground[i]) <= 2)); street.walls.forEach((v, i) => assert.ok(Math.abs(v - b.walls[i]) <= 3)); assert.throws(() => unpack(new ArrayBuffer(8))) })
test('every block of the map has its file, and no other', () => {
  const want = new Set<string>(); for (let j = Math.floor(BOUNDS.z0 / BLOCK); j * BLOCK < BOUNDS.z1; j++) for (let i = Math.floor(BOUNDS.x0 / BLOCK); i * BLOCK < BOUNDS.x1; i++) if (hasBlock(i, j)) want.add(fileOf(i, j).split('/').pop()!)
  assert.deepEqual(readdirSync('public/world/light').sort(), [...want].sort()); const px = unpack(new Uint8Array(readFileSync('public/' + fileOf(0, 0))).buffer); assert.equal(px.walls.length, WALLS * WALLS * 4 * LAYERS)
})
