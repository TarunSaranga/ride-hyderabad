// The hall: eight sides, each of two walls that meet in a blunt corner, under a roof that rises over every corner; eight pylons between them. A side is drawn as one stands before it: x to the right, z towards
// the viewer (metres from the middle of the hall), y over the forecourt in the south-east.
import { TEX } from '../../core/texindex.ts'
import { ROOMS, type Look, type Mesher, type V3 } from '../../core/mesh.ts'
import { words, wordsWidth } from '../../build/letters.ts'
import type { Ctx } from '../../core/types.ts'
import type { Part } from '../index.ts'

export const AT: [number, number] = [-4020.3, -1122.7]
/** Forecourt over the ground in the middle of the hall. */
export const FLOOR = -0.3
/** Compass heading out of side k: 0 south, 1 south-east (the main porch), 2 east ... */
export const HEAD = (k: number) => 178.8 - 45 * k
/** Side frame to world metres. */
export const W = (h: number, x: number, z: number): [number, number] => { const a = h * Math.PI / 180, s = Math.sin(a), c = Math.cos(a); return [AT[0] + z * s - x * c, AT[1] - z * c - x * s] }
export const ground = (c: Ctx, y: number, h: number, x: number, z: number) => { const p = W(h, x, z); return c.ground.base(p[0], p[1]) - y - FLOOR }
export const facing = (m: Mesher, h: number, f: () => void) => { m.push().move(0, FLOOR, 0).turn(h + 180); f(); m.pop() }
const STONE: Look = { tex: TEX.plaster_stained, col: 0xd8cab5, rough: 0.9, age: 0.55 }, METAL: Look = { tex: TEX.acp_panel, col: 0xa3a7ad, rough: 0.45, metal: 0.35, age: 0.3 }, FIN: Look = { col: 0x868b92, rough: 0.45, metal: 0.4, age: 0.3 }, SHEET: Look = { tex: TEX.corrugated, col: 0xa8a39b, rough: 0.65, metal: 0.1, age: 0.5 }, LOUVRE: Look = { col: 0x6b4c38, rough: 0.8, age: 0.5 }
/** Half a side is 11.8 m wide; its wall stands 43.6 m out in the middle and 41.7 m at the ends. */
const END = 11.8, wall = (x: number) => 43.6 - 1.9 * Math.abs(x) / END
const edge = (x: number) => 16.9 - 3 * Math.abs(x) / END, sill = (x: number) => 10.1 + 1.9 * Math.max(0, Math.abs(x) - 0.95) / (END - 0.95)
const band = 0.9, LOW = 7.2
/** Quad on the wall of a side between x0 < x1 (same half), heights given at both. */
const on = (m: Mesher, x0: number, x1: number, a0: number, a1: number, b0: number, b1: number, o = 0, u1 = NaN, v0 = 0, v1 = NaN) => m.quad([x0, a0, wall(x0) + o], [x1, a1, wall(x1) + o], [x1, b1, wall(x1) + o], [x0, b0, wall(x0) + o], 0, v0, u1, v1)
/** Places of the upright fins, from the middle: 1.75 m apart, six on each half. */
const FINS = [0.875, 2.62, 4.37, 6.12, 7.87, 9.62]
export const side = (k: number, far: boolean): Part => (m, c, y) => facing(m, HEAD(k), () => {
  const g = Math.min(ground(c, y, HEAD(k), -12, 44), ground(c, y, HEAD(k), 12, 44)) - 0.8
  for (const s of [-1, 1]) { const q = (a: number, b: number): [number, number] => s < 0 ? [-b, -a] : [a, b]
    m.look(STONE); { const [a, b] = q(0.95, END); on(m, a, b, far ? LOW : 6, far ? LOW : 6, sill(a), sill(b)) }
    const cols = far ? [0.95, END] : [0.95, ...FINS.slice(1), END]; for (let i = 0; i + 1 < cols.length; i++) { const [a, b] = q(cols[i], cols[i + 1]); m.glass(0x2d5c8a, 0.72, 0.35, k * 9 + i, { rooms: ROOMS.lobby, spandrel: 0, joints: 2 }); on(m, a, b, sill(a), sill(b), edge(a) - band, edge(b) - band, -0.05, 2 * Math.max(1, Math.round((b - a) / 1.75)), 0, 3) }
    if (far) continue
    // Sheet-metal fins, thickest at half their height, and the sill under the glass.
    m.look(FIN); for (const f of FINS) { const x = f * s, z = wall(x), a = f < 1 ? LOW : sill(x), b = edge(x) - band, h = (sill(x) + b) / 2, w = 0.14, D = [0.16, 0.62, 0.16], Y = [a, h, b]; for (let i = 0; i < 2; i++) { const p = (t: number, j: number, u: number): V3 => [x + t * w * (j === 1 ? 1.25 : 0.8), Y[j], z + u * D[j]]
      m.quad(p(-1, i, 1), p(1, i, 1), p(1, i + 1, 1), p(-1, i + 1, 1)); m.quad(p(1, i, 1), p(1, i, 0), p(1, i + 1, 0), p(1, i + 1, 1)); m.quad(p(-1, i, 0), p(-1, i, 1), p(-1, i + 1, 1), p(-1, i + 1, 0)) } }
    m.look(METAL); { const [a, b] = q(0.95, END); on(m, a, b, sill(a) - 0.22, sill(b) - 0.22, sill(a) + 0.02, sill(b) + 0.02, 0.16); m.quad([a, sill(a) + 0.02, wall(a) + 0.16], [b, sill(b) + 0.02, wall(b) + 0.16], [b, sill(b) + 0.02, wall(b) - 0.05], [a, sill(a) + 0.02, wall(a) - 0.05]) }
    m.look(LOUVRE); { const [a, b] = q(1.45, 3); on(m, a, b, LOW, LOW, 9.7, 9.7, 0.03); m.look({ col: 0x4c3527, rough: 0.85, age: 0.5 }); for (let v = LOW + 0.2; v < 9.6; v += 0.24) on(m, a, b, v, v, v + 0.1, v + 0.1, 0.06) } }
  // The glass runs down in the middle to the roof of the low front.
  m.glass(0x2d5c8a, 0.72, 0.35, k + 80, { rooms: ROOMS.lobby, spandrel: 0, joints: 2 }).quad([-0.95, LOW, wall(0.95)], [0.95, LOW, wall(0.95)], [0.95, edge(0.95) - band, wall(0.95)], [-0.95, edge(0.95) - band, wall(0.95)], 0, 0, 2, 7)
  // Low front between the pylons, with a tall dark window at either end.
  m.look(STONE).quad([-12.6, g, 44.6], [12.6, g, 44.6], [12.6, LOW, 44.6], [-12.6, LOW, 44.6]); m.look({ tex: TEX.concrete, col: 0xb4aca0, rough: 0.95 }).quad([-12.6, LOW, 44.6], [12.6, LOW, 44.6], [12.2, LOW, 41.6], [-12.2, LOW, 41.6])
  for (const s of [-1, 1]) { const a = Math.min(8.5 * s, 10.7 * s); m.glass(0x24343c, 0.5, 0.3, k + s + 5, { rooms: ROOMS.office, spandrel: 0, joints: 2 }).quad([a, 1.4, 44.63], [a + 2.2, 1.4, 44.63], [a + 2.2, 6.4, 44.63], [a, 6.4, 44.63], 0, 0, 2, 4); if (!far) { m.look(FIN); for (const [x, w] of [[a, 0.1], [a + 2.2, 0.1]]) m.box(x, 1.4, 44.65, w, 5, 0.12); m.box(a + 1.1, 6.4, 44.65, 2.3, 0.1, 0.12).box(a + 1.1, 1.3, 44.68, 2.4, 0.1, 0.2) } }
})
const PYLON: readonly (readonly [number, number, number])[] = [[-4.46, 43.12, 10.6], [-4.77, 46.15, 11.3], [-0.74, 50.1, 13.5], [0.74, 50.1, 13.5], [4.77, 46.15, 11.3], [4.46, 43.12, 10.6]]
/** Pylon between side k and the next: its top climbs to the outer corner; a slot of green glass on each face. */
export const pylon = (k: number, far: boolean): Part => (m, c, y) => { const H = HEAD(k) - 22.5; facing(m, H, () => { const g = Math.min(ground(c, y, H, 0, 50), ground(c, y, H, 5, 45), ground(c, y, H, -5, 45)) - 0.8, P = PYLON; m.look(STONE)
  for (let i = 0; i < 5; i++) { const a = P[i], b = P[i + 1]; m.quad([a[0], g, a[1]], [b[0], g, b[1]], [b[0], b[2], b[1]], [a[0], a[2], a[1]]) }
  const T = (i: number): V3 => [P[i][0], P[i][2], P[i][1]], back: V3 = [0, 10.6, 43.12]; m.quad(T(1), T(2), back, T(0)); m.quad(T(4), T(5), back, T(3)); m.quad(T(2), T(3), back, back, 0, 0, 1, 7)
  m.look(STONE).quad([-5.15, 6, 42.95], [5.15, 6, 42.95], [5.15, 13.1, 42.95], [-5.15, 13.1, 42.95])
  for (const s of [-1, 1]) for (const [y0, y1] of far ? [[0.8, 8.8]] : [[0.8, 6], [6.3, 8.8]]) { const a = s < 0 ? P[1] : P[3], b = s < 0 ? P[2] : P[4], t0 = s < 0 ? 0.03 : 0.83, t1 = t0 + 0.14, n = [-(b[1] - a[1]) / 5.65, (b[0] - a[0]) / 5.65], q = (t: number, v: number): V3 => [a[0] + (b[0] - a[0]) * t + n[0] * 0.03, v, a[1] + (b[1] - a[1]) * t + n[1] * 0.03]; m.glass(0x2f6a63, 0.5, 0.4, k * 3 + s, { rooms: ROOMS.lobby, spandrel: 0, joints: 2 }).quad(q(t0, y0), q(t1, y0), q(t1, y1), q(t0, y1), 0, 0, 1, y1 - y0 > 4 ? 3 : 2) }
}) }
/** Roof: metal band round the edge, soffit, and a shallow dome in facets. In the photo no more of it shows over the edge than this; the open height map has it 5 m higher. */
export const roof = (far: boolean): Part => m => { m.push().move(0, FLOOR, 0)
  const X = [-END, 0, END], RING: V3[][] = []; for (const [r, mid, end] of [[1, 16.9, 13.9], [0.825, 18, 16.7], [0.62, 19, 18.6], [0.32, 20.2, 20.2]]) { const o: V3[] = []; for (let k = 0; k < 8; k++) for (const [i, x] of X.entries()) { const p = W(HEAD(k), x * 1.03, (wall(x) + 1) * 1), h = i === 1 ? mid : end; o.push([(p[0] - AT[0]) * r, h, (p[1] - AT[1]) * r]) } RING.push(o) }
  const n = 24, D = RING[0]; for (let i = 0; i < n; i++) { const j = (i + 1) % n, a = D[i], b = D[j], lo = (p: V3, s: number, d: number): V3 => [p[0] * s, p[1] - d, p[2] * s]; m.look(METAL).quad(lo(a, 0.992, band), lo(b, 0.992, band), b, a); if (!far) m.look({ col: 0xcbb9a3, rough: 0.9 }).quad(lo(b, 0.992, band), lo(a, 0.992, band), lo(a, 0.965, band), lo(b, 0.965, band))
    m.look(SHEET); for (let r = 0; r < 3; r++) { const p = RING[r][i], q = RING[r][j], s = RING[r + 1][j], t = RING[r + 1][i]; m.tri(m.v(...p, ...nor(p, q, s), 0, 0), m.v(...q, ...nor(p, q, s), 6, 0), m.v(...s, ...nor(p, q, s), 6, 8)); m.tri(m.v(...p, ...nor(p, s, t), 0, 0), m.v(...s, ...nor(p, s, t), 6, 8), m.v(...t, ...nor(p, s, t), 0, 8)) }
    const p = RING[3][i], q = RING[3][j], s: V3 = [0, 20.7, 0]; m.tri(m.v(...p, ...nor(p, q, s), 0, 0), m.v(...q, ...nor(p, q, s), 4, 0), m.v(...s, ...nor(p, q, s), 2, 14)) }
  m.pop() }
