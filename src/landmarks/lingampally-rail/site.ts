// The six platforms of Lingampally station, cut into four pieces from west to east so that each is built for itself. Plain data, also for lamps.ts and marks.ts.
// line.json: 0 is platform 1 (south), 5 and 4 the two sides of the island 2/3, 2 and 3 those of the island 4/5, 1 is platform 6 (north). Lengths and roofs run from the western end.
import line from './line.json' with { type: 'json' }
import { site, type Roof, type Site } from '../rail-site.ts'
type Rows = readonly (readonly number[])[]
/** Roofs: where the open height map of mid 2023 shows 4 to 5 m on the platforms. guess: their width. */
const ROOFS: readonly Roof[] = [{ k: 0, from: 152, long: 218, w: 8, wings: 5.6 }, { k: 4, from: 162, long: 200, w: 7.4, wings: 5.2 }, { k: 4, from: 498, long: 35, w: 7.4, wings: 5.2 }, { k: 2, from: 336, long: 74, w: 7.4, wings: 5.6 }]
const CUTS = [-1e9, -7225, -7040, -6855, 1e9]
const along = (p: Rows) => { let s = 0; return p.map((r, i) => i ? s += Math.hypot(r[0] - p[i - 1][0], r[1] - p[i - 1][1]) : 0) }
function part(x0: number, x1: number): Site {
  const P: Rows[] = [], roofs: Roof[] = [], ends: { k: number; first: boolean; last: boolean }[] = []
  line.platforms.forEach((p, k) => { const a = along(p), cut = (x: number, i: number) => { const f = (x - p[i - 1][0]) / (p[i][0] - p[i - 1][0]); return { s: a[i - 1] + (a[i] - a[i - 1]) * f, r: p[i].map((v, j) => p[i - 1][j] + (v - p[i - 1][j]) * f) } }
    const rows: (readonly number[])[] = []; let s0 = 0, s1 = 0; for (let i = 0; i < p.length; i++) { if (i && p[i - 1][0] < x0 && p[i][0] > x0) { const c = cut(x0, i); rows.push(c.r); s0 = c.s } if (p[i][0] >= x0 && p[i][0] <= x1) { if (!rows.length) s0 = a[i]; rows.push(p[i]); s1 = a[i] } if (i && p[i - 1][0] < x1 && p[i][0] > x1) { const c = cut(x1, i); rows.push(c.r); s1 = c.s } }
    if (rows.length < 2 || s1 - s0 < 3) return; const n = P.length; P.push(rows); ends.push({ k: n, first: s0 < 1, last: s1 > a[a.length - 1] - 1 })
    for (const o of ROOFS) if (o.k === k) { const u = Math.max(o.from, s0), v = Math.min(o.from + o.long, s1); if (v - u > 4) roofs.push({ ...o, k: n, from: u - s0, long: v - u }) } })
  const mid = P[0][P[0].length >> 1], S = site([Math.round(mid[0]), Math.round(mid[1] - 40)], P, roofs, P.map(() => [14, 14] as const), { every: 26 }), last = (k: number) => S.length(k) - 14
  // name boards only at the real ends of a platform, one for each island
  return { ...S, boards: S.boards.filter(b => { const e = ends[b.k], half = P[b.k].length > 1 && P.some((q, j) => j < b.k && Math.hypot((q[0][2] + q[q.length - 1][2] - P[b.k][0][2] - P[b.k][P[b.k].length - 1][2]) / 2, (q[0][3] + q[q.length - 1][3] - P[b.k][0][3] - P[b.k][P[b.k].length - 1][3]) / 2) < 4); return !half && (b.s < last(b.k) - 1 ? e.first : e.last) }) }
}
export const SITES = CUTS.slice(1).map((x, i) => part(CUTS[i], x))
