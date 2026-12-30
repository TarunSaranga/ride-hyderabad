// Where things stand on the platforms of a plain railway station (rail-station.ts): metres from the western end of a platform and metres behind its edge at the tracks. Plain data, also for lamps.ts and marks.ts.
import type { Lamp } from '../props/lightgrid.ts'
import type { Mark } from '../people/marks.ts'
type Rows = readonly (readonly number[])[]
export interface Roof { k: number; from: number; long: number; w: number; /** colour of its sheet, grey if left out */ col?: number; /** a blue roof that rises to both sides from one row of posts, so many metres behind the edge (Lingampally) */ wings?: number }
export interface Spot { k: number; s: number }
export interface Floor { x: number; z: number; y: number; /** the way back from the tracks */ dx: number; dz: number; /** turn of a model that looks along the tracks */ turn: number }
/** Foot bridge between the two platforms: its landings, the height of its floor, width, and how far its stairs reach along the platforms; `dir` 1 leads them east. */
export interface Bridge { ends: readonly [{ k: number; s: number; w: number }, { k: number; s: number; w: number }]; y: number; wide: number; run: number; dir: 1 | -1; /** the bridge goes on `w` metres beyond its first or second landing to a ramp down to the street: how long, which way, how deep */ out?: readonly [Ramp?, Ramp?] }
export interface Ramp { w: number; run: number; dir: 1 | -1; drop: number }
export interface Site { place: [number, number]; P: readonly Rows[]; /** a row runs from the edge at the tracks to the back; south of the tracks the back lies to the right; on a line from north to south that is the western platform */ south: boolean[]; at(k: number, s: number): Floor; length(k: number): number; roofs: readonly Roof[]; boards: readonly Spot[]; lamps: readonly Spot[]; bridge?: Bridge }
/** `lamps`: a post with two lamps every so many metres where there is no roof, and none beside a place. */
export function site(place: [number, number], platforms: unknown, roofs: readonly Roof[], ends: readonly [number, number][], o: { every?: number; free?: number; /** stretches without lamps, such as below a flyover: platform, from, to */ dark?: readonly (readonly [number, number, number])[]; bridge?: Bridge } = {}): Site {
  const P = platforms as readonly Rows[], along = P.map(p => { let s = 0; return p.map((r, i) => i ? s += Math.hypot(r[0] - p[i - 1][0], r[1] - p[i - 1][1]) : 0) }), length = (k: number) => along[k][along[k].length - 1]
  const at = (k: number, s: number): Floor => { const p = P[k], a = along[k]; let i = 1; while (i < p.length - 1 && a[i] < s) i++; const f = Math.max(0, Math.min(1, (s - a[i - 1]) / (a[i] - a[i - 1] || 1))), q = (j: number) => p[i - 1][j] + (p[i][j] - p[i - 1][j]) * f, l = Math.hypot(q(2) - q(0), q(3) - q(1)); return { x: q(0), z: q(1), y: q(4), dx: (q(2) - q(0)) / l, dz: (q(3) - q(1)) / l, turn: Math.atan2(p[i][1] - p[i - 1][1], p[i][0] - p[i - 1][0]) * 180 / Math.PI } }
  const lamps = P.flatMap((_, k) => { const l: Spot[] = []; for (let s = 20; s < length(k) - 6; s += o.every ?? 24) if (!roofs.some(r => r.k === k && s > r.from - 4 && s < r.from + r.long + 4) && !(o.free !== undefined && Math.abs(s - o.free) <= 8) && !o.dark?.some(q => q[0] === k && s > q[1] && s < q[2])) l.push({ k, s }); return l })
  return { place, P, south: P.map(p => { const a = p[0], z = p[p.length - 1]; return (z[0] - a[0]) * (a[3] - a[1]) > (z[1] - a[1]) * (a[2] - a[0]) }), at, length, roofs, boards: P.flatMap((_, k) => [{ k, s: ends[k][0] }, { k, s: length(k) - ends[k][1] }]), lamps, bridge: o.bridge }
}
/** Posts with two heads each, and tubes under the roofs of the platforms. */
export function lampsOf(S: Site): Lamp[] {
  const out: Lamp[] = [], put = (k: number, s: number, w: number, h: number, p: number, long: number) => { const q = S.at(k, s); out.push({ x: q.x + q.dx * w, z: q.z + q.dz * w, y: q.y + h, h, p, long, along: q.turn * Math.PI / 180, rgb: [.94, .97, 1] }) }
  for (const l of S.lamps) put(l.k, l.s, 5.4, 6.1, .8, 1.2)
  for (const r of S.roofs) for (let i = 0; i < 4; i++) put(r.k, r.from + r.long * (i + .5) / 4, r.wings ?? r.w / 2 + 1, 3.6, .5, 1.8)
  return out
}
/** People who wait on platform `k`, `s` metres along it and `w` behind the edge. */
export const waiting = (S: Site, k: number, s: number, w: number, n: number, gap: number, hours: [number, number], note: string): Mark => { const p = S.at(k, s), l = 180 / Math.PI; return { x: Math.round((p.x + p.dx * w) * 100) / 100, z: Math.round((p.z + p.dz * w) * 100) / 100, y: Math.round(p.y * 100) / 100, h: (Math.atan2(-p.dx, p.dz) * l + 360) % 360, n, row: (90 + p.turn + 360) % 360, gap, hours, note } }
