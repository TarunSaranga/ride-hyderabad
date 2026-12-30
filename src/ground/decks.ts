// Which squares of flyovers, viaducts and underpasses are in memory, and how much of each. Near the rider a square has everything, with walls to run into; farther off the small parts go
// (rail posts, joints, paint), then it is a coarse mesh, and out of sight it is not there. The worker builds them on request (worker.ts), so the city may have as many as it likes.
// The lines themselves, which wheels stand on, are small and always there (core/ground.ts). Pure code.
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
