// A goods train that waits on the through track between platforms 1 and 2: flat wagons with containers, 13.7 m from buffer to buffer. Seen on 7 February 2021 (Mapillary 1159964091083244, 302118834795692); container trains pass here every day.
// guess: how long it is and the order of the colours. No names or signs of the owners.
import type { Look } from '../../core/mesh.ts'
import { TEX } from '../../core/texindex.ts'
import type { Landmark } from '../index.ts'
import { world } from '../rail.ts'

const COL = [0x9a3f33, 0xc4602c, 0x6b2f2f, 0xb9bdb8, 0x2b5b8a, 0xc4602c, 0x2f7a52, 0xa8aeb0, 0xb59a4a, 0x6b2f2f, 0xb23a36, 0x27456e, 0xc4602c, 0x8a3a31]
const under: Look = { col: 0x4b3d34, rough: .9, age: .7 }, LONG = 13.7, FROM = -7052, PARTS = 3, EACH = 14
export function containers(track: number[][]): Landmark[] {
  const s: number[] = [0]; for (let i = 1; i < track.length; i++) s.push(s[i - 1] + Math.hypot(track[i][0] - track[i - 1][0], track[i][1] - track[i - 1][1]))
  const at = (u: number) => { let i = 1; while (i < track.length - 1 && s[i] < u) i++; const a = track[i - 1], b = track[i], f = (u - s[i - 1]) / (s[i] - s[i - 1]); return { x: a[0] + (b[0] - a[0]) * f, z: a[1] + (b[1] - a[1]) * f, y: a[2] + (b[2] - a[2]) * f } }
  let start = 0; while (at(start).x < FROM) start += 1
  const cars = Array.from({ length: PARTS * EACH }, (_, i) => { const a = at(start + i * LONG + 1.6), b = at(start + (i + 1) * LONG - 1.6); return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, z: (a.z + b.z) / 2, turn: Math.atan2(b.z - a.z, b.x - a.x) * 180 / Math.PI, i } })
  return Array.from({ length: PARTS }, (_, p): Landmark => { const mine = cars.slice(p * EACH, (p + 1) * EACH), c = mine[EACH >> 1], A: [number, number] = [Math.round(c.x), Math.round(c.z)]
    const box = (i: number): Look => ({ tex: TEX.corrugated, col: COL[(i * 5 + p) % COL.length], rough: .6, metal: .2, age: .5 })
    return { id: `lingampally-containers-${p + 1}`, name: 'Container train at Lingampally', at: A, r: EACH * LONG / 2 + 3, reach: 240, closeReach: 60,
      far: world(A, m => { for (let i = 0; i < mine.length; i += 2) { const k = mine[i], b = mine[i + 1] ?? k; m.push().move((k.x + b.x) / 2, k.y, (k.z + b.z) / 2).turn(k.turn); m.look({ ...box(k.i) }).box(0, 1, 0, LONG * 2 - .6, 2.6, 2.44); m.pop() } }),
      near: world(A, m => { for (const k of mine) { m.push().move(k.x, k.y, k.z).turn(k.turn); m.look(under).box(0, .82, 0, 12.8, .2, 2.2, ''); m.box(0, .55, 0, 12.4, .3, .5, ''); for (const e of [-6.6, 6.6]) m.bar([e - .3, .95, .7], [e + .3, .95, .7], .16, .16, 8).bar([e - .3, .95, -.7], [e + .3, .95, -.7], .16, .16, 8)
        for (const t of [-4.6, 4.6]) { m.look(under).box(t, .35, 0, 2.6, .32, 1.9, ''); for (const w of [t - .95, t + .95]) for (const d of [-.84, .84]) m.look({ col: 0x7d7770, metal: .5, rough: .5, age: .5 }).bar([w, .46, d - .06], [w, .46, d + .06], .46, .46, 12, true) }
        const two = k.i % 3 === 1; for (const [x, w] of two ? [[-3.1, 6.06], [3.1, 6.06]] : [[0, 12.19]]) { m.look(box(k.i + (x > 0 ? 3 : 0))).box(x, 1.06, 0, w, 2.59, 2.44, ''); m.look({ ...box(k.i + (x > 0 ? 3 : 0)), tex: 0 }); for (const e of [-1, 1]) for (const d of [-1.23, 1.23]) m.box(x + e * (w / 2 - .06), 1.05, d, .14, 2.62, .05, '') } m.pop() } }),
      solids: q => { for (const k of mine) { const c = Math.cos(k.turn * Math.PI / 180) * 6.4, n = Math.sin(k.turn * Math.PI / 180) * 6.4; q.addWall(k.x - c, k.z - n, k.x + c, k.z + n, k.y, k.y + 3.7) } } } })
}
