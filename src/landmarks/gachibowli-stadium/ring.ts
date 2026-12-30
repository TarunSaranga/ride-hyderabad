// The ring of the stands. Everything is drawn at a frame of the ring: `d` metres inwards from the edge of the roof, `y` metres over the ground at the middle of the pitch.
import type { Mesher, V3 } from '../../core/mesh.ts'
import type { Ctx } from '../../core/types.ts'

export type P2 = readonly [number, number]
/** Middle of the ring; the mapped outline of the roof (OpenStreetMap way/116087827) from the north side of the gate in the east, over north, west and south, to its south side. */
export const AT: [number, number] = [-4128.6, -911.4]
const EDGE: readonly P2[] = [[-4037.1, -919.8], [-4038.1, -975.7], [-4040.9, -987.3], [-4044, -994], [-4048, -1000.5], [-4052.4, -1006.6], [-4057.5, -1012], [-4062.6, -1017.5], [-4070.4, -1023.8], [-4079.8, -1030.3], [-4086.9, -1034.5], [-4094.5, -1037.7], [-4101.5, -1039.6], [-4108.5, -1041.8], [-4119.5, -1043.2], [-4129, -1044.1], [-4138.6, -1043.8], [-4146.3, -1042.5], [-4156.3, -1040], [-4168, -1035.9], [-4175, -1032.4], [-4181.1, -1028.8], [-4187.8, -1024.6], [-4191.5, -1021.5], [-4198.8, -1014.8], [-4203.6, -1008.9], [-4207.6, -1004.4], [-4211.9, -997.7], [-4215.7, -990.8], [-4219, -983.8], [-4221.1, -971.9], [-4218.9, -847.4], [-4215.9, -835.5], [-4210.5, -825.8], [-4204.5, -816.2], [-4196.5, -807.7], [-4188.2, -799.6], [-4181.6, -795.3], [-4171.6, -789], [-4162, -784.9], [-4155, -782.3], [-4147.9, -780.4], [-4140.6, -779.2], [-4133, -778.9], [-4125.8, -778.7], [-4117.9, -779.2], [-4110.8, -780.3], [-4103.6, -781.6], [-4096.1, -783.8], [-4088.9, -787], [-4082.4, -790], [-4075.9, -793.6], [-4069.5, -798], [-4064.1, -802.5], [-4058.1, -807.7], [-4052.9, -813.8], [-4048.7, -819], [-4044.4, -825.6], [-4040.7, -832.3], [-4037.8, -839.1], [-4035.6, -851.2], [-4036.4, -900.2]]
const LONG: number[] = [0]; for (let i = 1; i < EDGE.length; i++) LONG.push(LONG[i - 1] + Math.hypot(EDGE[i][0] - EDGE[i - 1][0], EDGE[i][1] - EDGE[i - 1][1]))
const TOTAL = LONG[LONG.length - 1]
const spot = (s: number): P2 => { s = Math.min(TOTAL, Math.max(0, s)); let i = 1; while (i < EDGE.length - 1 && LONG[i] < s) i++; const t = (s - LONG[i - 1]) / (LONG[i] - LONG[i - 1]), a = EDGE[i - 1], b = EDGE[i]; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t] }
/** A frame: its place on the edge of the roof (from AT), the way out of the ring, and metres along the edge. */
export interface Frame { x: number; z: number; nx: number; nz: number; s: number }
const frame = (s: number): Frame => { const p = spot(s), a = spot(s - 6), b = spot(s + 6), L = Math.hypot(b[0] - a[0], b[1] - a[1]), k = Math.min(1, Math.min(s, TOTAL - s) / 6), g = L > 0 ? [-(b[1] - a[1]) / L, (b[0] - a[0]) / L] : [1, 0], n = [g[0] * k + (1 - k), g[1] * k], l = Math.hypot(n[0], n[1]); return { x: p[0] - AT[0], z: p[1] - AT[1], nx: n[0] / l, nz: n[1] / l, s } }
/** Metres along the edge at which it passes a point of the map. */
const at = (x: number, z: number) => { let best = 0, d = Infinity; for (let s = 0; s <= TOTAL; s += 0.5) { const p = spot(s), e = Math.hypot(p[0] - x, p[1] - z); if (e < d) { d = e; best = s } } return best }
const S0 = at(-4221.1, -971.9), S1 = at(-4218.9, -847.4), S2 = at(-4211.1, -834.2 + 7.4)
const run = (a: number, b: number, n: number, last = false) => Array.from({ length: last ? n + 1 : n }, (_, i) => a + (b - a) * i / n)
/** One frame about every 7.6 m, as counted along the west front; the one bay of 13 m where that front starts to turn south is seen in the photo. */
export const FRAMES: readonly Frame[] = [...run(0, S0, 43), ...run(S0, S1, 16), S1, ...run(S2, TOTAL, 41, true)].map(frame)
export const BAYS = FRAMES.length - 1
/** The part of the ring with rooms behind a white front: the west straight and half of both bends beside it, the same to the north as the photo shows to the south. */
export const WEST = (i: number) => { const a = FRAMES[i], b = FRAMES[i + 1]; return a.x < -60 && Math.abs((a.z + b.z) / 2) < 101 }
export const pt = (f: Frame, d: number, y: number): V3 => [f.x - f.nx * d, y, f.z - f.nz * d]
/** Point `t` of the way from frame i to the next. */
export const mid = (i: number, t: number, d: number, y: number): V3 => { const a = pt(FRAMES[i], d, y), b = pt(FRAMES[i + 1], d, y); return [a[0] + (b[0] - a[0]) * t, y, a[2] + (b[2] - a[2]) * t] }
/** Upright face looking out of the ring, or in. */
export const out = (m: Mesher, i: number, t0: number, t1: number, d: number, y0: number, y1: number) => m.quad(mid(i, t0, d, y0), mid(i, t1, d, y0), mid(i, t1, d, y1), mid(i, t0, d, y1))
export const inn = (m: Mesher, i: number, t0: number, t1: number, d: number, y0: number, y1: number) => m.quad(mid(i, t1, d, y0), mid(i, t0, d, y0), mid(i, t0, d, y1), mid(i, t1, d, y1))
/** Slope between two circles of the ring, seen from above or from below; n = every n-th frame. */
export const top = (m: Mesher, i: number, n: number, d0: number, y0: number, d1: number, y1: number) => { const a = FRAMES[i], b = FRAMES[Math.min(BAYS, i + n)]; m.quad(pt(a, d0, y0), pt(b, d0, y0), pt(b, d1, y1), pt(a, d1, y1)) }
export const under = (m: Mesher, i: number, n: number, d0: number, y0: number, d1: number, y1: number) => { const a = FRAMES[i], b = FRAMES[Math.min(BAYS, i + n)]; m.quad(pt(b, d0, y0), pt(a, d0, y0), pt(a, d1, y1), pt(b, d1, y1)) }
/** Ground under a point of a frame, over the middle of the pitch. */
export const foot = (ctx: Ctx, y: number, f: Frame, d: number) => ctx.ground.base(AT[0] + f.x - f.nx * d, AT[1] + f.z - f.nz * d) - y
/** Cross-section of the roof (depth, height): edge outside, valley over the back of the stand, edge over the front rows. */
export const ROOF = { out: 16.2, valley: 13.9, at: 5.5, in: 17.8, deep: 30, thick: 0.45 } as const
export const roofAt = (d: number) => d < ROOF.at ? ROOF.out + (ROOF.valley - ROOF.out) * d / ROOF.at : ROOF.valley + (ROOF.in - ROOF.valley) * (d - ROOF.at) / (ROOF.deep - ROOF.at)
