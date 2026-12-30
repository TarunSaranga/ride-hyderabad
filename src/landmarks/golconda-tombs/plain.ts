// A tomb of one chamber, as most of the Golconda tombs are: a cube (or an octagon) on a stone platform, pointed arches on each side, a ledge or a stone eave, merlons with a small round tower on each corner, petals and the dome.
// All heights count from the top of the platform. Measured on photos against the outlines of the map: docs/research/areas/golconda.md.
import type { Landmark, Part } from '..'
import type { Mesher } from '../../core/mesh.ts'
import type { Solids } from '../../core/solids.ts'
import type { Ctx } from '../../core/types.ts'
import { TEX } from '../../core/texindex.ts'
import { CROWN, DARKER, DEEP, LIME, WORN, arcade, calyx, dome, ledge, lime, merlons, screen, spike, turret } from '../qutb-tombs/kit.ts'

export const CREAM = 0xded4be, STONE = 0xa08d7e, GRANITE = 0xa99a8b, DOOR = 0x2b2723
export const stone = (m: Mesher, col = STONE, age = 0.7) => m.look({ tex: TEX.granite_rock, col, rough: 0.92, age })
/** One row of arches on every side. `foot` to `spring` to `rise`: heights; open: one looks through it. */
export interface Row { n: number; /** the field it fills */ y0: number; y1: number; w: number; foot: number; spring: number; rise: number }
export interface Plain {
  id: string; name: string; at: [number, number]; turn: number; /** half the width */ A: number; sides?: 4 | 8
  /** the platform round it: west, east, north, south ends from the middle, height, sides with steps (0 north, 1 east, 2 south, 3 west) and where along the side */ stand: { w: number; e: number; n: number; s: number; h: number; steps: [number, number][] }; /** a second, lower-lying one: from the same middle */ under?: { w: number; e: number; n: number; s: number; h: number; steps: [number, number][] }
  rows: Row[]; /** ledges on brackets: height, how far out, with a pierced rail on it */ ledges: [number, number, boolean?][]; /** a sloping stone eave: height, how far out */ eave?: [number, number]
  /** foot and top of the merlons */ top: number; tip: number; /** corner towers: radius, height, rings */ tower?: [number, number, number[]]
  /** the dome: greatest radius, height of its foot, gores, spike */ R: number; foot: number; ribs?: number; spike: number; stump?: boolean
  /** corner columns of bare stone */ columns?: boolean; doors: number[]; /** arches that stand open, with an inner chamber */ open?: boolean; /** sarcophagi on the platform: x, z, length, heading */ graves?: [number, number, number, number][]
}
const all = (m: Mesher, n: number, f: (q: number) => void) => { for (let q = 0; q < n; q++) { m.push().turn(q * 360 / n); f(q); m.pop() } }
/** Steps in front of a platform edge at `z` = -d, going down to the ground. */
export function stairs(m: Mesher, x: number, d: number, h: number, w: number) { const n = Math.max(3, Math.round(h / 0.22)); stone(m, GRANITE); for (let i = 0; i < n - 1; i++) m.box(x, -0.8, -d - 0.3 * (i + 0.5), w, 0.8 + h * (1 - (i + 1) / n), 0.31, 'bs') }
export function platform(m: Mesher, p: Plain['stand'], y0 = 0) {
  const X = (p.e - p.w) / 2, Z = (p.s - p.n) / 2, W = p.e + p.w, D = p.s + p.n; stone(m, STONE, 0.85).box(X, y0 - 2.5, Z, W, 2.5 + p.h, D, 'b'); if (p.h > 0.8) stone(m, GRANITE, 0.6).box(X, y0 + p.h - 0.26, Z, W + 0.2, 0.26, D + 0.2, 'b')
  m.push().move(0, y0, 0); for (const [q, x] of p.steps) { m.push().turn(q * 90); stairs(m, x, [p.n, p.e, p.s, p.w][q] + 0.1, p.h, 4.2); m.pop() } m.pop()
}
/** A stepped sarcophagus of black basalt. */
export function grave(m: Mesher, x: number, y: number, z: number, L: number, h: number) { m.push().move(x, y, z).turn(h); m.look({ tex: TEX.plaster_old, col: 0x4a4947, rough: 0.7, age: 0.5 }); for (let i = 0; i < 4; i++) { const k = 1 - i * 0.2; m.box(0, i * 0.17, 0, L * 0.5 * k, 0.17, L * (1 - i * 0.11), 'b') } m.box(0, 0.68, 0, 0.16, 0.2, L * 0.6, 'b'); m.pop() }
/** The eave: a slab that slopes down and out on heavy brackets. */
function eave(m: Mesher, L: number, z: number, y: number, out: number, fine: boolean) {
  stone(m, 0x8f8072, 0.85); const t = 0.14, d = out * 0.3, E = L + out; m.quad([E, y - d, z - out], [-E, y - d, z - out], [-L, y + t, z], [L, y + t, z]).quad([E, y - d - t, z - out], [-E, y - d - t, z - out], [-E, y - d, z - out], [E, y - d, z - out]).quad([L, y - t, z], [-L, y - t, z], [-E, y - d - t, z - out], [E, y - d - t, z - out])
  if (fine) { const n = Math.max(4, Math.round(2 * L / 1.9)); for (let i = 0; i <= n; i++) { const x = -L + 0.2 + i * (2 * L - 0.4) / n; m.box(x, y - 0.75, z - 0.2, 0.2, 0.6, 0.4, 'bs').box(x, y - 0.42, z - out * 0.45, 0.2, 0.28, out * 0.5, 'bs') } }
}
export function plain(T: Plain): Landmark {
  const n = T.sides ?? 4, A = T.A, L = A * Math.tan(Math.PI / n), H = T.stand.h + (T.under?.h ?? 0), U = T.under?.h ?? 0, inside = (f: Part): Part => (m, c, y) => { m.push().turn(T.turn).move(0, H, 0); f(m, c, y); m.pop() }, pad = T.columns ? 0.55 : n === 8 ? 0.2 : 0.4
  const ground: Part = m => { m.push().move(0, -H, 0); if (T.under) platform(m, T.under); platform(m, T.stand, U); m.pop(); for (const [x, z, l, h] of T.graves ?? []) grave(m, x, 0, z, l, h) }
  const body: Part = m => all(m, n, q => {
    let y = 0; for (const r of T.rows) { lime(m, CREAM, 0.7); if (r.y0 > y) m.quad([L, y, -A], [-L, y, -A], [-L, r.y0, -A], [L, r.y0, -A])
      arcade(m, -L + pad, L - pad, r.y0, r.y1, -A, r.n, { w: r.w, spring: r.spring - r.foot, rise: r.rise, deep: T.open ? 0.8 : 0.42 }, { frame: true, col: CREAM, age: 0.7, foot: r.foot, seg: 12, ...T.open ? {} : { back: 0xd9ceb7 } }); lime(m, CREAM, 0.7); for (const s of [-1, 1]) m.quad([s * L + (s > 0 ? 0 : pad), r.y0, -A], [s * L - (s > 0 ? pad : 0), r.y0, -A], [s * L - (s > 0 ? pad : 0), r.y1, -A], [s * L + (s > 0 ? 0 : pad), r.y1, -A]); y = r.y1 }
    lime(m, CREAM, 0.8); m.quad([L, y, -A], [-L, y, -A], [-L, T.top, -A], [L, T.top, -A]); stone(m, STONE, 0.7).box(0, 0, -A - 0.06, 2 * L + 0.1, 0.55, 0.14, 'bs')
    if (T.doors.includes(q)) { const r = T.rows[0]; if (!T.open) { m.look({ col: DOOR, rough: 0.95 }).box(0, 0.5, -A + 0.36, 1.25, 2.3, 0.1, 'bs'); stone(m, 0x77706a, 0.5); for (const s of [-1, 1]) m.box(s * 0.75, 0.5, -A + 0.32, 0.26, 2.5, 0.2, 'bs'); m.box(0, 2.8, -A + 0.32, 1.76, 0.26, 0.2, 's') } if (H) stairs(m, 0, A + 0.1, 0.5, Math.min(2.4, r.w)) }
    if (T.open) { const I = A - 1.7, l = I * Math.tan(Math.PI / n), h = T.rows[0].y1; lime(m, 0xc9beA8, 0.8).quad([l, 0, -I], [-l, 0, -I], [-l, h, -I], [l, h, -I]); m.look({ col: DOOR, rough: 0.95 }).box(0, 0.05, -I - 0.04, 1.6, 2.6, 0.08, 'bs'); lime(m, 0x9f9480, 0.9).quad([-L, h - 0.1, -A + 0.7], [L, h - 0.1, -A + 0.7], [l, h - 0.1, -I], [-l, h - 0.1, -I]) }
    for (const [h, out, rail] of T.ledges) { lime(m, CREAM, 0.85); ledge(m, L, h, -A, out, out > 0.5 ? 0.85 : 0); if (rail) { screen(m, (A + out - 0.12) * Math.tan(Math.PI / n) - 0.1, h + 0.3, -A - out + 0.15, 0.9, 1.3) } }
    if (T.eave) eave(m, L, -A, T.eave[0], T.eave[1], true)
    lime(m, 0xbcb19d, 0.95); m.box(0, T.top - 0.5, -A + 0.1, 2 * L + 0.16, 0.16, 0.36, 's').box(0, T.top - 0.12, -A + 0.1, 2 * L + 0.24, 0.14, 0.44, 's'); lime(m, 0x8f8778, 0.95); merlons(m, L - (T.tower ? T.tower[0] : 0.1), T.top, -A + 0.18, Math.min(1.15, Math.max(0.62, (T.tip - T.top) * 0.95)), T.tip - T.top)
  })
  const corners: Part = m => all(m, n, () => { if (T.columns) { stone(m, STONE, 0.75); m.lathe(-L + 0.05, 0, -A + 0.05, [[0.62, 0], [0.62, 0.5], [0.5, 0.7], [0.46, (T.eave?.[0] ?? T.top) - 0.9], [0.6, (T.eave?.[0] ?? T.top) - 0.6], [0.6, (T.eave?.[0] ?? T.top) - 0.2]], 8) }
    if (T.tower) turret(m, -L + T.tower[0] * 0.75, T.top - 0.1, -A + T.tower[0] * 0.75, T.tower[0], T.tower[1], T.tower[2], 10, true, 0x857c6d) })
  const roof = (m: Mesher) => { lime(m, WORN, 0.9); const p: [number, number][] = []; for (let i = 0; i < n; i++) { const a = (i + 0.5) / n * 2 * Math.PI, r = (A - 0.05) / Math.cos(Math.PI / n); p.push([Math.sin(a) * r, -Math.cos(a) * r]) } m.cap(p, T.top - 0.05) }
  const k = T.R > 5.5 ? 48 : 36, crown = T.foot + CROWN * T.R
  const drum: Part = m => { roof(m); calyx(m, T.R, T.top - 0.1, T.foot, k, Math.round(14 + T.R * 2.6)) }
  const bulb: Part = m => { dome(m, T.R, T.foot, T.ribs ? 4 : k, 2, T.ribs, ...DARKER); if (T.stump) { lime(m, 0x8d8576, 0.8); m.lathe(0, crown, 0, [[T.R * 0.22, -T.R * 0.06], [T.R * 0.12, 0.1], [0, 0.3]], 12) } else spike(m, T.R, crown, T.spike) }
  const P = [ground, body, corners, drum, bulb].map(inside), reachR = Math.max(...[T.stand, ...T.under ? [T.under] : []].flatMap(p => [Math.hypot(p.w, p.n), Math.hypot(p.e, p.n), Math.hypot(p.e, p.s), Math.hypot(p.w, p.s)])) + 2
  return {
    id: T.id, name: T.name, at: T.at, r: reachR, reach: 380, near: P[0], parts: P.slice(1),
    far(m, c, y) { inside(m => {
      stone(m, STONE, 0.85); for (const [p, y0] of [...T.under ? [[T.under, -H] as const] : [], [T.stand, U - H] as const]) m.box((p.e - p.w) / 2, y0 - 2, (p.s - p.n) / 2, p.e + p.w, 2 + p.h, p.s + p.n, 'b')
      all(m, n, () => { let y = 0; for (const r of T.rows) { arcade(m, -L, L, y, r === T.rows[T.rows.length - 1] ? T.top : r.y1, -A, r.n, { w: r.w, spring: r.spring - r.foot, rise: r.rise, deep: 0.4 }, { seg: 2, flat: true, foot: r.foot, col: CREAM, back: T.open ? DEEP : 0xbfb49e }); y = r.y1 } if (T.eave) eave(m, L, -A, T.eave[0], T.eave[1], false); for (const [h, out] of T.ledges) if (out > 0.5) { lime(m, LIME, 0.9).box(0, h, -A - out / 2, 2 * (L + out), 0.5, out, 's') } lime(m, 0xb5aa95, 0.9).box(0, T.top, -A + 0.18, 2 * L, (T.tip - T.top) * 0.55, 0.2, 'b')
        if (T.tower) { const [r, h] = T.tower, x = -L + r * 0.75, z = -A + r * 0.75; lime(m, LIME, 0.9); m.lathe(x, T.top, z, [[r, 0], [r, h], [r * 1.3, h + r * 0.6], [0, h + r * 2.4]], 4) } })
      roof(m); calyx(m, T.R, T.top - 0.1, T.foot, 10, 0); dome(m, T.R, T.foot, 12, 0, 0, ...DARKER); lime(m, DEEP).lathe(0, crown, 0, [[0.3, -0.2], [0, T.spike]], 3) })(m, c, y) },
    solids(s: Solids, _: Ctx, y: number) { const [x, z] = T.at, a = T.turn * Math.PI / 180, c = Math.cos(a), d = Math.sin(a), ring = (p: number[][], hi: number) => p.forEach((q, i) => { const r = p[(i + 1) % p.length], X = (u: number[]) => x + u[0] * c - u[1] * d, Z = (u: number[]) => z + u[0] * d + u[1] * c; s.addWall(X(q), Z(q), X(r), Z(r), y - 2, y + hi) })
      const box = (p: Plain['stand']) => [[-p.w, -p.n], [p.e, -p.n], [p.e, p.s], [-p.w, p.s]]; if (T.under) ring(box(T.under), U); if (T.stand.h > 0.3) ring(box(T.stand), H)
      ring(Array.from({ length: n }, (_, i) => { const w = (i + 0.5) / n * 2 * Math.PI, r = A / Math.cos(Math.PI / n); return [Math.sin(w) * r, -Math.cos(w) * r] }), H + T.top) },
  }
}
