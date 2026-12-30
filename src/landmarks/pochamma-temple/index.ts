import type { Landmark } from '../index.ts'
import { frame } from '../../areas/miyapur/geometry.ts'
import { column, COLUMNS, crown, far, gate, niches, slab, wall, WALLS } from './model.ts'

const { world, align } = frame([4660.6, 411.4], 20.87)
const temple: Landmark = {
  id: 'pochamma-temple', name: 'Pochamma temple', at: [4660.6, 411.4], r: 13, reach: 170, closeReach: 60,
  far: align(far), near: align(m => { wall(m); slab(m) }), parts: [align(column(0)), align(column(1)), align(gate), align(crown(2))],
  close: align(niches(0)), closeParts: [align(niches(1)), align(crown(0)), align(crown(1))],
  solids(s, _, y) {
    for (const [a, b] of [...WALLS, [COLUMNS[1], COLUMNS[0]]]) s.addWall(...world([0, a]), ...world([0, b]), y - 1, y + 3)
    for (const z of COLUMNS) { s.addCircle(...world([0.15, z]), 0.55, y - 1, y + 5.3); s.addCircle(...world([-2.55, z]), 0.2, y - 1, y + 5.3) }
  },
}
export default temple
