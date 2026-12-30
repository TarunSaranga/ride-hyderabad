// The generic buildings: planning, all levels of detail over the real city, compound walls, lettering.
import test from 'node:test'
import assert from 'node:assert/strict'
import { Mesher } from '../src/core/mesh.ts'
import { between, cityBuilding, cityClutter, shopsOf } from '../src/build/city.ts'
import { detail } from '../src/build/detail.ts'
import { HOUSES, INVENTED, invented, realNames, realOf, same, SMALL, words, type Lettering } from '../src/build/names.ts'
import { halves } from '../src/core/levels.ts'
import { Loans } from '../src/build/loans.ts'
import { SHOP_NAMES } from '../src/build/shopnames.ts'
import { BLIND, City, clean, tenants } from '../src/build/plan.ts'
import { AH, AW, BIG, cellsFor, emOf, FIXED, layout, pickCell, PLATE, plateAt, PLATE_H, PLATE_W, PLATES, realFace, SMALL_ROWS, stripOf, SW } from '../src/build/signs.ts'
import { ears, Skin } from '../src/build/skin.ts'
import { fence, flight, runs } from '../src/build/street.ts'
import type { BuildingRec } from '../src/build/styles.ts'
import { towerIds } from '../src/build/tower-ids.ts'
import { hasWorld, loadCity } from './build-load.ts'
type Pts = [number, number][]
const one = (o: object = {}) => { const c = new City(); c.add([{ id: 'w1', p: [[0, 0], [0, 12], [10, 12], [10, 0]], y: 100, h: 10.5, lv: 3, use: 'apartments', style: 'apt_balcony', seed: 4242, col: 0, src: 'tag', ...o } as BuildingRec]); return { c, pl: c.plan(0) } }
test('normals point outwards whichever way the outline runs', () => { for (const p of [[[0, 0], [0, 12], [10, 12], [10, 0]], [[0, 0], [10, 0], [10, 12], [0, 12]]] as Pts[]) { const { c, pl } = one({ p }); for (const w of pl.walls) { const x = (w.ax + w.bx) / 2, z = (w.az + w.bz) / 2; assert.equal(c.at(x + w.nx * 0.5, z + w.nz * 0.5), -1); assert.equal(c.at(x - w.nx * 0.5, z - w.nz * 0.5), 0) } } })
test('floors fit between ground and roof, and the top is the measured height', () => { for (const h of [4, 7.2, 10.5, 16, 33, 88]) { const { pl } = one({ h, lv: Math.round(h / 3.2) }); assert.ok(Math.abs(pl.gh + (pl.lv - 1) * pl.fh - (pl.roof - pl.yb)) < 1e-3); assert.ok(Math.abs(pl.top - 100 - h) < 1e-3, `${h}`); assert.ok(pl.fh > 2.3) } })
test('outlines are cleaned and L shapes filled', () => { assert.equal(clean([[0, 0], [0, 6], [0, 6.02], [0, 12], [10, 12], [10, 0]]).p.length, 4); assert.equal(ears(clean([[0, 0], [0, 10], [4, 10], [4, 4], [10, 4], [10, 0]]).p).length, 12) })
test('tower ids are read from lists and objects', () => { assert.deepEqual([...towerIds({ towers: [{ id: 'w1' }, { id: 'w2' }] })], ['w1', 'w2']); assert.deepEqual([...towerIds({ w5: { h: 3 }, r6: { h: 4 } })], ['w5', 'r6']); assert.equal(towerIds(null).size, 0) })
test('lettering never points outside the atlas', () => { const n = INVENTED, m = cellsFor(n); assert.equal(n.length, BIG); assert.equal(SMALL.length, SW * SMALL_ROWS); for (const t of ['hostel', 'clinic', 'office', 'nonsense']) for (let h = 0; h < 4e6; h += 99991) assert.ok(pickCell(m, t, h) < BIG) })
test('plates for real names lie side by side below the fixed part', () => {
  const seen = new Set<string>(); for (let p = 0; p < PLATES; p++) { const q = plateAt(p); assert.ok(q.y >= FIXED && q.y + PLATE_H <= AH && q.x + PLATE_W <= AW); for (let k = 0; k < PLATE; k++) { const { uv: [a, b, c, d], ch } = realFace(p, k), x = Math.floor(a * AW / 320), y = Math.floor((b * AH - FIXED) / PLATE_H); assert.equal(Math.floor(c * AW / 320), x); assert.equal(Math.floor((d * AH - FIXED) / PLATE_H), y); seen.add([x, y, ch].join()) } } assert.equal(seen.size, PLATES * PLATE)
  assert.equal(realFace(3, 1, 40).asp, 8); assert.ok(FIXED % 32 === 0 && PLATE_H % 16 === 0 && PLATE_W % 32 === 0, 'the edges of a plate fall on whole pixels in all its levels')
})
test('smaller levels of a plate are the mean of four, down to its last whole halving', () => {
  const a = new Uint8Array(640 * 160 * 2).map((_, i) => i % 2 ? 200 : i / 2 % 640 < 320 ? 100 : 0), l = halves(a, 640, 160, 80); assert.deepEqual(l.map(q => q.length), [0, 1, 2, 3, 4].map(k => (640 >> k) * (160 >> k) * 2)); assert.equal(halves(a.subarray(0, 320 * 40 * 2), 320, 40, 40).length, 4)
  assert.deepEqual([...l[4].subarray(0, 4)], [100, 200, 100, 200]); assert.deepEqual([...l[4].subarray(39 * 2, 80)], [0, 200])
})
test('room for names is lent, comes back once, and never goes to two squares at a time', () => {
  const l = new Loans(), a = l.lend(9)!, b = l.lend(1)!; assert.equal(a.at.length, 3); assert.equal(b.at.length, 1); assert.equal(l.names, 10); assert.equal(l.lend(0), null); assert.equal(l.left, PLATES - 4); const all = [a, b]; for (let q; (q = l.lend(50));) all.push(q)
  assert.equal(new Set(all.flatMap(q => q.at)).size, PLATES); assert.equal(l.left, 0); assert.ok(l.names <= PLATES * PLATE); l.back(a); l.back(a); assert.equal(l.left, 3); assert.ok(!l.open(a.no) && l.open(b.no)); const c = l.lend(40)!; assert.equal(c.at.length, 3, 'what is left'); assert.notEqual(c.no, a.no); for (const q of [...all, c]) l.back(q); assert.equal(l.left, PLATES); assert.equal(l.names, 0)
})
test('names of a square: shops first, and none without a plate', () => {
  const p = [[0, 0], [0, 12], [10, 12], [10, 0]], recs = [{ id: 'w1', p, name: 'Sai Krupa', boards: [{ name: 'Up High', side: 0, at: 0.5, up: 1 }, { name: 'By the door', side: 0, at: 0.5 }], shop: [{ side: 0, from: 0, to: 0.5, trade: 'tiffin', name: 'One' }] }, { id: 'w2', p, shop: [{ side: 0, from: 0, to: 0.5, trade: 'tea', name: 'Two', te: 'రెండు' }, { side: 1, from: 0, to: 1, trade: 'tea', name: 'One' }] }] as unknown as BuildingRec[]
  const own = realNames(recs), l: Lettering = { ...own, ...invented(recs), plates: [7] }; assert.deepEqual(own.real.map(n => n.en), ['One', 'Two', 'Sai Krupa', 'Up High', 'By the door']); assert.deepEqual(realOf(l, 'Two', 'రెండు'), realFace(7, 1)); assert.equal(realOf(l, 'Two'), null); assert.equal(realOf(l, 'By the door'), null); assert.equal(realOf(l), null)
  assert.ok(l.houses.length === HOUSES - 1 && !l.houses.some(i => SMALL[i].en === 'Sai Krupa'), 'no invented house bears the name of a real one beside it')
})
if (hasWorld) {
  const { city, env } = loadCity()
  test('every 7th building of the real city, all levels: sound numbers, inside the cost', () => {
    let near = 0, close = 0, far = 0, n = 0
    for (let i = 0; i < city.recs.length; i += 7) {
      const pl = city.plan(i), a = new Skin(), b = new Skin(), c = new Skin(), mb = new Mesher(), mc = new Mesher()
      cityBuilding(a, pl); assert.ok(a.tris > 3, pl.rec.id); far += a.tris; cityClutter(a, pl); detail(city, pl, b, mb, 1, env); detail(city, pl, c, mc, 2, env); near += b.tris + mb.tris; close += c.tris + mc.tris; n++
      for (const k of [a, b, c]) for (let j = 0; j < k.nv * 3; j++) if (!Number.isFinite(k.p[j])) assert.fail('bad position in ' + pl.rec.id)
      for (const k of [mb, mc]) for (let j = 0; j < k.b[0].nv * 3; j++) if (!Number.isFinite(k.b[0].pos[j])) assert.fail('bad part in ' + pl.rec.id)
    }
    console.log(`triangles a building: far ${Math.round(far / n)}, near ${Math.round(near / n)}, close ${Math.round(close / n)}`); assert.ok(far / n < 25); assert.ok(near / n < 900); assert.ok(close / n < 5000)
  })
  test('compound walls keep off the roads and out of other buildings', () => {
    let made = 0, road = 0, into = 0, len = 0; const bad: string[] = []; for (let i = 0; i < city.recs.length; i += 3) { const pl = city.plan(i), f = fence(city, pl); if (!f) continue; made++; const w = f.w
      for (const [a, b, c, d] of runs(f)) for (let k = 0; k <= 8; k++) { len++; const s = a + (c - a) * k / 8, z = b + (d - b) * k / 8, x = w.ax + w.dx * s + w.nx * z, y = w.az + w.dz * s + w.nz * z, r = city.roads!.nearest(x, y, 14, undefined, e => e.cls !== 'foot' && !e.bridge); if (r && r.dist < city.roads!.edges[r.edge].w / 2 - 0.35) { road++; bad.push(pl.rec.id + ' road') } if (city.at(x, y, i) >= 0) { into++; bad.push(pl.rec.id + ' building') } } }
    console.log(`compound walls ${made}, points ${len}, on a road ${road}, in a building ${into}`, [...new Set(bad)].slice(0, 6)); assert.ok(made > 500); assert.equal(road + into, 0)
  })
  test('real names: one board a shop, whole and unchanged; invented names of the same words are gone', () => {
    const recs = city.recs.slice(0, 4000).map(({ boards, ...r }) => ({ ...r, shop: r.shop?.map(({ name, te, ...q }) => q) })) as BuildingRec[], shops = recs.filter(r => r.shop?.length), T = SHOP_NAMES[0], long = 'Sri Venkateswara Wholesale Cloth Merchants and Tailoring Material Suppliers'
    const put = [T.en, long, 'A', 'Café & Co.', 'ఆంధ్ర భోజనం']; shops.forEach((r, i) => { r.shop = r.shop!.map((q, j) => j ? q : { ...q, name: put[i] ?? `Real Name ${i % 700}` } as any) })
    const l: Lettering = { ...realNames(recs), ...invented(recs), plates: Array.from({ length: PLATES }, (_, i) => i) }, room = PLATES * PLATE, used = [...l.cells.values()].flat(); assert.ok(used.length > 0 && !used.some(i => INVENTED[i].en === T.en)); assert.equal(l.real[l.at.get(long + '\u0001')!].en, long); assert.equal(l.real.length, new Set(shops.map(r => (r.shop![0] as any).name).concat(recs.map(r => r.name!).filter(Boolean))).size)
    const c = new City(); c.add(recs); let seen = 0, named = 0; for (let i = 0; i < c.recs.length; i++) { const n = (c.recs[i].shop ?? []).filter(q => (q as any).name).length; if (!n) continue; named += n; const pl = c.plan(i); for (let w = 0; w < pl.walls.length; w++) for (const q of shopsOf(pl, w)) if (q.name) { seen++; assert.equal(!!realOf(l, q.name, q.te), l.at.get(q.name + '\u0001' + (q.te ?? ''))! < room) } }
    console.log(`named fronts ${named}, drawn ${seen}; different names ${l.real.length}, room for ${room}`); assert.ok(named - seen <= 2, 'the odd span too short for a front')
    // The names in the data are all drawn.
    let has = 0, got = 0; for (let i = 0; i < city.recs.length; i++) { const r = city.recs[i], n = (r.shop ?? []).filter(q => q.name).length; if (!n || r.lm) continue; has += n; const pl = city.plan(i); for (let w = 0; w < pl.walls.length; w++) got += shopsOf(pl, w).filter(q => q.name).length } assert.equal(got, has)
    for (const n of put) { const q = layout(n, 304, 70, t => t.length * 0.6); assert.equal(q.lines.join(' '), n); assert.ok(q.px > 14, `${n}: ${q.px}`); assert.ok(Math.max(...q.lines.map(t => t.length)) * 0.6 * q.px <= 304.01) }
    assert.ok(same(words('Sai Mobiles'), words('SAI MOBILES & Accessories'))); assert.ok(!same(words('Irani Cafe'), words('Cafe')))
  })
  test('buildings with a real name are drawn in their own place: every frame that is opened is closed again', () => {
    let n = 0; for (let i = 0; i < city.recs.length; i++) { const r = city.recs[i]; if (!r.name && !(r.shop ?? []).some(q => (q as any).name) && !tenants(r).length) continue; const pl = city.plan(i)
      for (const lod of [1, 2] as const) { const m = new Mesher(); detail(city, pl, new Skin(), m, lod, env); assert.equal((m as any).stack.length, 0, `${r.id} ${r.name} lod ${lod}`) } n++ } assert.ok(n > 50) })
  test('steps lead to doors that stand high, clear of the road', () => { let high = 0, n = 0; for (let i = 0; i < city.recs.length; i++) { const pl = city.plan(i), w = pl.walls[pl.front]; if (w.drop < 1.8) continue; high++; const f = flight(pl); if (!f) continue; n++; const end = f.s + f.dir * (f.W / 2 + f.n * f.tread); assert.ok(end > -0.01 && end < w.L + 0.01); assert.ok(f.drop / f.n < 0.17 && f.tread >= 0.225); assert.ok(f.deep < w.road) } console.log(`fronts more than 1.8 m above the ground ${high}, with a flight of steps ${n}`); assert.ok(n > 20) })
  test('no blank ground floor beside shops: at most 3 m of plain wall on a street', () => {
    let n = 0; for (let i = 0; i < city.recs.length; i++) { const pl = city.plan(i); pl.walls.forEach((w, k) => { if (w.ground !== 'shops' || w.kind > 1) return; const s = shopsOf(pl, k); if (!s.length) return; n++; let at = 0; for (const q of s) { assert.ok(q.s0 >= at - 0.01, pl.rec.id + ': shops overlap'); at = q.s1 } for (const r of between(pl, w, s)) if (r.as === 'plain') assert.ok(r.b - r.a < 2 * w.bw + 3, `${pl.rec.id}: ${(r.b - r.a).toFixed(1)} m of plain wall`) }) } assert.ok(n > 500)
  })
  test('shops stand only at walls one can reach', () => { let n = 0; for (let i = 0; i < city.recs.length; i++) { const pl = city.plan(i); pl.walls.forEach((w, k) => { for (const s of shopsOf(pl, k)) { n++; assert.ok(s.s1 - s.s0 > 1.5); assert.notEqual(w.kind, BLIND) } }) } assert.ok(n > 3000) })
}

test('names break evenly, and long ones run in one line on wide boards', () => {
  const w = (t: string) => t.length * 0.6, of = (n: string) => layout(n, 304, 70, w).lines
  assert.deepEqual(of('Sree Ganesh Watch Co'), ['Sree Ganesh', 'Watch Co']); assert.deepEqual(of('Naturals'), ['Naturals']); assert.equal(of('The Singing Bowl - Preschool, Daycare and Activity Centre').length, 3)
  assert.equal(stripOf('Supraja Supermarket', 4), 0); assert.equal(stripOf('KFC', 9), 0); const h = stripOf('Supraja Supermarket', 8); assert.ok(h >= 40 && h < 60, String(h)); assert.ok(emOf('Supraja Supermarket') > 8)
})
