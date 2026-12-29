// What the game leaves out because houses hide it (src/core/hidden.ts): lines of sight through the real city must agree. A thing called hidden that a straight line from the eye still reaches would be a hole in the picture.
import assert from 'node:assert/strict'
import test from 'node:test'
import { Hidden, WallList } from '../src/core/hidden.ts'
import { eave } from '../src/build/city.ts'
import { hasWorld, loadCity } from './build-load.ts'
type P = readonly (readonly number[])[]
const box = (x0: number, z0: number, x1: number, z1: number): P => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]]
const world = (l: [P, number, number?][]) => { const w = new WallList(); for (const q of l) w.add(...q); const h = new Hidden(), o = w.out(); h.add(o); return { h, o } }
test('a wall hides what is behind it and lower, and nothing else', () => {
  const { h, o } = world([[box(-20, -30, 20, -20), 10]]); h.look(0, 2, 0)
  assert.ok(h.covers(0, -60, 5, 9), 'a low house right behind'); assert.ok(!h.covers(0, -60, 5, 60), 'a tower looks over it'); assert.ok(!h.covers(0, -12, 3, 5), 'before it'); assert.ok(!h.covers(60, -60, 5, 5), 'beside it'); assert.ok(!h.covers(45, -50, 8, 5), 'half beside it'); assert.ok(!h.covers(0, 40, 5, 5), 'behind the rider')
  h.look(0, 40, 0); assert.ok(!h.covers(0, -200, 5, 5), 'seen from a flyover above the roof'); h.look(0, 2, 0); assert.ok(h.covers(0, -60, 5, 9)); h.drop(o); h.look(0, 2, 0); assert.ok(!h.covers(0, -60, 5, 9), 'gone with its block')
})
test('through a gap between two houses one can look, and through parking under a house near by', () => {
  const { h } = world([[box(-20, -30, -0.5, -20), 10], [box(0.5, -30, 20, -20), 10]]); h.look(0, 2, 0); assert.ok(!h.covers(0, -60, 5, 9)); assert.ok(h.covers(-20, -55, 5, 9))
  const p = world([[box(-20, -30, 20, -20), 10, 85]]).h; p.look(0, 2, 0); assert.ok(!p.covers(0, -60, 5, 9)); p.look(0, 2, 120); assert.ok(p.covers(0, -60, 5, 9))
})
test('in every direction round the eye, across the seam of the circle too', () => {
  for (let k = 0; k < 360; k += 7) { const a = k * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), at = (u: number, v: number) => [u * c - v * s, u * s + v * c], { h } = world([[[at(20, -15), at(30, -15), at(30, 15), at(20, 15)], 12]]); h.look(0, 2, 0); const [x, z] = at(60, 0), [X, Z] = at(-60, 0); assert.ok(h.covers(x, z, 5, 10), `${k} degrees`); assert.ok(!h.covers(X, Z, 5, 10), `${k} degrees, the other way`) }
})
test('the real city: no line of sight reaches a house that is called hidden', { skip: !hasWorld }, t => {
  const { city } = loadCity(), solid: { p: P; top: number; x: number; z: number; r: number }[] = [], all: { x: number; z: number; r: number; top: number; n: number }[] = [], w = new WallList()
  city.recs.forEach((_, n) => { const pl = city.plan(n), r = Math.max(...pl.poly.map(q => Math.hypot(q[0] - pl.cx, q[1] - pl.cz))); all.push({ x: pl.cx, z: pl.cz, r, top: pl.top, n }); if (pl.st.pattern === 'open' || pl.st.pattern === 'net' || pl.st.ground === 'open') return; const top = Math.min(pl.roof, eave(pl)); w.add(pl.poly, top); solid.push({ p: pl.poly, top, x: pl.cx, z: pl.cz, r }) })
  const h = new Hidden(); h.add(w.out()); let seed = 7, rays = 0, hid = 0, near = 0; const rnd = () => (seed = Math.imul(seed, 48271) >>> 0) / 4294967296, roads = city.roads!.edges
  /** Is the line from the eye to a point stopped by a house before it arrives? */
  const stopped = (l: typeof solid, ex: number, ey: number, ez: number, x: number, y: number, z: number) => l.some(q => { const dx = x - ex, dz = z - ez, L = dx * dx + dz * dz, u = Math.max(0, Math.min(1, ((q.x - ex) * dx + (q.z - ez) * dz) / L)); if (Math.hypot(ex + dx * u - q.x, ez + dz * u - q.z) > q.r) return false
    const cut: number[] = []; for (let i = 0, j = q.p.length - 1; i < q.p.length; j = i++) { const [ax, az] = q.p[j], bx = q.p[i][0] - ax, bz = q.p[i][1] - az, d = dx * bz - dz * bx; if (Math.abs(d) < 1e-12) continue; const s = ((ax - ex) * bz - (az - ez) * bx) / d, v = ((ax - ex) * dz - (az - ez) * dx) / d; if (s > 0 && s < 1 && v > -1e-6 && v < 1 + 1e-6) cut.push(s) } return cut.some(s => ey + (y - ey) * s <= q.top + 1e-3) })
  for (let k = 0; k < 60; k++) {
    const e = roads[Math.floor(rnd() * roads.length)].pts as unknown as number[][], q = e[e.length >> 1], up = k % 6 ? 2 : 12, ex = q[0] + rnd(), ey = q[1] + up, ez = q[2] + rnd(); h.look(ex, ey, ez); const l = solid.filter(s => Math.hypot(s.x - ex, s.z - ez) < 1100)
    const things = all.filter(s => Math.hypot(s.x - ex, s.z - ez) < 600); near += things.length; const gone = things.filter(s => h.covers(s.x, s.z, s.r, s.top)); hid += gone.length
    for (let i = 0; i < 40 && gone.length; i++) { const s = gone[Math.floor(rnd() * gone.length)], a = rnd() * 6.283, y = s.top - rnd() * rnd() * 6, x = s.x + Math.cos(a) * s.r, z = s.z + Math.sin(a) * s.r; if (y < city.ground!(x, z)) continue; rays++; assert.ok(stopped(l, ex, ey, ez, x, y, z), `${city.recs[s.n].id} is in view from ${ex.toFixed(1)}, ${ey.toFixed(1)}, ${ez.toFixed(1)}`) }
  }
  t.diagnostic(`${rays} lines of sight; ${Math.round(hid / near * 100)} % of the houses within 600 m are hidden`); assert.ok(rays > 1500 && hid > near * 0.4)
})
