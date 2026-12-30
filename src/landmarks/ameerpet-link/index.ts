// The track that joins the Red and the Blue Line west of Ameerpet station: one track on a narrow girder of its own, down from the Red Line's viaduct to the Blue Line's, over the carriageway towards the station.
// Way: OpenStreetMap ways 722490744 and 722490743 (ODbL). Seen on 1083064148884152 (18 July 2020) and 1599487004279472 (20 October 2024), Mapillary, CC BY-SA 4.0, looked at only: a girder like the main ones but narrower, on portal
// frames of plain concrete across the street. guess: places of the frames between the piers of the Red Line, the even slope. Facts: docs/research/landmarks/ameerpet-link.json
import type { Landmark } from '../index.ts'
import type { Look, Mesher, V3 } from '../../core/mesh.ts'
import { TEX } from '../../core/texindex.ts'
import { inWorld } from '../hitex/site.ts'

const WAY: [number, number][] = [[6402.4, 6.5], [6406.7, 22.5], [6414.7, 50.3], [6422.4, 72.8], [6430.9, 92.4], [6444.9, 116.4], [6457.2, 137.8], [6469.7, 159.3], [6477.2, 175.5], [6480.5, 182.5]], AT: [number, number] = [6438, 98]
/** Heights of both viaducts where the girders part and meet, from decks.json of the section: laser and photos, pipeline/ameerpet/facts.py. */
const TOP = -16.05, LOW = -17.5, STREET = -34, HALF = 2.65, DEEP = 1.9
const CONC: Look = { tex: TEX.concrete, col: 0xc6c2b8, rough: .85, age: .5 }, SOFFIT: Look = { ...CONC, col: 0xaba79e }, TRACK: Look = { tex: TEX.concrete, col: 0x9b968c, rough: .95, age: .6 }, STEEL: Look = { col: 0x8b8a86, rough: .4, metal: .7 }
/** Portal frames: metres along the way of 722490744 behind (6395, -20), columns left and right of the track. */
const FRAMES = [[47, -8.6, 7.8], [71, -10, 7.8], [99, -10, 7], [123, -8.6, 8.2]] as const
interface Row { x: number; z: number; y: number; dx: number; dz: number; s: number }
const rows = (step: number): Row[] => {
  const L = [0]; for (let i = 1; i < WAY.length; i++) L.push(L[i - 1] + Math.hypot(WAY[i][0] - WAY[i - 1][0], WAY[i][1] - WAY[i - 1][1])); const end = L[L.length - 1], n = Math.ceil(end / step)
  const pos = (s: number): [number, number] => { let i = 1; while (i < L.length - 1 && L[i] < s) i++; const t = (s - L[i - 1]) / (L[i] - L[i - 1]); return [WAY[i - 1][0] + (WAY[i][0] - WAY[i - 1][0]) * t, WAY[i - 1][1] + (WAY[i][1] - WAY[i - 1][1]) * t] }
  // the mean over 16 m rounds the corners of the mapped line
  const soft = (s: number): [number, number] => { let x = 0, z = 0; for (let k = -4; k <= 4; k++) { const p = pos(s + k * 2); x += p[0] / 9; z += p[1] / 9 } return [x, z] }
  return Array.from({ length: n + 1 }, (_, i) => { const s = end * i / n, p = soft(s), a = soft(s - 1), b = soft(s + 1), l = Math.hypot(b[0] - a[0], b[1] - a[1]), t = s / end; return { x: p[0], z: p[1], y: TOP + (LOW - TOP) * t * t * (3 - 2 * t), dx: (b[0] - a[0]) / l, dz: (b[1] - a[1]) / l, s } })
}
const off = (r: Row, v: number, h: number): V3 => [r.x - r.dz * v, r.y + h, r.z + r.dx * v]
function deck(m: Mesher, R: Row[], fine: boolean) {
  const strip = (look: Look, v0: number, h0: number, v1: number, h1: number) => { m.look(look); const w = Math.hypot(v1 - v0, h1 - h0); for (let i = 0; i + 1 < R.length; i++) { const a = R[i], b = R[i + 1]; m.quad(off(a, v0, h0), off(b, v0, h0), off(b, v1, h1), off(a, v1, h1), a.s, 0, b.s - a.s, w) } }
  // right side from below upwards, then the left one: underside, web, wing, parapet
  const S = [[HALF * .42, -DEEP], [HALF * .56, -.72], [HALF, -.48], [HALF, 1.05], [HALF - .2, 1.05], [HALF - .2, 0]] as const; strip(SOFFIT, -S[0][0], -DEEP, S[0][0], -DEEP)
  for (let k = 0; k + 1 < S.length; k++) { strip(k === 1 ? SOFFIT : CONC, S[k][0], S[k][1], S[k + 1][0], S[k + 1][1]); strip(k === 1 ? SOFFIT : CONC, -S[k + 1][0], S[k + 1][1], -S[k][0], S[k][1]) }
  strip(TRACK, HALF - .2, 0, -HALF + .2, 0); if (!fine) return
  for (const x of [-.75, .75]) { strip(TRACK, x + .33, 0, x + .33, .17); strip(TRACK, x + .33, .17, x - .33, .17); strip(TRACK, x - .33, .17, x - .33, 0); strip(STEEL, x + .036, .17, x + .036, .34); strip(STEEL, x + .036, .34, x - .036, .34); strip(STEEL, x - .036, .34, x - .036, .17) }
}
const near = (R: Row[], s: number) => R.reduce((a, b) => Math.abs(b.s - s) < Math.abs(a.s - s) ? b : a)
function frames(m: Mesher, R: Row[]) {
  for (const [s, l, r] of FRAMES) { const q = near(R, s), t = q.y - DEEP, h = Math.atan2(q.dx, q.dz); m.push().move(q.x, 0, q.z).turn(h * 180 / Math.PI); m.look(CONC)
    // local z runs along the track, local x to its left
    for (const v of [l, r]) { m.box(-v, STREET, 0, 1.5, t - .25 - STREET, 1.7, 'b'); m.look(SOFFIT); m.box(-v, STREET, 0, 1.8, 2.6, 2, 'b'); m.look(CONC) } m.box(-(l + r) / 2, t - 1.95, 0, r - l + 1.5, 1.7, 1.9, ''); m.box(0, t - .25, 0, 1.7, .3, 1.2, 'b'); m.pop() }
}
const draw = (fine: boolean) => (m: Mesher) => { const R = rows(fine ? 3 : 9); deck(m, R, fine); frames(m, R) }
const link: Landmark = {
  id: 'ameerpet-link', name: 'Linking track of the metro, Ameerpet', at: AT, r: 105, reach: 160, far: inWorld(AT, draw(false)), near: inWorld(AT, draw(true)),
  solids(s) { const R = rows(3); for (const [a, l, r] of FRAMES) { const q = near(R, a); for (const v of [l, r]) { const p = off(q, v, 0); s.addCircle(p[0], p[2], .95, STREET, q.y - DEEP) } } },
}
export default link
