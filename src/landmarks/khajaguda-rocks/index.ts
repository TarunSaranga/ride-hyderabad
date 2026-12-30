import type { Landmark, Part } from '..'
import { rock } from './rock'
import { ROCKS, type Rock } from './rocks'
/**
 * The bare granite hill of Khajaguda, Fakhruddin Gutta: rounded boulders in heaps on the tops and strewn over the slopes, as in the photo "Khajagudahyderabad.jpg" (Wikimedia Commons).
 * The edge of the rock is OpenStreetMap's, the shape of the hill is the ground's own. guess: the place and size of each single boulder (pipeline/manikonda/rocks.py writes rocks.ts).
 */
const AT: [number, number] = [-1860, 3090]
const lay = (list: readonly Rock[], n: number, k: number): Part => (m, ctx, y) => {
  for (const [x, z, a, b, c, s, up] of list) rock(m, x - AT[0], ctx.ground.base(x, z) - y + (up ?? b * 0.42), z - AT[1], [a, b, c], s, n, k)
}
const by = (a: number, b: number) => ROCKS.filter(r => r[2] >= a && r[2] < b), split = (list: readonly Rock[], n: number) => Array.from({ length: Math.ceil(list.length / n) }, (_, i) => list.slice(i * n, i * n + n))
const PIECES: Part[] = [...split(by(3, 99), 5).map(l => lay(l, 15, 8)), ...split(by(1.6, 3), 10).map(l => lay(l, 12, 6)), ...split(by(0, 1.6), 24).map(l => lay(l, 8, 4))]
const landmark: Landmark = {
  id: 'khajaguda-rocks', name: 'Khajaguda Rocks', at: AT, r: 262, reach: 330,
  far: lay(by(3.1, 99), 6, 4), near: PIECES[0], parts: PIECES.slice(1),
  solids(s, ctx) { for (const [x, z, a, b, c, , up] of ROCKS) if (up === undefined) { const y = ctx.ground.base(x, z); s.addCircle(x, z, 0.86 * (a + c) / 2, y - 1, y + 1.3 * b) } },
}
export default landmark
