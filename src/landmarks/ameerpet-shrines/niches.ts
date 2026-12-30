// The small temple on the road from Punjagutta to Ameerpet, at the corner of a lane: a white wall with red stripes, on it a parapet of painted niches with Durga on her lion between two more gods, a fourth niche at the corner, two brown
// towers behind. Seen on 14 July 2025 (Mapillary 1079080417699374, 715028621243875, 2850282698492393, CC BY-SA 4.0, looked at only). No open map has it, its name was not to be read.
// guess: heights (wall 3.4 m, great niche 2.9 m), +-20 %; the lane's side and the yard behind. Facts: docs/research/landmarks/ameerpet-shrines.json
import type { Landmark } from '../index.ts'
import type { Look, Mesher } from '../../core/mesh.ts'
import { PATTERN } from '../../core/mesh.ts'
import { TEX } from '../../core/texindex.ts'
import { gopuram, gopuramFar, type Gopuram } from '../gopuram.ts'
import { inWorld, walls } from '../hitex/site.ts'
import { type Point, wall } from '../ameerpet-malls/kit.ts'
import { niche } from './kanaka.ts'

const AT: Point = [7127, 865], F = -28.4, TOP = F + 3.4, LANE: Point = [7120, 864], LEFT: Point = [7123.4, 866.6], RIGHT: Point = [7129.9, 871.5], BACK: Point = [7134.7, 865.1], YARD: Point = [7124.8, 857.6], RING = [LANE, RIGHT, BACK, YARD]
const LIME: Look = { tex: TEX.plaster_clean, col: 0xd6d6d2, rough: .85, age: .75 }, STRIPE: Look = { col: 0xb4473a, rough: .8, age: .5 }, ROSE: Look = { col: 0xd58a94, rough: .7, age: .3 }, JADE: Look = { col: 0x3f8f74, rough: .7, age: .3 }, BLUE: Look = { col: 0x46618f, rough: .7, age: .3 }, DARK: Look = { col: 0x26282b, rough: .8 }
const PAINT = [0x4a9a80, 0xd58a94, 0xd9b45a], TOWER: Gopuram = { w: 2.1, d: 2.1, storeys: 2, base: .7, high: 3, wall: 0xb98a5c, trim: 0xc79a6a, stone: 0xa97c50, paint: [0xb98a5c, 0xc49568, 0xad7f52, 0xc29064, 0xb5865a, 0xcb9f72] }
/** Painted posts under small round caps between two niches. */
const posts = (m: Mesher, x0: number, x1: number, y: number, fine: boolean) => { const n = Math.max(1, Math.round((x1 - x0) / .42)); m.look(JADE).box((x0 + x1) / 2, y, -.3, x1 - x0, .95, .3, 'b').look(ROSE).box((x0 + x1) / 2, y + .95, -.25, x1 - x0 + .06, .16, .44, ''); if (fine) for (let i = 0; i < n; i++) { const x = x0 + (i + .5) * (x1 - x0) / n; m.look(i % 2 ? ROSE : BLUE).box(x, y + .06, -.1, .13, .84, .12, 'nb'); m.look(i % 2 ? JADE : ROSE).lathe(x, y + 1.1, -.25, [[.17, 0], [.2, .1], [.1, .26], [.02, .36]], 6) } }
function temple(m: Mesher, fine: boolean) {
  for (const [a, b, stripes] of [[LANE, RIGHT, 7], [RIGHT, BACK, 4], [BACK, YARD, 0], [YARD, LANE, 0]] as const) wall(m, a, b, k => {
    k.p(LIME, 0, k.w, F - .6, TOP, 0); k.b(BLUE, 0, k.w, TOP, TOP + .14, .16, .4, ''); k.b(ROSE, 0, k.w, TOP + .14, TOP + .24, .22, .46, '')
    for (let i = 0; i < stripes; i++) { const u = (i + .4) * k.w / stripes; k.p(STRIPE, u - .14, u + .14, F - .6, F + 1.5, .012) }
    if (fine && stripes) for (const u of stripes > 5 ? [1.2, 5.6, 8.6] : [2, 5.5]) { k.p(DARK, u - .38, u + .38, TOP - 1, TOP - .45, .015); m.look({ tex: PATTERN.bars, pitch: .12, fill: .3, col: 0x5b6063, rough: .6 }).quad([u - .38 - k.w / 2, TOP - 1, .03], [u + .38 - k.w / 2, TOP - 1, .03], [u + .38 - k.w / 2, TOP - .45, .03], [u - .38 - k.w / 2, TOP - .45, .03], 0, 0, .76, .55) }
  })
  m.look({ tex: TEX.concrete, col: 0x9d9a92, rough: .9, age: .7 }).cap(RING, TOP + .1)
  wall(m, LEFT, RIGHT, k => {
    const h = k.w / 2, y = TOP + .24; posts(m, -h, -h + .7, y, fine); niche(m, -h + 1.35, y, .1, .58, 1.75, fine, PAINT, 0x3d5f8c, false); posts(m, -h + 2.05, -h + 2.65, y, fine); niche(m, -h + 3.7, y, .16, .98, 2.9, fine, PAINT, 0x4f86b4); posts(m, -h + 4.75, -h + 5.35, y, fine); niche(m, -h + 6.05, y, .1, .62, 1.85, fine, PAINT, 0x6c4a8c, false); posts(m, h - 1.4, h, y, fine)
  })
  wall(m, RIGHT, BACK, k => { const h = k.w / 2, y = TOP + .24; posts(m, -h, -h + .6, y, fine); niche(m, -h + 1.4, y, .1, .7, 2, fine, PAINT, 0xc9a45a, false); posts(m, -h + 2.2, -h + 3, y, fine) })
  for (const [x, z, s] of [[7128.2, 866.2, 1], [7131, 867.6, 1.15]] as const) { m.look(LIME).box(x, TOP, z, 2.4, 1.2, 2.4, 'b'); m.push().move(x, TOP + 1.2, z).turn(217); (fine ? gopuram : gopuramFar)(m, { ...TOWER, w: 2.1 * s, d: 2.1 * s, high: 3 * s }); m.pop() }
  if (fine) { m.look({ tex: TEX.galvanised, col: 0x9a9d9e, rough: .5 }).box(7129.6, TOP + 1, 868.6, .05, 5.2, .05, 'b'); m.look({ col: 0xd9762f, rough: .8 }).quad([7129.6, TOP + 5, 868.6], [7130.3, TOP + 4.7, 869.1], [7130.2, TOP + 5.4, 869], [7129.6, TOP + 6.2, 868.6]).quad([7129.6, TOP + 6.2, 868.6], [7130.2, TOP + 5.4, 869], [7130.3, TOP + 4.7, 869.1], [7129.6, TOP + 5, 868.6]) }
}
export const niches: Landmark = { id: 'punjagutta-niche-temple', name: 'Temple with painted niches at Punjagutta', at: AT, r: 13, reach: 160, far: inWorld(AT, m => temple(m, false)), near: inWorld(AT, m => temple(m, true)), solids: s => walls(s, RING, F - 1, TOP + 1.5) }
