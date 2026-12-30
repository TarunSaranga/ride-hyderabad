// Dr. Marri Channa Reddy Telangana Institute of Medical Sciences (TIMS), Erragadda: 1,082 beds, opened on 17 August 2026 in the grounds of the old Chest Hospital. No map had it yet.
// Plan of the blocks and their four courts, lawns and the pale gate: satellite picture of 13 December 2026 (Copernicus Sentinel-2, 10 m), +-4 m. Height: shadow of that picture and the published floor area, five storeys.
// Pale stone, broad corner, small windows in pairs, bands and cornice: street photos of 27 August 2025 (Mapillary 1316113493517491, 2066187977518702, 1281914036285507, CC BY-SA 4.0, looked at only).
// guess: the porches, the dome-less middle of the east front, everything behind the north-eastern corner, the shape of the gate. docs/research/landmarks/sanathnagar-places.json
import type { Landmark } from '../index.ts'
import type { Look, Mesher } from '../../core/mesh.ts'
import { TEX } from '../../core/texindex.ts'
import { letters } from '../../build/letters.ts'
import { wall, type Point, type Wall } from '../ameerpet-malls/kit.ts'

const AT = [5741, -850] as const, F0 = 5.2, F = 4.1, N = 5, H = F0 + (N - 1) * F, BASE = -6
const STONE: Look = { tex: TEX.plaster_clean, col: 0xd6d0c3, rough: .75, age: .2 }, PALE: Look = { tex: TEX.plaster_clean, col: 0xe6e1d6, rough: .7, age: .15 }, PLINTH: Look = { tex: TEX.plaster_clean, col: 0xa89f8f, rough: .8, age: .3 }, ROOF: Look = { tex: TEX.concrete, col: 0xc9c6be, rough: .9, age: .4 }
/** Outer walls and the four courts, world metres, seen from above: north-west, north-east, south-east, south-west. */
const box = (x0: number, z0: number, x1: number, z1: number): Point[] => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]], rel = (p: Point): Point => [p[0] - AT[0], p[1] - AT[1]]
const MAIN = box(5691, -952.5, 5790, -746), COURTS = [box(5720, -922, 5759, -905), box(5732, -872, 5750, -846), box(5732, -827, 5751, -808), box(5721, -777, 5761, -765)]
/** The two lower houses west of it: outline, storeys. guess: storeys. */
const SIDE = [{ r: box(5644, -811, 5678.5, -746), n: 3 }, { r: box(5653, -876, 5677.5, -837), n: 2 }]
/** Windows of one wall: pairs between flat piers, a broad pavilion at each end of a long front. */
function front(m: Mesher, k: Wall, n: number, fine: boolean, plain = false) {
  const top = F0 + (n - 1) * F, w = k.w, ends = !plain && w > 60 ? 17 : 0
  k.b(STONE, 0, w, BASE, top + .5, 0, .3, 'nb'); if (ends) for (const u of [0, w - ends]) k.b(PALE, u, u + ends, BASE, top + 1.4, 1.1, 1.1, 'nb')
  const bay = 6.6, c = Math.max(1, Math.round((w - 2 * ends) / bay)), s = (w - 2 * ends) / c, xs: [number, number][] = []; for (let i = 0; i < c; i++) xs.push([ends + (i + .5) * s, 0]); if (ends) for (const u of [0, w - ends]) for (const q of [.25, .5, .75]) xs.push([u + ends * q, 1.1])
  for (let f = 0; f < n; f++) { const y = f ? F0 + (f - 1) * F + 1.05 : 1, h = f ? 1.85 : 2.9
    for (const [u, o] of xs) { const seed = Math.round(u * 7 + f * 31); if (!fine) { k.g(0x34424a, u - 1.75, u + 1.75, y, y + h, o + .03, 2, 1, seed, { joints: 0 }); continue }
      for (const e of [-1.05, 1.05]) { k.b(PALE, u + e - .85, u + e + .85, y - .14, y, o + .16, .16, 'nb'); k.b(PALE, u + e - .85, u + e + .85, y + h, y + h + .16, o + .12, .12, 'nb'); k.g(0x34424a, u + e - .7, u + e + .7, y, y + h, o + .02, 2, 1, seed + (e > 0 ? 5 : 0), { joints: 2 }) } }
    if (f) { const yy = F0 + (f - 1) * F; k.b(PALE, 0, w, yy - .1, yy + .22, .14, .14, 'nb'); if (ends) for (const u of [0, w - ends]) k.b(STONE, u - .1, u + ends + .1, yy - .1, yy + .22, 1.24, .2, 'nb') } }
  if (fine && !plain) for (let i = 0; i <= c; i++) { const u = ends + i * s; k.b(PALE, Math.max(0, u - .35), Math.min(w, u + .35), 0, top, .2, .2, 'nb') }
  k.b(PALE, -.3, w + .3, top + .35, top + .8, .55, .7, ''); if (ends) for (const u of [0, w - ends]) { k.b(STONE, u - .4, u + ends + .4, top + 1.2, top + 1.7, 1.65, 1.7, ''); k.b(PALE, u + .5, u + ends - .5, top + 1.7, top + 2.7, .9, .4, '') }
}
function block(m: Mesher, r: Point[], n: number, fine: boolean) { r.forEach((p, i) => { const q = r[(i + 1) % 4]; wall(m, rel(q), rel(p), k => { front(m, k, n, fine); if (k.w > 20) k.b(PLINTH, 0, k.w, BASE, .55, .22, .22, 'nb') }) }) }
/** Flat roof as strips round the courts, with a parapet, stair heads, tanks and rows of outdoor units. */
function roofs(m: Mesher, fine: boolean) {
  const xs = [5691, 5720, 5732, 5750, 5751, 5759, 5761, 5790], zs = [-952.5, -922, -905, -872, -846, -827, -808, -777, -765, -746]; m.look(ROOF)
  for (let j = 0; j + 1 < zs.length; j++) { let from = -1; for (let i = 0; i < xs.length; i++) { const last = i === xs.length - 1, x = last ? 0 : (xs[i] + xs[i + 1]) / 2, z = (zs[j] + zs[j + 1]) / 2, hole = last || COURTS.some(c => x > c[0][0] && x < c[2][0] && z > c[0][1] && z < c[2][1]); if (!hole && from < 0) from = i; if (hole && from >= 0) { const a = xs[from] - AT[0], b = xs[i] - AT[0], c = zs[j] - AT[1], e = zs[j + 1] - AT[1]; m.quad([a, H, e], [b, H, e], [b, H, c], [a, H, c]); from = -1 } } }
  for (const s of SIDE) m.cap(s.r.map(rel), F0 + (s.n - 1) * F)
  m.look(PALE); for (const [x, z, w, d, h] of [[5706, -937, 8, 6, 3.6], [5776, -937, 8, 6, 3.6], [5741, -888, 14, 9, 4.2], [5708, -850, 7, 8, 3.6], [5774, -850, 7, 8, 3.6], [5741, -792, 14, 8, 4.2], [5706, -757, 8, 6, 3.6], [5776, -757, 8, 6, 3.6]] as const) m.box(x - AT[0], H, z - AT[1], w, h, d, 'b')
  if (!fine) return; for (let i = 0; i < 22; i++) { const x = 5699 + (i % 11) * 8.4, z = i < 11 ? -928 : -783; if (COURTS.some(c => x > c[0][0] - 2 && x < c[2][0] + 2 && z > c[0][1] - 2 && z < c[2][1] + 2)) continue; m.look({ col: 0xb7bbbb, rough: .5, metal: .3 }).box(x - AT[0], H + .3, z - AT[1], 4.6, 1.9, 2, ''); m.look({ col: 0x2b2d2f, rough: .7 }); for (const e of [-1.2, 1.2]) m.lathe(x + e - AT[0], H + 2.2, z - AT[1], [[.75, 0], [.75, .1], [.02, .12]], 10) }
}
/** Porch on tall columns over the drive, in the middle of a front: `u` metres along it. */
function porch(k: Wall, m: Mesher, u: number, w: number, sign: boolean, fine: boolean) {
  const d = 6, y = 6.2; k.b(PALE, u - w / 2, u + w / 2, y, y + 1.3, d, d + .5, ''); k.b(STONE, u - w / 2 - .3, u + w / 2 + .3, y + 1.3, y + 1.6, d + .3, d + .8, ''); for (let i = 0; i < 4; i++) { const x = u - w / 2 + .8 + i * (w - 1.6) / 3; m.look(PALE).box(x - k.w / 2, BASE, d - .6, .9, y - BASE, .9, 'bt') } k.b(PLINTH, u - w / 2, u + w / 2, BASE, .02, 5.2, 5.3, 'nb'); k.g(0x2f3d44, u - w / 2 + 1, u + w / 2 - 1, .1, 4.6, .3, 8, 1, 77, { joints: 2, lit: .8 })
  if (sign && fine) { m.look({ col: 0x1f4e8c, rough: .4, glow: .3 }); letters(m, 'TELANGANA INSTITUTE OF MEDICAL SCIENCES', u - k.w / 2, H + .95, .75, 1.15, .12, .2, .3); letters(m, 'TIMS', u - k.w / 2, y + .28, d + .02, .75, .08, .2, .3) }
}
/** Gate between the two lanes from NH 65: pillars and a flat arch over both. */
const GATE: Point[] = [[5917.5, -873], [5917.5, -895]]
function gate(m: Mesher, fine: boolean) {
  wall(m, rel(GATE[0]), rel(GATE[1]), k => { const w = k.w; for (const u of [0, w / 2, w]) { k.b(PALE, u - 1.1, u + 1.1, BASE - 3, 6.4, 1.1, 2.2, 'b'); k.b(PLINTH, u - 1.2, u + 1.2, BASE - 3, -2.2, 1.2, 2.4, 'b') } k.b(PALE, -1.6, w + 1.6, 3.4, 5.4, 1.3, 2.6, ''); k.b(STONE, -2, w + 2, 5.4, 5.8, 1.7, 3.4, ''); if (fine) { m.look({ col: 0x1f4e8c, rough: .4, glow: .3 }); letters(m, 'TIMS SANATHNAGAR', 0, 3.95, 1.32, .95, .08, .2, .3) } })
}
const build = (m: Mesher, fine: boolean) => {
  block(m, MAIN, N, fine); for (const s of SIDE) block(m, s.r, s.n, fine); for (const c of COURTS) c.forEach((p, i) => wall(m, rel(p), rel(c[(i + 1) % 4]), k => { if (fine) front(m, k, N, false, true); else k.b(STONE, 0, k.w, BASE, H, 0, .1, 'nb') }))
  wall(m, rel(MAIN[2]), rel(MAIN[1]), k => { porch(k, m, k.w / 2 + 35, 30, true, fine); porch(k, m, k.w / 2 - 42, 20, false, fine) }); roofs(m, fine)
}
const ring = (s: { addWall(x0: number, z0: number, x1: number, z1: number, lo: number, hi: number): unknown }, r: readonly Point[], lo: number, hi: number) => r.forEach((p, i) => { const q = r[(i + 1) % r.length]; s.addWall(...p, ...q, lo, hi) })
export const tims: Landmark[] = [{
  id: 'tims-sanathnagar', name: 'TIMS Hospital, Sanathnagar', at: [...AT], r: 130, reach: 900, closeReach: 170, far: m => build(m, false), near: m => build(m, true),
  solids(s, _, y) { ring(s, MAIN, y - 8, y + H); for (const q of SIDE) ring(s, q.r, y - 8, y + F0 + (q.n - 1) * F) },
}, {
  id: 'tims-gate', name: 'TIMS Hospital, gate', at: [5917.5, -884], r: 16, reach: 260, closeReach: 90, far: m => { m.push().move(AT[0] - 5917.5, 0, AT[1] + 884); gate(m, false); m.pop() }, near: m => { m.push().move(AT[0] - 5917.5, 0, AT[1] + 884); gate(m, true); m.pop() },
  solids(s, _, y) { for (const z of [-873, -884, -895]) s.addCircle(5917.5, z, 1.3, y - 2, y + 6.4) },
}]
