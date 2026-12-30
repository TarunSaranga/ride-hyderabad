import type { Landmark, Part } from '..'
import type { Mesher } from '../../core/mesh'
import { TEX } from '../../core/texindex'
/**
 * Tomb of the saint Hussain Shah Wali at Shaikpet, built under Abdullah Qutb Shah. Proportions are read off one photo (docs/research/landmarks/hussain-shah-wali.json): the four corner
 * minarets give the square, everything above the parapet hangs on it. Size and place come from the open height map of 2023, for the tomb is on no map.
 * guess: how the walls look under the parapet, which no free photo shows. They stay plain.
 */
const AT: [number, number] = [708.8, 2967.5], HALF = 6.4, ROOF = 6.0, WHITE = 0xe6dfd4, SHADE = 0xcfc6b9, GILT = 0xb98a4a
const lime = (m: Mesher, col = WHITE, age = 0.45) => m.look({ tex: TEX.plaster_clean, col, rough: 0.88, age })
/** Dome above the drum: a little wider than its foot, flat on top under the cap. [radius, height above the roof] */
const DOME: [number, number][] = [[6.05, 3.75], [6.3, 4.7], [6.4, 5.7], [6.32, 6.8], [6.02, 7.9], [5.5, 8.95], [4.75, 9.9], [3.8, 10.65], [2.8, 11.15], [2.25, 11.35]]
/** The same outline in finer steps, so that the light runs round it without bands. */
const round = (p: [number, number][], n: number) => { const q: [number, number][] = [], g = (i: number) => p[Math.max(0, Math.min(p.length - 1, i))]
  for (let i = 0; i + 1 < p.length; i++) for (let k = 0; k < n; k++) { const t = k / n, c = (j: 0 | 1) => 0.5 * (2 * g(i)[j] + (g(i + 1)[j] - g(i - 1)[j]) * t + (2 * g(i - 1)[j] - 5 * g(i)[j] + 4 * g(i + 1)[j] - g(i + 2)[j]) * t * t + (3 * g(i)[j] - g(i - 1)[j] - 3 * g(i + 1)[j] + g(i + 2)[j]) * t ** 3); q.push([c(0), c(1)]) }
  return [...q, p[p.length - 1]] }
const CAP: [number, number][] = [[2.45, 11.3], [2.45, 11.45], [2.05, 11.6], [2.05, 11.72], [1.6, 11.95], [1.6, 12.05], [1.1, 12.35], [0.62, 12.75], [0.4, 13.05]]
const GOLD: [number, number][] = [[0.16, 13.0], [0.34, 13.25], [0.14, 13.5], [0.36, 13.85], [0.14, 14.2], [0.24, 14.45], [0.08, 14.7], [0.01, 15.5]]
const DRUM: [number, number][] = [[6.0, 0], [6.0, 1.75], [6.22, 1.8], [6.22, 2.0], [6.08, 2.05], [6.08, 2.25], [6.26, 2.3], [6.26, 2.45], [5.9, 2.5], [5.9, 3.75]]
const lathe = (m: Mesher, p: [number, number][], n: number, x = 0, z = 0) => m.lathe(x, ROOF, z, p, n)
/** Collar of 48 standing petals at the foot of the dome, leaning outwards. */
function petals(m: Mesher, n: number, r0: number, r1: number, y0: number, y1: number, x = 0, z = 0) {
  const w = Math.PI / n * 0.94, at = (a: number, r: number, y: number) => [x + Math.cos(a) * r, y, z + Math.sin(a) * r] as const
  for (let i = 0; i < n; i++) {
    const a = i / n * 2 * Math.PI, d = 0.028 * r1, ym = y0 + (y1 - y0) * 0.66, rm = r0 + (r1 - r0) * 0.6
    // a raised rib up the middle, so that every petal has a light and a dark side
    m.quad(at(a + w, r0, y0), at(a, r0 + d, y0), at(a, rm + d * 1.7, ym), at(a + w, rm, ym)).quad(at(a, r0 + d, y0), at(a - w, r0, y0), at(a - w, rm, ym), at(a, rm + d * 1.7, ym))
    m.quad(at(a + w, rm, ym), at(a, rm + d * 1.7, ym), at(a, r1 + d, y1), at(a + w * 0.45, r1, y1 - (y1 - y0) * 0.1)).quad(at(a, rm + d * 1.7, ym), at(a - w, rm, ym), at(a - w * 0.45, r1, y1 - (y1 - y0) * 0.1), at(a, r1 + d, y1))
  }
}
const CORNERS = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => [a * 6.37, b * 6.37] as const)
const CROWN: [number, number][] = [[0.6, 3.35], [0.8, 3.7], [0.84, 4.05], [0.74, 4.4], [0.45, 4.68], [0.22, 4.8], [0.16, 4.86]], SHAFT: [number, number][] = [[0.74, 2.05], [0.66, 2.15], [0.66, 2.7], [0.82, 2.78], [0.82, 2.9], [0.68, 2.95], [0.6, 3.35]]
const block: Part = m => { lime(m).box(0, -1.2, 0, 2 * HALF, ROOF + 1.2, 2 * HALF, 'b')
  lime(m, SHADE); for (const [w, y, h] of [[0.18, ROOF - 0.62, 0.16], [0.34, ROOF - 0.42, 0.18], [0.12, ROOF - 0.05, 0.12]]) m.box(0, y, 0, 2 * (HALF + w), h, 2 * (HALF + w), '')
  lime(m, 0xd8d0c4, 0.6).box(0, -1.2, 0, 2 * HALF + 0.5, 1.75, 2 * HALF + 0.5, 'b') }
