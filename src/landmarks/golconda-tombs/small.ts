// The low buildings among the tombs: flat-roofed graves of one arch, small mosques of three, the bath house, the unfinished tomb of Mirza Nizamuddin Ahmed and the Badi Baoli, a square stepwell 21 m deep.
import type { Landmark, Part } from '..'
import type { Mesher } from '../../core/mesh.ts'
import type { Solids } from '../../core/solids.ts'
import { DEEP, WORN, arcade, ledge, lime, merlons, turret, type P } from '../qutb-tombs/kit.ts'
import { CREAM, DOOR, GRANITE, STONE, grave, platform, stairs, stone } from './plain.ts'

/** A flat-roofed cell: `front` = the side that is open (0 north, 1 east, 2 south, 3 west), `n` arches there. */
export interface Cell { at: [number, number]; w: number; d: number; h: number; turn: number; front: number; n: 1 | 3; tone?: number; all?: boolean; towers?: number }
const sides = (c: Cell, m: Mesher, f: (q: number, L: number, z: number) => void) => { for (let q = 0; q < 4; q++) { m.push().turn(q * 90); f(q, (q % 2 ? c.d : c.w) / 2, -(q % 2 ? c.w : c.d) / 2); m.pop() } }
function cell(m: Mesher, c: Cell) {
  const top = c.h - 0.9, wall = c.tone ?? 0xc9bda6; stone(m, STONE, 0.85).box(0, -1.5, 0, c.w + 0.7, 1.8, c.d + 0.7, 'b')
  sides(c, m, (q, L, z) => {
    const open = q === c.front || c.all, big = Math.min(top - 1.0, 3.3); lime(m, wall, 0.95)
    if (open && c.n === 3) arcade(m, -L + 0.35, L - 0.35, 0.3, top, z, 3, { w: Math.min(1.9, L * 0.44), spring: big * 0.52, rise: big * 0.3, deep: 0.6 }, { frame: true, seg: 8, col: wall, age: 0.95 })
    else if (open) { const w = Math.min(2.1, L * 0.62); arcade(m, -w / 2 - 0.25, w / 2 + 0.25, 0.3, top, z, 1, { w, spring: big * 0.58, rise: big * 0.32, deep: 0.8 }, { seg: 10, col: wall, age: 0.95 }); for (const s of [-1, 1]) { const a = s > 0 ? w / 2 + 0.25 : -L, b = s > 0 ? L : -w / 2 - 0.25; arcade(m, a, b, 0.3, top - 1.15, z, 1, { w: (b - a) * 0.58, spring: 1.1, rise: 0.55, deep: 0.14 }, { seg: 8, col: wall, back: 0xc2b49a, foot: 0.65, age: 0.95 }); arcade(m, a, b, top - 1.15, top, z, 2, { w: (b - a) * 0.2, spring: 0.55, rise: 0.22, deep: 0.12 }, { seg: 4, col: wall, back: 0xb8ab93, foot: top - 1.05, age: 0.95 }) } }
    else arcade(m, -L + 0.3, L - 0.3, 0.3, top, z, 3, { w: Math.min(1.8, L * 0.42), spring: big * 0.52, rise: big * 0.28, deep: 0.16 }, { seg: 8, col: wall, back: 0xc2b49a, foot: 0.6, age: 0.95 })
    if (!(open && c.n === 1)) { lime(m, wall, 0.95); const e = open ? 0.35 : 0.3; for (const s of [-1, 1]) m.box(s * (L - e / 2), 0.3, z + 0.15, e, top - 0.3, 0.3, 'bs') }
    lime(m, 0xa99e89, 0.95); ledge(m, L, top - 0.05, z, 0.4, 0.6); m.box(0, top + 0.28, z + 0.12, 2 * L + 0.1, 0.42, 0.3, 'b'); lime(m, 0xb3a78f, 0.95); merlons(m, L - 0.45, top + 0.68, z + 0.12, 0.78, 0.86)
  })
  lime(m, WORN, 0.95).box(0, top, 0, c.w - 0.1, 0.12, c.d - 0.1, 'b'); lime(m, 0x6e6456, 0.95).quad([-c.w / 2 + 0.6, top - 0.1, -c.d / 2 + 0.6], [c.w / 2 - 0.6, top - 0.1, -c.d / 2 + 0.6], [c.w / 2 - 0.6, top - 0.1, c.d / 2 - 0.6], [-c.w / 2 + 0.6, top - 0.1, c.d / 2 - 0.6]); if (c.n === 1) grave(m, 0, 0.3, 0, 2, 0)
  // the inner faces of the walls that one sees through the arch
  if (!c.all) { m.push().turn((c.front + 2) * 90); const L = (c.front % 2 ? c.d : c.w) / 2 - 0.7, z = -(c.front % 2 ? c.w : c.d) / 2 + 0.7; lime(m, 0xa4977f, 0.9).quad([-L, 0.3, z], [L, 0.3, z], [L, top, z], [-L, top, z]); m.pop() }
  for (const [x, z] of [[-1, -1], [1, -1], [1, 1], [-1, 1]] as const) turret(m, x * (c.w / 2 - 0.12), top + 0.6, z * (c.d / 2 - 0.12), 0.3, c.towers ?? 1.05, [], 8, false, 0x8d826f)
}
const plainCell = (m: Mesher, c: Cell) => { lime(m, c.tone ?? 0xc3b7a0, 0.95).box(0, -1.5, 0, c.w, c.h + 1.2, c.d, 'b'); m.look({ col: 0x4a4339, rough: 0.95 }); m.push().turn(c.front * 90); const L = (c.front % 2 ? c.d : c.w) / 2, z = -(c.front % 2 ? c.w : c.d) / 2 - 0.03; m.box(0, 0.3, z, L * (c.n === 3 ? 1.5 : 0.62), c.h * 0.55, 0.06, 'bs'); m.pop() }
/** Several cells that stand together, one landmark. */
export function cells(id: string, name: string, list: Cell[]): Landmark {
  const xs = list.map(c => c.at[0]), zs = list.map(c => c.at[1]), at: [number, number] = [(Math.min(...xs) + Math.max(...xs)) / 2, (Math.min(...zs) + Math.max(...zs)) / 2], r = Math.max(...list.map(c => Math.hypot(c.at[0] - at[0], c.at[1] - at[1]))) + 9
  const stand = (f: (m: Mesher, c: Cell) => void, c: Cell): Part => (m, ctx, y) => { m.push().move(c.at[0] - at[0], ctx.ground.base(...c.at) - y, c.at[1] - at[1]).turn(c.turn); f(m, c); m.pop() }, P = list.map(c => stand(cell, c))
  return { id, name, at, r, reach: 260, near: P[0], parts: P.slice(1), far(m, ctx, y) { for (const c of list) stand(plainCell, c)(m, ctx, y) },
    solids(s: Solids, ctx) { for (const c of list) { const a = c.turn * Math.PI / 180, C = Math.cos(a), D = Math.sin(a), g = ctx.ground.base(...c.at), p = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => { const u = i * (c.w / 2 + 0.3), v = j * (c.d / 2 + 0.3); return [c.at[0] + u * C - v * D, c.at[1] + u * D + v * C] }); p.forEach((q, i) => { const w = p[(i + 1) % 4]; s.addWall(q[0], q[1], w[0], w[1], g - 1, g + c.h) }) } } }
}

