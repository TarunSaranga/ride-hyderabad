// Ruined palaces, arcades and halls of the citadel out of walls: each wall stands in world metres at an absolute height, has rows of pointed arches, a broken top, and a doorway wherever a footpath of the map goes through.
import type { Part } from '..'
import type { Mesher } from '../../core/mesh.ts'
import type { Solids } from '../../core/solids.ts'
import { TEX } from '../../core/texindex.ts'
import { arcade, lime, merlons } from '../qutb-tombs/kit.ts'
import { ashlar, merlon } from '../golconda-wall/wall.ts'
import { PATHS } from './paths.ts'

export type XZ = readonly [number, number]
export const RUBBLE = 0x9a8873, STAIN = 0xb9ad98, CREAM = 0xd9ceb4, BLACK = 0x6b6358, VOID = 0x2c2823
/** One row of arches; heights count from the foot of the wall. `bay`: metres from arch to arch. */
export interface Row { y0: number; y1: number; bay: number; w: number; foot?: number; spring: number; rise: number; deep?: number; /** colour that closes the arch; none: one looks through */ back?: number; frame?: boolean; /** part of the wall it fills, 0 to 1 from the left as seen from outside */ from?: number; to?: number; seg?: number; plaster?: boolean }
export interface Wall {
  /** the outer side is on the right when one walks from a to b */ a: XZ; b: XZ; /** foot and height */ y: number; h: number; t?: number
  rows?: Row[]; /** the same rows on the inner side */ both?: boolean; /** how high the broken top stands up, metres */ jag?: number; plaster?: boolean; col?: number; crown?: 'fort' | 'leaf' | 'curb'; /** how far down it goes */ down?: number; /** no doorway for paths */ shut?: boolean; /** nothing solid */ thin?: boolean
}
const rnd = (n: number) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s) }
/** Where paths cross a wall: metres from a. */
const doors = (w: Wall): number[] => { if (w.shut) return []; const [ax, az] = w.a, dx = w.b[0] - ax, dz = w.b[1] - az, L = Math.hypot(dx, dz), out: number[] = []
  for (const P of PATHS) for (let i = 0; i + 1 < P.length; i++) { const [px, pz] = P[i], ex = P[i + 1][0] - px, ez = P[i + 1][1] - pz, d = dx * ez - dz * ex; if (Math.abs(d) < 1e-6) continue; const t = ((px - ax) * ez - (pz - az) * ex) / d, u = ((px - ax) * dz - (pz - az) * dx) / d; if (t > 0.01 && t < 0.99 && u >= 0 && u <= 1 && !out.some(o => Math.abs(o - t * L) < 3)) out.push(t * L) }
  return out.sort((a, b) => a - b).map(s => Math.max(1.6, Math.min(L - 1.6, s))) }
