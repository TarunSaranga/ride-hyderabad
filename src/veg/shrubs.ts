// Where low plants stand (hedges, beds, scrub), one bit for each square metre, for walkers: they have no solids, because a bicycle may brush through a bush, but nobody strolls through a bed.
// Only for the blocks round the rider that have all their plants (plot.ts). Light on purpose: whoever needs it imports only this file. Before the plants are read, and far away, every answer is "free".
const SIDE = 512, open = new Map<number, Uint8Array>(), key = (i: number, j: number) => (i + 2048) * 4096 + j + 2048
/** Clears a block of 512 m (its corner lies at i * 512, j * 512) and lets marks in. */
export function shrubsOpen(i: number, j: number) { open.set(key(i, j), new Uint8Array(SIDE * SIDE / 8)) }
export function shrubsClose(i: number, j: number) { open.delete(key(i, j)) }
/** Forgets everything and opens the blocks of this rectangle. */
export function shrubsReset(x0: number, z0: number, w: number, h: number) { open.clear(); for (let j = Math.floor(z0 / SIDE); j * SIDE < z0 + h; j++) for (let i = Math.floor(x0 / SIDE); i * SIDE < x0 + w; i++) shrubsOpen(i, j) }
/** Marks the squares whose middle lies within r of the plant, and always the one it stands in. */
export function shrubMark(x: number, z: number, r: number) {
  const cx = Math.floor(x), cz = Math.floor(z), n = Math.ceil(r)
  for (let j = cz - n; j <= cz + n; j++) for (let i = cx - n; i <= cx + n; i++) { if ((i !== cx || j !== cz) && Math.hypot(i + 0.5 - x, j + 0.5 - z) > r) continue; const b = open.get(key(i >> 9, j >> 9)); if (b) { const k = (j & 511) * SIDE + (i & 511); b[k >> 3] |= 1 << (k & 7) } }
}
/** Is there a shrub, hedge or bed at this place? World metres. */
export function shrubAt(x: number, z: number): boolean { const i = Math.floor(x), j = Math.floor(z), b = open.get(key(i >> 9, j >> 9)); if (!b) return false; const k = (j & 511) * SIDE + (i & 511); return (b[k >> 3] >> (k & 7) & 1) === 1 }
