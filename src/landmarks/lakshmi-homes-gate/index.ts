import type { Landmark } from '../index.ts'
import type { Mesher } from '../../core/mesh.ts'
import { BUCKET, PATTERN } from '../../core/mesh.ts'
import { TEX } from '../../core/texindex.ts'
import { words } from '../../build/letters.ts'
import { frame } from '../../areas/miyapur/geometry.ts'
/**
 * The arch over the lane into Lakshmi Homes, Block B. Frame: x along the beam, y up, +z towards the street it stands on.
 * Sizes from four photos of 11 February 2020 (Mapillary, sequence z90t, CC BY-SA 4.0, looked at only), taken from two sides: 6 m between the posts, 4 m free below the beam, top at 5 m; +-0.4 m.
 * guess: how thick it is from front to back; its back has no letters; one leaf of the gate, folded back, is drawn, the other was not seen.
 */
const POST = 3, W = 0.7, D = 0.7, UNDER = 4, TOP = 4.9, HALF = POST + W / 2
const { world, align } = frame([-7129.7, -8785.7], 191.6)
const paint = (col: number) => ({ tex: TEX.plaster_clean, col, rough: 0.7, age: 0.45 }), CREAM = 0xcfc8ab, PINK = 0xd98c7c, LIGHT = 0xe9e3cc
function posts(m: Mesher) {
  for (const s of [-1, 1]) {
    m.look(paint(CREAM)); m.box(s * POST, -0.5, 0, W, UNDER + 0.5, D, 'bt'); m.look(paint(PINK))
    for (const f of [-1, 1]) for (const e of [-1, 1]) m.box(s * POST + e * (W / 2 - 0.05), -0.5, f * D / 2, 0.13, UNDER + 0.5, 0.05, 'bt')
  }
}
function beam(m: Mesher) {
  // the ends lean outwards; a pink ledge on top
  const a = HALF + 0.12, b = HALF + 0.5, d = D / 2 + 0.06
  m.look(paint(CREAM)); m.quad([-a, UNDER, d], [a, UNDER, d], [b, TOP, d], [-b, TOP, d]); m.quad([a, UNDER, -d], [-a, UNDER, -d], [-b, TOP, -d], [b, TOP, -d])
  m.quad([a, UNDER, d], [a, UNDER, -d], [b, TOP, -d], [b, TOP, d]); m.quad([-a, UNDER, -d], [-a, UNDER, d], [-b, TOP, d], [-b, TOP, -d]); m.quad([-a, UNDER, -d], [a, UNDER, -d], [a, UNDER, d], [-a, UNDER, d])
  m.look(paint(PINK)); m.box(0, TOP, 0, 2 * b + 0.16, 0.08, 2 * d + 0.12, ''); m.box(0, TOP + 0.08, 0, 2 * b + 0.34, 0.12, 2 * d + 0.3, '')
}
function dress(m: Mesher) {
  m.look(paint(LIGHT)); const x0 = 0.2, z = D / 2 + 0.035 // two stretched diamonds on each post, a small round-headed field above
  for (const s of [-1, 1]) for (const f of [-1, 1]) {
    for (const y of [0.75, 2]) { const p: [number, number][] = [[0, y], [x0, y + 0.6], [0, y + 1.2], [-x0, y + 0.6]]; p.forEach((q, i) => { const r = p[(i + 1) % 4]; m.bar([s * POST + q[0], q[1], f * z], [s * POST + r[0], r[1], f * z], 0.03, 0.03, 4) }) }
    const arc = Array.from({ length: 7 }, (_, i) => { const t = Math.PI * i / 6; return [0.19 * Math.cos(t), 3.55 + 0.17 * Math.sin(t)] }); for (let i = 0; i < 6; i++) m.bar([s * POST + arc[i][0], arc[i][1], f * z], [s * POST + arc[i + 1][0], arc[i + 1][1], f * z], 0.025, 0.025, 4)
  }
  m.look(paint(0x23282a)); words(m, 'LAKSHMI HOMES BLOCK-B', 0, UNDER + 0.27, D / 2 + 0.1, 0.37, { mid: true, d: 0.05 })
  m.push().move(-POST + W / 2 + 0.05, 0, -0.25).turn(-72); m.look({ col: 0x26282b, rough: 0.5, metal: 0.4 }); for (const [x, y, w, h] of [[1.2, 0.12, 2.4, 0.06], [1.2, 1.05, 2.4, 0.06], [1.2, 2, 2.4, 0.06], [0.03, 0.05, 0.06, 2.1], [2.4, 0.05, 0.06, 2.1]]) m.box(x, y, 0, w, h, 0.05, '')
  m.look({ tex: PATTERN.bars, pitch: 0.12, fill: 0.16, col: 0x26282b, rough: 0.5 }, BUCKET.CUT); m.quad([0, 0.12, 0], [2.4, 0.12, 0], [2.4, 2.25, 0], [0, 2.25, 0]); m.pop()
}
const landmark: Landmark = {
  id: 'lakshmi-homes-gate', name: 'Arch of Lakshmi Homes', at: [-7129.7, -8785.7], r: 6, reach: 200,
  far: align(m => { posts(m); beam(m) }), near: align(m => { posts(m); beam(m) }), parts: [align(dress)],
  solids(s, _, y) { for (const k of [-1, 1]) s.addCircle(...world([k * POST, 0]), 0.5, y - 0.5, y + UNDER) },
}
export default landmark
