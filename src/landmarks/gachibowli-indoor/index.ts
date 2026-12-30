// GMC Balayogi Indoor Stadium in Gachibowli: an eight-sided hall with stone-coloured pylons, blue glass under a folded roof edge, the porch of the Sports Authority in the south-east.
// Facts and what is guessed: docs/research/landmarks/gachibowli-indoor.json
import type { Landmark, Part } from '../index.ts'
import { AT, bridge, BRIDGES, FINX, FLOOR, HEAD, porch, pylon, roof, side, SPAN, UP, W } from './hall.ts'

const EIGHT = [0, 1, 2, 3, 4, 5, 6, 7]
const all = (far: boolean): Part[] => [roof(far), ...EIGHT.map(k => side(k, far)), ...EIGHT.map(k => pylon(k, far)), porch(far), ...BRIDGES.map(k => bridge(k, far))]
const NEAR = all(false), FAR = all(true)
const hall: Landmark = {
  id: 'gachibowli-indoor', name: 'GMC Balayogi Indoor Stadium', at: AT, r: 74, reach: 380,
  far(m, c, y) { for (const f of FAR) f(m, c, y) }, near: NEAR[0], parts: NEAR.slice(1),
  solids(s, c, y) {
    const w = (h: number, x0: number, z0: number, x1: number, z1: number, hi: number, lo?: number) => { const a = W(h, x0, z0), b = W(h, x1, z1); s.addWall(a[0], a[1], b[0], b[1], lo === undefined ? Math.min(c.ground.base(...a), c.ground.base(...b)) - 0.8 : y + FLOOR + lo, y + FLOOR + hi) }
    for (const k of EIGHT) { const h = HEAD(k), p = h - 22.5; w(h, -12.6, 44.6, 12.6, 44.6, 16); w(p, -4.77, 46.15, -0.74, 50.1, 13); w(p, -0.74, 50.1, 0.74, 50.1, 13); w(p, 0.74, 50.1, 4.77, 46.15, 13); for (const q of [-1, 1]) w(p, 4.5 * q, 43, 4.77 * q, 46.15, 13) }
    for (const x of FINX) w(HEAD(1), x, 44.6, x, 53.4, 7.5); for (const q of [-1, 1]) w(HEAD(1), q > 0 ? 3.7 : -6.4, 51.5, q > 0 ? 6.4 : -3.7, 51.5, 3)
    for (const k of BRIDGES) { const h = HEAD(k), up = UP(c, y, k); for (const q of [-1, 1]) { w(h, 2 * q, 44.6, 2 * q, SPAN[1], up + 1.05, up - 0.45); w(h, 2 * q, SPAN[1], 2 * q, SPAN[2], up + 1.05) } for (const z of [SPAN[0], SPAN[1]]) w(h, -1.7, z, 1.7, z, up - 0.45) }
  },
}
export default hall