const DOOR = 2.7
const paint = (m: Mesher, w: Wall, age = 0.9, col = w.col) => w.plaster ? lime(m, col ?? CREAM, age) : ashlar(m, col ?? RUBBLE, age)
/** One face between s0 and s1 (metres from a, seen from outside the left end is a's), drawn in the plane z = 0. */
function face(m: Mesher, w: Wall, L: number, s0: number, s1: number, far: boolean) {
  const X = (s: number) => L / 2 - s, flat = (a: number, b: number, y0: number, y1: number, v: Wall = w) => { if (b - a > 0.02 && y1 - y0 > 0.02) { paint(m, v); m.quad([X(a), y0, 0], [X(b), y0, 0], [X(b), y1, 0], [X(a), y1, 0]) } }
  let y = -(w.down ?? 2), last = w; for (const r of [...(w.rows ?? [])].sort((a, b) => a.y0 - b.y0)) {
    const a = Math.max(s0, (r.from ?? 0) * L), b = Math.min(s1, (r.to ?? 1) * L); if (b - a < r.w + 0.5) continue; const n = Math.max(1, Math.round((b - a) / r.bay)); const v = r.plaster && !w.plaster ? { ...w, plaster: true, col: STAIN } : w; last = v; if (r.y0 > y) flat(s0, s1, y, r.y0, v); flat(s0, a, r.y0, r.y1, v); flat(b, s1, r.y0, r.y1, v)
    const pl = v.plaster, wd = Math.min(r.w, (b - a) / n - 0.35), k = Math.min(1, wd / r.w)
    // u of arcade() runs to the right as seen from outside, x = -u
    if (far) { flat(a, b, r.y0, r.y1, v); m.look({ col: r.back !== undefined ? 0x7b7060 : 0x3a342d, rough: 1 }); for (let i = 0; i < n; i++) { const c = a + (i + 0.5) * (b - a) / n, f = (r.foot ?? r.y0), t = f + r.spring + r.rise * 0.8 * k; m.quad([X(c - wd / 2), f, -0.04], [X(c + wd / 2), f, -0.04], [X(c + wd * 0.3), t, -0.04], [X(c - wd * 0.3), t, -0.04]) } }
    else arcade(m, a - L / 2, b - L / 2, r.y0, r.y1, 0, n, { w: wd, spring: r.spring, rise: r.rise * k, deep: r.deep ?? (r.back === undefined ? (w.t ?? 1) / 2 + 0.01 : 0.45) }, { seg: r.seg ?? 9, foot: r.foot, col: v.col ?? (pl ? CREAM : RUBBLE), age: 0.92, frame: r.frame, back: r.back, tex: pl ? undefined : TEX.stone_rubble }); y = r.y1 }
  flat(s0, s1, y, w.h, last)
}
export function wall(m: Mesher, w: Wall, at: XZ, y: number, far = false) {
  const dx = w.b[0] - w.a[0], dz = w.b[1] - w.a[1], L = Math.hypot(dx, dz), t = w.t ?? 0.9, H = Math.atan2(-dz, -dx) * 180 / Math.PI, ds = doors(w), tall = w.h > 3.9
  m.push().move((w.a[0] + w.b[0]) / 2 - at[0], w.y - y, (w.a[1] + w.b[1]) / 2 - at[1]).turn(H)
  const D = ds, runs: [number, number][] = []; let s = 0; for (const d of D) { runs.push([s, d - DOOR / 2]); s = d + DOOR / 2 } runs.push([s, L])
  for (const back of w.thin ? [0] : [0, 1]) { if (back && far) { m.push().move(0, 0, t).turn(180); paint(m, w); m.quad([L / 2, -(w.down ?? 2), 0], [-L / 2, -(w.down ?? 2), 0], [-L / 2, w.h, 0], [L / 2, w.h, 0]); m.pop(); continue }
    m.push(); if (back) m.move(0, 0, t).turn(180); const R = back ? runs.map(([a, b]) => [L - b, L - a] as [number, number]).reverse() : runs, v: Wall = back && !w.both ? { ...w, rows: undefined } : w
    if (far) face(m, v, L, 0, L, true); else { for (const [a, b] of R) if (b > a) face(m, v, L, a, b, false)
      for (const d of D) { const c = back ? L - d : d; if (tall) arcade(m, c - DOOR / 2 - L / 2, c + DOOR / 2 - L / 2, -(w.down ?? 2), w.h, 0, 1, { w: DOOR - 0.5, spring: 2.1, rise: 1.1, deep: t / 2 + 0.01 }, { seg: 9, foot: 0, col: w.col ?? (w.plaster ? CREAM : RUBBLE), age: 0.92, tex: w.plaster ? undefined : TEX.stone_rubble }) } } m.pop() }
  if (w.thin) { m.pop(); return }
  paint(m, w, 0.95); for (const [x, k] of [[L / 2, 'nsw'], [-L / 2, 'nse']] as const) m.box(x + (x > 0 ? -0.05 : 0.05), -(w.down ?? 2), t / 2, 0.1, w.h + (w.down ?? 2), t, k + 'b'); if (!tall && !far) for (const d of D) for (const e of [-1, 1]) m.box(L / 2 - d + e * DOOR / 2, -(w.down ?? 2), t / 2, 0.04, w.h + (w.down ?? 2), t, 'nstb')
  const top = (a: number, b: number) => { ashlar(m, w.plaster ? 0x8f8676 : BLACK, 0.95); m.quad([L / 2 - a, w.h, 0], [L / 2 - b, w.h, 0], [L / 2 - b, w.h, t], [L / 2 - a, w.h, t]) }; if (tall || far) top(0, L); else for (const [a, b] of runs) if (b > a) top(a, b)
  if (w.jag && !far) { let u = 0, i = Math.round(w.a[0] * 3 + w.b[1] * 7); while (u < L - 0.4) { const e = Math.min(L - u, 0.9 + 1.7 * rnd(i++)), r = rnd(i++), h = r < 0.34 ? 0 : w.jag * (r - 0.34) / 0.66 * (0.55 + 0.45 * Math.sin(u * 0.45 + w.a[0])); if (h > 0.12 && (tall || !D.some(d => u < d + DOOR / 2 && u + e > d - DOOR / 2))) { paint(m, w, 0.95); m.box(L / 2 - u - e / 2, w.h, t / 2, e, h, t * (r > 0.8 ? 0.7 : 1)) } u += e } }
  else if (w.jag && far && w.h + w.jag > 5) { paint(m, w); for (let i = 0; i < Math.min(3, L / 9); i++) m.box(L * (rnd(i + w.a[0]) - 0.5) * 0.85, w.h, t / 2, 2.4, w.jag * 0.6, t) }
  if (w.crown === 'fort' && !far) { const n = Math.max(1, Math.round(L / 1.75)); for (let i = 0; i < n; i++) merlon(m, -L / 2 + (i + 0.5) * L / n, w.h, 0, L / n * 0.84, 1.35 + 0.15 * rnd(i + w.a[1]), 0.6, w.col ?? RUBBLE, BLACK) } else if (w.crown === 'leaf') { lime(m, 0x9d937f, 0.95); if (far) m.box(0, w.h, 0.1, L, 0.7, 0.2); else merlons(m, L / 2, w.h, 0.15, 0.9, 0.95) } else if (w.crown === 'curb' || w.crown === 'fort') { paint(m, w, 0.95, w.plaster ? 0xaea38e : BLACK).box(0, w.h, 0.2, L, w.crown === 'fort' ? 1 : 0.55, 0.4) }
  m.pop()
}
export const firm = (s: Solids, w: Wall) => { if (w.thin) return; const dx = w.b[0] - w.a[0], dz = w.b[1] - w.a[1], L = Math.hypot(dx, dz), u = [dx / L, dz / L], P = (d: number, o: number): XZ => [w.a[0] + u[0] * d + u[1] * o, w.a[1] + u[1] * d - u[0] * o], t = w.t ?? 0.9; let a = 0
  const seg = (p: number, q: number) => { if (q - p < 0.05) return; for (const o of t > 1.4 ? [0, t] : [t / 2]) { const A = P(p, o), B = P(q, o); s.addWall(A[0], A[1], B[0], B[1], w.y - 2, w.y + w.h) } if (t > 1.4) for (const e of [p, q]) { const A = P(e, 0), B = P(e, t); s.addWall(A[0], A[1], B[0], B[1], w.y - 2, w.y + w.h) } }
  for (const d of doors(w)) { seg(a, d - DOOR / 2 + 0.2); a = d + DOOR / 2 - 0.2 } seg(a, L) }