// ── the unfinished tomb ──────────────────────────────────────────────────────────────────────────────────────────────────────────
/** Mirza Nizamuddin Ahmed, son-in-law of Abdullah Qutb Shah, died 1674; the kingdom fell before its dome was built. Bare stone: a walk of five arches a side, the chamber with three blind arches, a drum that stands open. OpenStreetMap calls it the tomb of Tana Shah, who lies in Khuldabad. */
export const mirza: Landmark = (() => {
  const A = 10, C = 6.3, H = 0.7, Y1 = 4.9, Y2 = 11.4, Y3 = 17.2, four = (m: Mesher, f: (q: number) => void) => { for (let q = 0; q < 4; q++) { m.push().turn(q * 90); f(q); m.pop() } }, tone = 0x8b7f70, light = 0xa19482, k = { deep: 0.9 }
  const inside = (f: Part): Part => (m, c, y) => { m.push().turn(3); f(m, c, y); m.pop() }
  const low: Part = m => { platform(m, { w: 11.5, e: 11.5, n: 11.5, s: 11.5, h: H, steps: [[2, 0]] }); four(m, q => { arcade(m, -A + 0.7, A - 0.7, H, Y1 - 0.5, -A, 5, { w: 2.75, spring: 1.75, rise: 1.45, ...k }, { seg: 9, col: q === 1 ? 0xb5a287 : tone, age: 0.95 }); stone(m, tone, 0.9); for (const s of [-1, 1]) m.box(s * (A - 0.35), H, -A + 0.35, 0.7, Y1 - H - 0.5, 0.7, 'bs'); m.box(0, Y1 - 0.5, -A + 0.1, 2 * A + 0.5, 0.18, 0.9, '').box(0, Y1 - 0.32, -A + 0.3, 2 * A, 0.4, 0.6, 'b')
    stone(m, 0x6a6056, 0.9).quad([C, H, -C - 0.02], [-C, H, -C - 0.02], [-C, Y1, -C - 0.02], [C, Y1, -C - 0.02]); m.look({ col: DOOR, rough: 0.95 }).box(0, H, -C - 0.06, 1.7, 2.9, 0.08, 'bs'); lime(m, 0x4d463d).quad([-A, Y1 - 0.45, -A + 0.4], [A, Y1 - 0.45, -A + 0.4], [C, Y1 - 0.45, -C], [-C, Y1 - 0.45, -C]) }); stone(m, 0x7f7466, 0.95).box(0, Y1 - 0.05, 0, 2 * A - 0.6, 0.08, 2 * A - 0.6, 'bnsew') }
  const mid: Part = m => { four(m, () => { stone(m, tone, 0.9); m.quad([C, Y1, -C], [-C, Y1, -C], [-C, Y1 + 0.8, -C], [C, Y1 + 0.8, -C]); arcade(m, -C + 0.7, C - 0.7, Y1 + 0.8, Y2 - 1.1, -C, 3, { w: 2.6, spring: 2.0, rise: 1.35, deep: 0.35 }, { seg: 10, col: light, back: 0x7d7264, foot: Y1 + 1.2, age: 0.95 }); stone(m, tone, 0.9); for (const s of [-1, 1]) m.quad([s * C + (s > 0 ? 0 : 0.7), Y1 + 0.8, -C], [s * C - (s > 0 ? 0.7 : 0), Y1 + 0.8, -C], [s * C - (s > 0 ? 0.7 : 0), Y2 - 1.1, -C], [s * C + (s > 0 ? 0 : 0.7), Y2 - 1.1, -C]); m.quad([C, Y2 - 1.1, -C], [-C, Y2 - 1.1, -C], [-C, Y2 - 0.3, -C], [C, Y2 - 0.3, -C]).box(0, Y2 - 0.3, -C + 0.2, 2 * C + 0.4, 0.3, 0.8, 's') }); stone(m, 0x766b5e, 0.95).box(0, Y2 - 0.1, 0, 2 * C, 0.1, 2 * C, 'bnsew') }
  const ring = (n: number): P[] => n > 20 ? [[4.45, Y2], [4.45, Y2 + 0.5], [4.6, Y2 + 0.6], [4.6, Y2 + 0.9], [4.4, Y2 + 1], [4.5, Y3 - 2.4], [4.75, Y3 - 2.2], [4.75, Y3 - 1.9], [4.55, Y3 - 1.8], [4.75, Y3 - 0.5], [4.6, Y3], [3.7, Y3 - 0.1], [3.6, Y2 + 0.4]] : [[4.45, Y2], [4.5, Y3 - 2.2], [4.75, Y3 - 0.3], [3.7, Y3], [3.6, Y2 + 1]]
  const drum: Part = m => { stone(m, 0x978a79, 0.95); m.lathe(0, 0, 0, ring(36), 36); for (let i = 0; i < 9; i++) { const a = i * 2.4 + 0.6; m.look({ col: i % 2 ? 0x4f6a33 : 0x6b7a3d, rough: 1 }); m.push().move(Math.cos(a) * 4.3, Y3 - 0.1, Math.sin(a) * 4.3); m.lathe(0, 0, 0, [[0.3, 0], [0.55 + 0.1 * (i % 3), 0.35], [0.3, 0.75 + 0.12 * (i % 4)], [0, 0.95 + 0.12 * (i % 4)]], 6); m.pop() } }
  const P_ = [low, mid, drum].map(inside)
  return { id: 'tomb-mirza-nizamuddin', name: 'Unfinished tomb of Mirza Nizamuddin Ahmed', at: [1544.2, 4673.7], r: 17, reach: 360, near: P_[0], parts: P_.slice(1),
    far: inside(m => { stone(m, tone, 0.9); four(m, () => { m.quad([A, -1.5, -A], [-A, -1.5, -A], [-A, Y1, -A], [A, Y1, -A]).quad([C, Y1, -C], [-C, Y1, -C], [-C, Y2, -C], [C, Y2, -C]); m.look({ col: 0x3a342d, rough: 1 }); for (let i = 0; i < 5; i++) { const x = -A + 0.7 + (i + 0.5) * (2 * A - 1.4) / 5; m.quad([x + 1.35, H, -A - 0.03], [x - 1.35, H, -A - 0.03], [x - 1, 3.9, -A - 0.03], [x + 1, 3.9, -A - 0.03]) } stone(m, tone, 0.9) }); m.box(0, Y1 - 0.1, 0, 2 * A, 0.1, 2 * A, 'bnsew').box(0, Y2 - 0.1, 0, 2 * C, 0.1, 2 * C, 'bnsew'); m.lathe(0, 0, 0, ring(12), 12) }),
    solids(s: Solids, _, y) { const h = A + 0.3, p = [[-h, -h], [h, -h], [h, h], [-h, h]].map(([u, v]) => [1544.2 + u * 0.9986 - v * 0.0523, 4673.7 + u * 0.0523 + v * 0.9986]); p.forEach((q, i) => { const r = p[(i + 1) % 4]; s.addWall(q[0], q[1], r[0], r[1], y - 1, y + Y1) }) } }
})()

