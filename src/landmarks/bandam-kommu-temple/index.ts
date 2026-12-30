import type { Landmark } from '../index.ts'
import { ROCK, SHRINE, WALLS, align, far, flags, hall, niche, ornament, platform, rocks, shrine, tower, wall, world } from './model.ts'

/** A small temple by the road at Bandam Kommu, opposite the lake. Its name was not found, so none is written on it. */
const landmark: Landmark = {
  id: 'bandam-kommu-temple', name: 'Roadside temple at Bandam Kommu', at: [-6913.8, -8117.2], r: 40, reach: 260, closeReach: 80,
  far: (m, ctx, y) => { align(far)(m, ctx, y); rocks(false)(m, ctx, y) }, near: align(hall), parts: [align(wall), align(tower), align(flags), align(platform), rocks(true), shrine],
  close: align(niche), closeParts: [align(ornament)],
  solids(s, ctx, y) {
    for (const [a, b] of WALLS) s.addWall(...world(a), ...world(b), y - 1, y + 1.4)
    for (const [x, z] of [[-6.9, -4.6], [-6.9, 4.6], [-2, -4.6], [-2, 4.6]]) s.addCircle(...world([x, z]), 0.5, y - 1, y + 4)
    s.addCircle(...world([13.2, -1.8]), 1.9, y - 1, y + 0.5)
    for (const [x, z, a, h, c] of ROCK) s.addCircle(x, z, (a + c) / 2 * 0.72, ctx.ground.base(x, z) - 1, ctx.ground.base(x, z) + h)
    for (const e of [-1, 1]) s.addCircle(SHRINE[0], SHRINE[1] + e * 0.6, 0.9, ctx.ground.base(...SHRINE) - 1, ctx.ground.base(...SHRINE) + 3)
  },
}
export default landmark
