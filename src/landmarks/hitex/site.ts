// HITEX, the exhibition ground north of HITEC City: where its houses stand (OpenStreetMap) and helpers. Facts, sources and guesses: docs/research/landmarks/hitex.md
import type { Mesher } from '../../core/mesh.ts'
import type { Solids } from '../../core/solids.ts'
import type { Ctx } from '../../core/types.ts'
import { TEX } from '../../core/texindex.ts'
import { edge, type Point } from '../../areas/miyapur/geometry.ts'
import type { Part } from '../index.ts'
export { edge, panel, type Point } from '../../areas/miyapur/geometry.ts'

/** The island of the two tusks between the roads in and out. guess, +-8 m: the photographer's own positions (22 May 2025) and the only gap the roads leave. */
export const GATE: Point = [-667, -3546]
/** Corners so that the outside lies to the right of every edge. */
const outward = (p: Point[]): Point[] => { let a = 0; p.forEach((q, i) => { const r = p[(i + 1) % p.length]; a += q[0] * r[1] - r[0] * q[1] }); return a > 0 ? [...p].reverse() : p }
export const HALLS: { id: string; name: string; p: Point[] }[] = [
  { id: 'hitex-hall-1', name: 'HITEX hall 1', p: [[-820, -3526.2], [-794.1, -3600.9], [-747.1, -3585.6], [-773, -3505.6]] }, { id: 'hitex-hall-2', name: 'HITEX hall 2', p: [[-756.2, -3728.6], [-707.2, -3712.7], [-731.3, -3635.3], [-756.9, -3637.9], [-780.6, -3652.1]] },
  { id: 'hitex-hall-3', name: 'HITEX hall 3', p: [[-894.9, -3546.1], [-868.2, -3624.6], [-819.3, -3608.1], [-847.1, -3528.2]] }].map(h => ({ ...h, p: outward(h.p as Point[]) }))
export const HALL4 = outward([[-908, -3695.9], [-792.6, -3657.1], [-763.7, -3732.5], [-824.9, -3755], [-885.8, -3764.3]]), OFFICE = outward([[-691, -3668.8], [-663.6, -3658.9], [-678.6, -3615.9], [-675.6, -3614.8], [-691.5, -3562.7], [-740.3, -3579.6], [-723.7, -3628.6], [-706.6, -3623]]), ACADEMY = outward([[-608.1, -3615], [-544.5, -3594.3], [-582.7, -3478.9], [-646.2, -3499.6]])
export const middle = (p: readonly Point[]): Point => [p.reduce((s, q) => s + q[0], 0) / p.length, p.reduce((s, q) => s + q[1], 0) / p.length]
/** The floor of a house: the ground at its corners, a little under the highest. */
export const level = (ctx: Ctx, p: readonly Point[]) => { const g = p.map(q => ctx.ground.base(...q)).sort((a, b) => b - a); return { floor: g[0] * .7 + g[g.length - 1] * .3 + .15, low: g[g.length - 1] - 1 } }
export const inWorld = (at: Point, f: (m: Mesher, ctx: Ctx) => void): Part => (m, ctx, y) => { m.push().move(-at[0], -y, -at[1]); f(m, ctx); m.pop() }
export const edges = (m: Mesher, p: readonly Point[], f: (w: number, i: number) => void) => p.forEach((a, i) => edge(m, a, p[(i + 1) % p.length], w => f(w, i)))
export const walls = (s: Solids, p: readonly Point[], lo: number, hi: number) => p.forEach((a, i) => { const b = p[(i + 1) % p.length]; s.addWall(...a, ...b, lo, hi) })
/** The rose sandstone of the ground's houses, in long slabs. */
export const ROSE = { tex: TEX.granite_clad, col: 0xc39a80, rough: .85, bump: .6, age: .35 }, STONE = { tex: TEX.footpath_tile, col: 0xb8906b, rough: .88, bump: .7, age: .4 }, CREAM = { tex: TEX.plaster_clean, col: 0xcdbd9f, rough: .85, age: .45 }