// ── the bath house ───────────────────────────────────────────────────────────────────────────────────────────────────────────────
/** The hammam, where the kings were washed before burial: two low blocks with vaulted roofs. guess: everything outside; the free photos show its inner hall (star vault, a twelve-sided slab of inlaid stone) and the open height map a height of about 5.5 m. */
export const hammam: Landmark = (() => {
  const B: [number, number, number, number, number, number][] = [[1297.2, 4724.7, 24.1, 15.5, 5.2, 2], [1251.5, 4727.8, 22.1, 11, 4.8, 2]], AT: [number, number] = [1275, 4726]
  const block = (b: typeof B[0], fine: boolean): Part => (m, c, y) => { const [x, z, w, d, h, t] = b; m.push().move(x - AT[0], c.ground.base(x, z) - y, z - AT[1]).turn(t); if (!fine) { lime(m, CREAM, 0.9).box(0, -1.5, 0, w, h + 1.5, d, 'b'); m.pop(); return }
    stone(m, STONE, 0.85).box(0, -1.5, 0, w + 0.8, 1.9, d + 0.8, 'b'); for (let q = 0; q < 4; q++) { m.push().turn(q * 90); const L = (q % 2 ? d : w) / 2, Z = -(q % 2 ? w : d) / 2, n = Math.max(3, Math.round(L * 2 / 3.6)) | 1; arcade(m, -L, L, 0.4, h - 0.7, Z, n, { w: 2.2, spring: 1.8, rise: 1.0, deep: 0.25 }, { seg: 10, col: CREAM, back: 0xd3c8b2, foot: 0.75, frame: true, age: 0.8 }); lime(m, CREAM, 0.85).box(0, h - 0.7, Z + 0.15, 2 * L, 1.1, 0.36, 'b').box(0, h - 0.75, Z - 0.1, 2 * L + 0.3, 0.16, 0.4, 's'); if (q === 0 || q === 2) { m.look({ col: DOOR, rough: 0.95 }).box(0, 0.4, Z + 0.18, 1.3, 2.3, 0.12, 'bs'); stairs(m, 0, -Z + 0.4, 0.4, 2.6) } m.pop() }
    lime(m, 0xbdb29d, 0.95).box(0, h - 0.1, 0, w - 0.4, 0.1, d - 0.4, 'bnsew'); const nx = Math.round(w / 6), nz = d > 13 ? 2 : 1; for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) m.lathe(-w / 2 + (i + 0.5) * w / nx, h - 0.05, -d / 2 + (j + 0.5) * d / nz, [[2.3, 0], [2.1, 0.4], [1.5, 0.8], [0.6, 1.02], [0.45, 1.3], [0, 1.35]], 16); m.pop() }
  return { id: 'qutb-hammam', name: 'Hammam of the Qutb Shahi tombs', at: AT, r: 38, reach: 260, near: block(B[0], true), parts: [block(B[1], true)], far(m, c, y) { for (const b of B) block(b, false)(m, c, y) },
    solids(s: Solids, c) { for (const [x, z, w, d, h] of B) { const g = c.ground.base(x, z), u = w / 2 + 0.3, v = d / 2 + 0.3; for (const [a, b, e, f] of [[-u, -v, u, -v], [u, -v, u, v], [u, v, -u, v], [-u, v, -u, -v]]) s.addWall(x + a, z + b, x + e, z + f, g - 1, g + h) } } }
})()

