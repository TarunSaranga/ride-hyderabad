import type { Landmark } from '../index.ts'
import { band, base, COLUMNS, face, ribs, seams, shell, small } from './model.ts'
import { FENCE, fence } from './fence.ts'
import { align, AT, LONG, local, W } from './shape.ts'

const stadium: Landmark = {
  id: 'kvbr-stadium', name: 'Kotla Vijaya Bhaskara Reddy Indoor Stadium', at: AT, r: 98, reach: 420, closeReach: 55,
  far: align(m => { shell(m); face(m); band(m); base(true)(m) }),
  near: align(m => { shell(m); face(m) }), parts: [align(band), align(base(false)), align(ribs(0, 46)), align(ribs(46.55, LONG)), align(small), (m, ctx, y) => align(fence(local, (x, z) => ctx.ground.base(x, z) - y))(m, ctx, y)],
  close: align(seams(0, 40)), closeParts: [align(seams(40, LONG))],
  solids(s, ctx, y) {
    const ring: [number, number][] = [[-8.6, 72.6], [13, 72.6], [13, 69], [16.5, 69], [16.5, 66.5], [23.5, 66.5], [23.5, 62], [37.7, 62], [37.7, 64.5], [82, 64.5], [82, 60], [LONG, 60], [LONG, -7.5], [56, -7.5], [56, 0], [49, -4.4], [33, -4.4], [24, -5], [2, -5], [0, 0], [0, 58], [-8.6, 58]]
    ring.forEach((a, i) => { const b = ring[(i + 1) % ring.length], p = W(...a), q = W(...b); s.addWall(p[0], p[1], q[0], q[1], y - 3, y + 12) })
    for (const [a, b] of FENCE) { const g = Math.min(ctx.ground.base(...a), ctx.ground.base(...b)); s.addWall(...a, ...b, g - 0.5, g + 3) }
    for (const u of COLUMNS) s.addCircle(...W(u, 68.2), 0.42, y - 1, y + 6.2)
  },
}
export default stadium
