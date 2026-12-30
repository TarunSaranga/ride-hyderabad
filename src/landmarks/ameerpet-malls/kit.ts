// Parts of a mall's front, placed in metres along a wall. No measures of any building stand here.
import type { Look, Mesher } from '../../core/mesh.ts'
import type { GlassOpt } from '../../core/mesh.ts'
import { TEX } from '../../core/texindex.ts'
import { letters, textWidth } from '../../build/letters.ts'
import { edge, type Point } from '../hitex/site.ts'

export type { Point }
export const LIGHT: Look = { tex: TEX.acp_panel, col: 0xb9b8b3, rough: .6, age: .55 }, WHITE: Look = { tex: TEX.acp_panel, col: 0xdcdfdf, rough: .45, age: .3 }, DARK: Look = { col: 0x2c2f33, rough: .6 }, SOFFIT: Look = { col: 0xb7ab98, rough: .85, glow: .08 }, STEEL: Look = { col: 0x9a9c9c, rough: .45, metal: .5 }
export const W = 0xf2f2ee, K = 0x22252a
/** A board on a wall: words, from and to along the wall, from and to in height, colours of board and words. Board -1: letters alone. */
export type Board = readonly [text: string, u0: number, u1: number, y0: number, y1: number, board: number, ink: number]
/** The wall from A to B as one sees it from outside: A left, B right. u counts from A, y is world height, out metres before the wall. */
export interface Wall {
  w: number
  /** body from `out` back to `out - deep` */ b(l: Look, u0: number, u1: number, y0: number, y1: number, out: number, deep: number, skip?: string): void
  /** flat field */ p(l: Look, u0: number, u1: number, y0: number, y1: number, out: number): void
  /** glass in bays and floors */ g(tint: number, u0: number, u1: number, y0: number, y1: number, out: number, bays: number, floors: number, seed: number, o?: GlassOpt & { mirror?: number; lit?: number }): void
  /** strip between two points of the wall, `h` high, standing out */ s(l: Look, u0: number, y0: number, u1: number, y1: number, h: number, out: number, deep: number): void
  board(b: Board, out: number, fine: boolean): void
}
export function wall(m: Mesher, A: Point, B: Point, draw: (k: Wall) => void) {
  edge(m, A, B, w => { const H = w / 2; draw({ w,
    b(l, u0, u1, y0, y1, out, deep, skip = 'nb') { m.look(l).box((u0 + u1) / 2 - H, y0, out - deep / 2, u1 - u0, y1 - y0, deep, skip) },
    p(l, u0, u1, y0, y1, out) { m.look(l).quad([u0 - H, y0, out], [u1 - H, y0, out], [u1 - H, y1, out], [u0 - H, y1, out]) },
    g(tint, u0, u1, y0, y1, out, bays, floors, seed, o = {}) { m.glass(tint, o.mirror ?? .55, o.lit ?? .5, seed, o).quad([u0 - H, y0, out], [u1 - H, y0, out], [u1 - H, y1, out], [u0 - H, y1, out], 0, 0, bays, floors) },
    s(l, u0, y0, u1, y1, h, out, deep) { const a = u0 - H, b = u1 - H, i = out - deep; m.look(l).quad([a, y0, out], [b, y1, out], [b, y1 + h, out], [a, y0 + h, out]).quad([a, y0 + h, out], [b, y1 + h, out], [b, y1 + h, i], [a, y0 + h, i]).quad([a, y0, i], [b, y1, i], [b, y1, out], [a, y0, out]) },
    board([t, u0, u1, y0, y1, col, ink], out, fine) {
      const x = (u0 + u1) / 2 - H, bw = u1 - u0, h = y1 - y0; if (col >= 0) m.look({ col, rough: .5, age: .2, glow: .12 }).box(x, y0, out + .11, bw, h, .22, 'nb'); if (!fine || !t) return
      const s = Math.min(h * (col < 0 ? 1 : .55), h * .55 * bw * .88 / textWidth(t, h * .55, .3)); m.look({ col: ink, rough: .45, glow: ink === K ? 0 : .5 }); letters(m, t, x, y0 + (h - s) / 2, out + (col < 0 ? .02 : .23), s, .08, .2, .3)
    } }) })
}
/** Moves an open path sideways: + to the outside, which lies to the right of travel seen from above when one walks from the left end to the right one. */
export const shift = (p: readonly Point[], by: number): Point[] => p.map((q, i) => { const a = p[Math.max(0, i - 1)], b = p[Math.min(p.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [q[0] - (b[1] - a[1]) / l * by, q[1] + (b[0] - a[0]) / l * by] })
/** Level ring between two paths of the same length, a outside and b inside, seen from above or from below. */
export const shelf = (m: Mesher, a: readonly Point[], b: readonly Point[], y: number, up = true) => { for (let i = 0; i + 1 < a.length; i++) { const q = [a[i], a[i + 1], b[i + 1], b[i]].map(p => [p[0], y, p[1]] as const); if (up) m.quad(q[0], q[1], q[2], q[3]); else m.quad(q[3], q[2], q[1], q[0]) } }
/** Glass along a path: bays of `bay` metres, floors between y0 and y1. */
export const glaze = (m: Mesher, p: readonly Point[], y0: number, y1: number, bay: number, floors: number) => { let u = 0; for (let i = 0; i + 1 < p.length; i++) { const l = Math.hypot(p[i + 1][0] - p[i][0], p[i + 1][1] - p[i][1]) / bay; m.quad([p[i][0], y0, p[i][1]], [p[i + 1][0], y0, p[i + 1][1]], [p[i + 1][0], y1, p[i + 1][1]], [p[i][0], y1, p[i][1]], u, 0, u + l, floors); u += l } }
/** The point `d` metres along a path. */
export const along = (p: readonly Point[], d: number): Point => { for (let i = 0; i + 1 < p.length; i++) { const l = Math.hypot(p[i + 1][0] - p[i][0], p[i + 1][1] - p[i][1]); if (d <= l || i + 2 === p.length) { const t = d / l; return [p[i][0] + (p[i + 1][0] - p[i][0]) * t, p[i][1] + (p[i + 1][1] - p[i][1]) * t] } d -= l } return p[0] }
export const long = (p: readonly Point[]) => p.slice(1).reduce((s, q, i) => s + Math.hypot(q[0] - p[i][0], q[1] - p[i][1]), 0)
