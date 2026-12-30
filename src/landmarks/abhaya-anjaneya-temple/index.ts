import type { Landmark } from '../index.ts'
import type { Mesher } from '../../core/mesh.ts'
import { TEX } from '../../core/texindex.ts'
import { AT, FLOOR, HALF, SHED, X0, X1, align, base, crown, dress, far, letters, porch, shed, world } from './model.ts'

/** Sri Abhaya Anjaneya Swamy temple between High Tension Line Road and CG Employees Colony. */
const temple: Landmark = {
  id: 'abhaya-anjaneya-temple', name: 'Sri Abhaya Anjaneya Swamy Temple', at: AT, r: 16, reach: 260, closeReach: 60,
  far: align(far), near: align(base), parts: [align(porch), align(m => crown(m)), align(shed), align(dress)], close: align(letters),
  solids(s, _, y) {
    const w = (a: [number, number], b: [number, number], h: number) => s.addWall(...world(a), ...world(b), y - 1, y + h)
    w([X1, -HALF], [X1, HALF], FLOOR + 1); w([X0, -HALF], [X1, -HALF], 3.7); w([X0, HALF], [X1, HALF], 3.7); w([X0, -HALF], [X0, HALF], 3.7)
    const [a, c, b, d] = SHED; w([a, d], [b, d], 2.4); w([a, c], [a, d], 3.7); for (const x of [b - 0.2, 5, -2]) for (const z of [c + 0.1, d - 0.15]) s.addCircle(...world([x, z]), 0.2, y - 1, y + 4)
  },
}
const plaster = (col: number) => ({ tex: TEX.plaster_clean, col, rough: 0.7, age: 0.35 }), CONE: [number, number] = [-1636, -7761], R = 1.5
/** The shrine with a white cone behind the garden wall of the mauve blocks (Mapillary 1235239678181389, 13 June 2025). guess: how far behind the wall, and all of it that the wall hides. */
function cone(m: Mesher, fine: boolean) {
  m.look(plaster(0xe9e6db)); m.box(0, -0.8, 0, 3.4, 3.4, 3.4, 'b'); m.look({ tex: TEX.corrugated, col: 0x7fae9a, rough: 0.6, metal: 0.2 }); m.box(0, 2.6, 0, 4.2, 0.12, 4.2, ''); m.look(plaster(0xeeebe0)); m.lathe(0, 2.7, 0, [[R, 0], [R, 0.3], [R * 0.86, 0.5], [R * 0.55, 2.2], [R * 0.24, 3.5], [R * 0.3, 3.6]], fine ? 20 : 8)
  m.look(plaster(0xd8a93a)); m.lathe(0, 6.25, 0, [[0.3, 0], [0.42, 0.16], [0.18, 0.36], [0.24, 0.5], [0.02, 0.95]], fine ? 10 : 5); if (fine) for (let i = 0; i < 12; i++) { const a = i / 12 * 6.2832, c = Math.cos(a), s = Math.sin(a); m.bar([c * R * 0.88, 3.2, s * R * 0.88], [c * R * 0.26, 6.2, s * R * 0.26], 0.045, 0.03, 4) }
}
const shrine: Landmark = {
  id: 'high-tension-road-shrine', name: 'Shrine at High Tension Line Road', at: CONE, r: 4, reach: 200, far: m => cone(m, false), near: m => cone(m, true),
  solids(s, _, y) { for (const [a, b] of [[[-1.7, -1.7], [1.7, -1.7]], [[1.7, -1.7], [1.7, 1.7]], [[1.7, 1.7], [-1.7, 1.7]], [[-1.7, 1.7], [-1.7, -1.7]]]) s.addWall(CONE[0] + a[0], CONE[1] + a[1], CONE[0] + b[0], CONE[1] + b[1], y - 1, y + 3) },
}
export const each = [temple, shrine]
export default temple
