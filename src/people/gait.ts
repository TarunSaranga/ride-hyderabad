// Which leg is where in a clip that walks. The recordings begin anywhere in the step and hold one, two or three of them, so two walks at the same
// share of their length stand on different legs, and a change between them would swap the legs. Everything here counts from the left foot far ahead.
// Pure numbers: node tests it.
import type { ClipInfo, PackData, SkelInfo } from './pack.ts'

const half = (v: number) => { const s = v & 0x8000 ? -1 : 1, e = v >> 10 & 31, m = v & 1023; return s * (e ? 2 ** (e - 15) * (1 + m / 1024) : m * 2 ** -24) }
/** How far back joint b is in one row of the animation, m. */
function back(p: PackData, s: SkelInfo, row: number, b: number) {
  const A = p.anim, a = (s.row0 + row) * 256 + b * 8, x = half(A[a]), y = half(A[a + 1]), z = half(A[a + 2]), w = half(A[a + 3]), X = s.rest[b * 3], Y = s.rest[b * 3 + 1], Z = s.rest[b * 3 + 2], tx = 2 * (y * Z - z * Y), ty = 2 * (z * X - x * Z), tz = 2 * (x * Y - y * X)
  return Z + w * tz + x * ty - y * tx + 2 * (half(A[a + 6]) * w - half(A[a + 7]) * z + x * half(A[a + 5]) - y * half(A[a + 4]))
}
/** Steps with the left foot in one loop, and the share of a step pair at which the loop begins: `foot / laps` of the way through, the left foot is far ahead. */
export function steps(p: PackData, s: SkelInfo, c: ClipInfo): { laps: number; foot: number } {
  const d = Array.from({ length: c.n }, (_, k) => back(p, s, c.row0 + k, 26) - back(p, s, c.row0 + k, 22)); let best = { laps: 1, foot: 0 }, most = 0
  for (let h = 1; h <= 4; h++) { let a = 0, b = 0; d.forEach((v, k) => { const t = 2 * Math.PI * h * k / c.n; a += v * Math.cos(t); b += v * Math.sin(t) }); const m = Math.hypot(a, b); if (m > most) { most = m; const f = Math.atan2(b, a) / 2 / Math.PI; best = { laps: h, foot: f - Math.floor(f) } } }
  return best
}
/** Notes the steps of every clip of people that walks or runs. */
export function paced(p: PackData): PackData { for (const s of p.skels) if (!s.parents) for (const c of s.clips) if (c.speed > 0 && c.loop && !c.seat) Object.assign(c, steps(p, s, c)); return p }