const nor = (a: V3, b: V3, c: V3): [number, number, number] => { const e = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], f = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], n = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]], l = Math.hypot(...n) || 1; return [n[0] / l, n[1] / l, n[2] / l] }
/** Main porch in the south-east: four leaning blades, cream parapet, blue strip, dark glass that leans back, the name of the authority on the beam, stone beds at both sides. */
export const FINX = [-6.4, -3.7, 3.7, 6.4] as const
export const porch = (far: boolean): Part => (m, c, y) => facing(m, HEAD(1), () => { const g = ground(c, y, HEAD(1), 0, 52) - 0.6, t = 0.22
  m.look({ ...STONE, col: 0xe2d6c4 }); for (const x of FINX) { const a: V3[] = [[x, g, 44.6], [x, g, 53.6], [x, 7.6, 48.6], [x, 7.6, 44.6]], q = (s: number, i: number): V3 => [a[i][0] + s * t, a[i][1], a[i][2]]; m.quad(q(1, 1), q(1, 0), q(1, 3), q(1, 2)); m.quad(q(-1, 0), q(-1, 1), q(-1, 2), q(-1, 3)); m.quad(q(-1, 1), q(1, 1), q(1, 2), q(-1, 2)); m.quad(q(-1, 2), q(1, 2), q(1, 3), q(-1, 3)) }
  for (let i = 0; i < 3; i++) { const a = FINX[i] + t, b = FINX[i + 1] - t, F = (y0: number, z0: number, y1: number, z1: number, u = NaN, v = NaN) => m.quad([a, y0, z0], [b, y0, z0], [b, y1, z1], [a, y1, z1], 0, 0, u, v), n = i === 1 ? 7 : 2
    m.look({ ...STONE, col: 0xdcc6a6 }); F(6.3, 49.2, 7.4, 48.5); m.quad([a, 7.4, 48.5], [b, 7.4, 48.5], [b, 7.4, 44.6], [a, 7.4, 44.6]); m.look({ col: 0x6f9fd0, rough: 0.4, metal: 0.2, age: 0.4 }); F(5.8, 49.45, 6.3, 49.2)
    m.glass(0x2a3134, 0.5, 0.4, 31 + i, { rooms: ROOMS.lobby, spandrel: 0, joints: 2 }); F(3.85, 48.2, 5.8, 49.45, n, 1); m.look(STONE); F(3.25, 48.2, 3.85, 48.2); m.quad([b, 3.25, 48.2], [a, 3.25, 48.2], [a, 3.25, 44.7], [b, 3.25, 44.7])
    if (i === 1) { m.look({ col: 0xcfae9b, rough: 0.9 }); m.quad([a, g, 44.75], [b, g, 44.75], [b, 3.25, 44.75], [a, 3.25, 44.75]); m.look({ col: 0x17191a, rough: 0.6 }).quad([-1.7, g, 44.8], [1.7, g, 44.8], [1.7, 2.7, 44.8], [-1.7, 2.7, 44.8]); if (!far) { m.look(FIN); for (const x of [-1.75, -0.6, 0.6, 1.75]) m.box(x, 0, 44.85, 0.09, 2.75, 0.1); m.look({ col: 0x7d7f86, rough: 0.5, metal: 0.3 }); const NAME = 'SPORTS AUTHORITY OF TELANGANA STATE'; words(m, NAME, 0, 3.42, 48.21, 0.24 * 6.2 / wordsWidth(NAME, 0.24, 0.18), { w: 0.18, d: 0.04, mid: true }) } }
    else { m.look(STONE); F(2.85, 48.2, 3.25, 48.2); m.glass(0x2f6a63, 0.5, 0.3, 40 + i, { rooms: ROOMS.dark, spandrel: 0, joints: 2 }); F(2.35, 48.15, 2.85, 48.15, 3, 1); m.look(STONE); F(2.1, 48.2, 2.35, 48.2); m.look({ tex: TEX.stone_rubble, age: 0.5 }); F(1.25, 49.7, 2.1, 48.6); F(g, 52, 0.95, 50.6); m.look({ tex: TEX.leaf_litter, col: 0x5d3a34, rough: 0.95 }); m.quad([a, 1.3, 49.75], [b, 1.3, 49.75], [b, 2.1, 48.6], [a, 2.1, 48.6]); m.quad([a, 0.95, 50.6], [b, 0.95, 50.6], [b, 1.25, 49.7], [a, 1.25, 49.7]) } }
})
/** Foot bridge over the ring drive on the four sides that face north, east, south and west: 12 m long, 4 m wide, 3 m up (published). guess: rails, and the stairs at the outer end, which the height map shows only as a lump. */
export const BRIDGES = [0, 2, 4, 6] as const, SPAN = [50.5, 64.5, 71] as const
/** Floor of a bridge over the forecourt: 3 m over the drive, which climbs round the hall. In the north it lies 1.2 m higher than in the south-east. */
export const UP = (c: Ctx, y: number, k: number) => 3.15 + Math.max(0, ground(c, y, HEAD(k), 0, (SPAN[0] + SPAN[1]) / 2))
export const bridge = (k: number, far: boolean): Part => (m, c, y) => facing(m, HEAD(k), () => { const H = HEAD(k), g = ground(c, y, H, 0, SPAN[2]) - 0.3, up = UP(c, y, k), [, b, e] = SPAN; m.look({ tex: TEX.concrete, col: 0xb9b2a6, rough: 0.9, age: 0.55 })
  m.box(0, up - 0.45, (44.6 + b) / 2, 4, 0.45, b - 44.6, ''); for (const z of [SPAN[0], b - 0.4]) { const f = ground(c, y, H, 0, z) - 0.6; m.box(0, f, z, 3.4, up - 0.45 - f, 0.6, 'tb') }
  const n = far ? 1 : 14, d = (e - b) / n, r = (up - g) / n; for (let i = 0; i < n; i++) { const t = up - r * i; if (far) { m.quad([-2, g, e], [2, g, e], [2, up, b], [-2, up, b]); break } m.box(0, g - 0.4, b + d * (i + 0.5), 4, t - g + 0.4 - r * 0, d, 'bn') }
  m.look({ ...STONE }); for (const s of [-1, 1]) { m.box(2.08 * s, up - 0.45, (44.6 + b) / 2, 0.16, 1.5, b - 44.6, 'b'); const A: V3 = [2 * s, g - 0.4, b], B: V3 = [2 * s, g - 0.4, e], C: V3 = [2 * s, g + 1, e], D: V3 = [2 * s, up + 1.05, b], o = 0.16 * s, sh = (p: V3): V3 => [p[0] + o, p[1], p[2]]; if (s > 0) { m.quad(sh(B), sh(A), sh(D), sh(C)).quad(A, B, C, D).quad(C, sh(C), sh(D), D).quad(B, sh(B), sh(C), C) } else { m.quad(sh(A), sh(B), sh(C), sh(D)).quad(B, A, D, C).quad(sh(C), C, D, sh(D)).quad(sh(B), B, C, sh(C)) } }
  m.look({ col: 0x1d2326, rough: 0.5 }).quad([-1.6, up, 44.62], [1.6, up, 44.62], [1.6, up + 2.45, 44.62], [-1.6, up + 2.45, 44.62]) })
