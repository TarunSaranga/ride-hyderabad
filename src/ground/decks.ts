// Which squares of flyovers, viaducts and underpasses are in memory, and how much of each. Near the rider a square has everything, with walls to run into; farther off the small parts go
// (rail posts, joints, paint), then it is a coarse mesh, and out of sight it is not there. The worker builds them on request (worker.ts), so the city may have as many as it likes.
// The lines themselves, which wheels stand on, are small and always there (core/ground.ts). Pure code.
import { TILE } from '../core/geo.ts'
import { cut, mosaic, type Source } from '../core/relief.ts'
import { CHUNK } from './deck.ts'
/** 0 all, 1 without the small parts, 2 coarse, 3 not there. */
export type Rank = 0 | 1 | 2 | 3
/** A square that is in stays as it is until it is this much farther away. */
const KEEP = 80, /** Seconds of riding looked ahead. */ LEAD = 6
/** Metres up to which a square has the small parts (they are drawn up to 150 m), and up to which it is not coarse. */
export const FINE = 260, FULL = 900
/** `near`: how far out ground is loaded that one can ride on. */
export const rankOf = (d: number, near: number, far: number, was: Rank): Rank => { const k = (r: Rank) => was <= r ? KEEP : 0; return d < Math.max(FINE, near + 60) + k(0) ? 0 : d < FULL + k(1) ? 1 : d < far + k(2) ? 2 : 3 }
/** Metres from a square to where the rider is or will be in a few seconds. */
export function gapOf(key: string, p: { x: number; z: number; vx: number; vz: number }): number {
  const [i, j] = key.split('_').map(Number), x = i * CHUNK, z = j * CHUNK; let d = 1e9
  for (let t = 0; t <= LEAD; t += 2) { const u = p.x + p.vx * t, v = p.z + p.vz * t; d = Math.min(d, Math.hypot(Math.max(x - u, 0, u - x - CHUNK), Math.max(z - v, 0, v - z - CHUNK))) } return d
}
/** The ground that the worker needs to raise the flyovers: under them and 24 m to either side, where their piers, walls and slopes stand. */
export const bedOf = (g: Source, decks: readonly { pts: readonly (readonly number[])[]; w: number }[], /** only those that reach into it */ box?: readonly number[]) => mosaic(g, decks.filter(d => !box || d.pts.some(p => p[0] > box[0] - 40 && p[0] < box[2] + 40 && p[2] > box[1] - 40 && p[2] < box[3] + 40)).flatMap(d => d.pts.slice(1).map((b, k) => { const a = d.pts[k], r = d.w / 2 + 24; return [Math.min(a[0], b[0]) - r, Math.min(a[2], b[2]) - r, Math.max(a[0], b[0]) + r, Math.max(a[2], b[2]) + r] })))
/** The ground below one tile, and as far round it as is looked at to find where rain runs. */
export const tileBed = (g: Source, i: number, j: number) => cut(g, i * TILE, j * TILE, (i + 1) * TILE, (j + 1) * TILE, 24)
