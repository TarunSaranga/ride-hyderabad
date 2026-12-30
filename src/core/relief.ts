// Pieces of the ground's height table for the workers. The page alone holds the table, whole or in part (core/ground.ts); a worker gets what one job needs.
export interface Relief { x0: number; z0: number; nx: number; nz: number; step: number; /** centimetres, row by row */ h: Int16Array }
/** What pieces are cut from: a plain table, or the ground of the page, which holds only some of it (core/ground.ts). */
export interface Source { x0: number; z0: number; nx: number; nz: number; step: number; h?: Int16Array; part?(i0: number, j0: number, nx: number, nz: number): Int16Array }
const partOf = (g: Source, i0: number, j0: number, nx: number, nz: number) => { if (g.part) return g.part(i0, j0, nx, nz); const h = new Int16Array(nx * nz); for (let j = 0; j < nz; j++) { const a = (j0 + j) * g.nx + i0; h.set(g.h!.subarray(a, a + nx), j * nx) } return h }
/** The part of the table round a rectangle, `m` metres wider on every side. At the border of the map it ends where the table ends. */
export function cut(g: Source, x0: number, z0: number, x1: number, z1: number, m = 0): Relief {
  if (!g.nx) return { x0: 0, z0: 0, nx: 0, nz: 0, step: g.step, h: new Int16Array(0) } // no ground at all, as in ?synth
  const from = (v: number, o: number, n: number) => Math.max(0, Math.min(n - 2, Math.floor((v - m - o) / g.step))), to = (v: number, o: number, n: number, a: number) => Math.max(a + 1, Math.min(n - 1, Math.ceil((v + m - o) / g.step) + 1))
  const i0 = from(x0, g.x0, g.nx), j0 = from(z0, g.z0, g.nz), nx = to(x1, g.x0, g.nx, i0) - i0 + 1, nz = to(z1, g.z0, g.nz, j0) - j0 + 1
  return { x0: g.x0 + i0 * g.step, z0: g.z0 + j0 * g.step, nx, nz, step: g.step, h: partOf(g, i0, j0, nx, nz) }
}
/** Height in metres; beyond the table that of its border. */
export const heightIn = (g: Relief, x: number, z: number) => cmIn(g, x, z) * 0.01
export function cmIn(g: Relief, x: number, z: number): number {
  let u = (x - g.x0) / g.step, v = (z - g.z0) / g.step; u = u < 0 ? 0 : u > g.nx - 1.001 ? g.nx - 1.001 : u; v = v < 0 ? 0 : v > g.nz - 1.001 ? g.nz - 1.001 : v
  const i = u | 0, j = v | 0, a = u - i, b = v - j, k = j * g.nx + i, h = g.h; return ((h[k] * (1 - a) + h[k + 1] * a) * (1 - b) + (h[k + g.nx] * (1 - a) + h[k + g.nx + 1] * a) * b)
}

const SIDE = 64
/** Squares of 64 m of the table, for things that stand here and there. */
export type Mosaic = Map<string, Relief>
export function mosaic(g: Source, boxes: Iterable<readonly number[]>, m = 0): Mosaic {
  const o: Mosaic = new Map(); for (const [x0, z0, x1, z1] of boxes) for (let j = Math.floor((z0 - m) / SIDE); j * SIDE <= z1 + m; j++) for (let i = Math.floor((x0 - m) / SIDE); i * SIDE <= x1 + m; i++) { const k = i + '_' + j; if (!o.has(k)) o.set(k, cut(g, i * SIDE, j * SIDE, (i + 1) * SIDE, (j + 1) * SIDE)) } return o
}
/** Height out of the squares. `missed` is told of a place in none of them; it counts as 0 m there. */
export function reader(m: Mosaic, missed: (x: number, z: number) => void) { let i = NaN, j = NaN, at: Relief | undefined; return (x: number, z: number) => { const a = Math.floor(x / SIDE), b = Math.floor(z / SIDE); if (a !== i || b !== j) { i = a; j = b; at = m.get(a + '_' + b) } if (at) return heightIn(at, x, z); missed(x, z); return 0 } }
