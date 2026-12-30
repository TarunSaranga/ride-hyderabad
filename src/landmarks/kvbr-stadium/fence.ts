import { BUCKET, PATTERN, type Mesher } from '../../core/mesh.ts'
import { TEX } from '../../core/texindex.ts'

/**
 * Iron fence of the grounds along the main road: upright bars on a wall 0.9 m high, posts 3.2 m apart, two zigzag bars across each field, 3 m high in all (+-0.3 m). Seen on the street photos 2080250, 231 to 238.
 * Laid out in world metres from the metro's line: `s` along it from the middle of Yusufguda station, `v` to its right (west is negative). guess: its course behind the stairs, the pillars at the drive.
 */
const O = [4706.3, 319.7], U = [0.3565, -0.9343], at = (s: number, v: number): [number, number] => [O[0] + s * U[0] - v * U[1], O[1] + s * U[1] + v * U[0]]
export const FENCE = [[at(-92.2, -12.4), at(-69.4, -12.4)], [at(-69.4, -12.4), at(-69.4, -15.7)], [at(-69.4, -15.7), at(-32, -15.7)], [at(-24.6, -15.7), at(40, -15.7)]] as const
const HIGH = 3, FOOT = 0.9
/** `low`: height of the ground over that of the model's middle, `from` as the frame of the stadium turns the map. */
export const fence = (local: (x: number, z: number) => [number, number], ground: (x: number, z: number) => number) => (m: Mesher) => {
  for (const [a, b] of FENCE) {
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(L / 3.2)), P = Array.from({ length: n + 1 }, (_, i) => { const x = a[0] + (b[0] - a[0]) * i / n, z = a[1] + (b[1] - a[1]) * i / n, [lx, lz] = local(x, z); return { x: lx, z: lz, y: ground(x, z) } })
    P.forEach((p, i) => {
      m.look({ col: 0x17191a, rough: 0.55, metal: 0.3, age: 0.3 }); m.box(p.x, p.y - 0.3, p.z, 0.13, HIGH + 0.45, 0.13, 'b'); if (!i) return; const q = P[i - 1], y = (t: number) => q.y + (p.y - q.y) * t, X = (t: number) => q.x + (p.x - q.x) * t, Z = (t: number) => q.z + (p.z - q.z) * t
      m.bar([q.x, q.y + HIGH - 0.4, q.z], [p.x, p.y + HIGH - 0.4, p.z], 0.02, 0.02, 4)
      for (const [a, b] of [[HIGH - 0.95, HIGH], [HIGH, FOOT + 0.15]]) { m.bar([X(0), y(0) + a, Z(0)], [X(0.5), y(0.5) + b, Z(0.5)], 0.028, 0.028, 4); m.bar([X(0.5), y(0.5) + b, Z(0.5)], [X(1), y(1) + a, Z(1)], 0.028, 0.028, 4) }
      m.look({ tex: TEX.concrete, col: 0x9a978f, rough: 0.9, age: 0.6 }); m.push().move((p.x + q.x) / 2, Math.min(p.y, q.y) - 0.3, (p.z + q.z) / 2).turn(Math.atan2(p.z - q.z, p.x - q.x) * 180 / Math.PI); m.box(0, 0, 0, Math.hypot(p.x - q.x, p.z - q.z), 0.3 + FOOT + Math.abs(p.y - q.y), 0.22, 'b'); m.pop()
      m.look({ tex: PATTERN.bars, pitch: 0.13, fill: 0.15, col: 0x17191a, rough: 0.55 }, BUCKET.CUT); const l = Math.hypot(p.x - q.x, p.z - q.z); for (const [c, d] of [[q, p], [p, q]]) m.quad([c.x, c.y + FOOT, c.z], [d.x, d.y + FOOT, d.z], [d.x, d.y + HIGH - 0.25, d.z], [c.x, c.y + HIGH - 0.25, c.z], 0, 0, l, HIGH - 0.25 - FOOT)
    })
  }
  m.look({ tex: TEX.plaster_clean, col: 0xc9c4b4, rough: 0.85, age: 0.5 }); for (const [x, z] of [FENCE[2][1], FENCE[3][0]]) { const [lx, lz] = local(x, z), y = ground(x, z); m.box(lx, y - 0.3, lz, 0.6, 3.6, 0.6, 'b'); m.box(lx, y + 3.3, lz, 0.76, 0.12, 0.76, '') }
}
