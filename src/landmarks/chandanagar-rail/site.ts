// Places on the two platforms of Chandanagar station: metres from the western end of a platform, and how far behind its edge. Plain data, also for lamps.ts and marks.ts.
import line from './line.json' with { type: 'json' }
export const AT: [number, number] = [-5258, -5478]
const P = line.platforms as unknown as (readonly number[])[][]
const along = P.map(p => { let s = 0; return p.map((r, i) => i ? s += Math.hypot(r[0] - p[i - 1][0], r[1] - p[i - 1][1]) : 0) })
/** The floor at `s` metres along platform k: a point of its edge, the way back from the tracks, and the turn of a model that looks along the tracks. */
export function at(k: number, s: number) {
  const p = P[k], a = along[k]; let i = 1; while (i < p.length - 1 && a[i] < s) i++; const f = Math.max(0, Math.min(1, (s - a[i - 1]) / (a[i] - a[i - 1] || 1))), q = (j: number) => p[i - 1][j] + (p[i][j] - p[i - 1][j]) * f, l = Math.hypot(q(2) - q(0), q(3) - q(1))
  return { x: q(0), z: q(1), y: q(4), dx: (q(2) - q(0)) / l, dz: (q(3) - q(1)) / l, turn: Math.atan2(p[i][1] - p[i - 1][1], p[i][0] - p[i - 1][0]) * 180 / Math.PI }
}
export const length = (k: number) => along[k][along[k].length - 1]
/** Platform 0 lies south of the tracks, 1 north. Roofs: from the open height map of mid 2023, +-5 m. */
export const ROOFS = [{ k: 0, from: 36, long: 42, w: 5.5 }, { k: 1, from: 38, long: 56, w: 5.5 }] as const
export const BOARDS = [{ k: 0, s: 9 }, { k: 0, s: length(0) - 9 }, { k: 1, s: 14 }, { k: 1, s: length(1) - 9 }]
/** guess: a post with two lamps every 24 m where there is no roof. */
export const LAMPS = [0, 1].flatMap(k => { const o: { k: number; s: number }[] = []; for (let s = 20; s < length(k) - 6; s += 24) if (!ROOFS.some(r => r.k === k && s > r.from - 4 && s < r.from + r.long + 4) && Math.abs(s - 91) > 8) o.push({ k, s }); return o })
