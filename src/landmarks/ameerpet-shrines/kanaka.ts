// Sri Kanaka Durga Temple on the point of land where the road from Yousufguda meets the lane to the bazaar, beside the viaduct: a low hall behind gilded grilles, a sloping roof of pale sheet, the painted niche of the goddess on her
// lion over the name board, a gilded tower behind it. Outline: OpenStreetMap way 232038383; tower 12 m high at (6867, 381): open height map of 2023; front: Mapillary 435751114266309 (18 July 2020) and 278185820653315
// (7 January 2020), CC BY-SA 4.0, looked at only. guess: the eastern half, measures of the niche. Facts: docs/research/landmarks/ameerpet-shrines.json
import type { Landmark } from '../index.ts'
import type { Look, Mesher } from '../../core/mesh.ts'
import { BUCKET, PATTERN } from '../../core/mesh.ts'
import { TEX } from '../../core/texindex.ts'
import { gopuram, gopuramFar, type Gopuram } from '../gopuram.ts'
import { inWorld, walls } from '../hitex/site.ts'
import { type Point, shift, wall } from '../ameerpet-malls/kit.ts'

const AT: Point = [6867, 380.5], F = -30.1, DOWN = -31.6, EAVE = F + 3.5
/** The hall, seen from the west: a blunt point of two edges between the two roads. */
const HALL: Point[] = [[6880.5, 373.2], [6857.2, 383], [6856, 384.6], [6857.4, 386.4], [6880.8, 384.2]], FRONT: [Point, Point] = [[6857.2, 382.2], [6856.6, 386.6]]
const SKY: Look = { tex: TEX.plaster_clean, col: 0xb9d3da, rough: .8, age: .45 }, RED: Look = { tex: TEX.plaster_clean, col: 0xb23f3a, rough: .8, age: .4 }, GOLD: Look = { tex: PATTERN.bars, pitch: .16, fill: .4, col: 0xb99a4b, rough: .5, metal: .4 }, SHEET: Look = { tex: TEX.corrugated, col: 0xc4d3d6, rough: .5, metal: .2, age: .45 }
const TOWER: Gopuram = { w: 5.4, d: 5, storeys: 4, base: 1.4, high: 8.6, wall: 0xd9b45a, trim: 0xe3c36c, stone: 0xd4b05a, paint: [0xdcb85c, 0xe6cb7c, 0xd1a84c, 0xe0be66, 0xd8b65e, 0xe9d08a] }
function temple(m: Mesher, fine: boolean) {
  const hall = [...HALL, HALL[0]]; m.look({ col: 0x5b4c40, rough: .9 }).cap(HALL, F + .1); m.look({ col: 0x6a5d50, rough: .9 }).wall(shift(hall, -1.5).slice(0, 5), F, EAVE)
  for (let i = 0; i + 1 < hall.length; i++) wall(m, hall[i], hall[i + 1], k => {
    const n = Math.max(1, Math.round(k.w / 1.5)), s = k.w / n; for (let j = 0; j < n; j++) k.p(j % 3 === 1 ? RED : SKY, j * s, (j + 1) * s, F + .5, F + 1.7, .02); k.b(SKY, 0, k.w, DOWN, F + .5, .5, .9, 'n'); k.b(SKY, 0, k.w, F + 1.7, F + 1.82, .08, .3, 'n')
    m.look(GOLD, BUCKET.CUT).quad([-k.w / 2, F + 1.8, 0], [k.w / 2, F + 1.8, 0], [k.w / 2, EAVE, 0], [-k.w / 2, EAVE, 0], 0, 0, k.w, 1.7); for (let j = 0; j <= n; j += 2) k.b({ col: 0xa88c45, rough: .5, metal: .4 }, j * s - .06, j * s + .06, F + 1.7, EAVE, .05, .12, 'nb')
  })
  // The roof slopes out over the grilles; parapet and flat roof within it.
  const out = shift(hall, 1.15), inn = shift(hall, -.5); out[5] = out[0]; inn[5] = inn[0]; m.look(SHEET); for (let i = 0; i < 5; i++) { const [a, b, c, d] = [out[i], out[i + 1], inn[i + 1], inn[i]]; m.quad([a[0], EAVE - .3, a[1]], [b[0], EAVE - .3, b[1]], [c[0], EAVE + .75, c[1]], [d[0], EAVE + .75, d[1]]).quad([d[0], EAVE + .7, d[1]], [c[0], EAVE + .7, c[1]], [b[0], EAVE - .35, b[1]], [a[0], EAVE - .35, a[1]]) }
  m.look(SKY).wall(inn, EAVE + .7, EAVE + 1.3); m.look({ tex: TEX.concrete, col: 0xaab4b4, rough: .9, age: .5 }).cap(inn.slice(0, 5), EAVE + 1.1); m.look(SKY).box(6876, EAVE + 1, 380, 6, 2.4, 6)
  m.push().move(AT[0], EAVE + .9, AT[1]).turn(256); (fine ? gopuram : gopuramFar)(m, TOWER); m.pop()
  wall(m, FRONT[0], FRONT[1], k => {
    // Name board and the niche over it, the smaller niche at the gate.
    const c = k.w / 2; k.b({ col: 0xd9cfb8, rough: .7 }, c - 2.7, c + 2.7, EAVE + .1, EAVE + 1.35, 1.1, .12, ''); if (fine) { k.board(['SRI KANAKA DURGADEVI ALAYAM', c - 2.6, c + 2.6, EAVE + .2, EAVE + .62, -1, 0x2f3f7a], 1.11, true); k.p({ col: 0xb03a55, rough: .7 }, c - 2.3, c + 2.3, EAVE + .82, EAVE + 1.18, 1.108) }
    niche(m, k.w / 2 - c, EAVE + 1.3, .6, 1.75, 3.2, fine); niche(m, -1.9, F + .5, .95, .8, 1.9, fine)
    if (fine) for (const s of [-1, 1]) k.b({ col: 0x26272a, rough: .9 }, c + s * 2.9 - .75, c + s * 2.9 + .75, EAVE + 1.35, EAVE + 2.9, .7, .5, '')
  })
}
/** An arched niche with painted columns, a dark ground and a goddess on a lion in simple shapes. Middle x, foot y, front z, half width, height. */
export function niche(m: Mesher, x: number, y: number, z: number, r: number, h: number, fine: boolean, P = [0x6f9fae, 0xb0508c, 0xd07ba8], ground = 0x4a1f24, rider = true) {
  const s = y + h - r, n = fine ? 12 : 6; m.look({ col: ground, rough: .9 }).box(x, y, z - .35, r * 1.7, h - r * .3, .1, 'nb')
  for (const d of [-1, 1]) for (let i = 0; i < 4; i++) m.look({ col: P[i % 3], rough: .7 }).box(x + d * r * .92, y + i * (s - y) / 4, z - .15, r * .24, (s - y) / 4, .4, 'nb')
  for (let k = 0; k < 3; k++) { const a = r * (.8 + k * .11), b = r * (.91 + k * .11); m.look({ col: P[(k + 1) % 3], rough: .7 }); for (let i = 0; i < n; i++) { const t = Math.PI * i / n, u = Math.PI * (i + 1) / n, f = z + .02 + k * .02; m.quad([x + a * Math.cos(t), s + a * Math.sin(t), f], [x + b * Math.cos(t), s + b * Math.sin(t), f], [x + b * Math.cos(u), s + b * Math.sin(u), f], [x + a * Math.cos(u), s + a * Math.sin(u), f]) } }
  if (!fine) return; const q = r / 1.75; if (rider) { m.look({ col: 0xcf9540, rough: .6 }); m.box(x, y + .75 * q, z - .12, 1.5 * q, .5 * q, .36 * q, ''); m.lathe(x - .95 * q, y + .95 * q, z - .1, [[.1, 0], [.3 * q, .15 * q], [.26 * q, .45 * q], [.05, .6 * q]], 8); for (const u of [-.6, -.35, .35, .6]) m.box(x + u * q, y + .1, z - .12, .14 * q, .7 * q, .16 * q, 'b') }
  m.look({ col: 0xb8447c, rough: .7 }); m.lathe(x, y + 1.2 * q, z - .1, [[.34 * q, 0], [.3 * q, .3 * q], [.2 * q, .7 * q], [.05, .9 * q]], 8); m.look({ col: 0xd8a37c, rough: .7 }).lathe(x, y + 2.05 * q, z - .1, [[.04, 0], [.15 * q, .12 * q], [.13 * q, .3 * q], [.03, .38 * q]], 8); m.look({ col: 0xd9b04a, rough: .4, metal: .5 }).lathe(x, y + 2.36 * q, z - .1, [[.16 * q, 0], [.12 * q, .16 * q], [.02, .36 * q]], 8)
}
export const kanaka: Landmark = { id: 'kanaka-durga-temple', name: 'Sri Kanaka Durga Temple, Ameerpet', at: AT, r: 18, reach: 200, far: inWorld(AT, m => temple(m, false)), near: inWorld(AT, m => temple(m, true)), solids: s => walls(s, shift([...HALL, HALL[0]], .4).slice(0, 5), DOWN, EAVE + 6) }
