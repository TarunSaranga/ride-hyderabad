// The railway through Khanamet and HITEC City station. Tracks: OpenStreetMap; heights: NASA's laser and the radar map (pipeline/khanamet/rail.py). The station as it was reopened on 17 July 2026:
// 19 pictures of 23 February 2025 by Kavali Chandrakanth KCK (Wikimedia Commons), from which its sizes were measured by the gauge of the tracks (1.676 m), pictures in newspapers of August 2025 and
// July 2026 and one from a tower of July 2024. What is known and what is a guess: docs/research/landmarks/hitec-rail.md
import data from './tracks.json' with { type: 'json' }
import { frame, type Point } from '../../areas/miyapur/geometry.ts'
import type { Mesher } from '../../core/mesh.ts'
import type { Ctx } from '../../core/types.ts'
import type { Part } from '../index.ts'
import type { Rail, Stop } from '../hafeezpet-rail/site.ts'
export { on, piece, steel, concrete, block, paint, type Rail, type Stop } from '../hafeezpet-rail/site.ts'
export type { Point }

type P3 = [number, number, number]
/** u runs along the platforms to the south-east, v across them to the south-west, HITEC City's side. */
export const AT: Point = [200, -3560], ANGLE = 67.38
export const { world } = frame(AT, ANGLE)
const A = ANGLE * Math.PI / 180
export const local = (x: number, z: number): Point => [(x - AT[0]) * Math.cos(A) + (z - AT[1]) * Math.sin(A), (z - AT[1]) * Math.cos(A) - (x - AT[0]) * Math.sin(A)]
/** Top of the rails over the top of the ballast. */
const RAIL = .2
/** The northern and the southern track, a point every 6 m from west to east. */
export const RAILS: Rail[] = data.tracks.map(t => { let s = 0; return { id: t.id, p: (t.p as P3[]).map(([x, y, z], i, q) => { if (i) s += Math.hypot(x - q[i - 1][0], z - q[i - 1][2]); const [u, v] = local(x, z); return { x, y: y + RAIL, z, u, v, s } }) } })
/** Roads and footbridges over the tracks (the station's two are ours, see bridges.ts) with the height of their underside, and roads under them with half their width along the track. pipeline/khanamet/rail.py takes both from the baked decks. */
export const UNDER = data.under as P3[], OVER: P3[] = [...data.over as P3[], ...([[20.2, 0], [94, -.35], [104, -.35]] as const).flatMap(([u, d]) => RAILS.map((t): P3 => { let b = t.p[0]; for (const p of t.p) if (Math.abs(p.v) < 40 && Math.abs(p.u - u) < Math.abs(b.u - u)) b = p; return [b.x, b.z, b.y + (t.id === 'n' ? 8.2 : 6.1) + d] }))]
export const rail = (id: string) => RAILS.find(t => t.id === id)!
/** The point of a track nearest to a place. */
export function nearest(t: Rail, x: number, z: number): Stop { let b = t.p[0], d = 1e9; for (const p of t.p) { const e = (p.x - x) ** 2 + (p.z - z) ** 2; if (e < d) { d = e; b = p } } return b }
/** Metres from a place to the edge of a road that passes under the tracks; negative above it. */
export const gap = (x: number, z: number) => Math.min(...UNDER.map(([a, b, r]) => Math.hypot(a - x, b - z) - r))

export const inWorld = (at: Point, f: (m: Mesher, ctx: Ctx, y: number) => void): Part => (m, ctx, y) => { m.push().move(-at[0], -y, -at[1]); f(m, ctx, y); m.pop() }
export const inStation = (at: Point, f: (m: Mesher, ctx: Ctx) => void): Part => (m, ctx, y) => { m.push().move(AT[0] - at[0], -y, AT[1] - at[1]).turn(ANGLE); f(m, ctx); m.pop() }
export const base = (ctx: Ctx, u: number, v: number) => ctx.ground.base(...world([u, v]))

/**
 * -1: platform 1 on Kukatpally's side, 1: platform 2 on HITEC City's, about 2 m higher. The edge stands 1.68 m from its track and 0.76 m over the rails, as at Hafizpet. The western ends are
 * OpenStreetMap's, the eastern ones 24 coaches farther, where pictures of February 2025 show the walls across them (their own positions, +-5 m).
 */
export type Side = -1 | 1
export const PLATFORM: Record<Side, { u: Point }> = { [-1]: { u: [-131, 398] }, [1]: { u: [-133, 400] } }
/** The back edge, as in pipeline/khanamet/rail.py. guess: platform 2 grows wider beyond u 160. */
export const back = (side: Side, u: number) => side < 0 ? -26.1 : 3.4 + Math.max(0, u - 160) * .012
export function edgeAt(side: Side, u: number): { v: number; y: number } { const p = rail(side < 0 ? 'n' : 's').p; let i = 1; while (p[i].u < u && i < p.length - 1) i++; const a = p[i - 1], b = p[i], f = (u - a.u) / (b.u - a.u || 1); return { v: a.v + (b.v - a.v) * f + side * 1.68, y: a.y + (b.y - a.y) * f + .76 } }