/** The corners of a rectangle: middle, length along the heading, width, heading. Order: back left, front left, front right, back right, seen along the heading. */
export const rect = (c: XZ, w: number, d: number, h: number): [XZ, XZ, XZ, XZ] => { const a = h * Math.PI / 180, f: XZ = [Math.sin(a), -Math.cos(a)], r: XZ = [Math.cos(a), Math.sin(a)], p = (i: number, j: number): XZ => [c[0] + f[0] * i * w / 2 + r[0] * j * d / 2, c[1] + f[1] * i * w / 2 + r[1] * j * d / 2]; return [p(-1, -1), p(1, -1), p(1, 1), p(-1, 1)] }
export interface Side extends Partial<Omit<Wall, 'a' | 'b'>> { none?: boolean }
/** Four walls round a rectangle, outer sides out. l, f, r, b: the sides to the left, in front, to the right and at the back of its heading. */
export function house(c: XZ, w: number, d: number, h: number, base: Omit<Wall, 'a' | 'b'>, o: { l?: Side; f?: Side; r?: Side; b?: Side } = {}): Wall[] {
  const [A, B, C, D] = rect(c, w, d, h), out: Wall[] = []; for (const [k, p, q] of [['l', B, A], ['f', C, B], ['r', D, C], ['b', A, D]] as const) { const s = o[k]; if (!s?.none) out.push({ ...base, ...s, a: p, b: q }) } return out }
/** A flat roof or a floor. */
export const slab = (m: Mesher, poly: readonly XZ[], h: number, at: XZ, y: number, col = 0x9b907d) => { m.look({ tex: TEX.plaster_old, col, rough: 0.94, age: 0.95 }).cap(poly.map(p => [p[0] - at[0], p[1] - at[1]] as [number, number]), h - y) }
export const walls = (list: Wall[], at: XZ, far = false): Part => (m, _, y) => { for (const w of list) wall(m, w, at, y, far) }
