// A lake whose shore is a wall: the ground over the water is left out there, so the water itself has to reach the wall.
import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { depths, inside, sheet, type Body } from '../src/water/shape.ts'
import { Ground } from '../src/core/ground.ts'
const W = new URL('../public/world/areas/hussain-sagar/', import.meta.url), ground = (h: (i: number, j: number) => number) => ({ x0: 0, z0: 0, step: 4, part: (i0: number, j0: number, nx: number, nz: number) => Int16Array.from({ length: nx * nz }, (_, k) => h(i0 + k % nx, j0 + Math.floor(k / nx))) })

test('water is deep right up to a wall, though the height lattice is that of the wall\'s top', () => {
  // land up to x = 40 at +2 m, the lattice level with it to x = 48, the bed 2 m below the water beyond; the wall stands at x = 40
  const b: Body = { name: 'lake', y: 0, rings: [[[40, 0], [160, 0], [160, 160], [40, 160]]] }, g = ground(i => i <= 12 ? 200 : -200) as any, at = (d: Uint8Array, x: number) => d[20 * 40 + x / 4]
  const without = depths([sheet(b)], g, 4, 0, 0, 40, 40), d = depths([sheet({ ...b, wall: [[[35, 10], [57, 10], [57, 150], [35, 150]]] })], g, 4, 0, 0, 40, 40)
  assert.equal(at(without, 44), 0); for (const x of [36, 40, 44, 48, 52, 56]) assert.equal(at(d, x), 255, `x ${x}`); assert.equal(at(d, 32), 0); assert.equal(at(d, 60), at(without, 60))
  // the same strip in a piece of the lattice that begins elsewhere
  const p = depths([sheet({ ...b, wall: [[[35, 10], [57, 10], [57, 150], [35, 150]]] })], g, 4, 8, 5, 16, 30); for (let j = 0; j < 30; j++) for (let i = 0; i < 16; i++) assert.equal(p[j * 16 + i], d[(j + 5) * 40 + i + 8])
})
test('Hussain Sagar: no gap between the water and the walls of Tank Bund and NTR Marg', { skip: !existsSync(new URL('water.json', W)) }, async () => {
  const lakes = JSON.parse(readFileSync(new URL('water.json', W), 'utf8')) as Body[], m = JSON.parse(readFileSync(new URL('height.json', W), 'utf8')), g = new Ground(), raw = readFileSync(new URL('height.bin', W)); g.setHeights(m, new Int16Array(raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.length)))
  const S = lakes.map(b => sheet(b)), d = depths(S, g, 4, 0, 0, m.nx, m.nz), depth = (x: number, z: number) => { const u = (x - m.x0) / m.step, v = (z - m.z0) / m.step, i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, q = (i: number, j: number) => d[j * m.nx + i] / 255 * 4; return (q(i, j) * (1 - a) + q(i + 1, j) * a) * (1 - b) + (q(i, j + 1) * (1 - a) + q(i + 1, j + 1) * a) * b }
  for (const [name, rail] of [['Tank Bund', (await import('../src/landmarks/tank-bund/site.ts')).WALL], ['NTR Marg', (await import('../src/landmarks/ntr-marg/site.ts')).RAIL]] as [string, any][]) {
    const lines: number[][][] = typeof rail[0][0] === 'number' ? [rail] : rail; let n = 0, low = 0
    // half a metre to three metres from the wall, on the side where the lake is
    for (const l of lines) for (let k = 0; k + 1 < l.length; k++) { const [ax, az] = l[k], [bx, bz] = l[k + 1], len = Math.hypot(bx - ax, bz - az); for (let s = 1; s < len; s += 3) for (const o of [-3, -1.5, -0.5, 0.5, 1.5, 3]) { const x = ax + (bx - ax) * s / len - (bz - az) / len * o, z = az + (bz - az) * s / len + (bx - ax) / len * o; if (lakes.some(b => inside(b, x, z))) { n++; if (depth(x, z) < 1) low++ } } }
    assert.ok(n > 300, `${name}: ${n} places`); assert.ok(low <= n * .02, `${name}: ${low} of ${n} places by the wall without water`)
  }
})