/** Parapet: posts in the shape of slim balusters between two rails, with pointed leaves on top. */
const parapet: Part = m => { for (let q = 0; q < 4; q++) { m.push().turn(q * 90); const z = -HALF + 0.1, L = HALF - 1.05
  lime(m).box(0, ROOF, z, 2 * L, 0.22, 0.34, 'b').box(0, ROOF + 1.02, z, 2 * L, 0.16, 0.3, '')
  const n = 22; for (let i = 0; i < n; i++) { const x = -L + (i + 0.5) * 2 * L / n; m.bar([x, ROOF + 0.22, z], [x, ROOF + 0.62, z], 0.1, 0.19, 5).bar([x, ROOF + 0.62, z], [x, ROOF + 1.03, z], 0.19, 0.1, 5); m.bar([x, ROOF + 1.17, z], [x, ROOF + 1.42, z], 0.17, 0.02, 4) } m.pop() } }
const turrets = (n: number, fine: boolean): Part => m => { for (const [x, z] of CORNERS) {
  lime(m).box(x, ROOF, z, 1.95, 1.7, 1.95, 'b').box(x, ROOF + 1.7, z, 2.2, 0.14, 2.2, '').box(x, ROOF + 1.84, z, 1.75, 0.22, 1.75, 'b'); lathe(m, SHAFT, n, x, z)
  if (fine) { lime(m, SHADE); petals(m, 14, 0.62, 0.86, ROOF + 2.95, ROOF + 3.42, x, z) }
  lime(m); lathe(m, CROWN, n, x, z); m.look({ col: GILT, rough: 0.45, metal: 0.5 }); lathe(m, [[0.05, 4.82], [0.11, 4.95], [0.04, 5.08], [0.09, 5.18], [0.01, 5.5]], fine ? 6 : 3, x, z) } }
const dome = (n: number): Part => m => { lime(m, WHITE, 0.35); lathe(m, n > 20 ? round(DOME, 4) : DOME, n); lime(m, SHADE, 0.55); lathe(m, CAP, n); m.look({ col: GILT, rough: 0.42, metal: 0.55 }); lathe(m, GOLD, Math.max(4, n >> 2)) }
const foot = (n: number): Part => m => { lime(m, SHADE, 0.6); lathe(m, DRUM, n) }
const collar: Part = m => { lime(m, 0xc9c0b3, 0.6); petals(m, 48, 6.0, 6.42, ROOF + 2.5, ROOF + 3.85) }
const PIECES: Part[] = [block, parapet, turrets(14, true), dome(40), foot(40), collar]
const landmark: Landmark = {
  id: 'hussain-shah-wali', name: 'Dargah Hussain Shah Wali', at: AT, r: 10.5, reach: 380,
  far(m, ctx, y) { block(m, ctx, y); lime(m).box(0, ROOF, 0, 2 * HALF, 1.15, 2 * HALF, 'b'); turrets(6, false)(m, ctx, y); dome(16)(m, ctx, y); foot(16)(m, ctx, y) },
  near: PIECES[0], parts: PIECES.slice(1),
  solids(s, _, y) { const [x, z] = AT, h = HALF; for (const [a, b, c, d] of [[-h, -h, h, -h], [h, -h, h, h], [h, h, -h, h], [-h, h, -h, -h]]) s.addWall(x + a, z + b, x + c, z + d, y - 1.5, y + ROOF + 1.2) },
}
export default landmark