// ── the stepwell ─────────────────────────────────────────────────────────────────────────────────────────────────────────────────
/** Badi Baoli: the ground is cut open here (PITS in pipeline/golconda/facts.py). Arcade under the rim, a pavilion of three arches on the north side, two flights from a door in the east wall down to the water. guess: 9 m from the rim to the water (it is 21 m deep in all), which side is which (from the places where the photos were taken). */
export const BAOLI = { at: [1401, 4773] as [number, number], half: [9.1, 8.7] as [number, number] }
export const baoli: Landmark = (() => {
  const [X, Z] = BAOLI.half, D = 9.2, T = 3.4, rim = 0.55, wet = 0x2f3a22
  /** The wall on side q (0 north, 1 east ..) as one sees it from the well: it looks inwards, `a` behind the middle. */
  const walls = (q: number, fine: boolean): Part => m => { m.push().turn(q * 90 + 180); const L = q % 2 ? Z : X, a = q % 2 ? X : Z, w = (y0: number, y1: number) => m.quad([L, y0, a], [-L, y0, a], [-L, y1, a], [L, y1, a])
    if (fine) arcade(m, -L, L, -T, -0.55, a, 8, { w: 1.75, spring: 1.4, rise: 0.8, deep: 1.5 }, { seg: 9, col: 0xcabd9f, back: 0xc7a96a, foot: -T + 0.2, age: 0.95 }); else { lime(m, 0xb5a88c, 0.95); w(-T, 0) }
    if (fine) { stone(m, 0x8c7f71, 0.9).quad([L, -T + 0.2, a + 1.5], [-L, -T + 0.2, a + 1.5], [-L, -T + 0.2, a], [L, -T + 0.2, a]) }
    stone(m, 0x96897b, 0.95); w(-D - 2, -T); m.box(0, -T - 0.1, a - 0.1, 2 * L, 0.22, 0.3, 's')
    if (fine) { stone(m, 0x7f7365, 0.95); for (let i = 1; i < 6; i++) m.box(0, -T - i * 0.95, a - 0.02, 2 * L, 0.05, 0.05, 's')
      if (q === 1) { lime(m, DEEP).box(0, -T - 1.4, a - 0.05, 1.3, 2.2, 0.1, 'bs'); stone(m, GRANITE, 0.9); for (const s of [-1, 1]) for (let i = 0; i < 18; i++) m.box(s * (0.9 + i * 0.4), -T - 1.6 - (i + 1) * 0.24, a - 0.55, 0.42, 0.24, 1.1, ''); m.box(0, -T - 1.62, a - 0.55, 2, 0.22, 1.1, ''); for (const x of [-2.6, 0, 2.6]) lime(m, 0x3e382f).box(x, -D + 0.6, a - 0.03, 1.6, 2.3, 0.08, 'bs') }
      if (q === 0) { lime(m, 0x4a4339).box(0, -D + 0.2, a - 0.04, 5.6, 3.6, 0.1, 'bs'); stone(m, GRANITE, 0.8); for (const s of [-1, 1]) m.box(s * 3, -D, a - 0.06, 0.4, 4, 0.2, 'bs'); m.box(0, -D + 3.8, a - 0.06, 6.4, 0.4, 0.2, 's') } }
    m.pop() }
  const kerb: Part = m => { for (let q = 0; q < 4; q++) { m.push().turn(q * 90); const L = q % 2 ? Z : X, z = q % 2 ? X : Z; stone(m, 0xa7998a, 0.9).box(0, -0.6, -z - 1.6, 2 * L + 6.4, 0.7, 3.2, 'b'); lime(m, 0xc3b79f, 0.95).box(0, 0.05, -z - 0.2, 2 * L + 0.8, rim, 0.4, 'b'); m.pop() } }
  /** The pavilion over the north wall. */
  const hall: Part = m => { const z = -Z - 2.6; m.push().move(0, 0, z); stone(m, STONE, 0.85).box(0, -0.6, 0, 8.4, 1, 5, 'b'); for (const [t, f] of [[180, -2.3], [0, -2.3]] as const) { m.push().turn(t); arcade(m, -3.9, 3.9, 0.4, 3.9, f, 3, { w: 1.8, spring: 1.7, rise: 0.9, deep: 0.5 }, { frame: true, col: 0xcfc3a8, age: 0.95, seg: 9 }); lime(m, 0xbfb298, 0.95); ledge(m, 3.9, 3.85, f, 0.45, 0.7); merlons(m, 3.7, 4.2, f + 0.15, 0.8, 0.7); m.pop() } lime(m, 0xcfc3a8, 0.95); for (const s of [-1, 1]) m.box(s * 3.75, 0.4, 0, 0.3, 3.8, 4.6, 'b'); m.box(0, 3.9, 0, 7.8, 0.3, 4.6, ''); lime(m, WORN); for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) turret(m, x * 3.75, 4.2, y * 2.15, 0.26, 0.9, [], 8, false); m.pop() }
  const water: Part = m => { m.look({ col: wet, rough: 0.12, age: 0 }).box(0, -D - 0.02, 0, 2 * X + 1, 0.02, 2 * Z + 1, 'bnsew'); stone(m, 0x8a7b6b, 0.95); for (let i = 0; i < 9; i++) m.box(X - 0.4 - (i % 3) * 0.7, -D - 0.4 - i * 0.02, -Z + 1.2 + i * 0.75, 1.5, 0.6 + 0.35 * ((i * 5) % 4) / 3, 1.1, 'b') }
  const P_: Part[] = [walls(0, true), walls(1, true), walls(2, true), walls(3, true), kerb, hall, water], F = [walls(0, false), walls(1, false), walls(2, false), walls(3, false), kerb, hall]
  return { id: 'badi-baoli', name: 'Badi Baoli', at: BAOLI.at, r: 17, reach: 320, near: P_[0], parts: P_.slice(1), far(m, c, y) { for (const f of F.slice(0, 5)) f(m, c, y); lime(m, 0xcfc3a8, 0.95).box(0, 0, -Z - 2.6, 7.8, 4.2, 4.6, 'b'); m.look({ col: wet, rough: 0.12 }).box(0, -D - 0.02, 0, 2 * X, 0.02, 2 * Z, 'bnsew') },
    solids(s: Solids, _, y) { const [x, z] = BAOLI.at, u = X + 0.4, v = Z + 0.4; for (const [a, b, e, f] of [[-u, -v, u, -v], [u, -v, u, v], [u, v, -u, v], [-u, v, -u, -v], [-4.2, -v - 5, 4.2, -v - 5], [-4.2, -v - 5, -4.2, -v], [4.2, -v - 5, 4.2, -v]]) s.addWall(x + a, z + b, x + e, z + f, y - 12, y + 4) } }
})()
