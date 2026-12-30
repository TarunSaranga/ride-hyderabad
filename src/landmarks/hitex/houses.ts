// Exhibition halls 1 to 4, the Trade Fair Office and the academy building beside the gate. Pictures: iMahesh, 5 December 2019 (side of hall 2, office), Batthini Vinay Kumar Goud, 14 June 2025 (door of
// hall 4), Malyadri, 14 July 2013 (academy), all Wikimedia Commons. Sizes from a door of 2 m in the side of hall 2: pillars 9.8 m apart, wall 8.2 m, a strip of windows at 6.2 m, doors 3.4 m by 4.6 m.
// guess: that halls 1 and 3 look like hall 2, the form of their roofs (the height map of 2023 says 15 to 17 m), where the doors stand, the glass of hall 4 on its southern and eastern side, the
// office's glazed corner, and the academy's three sides that no picture shows.
import type { Mesher, V3 } from '../../core/mesh.ts'
import type { Ctx } from '../../core/types.ts'
import { TEX } from '../../core/texindex.ts'
import { ACADEMY, CREAM, edges, HALL4, level, middle, OFFICE, panel, ROSE, STONE, type Point } from './site.ts'

const STEEL = { col: 0x33414a, rough: .6, metal: .3, age: .3 }, WHITE = { tex: TEX.corrugated, col: 0xe4e4df, rough: .6, age: .3 }, SHEET = { tex: TEX.corrugated, col: 0xa9aeb0, rough: .55, metal: .3, age: .35 }
/** The polygon with every side moved outwards by d metres (inwards when negative); convex or nearly so. */
export function grow(p: readonly Point[], d: number): Point[] {
  const n = p.length, L = p.map((a, i) => { const b = p[(i + 1) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / l, nz = (b[0] - a[0]) / l; return { a: [a[0] + nx * d, a[1] + nz * d] as Point, u: [(b[0] - a[0]) / l, (b[1] - a[1]) / l] as Point } })
  return L.map((q, i) => { const r = L[(i + n - 1) % n], c = r.u[0] * q.u[1] - r.u[1] * q.u[0], t = Math.abs(c) < 1e-3 ? 0 : ((q.a[0] - r.a[0]) * q.u[1] - (q.a[1] - r.a[1]) * q.u[0]) / c; return [r.a[0] + r.u[0] * t, r.a[1] + r.u[1] * t] })
}
const slope = (m: Mesher, a: readonly Point[], ya: number, b: readonly Point[], yb: number) => a.forEach((p, i) => { const j = (i + 1) % a.length, q = a[j], r = b[j], s = b[i]; m.quad([p[0], ya, p[1]], [q[0], ya, q[1]], [r[0], yb, r[1]], [s[0], yb, s[1]]) })
const toward = (p: readonly Point[], k: number): Point[] => { const c = middle(p); return p.map(q => [c[0] + (q[0] - c[0]) * k, c[1] + (q[1] - c[1]) * k]) }
const BAY = 9.8, OUT = 2.7, EAVE = 10.2, WALL = 8.2
export function hall(m: Mesher, ctx: Ctx, P: readonly Point[], fine: boolean) {
  const { floor: f, low } = level(ctx, P), R = grow(P, OUT), top = f + EAVE
  m.look(SHEET); slope(m, R, top + .25, toward(R, .62), f + 14.2); slope(m, toward(R, .62), f + 14.2, toward(R, .2), f + 16.2); m.cap(toward(R, .2), f + 16.2); m.look(WHITE); m.wall([...R, R[0]], top - .1, top + .27); m.look({ ...SHEET, col: 0x8f9496 }); m.cap(R, top, false)
  edges(m, P, w => {
    m.look(STONE); if (!fine) { m.quad([-w / 2, low, 0], [w / 2, low, 0], [w / 2, top, 0], [-w / 2, top, 0]); m.look({ col: 0x2c3a44, rough: .3 }); panel(m, 0, f + 6.2, .05, w - 1.5, .65); return }
    m.quad([-w / 2, f + 1.1, 0], [w / 2, f + 1.1, 0], [w / 2, top, 0], [-w / 2, top, 0]); m.look({ tex: TEX.ceramic_tile, col: 0x6f5a4f, rough: .7, age: .4 }); m.quad([-w / 2, low, .03], [w / 2, low, .03], [w / 2, f + 1.1, .03], [-w / 2, f + 1.1, .03])
    const n = Math.max(1, Math.round(w / BAY)), b = w / n
    for (let i = 0; i <= n; i++) { const x = -w / 2 + b * i; m.look(CREAM).box(Math.max(-w / 2 + .42, Math.min(w / 2 - .42, x)), low, .22, .85, f + WALL - low, .44, 'bn'); m.look({ col: 0xd8d7d0, rough: .5 }).bar([x + (i < n ? .55 : -.55), f + .2, .1], [x + (i < n ? .55 : -.55), f + WALL + 1.5, .1], .06, .06, 6) }
    for (let i = 0; i < n; i++) { const x = -w / 2 + b * (i + .5); m.glass(0x33444f, .5, .25, i * 7 + 3); m.quad([x - b / 2 + .6, f + 6.2, .04], [x + b / 2 - .6, f + 6.2, .04], [x + b / 2 - .6, f + 6.85, .04], [x - b / 2 + .6, f + 6.85, .04], 0, 0, 10, 1)
      if (i % 2 === 0 && w > 30) { m.look({ tex: TEX.shutter, col: 0xcfd3d4, rough: .5, metal: .2, age: .3 }).box(x, f - .1, .06, 3.4, 4.7, .12, 'bn'); m.look({ col: 0x8f9598, rough: .5 }).box(x, f, .125, .05, 4.6, .02, 'bn'); m.look(WHITE).box(x, f + 4.75, .65, 7.4, .5, 1.3, 'n') } }
    // Steel truss under the projecting roof.
    const z = OUT - .35, k = Math.max(2, Math.round(w / 2.45)); m.look(STEEL).box(0, f + WALL, z, w, .22, .22, '').box(0, top - .3, z, w, .22, .22, ''); for (let i = 0; i < k; i++) { const a = -w / 2 + w * i / k, c = -w / 2 + w * (i + 1) / k, up = i % 2 === 0; m.bar([a, f + WALL + (up ? .1 : 1.75), z], [c, f + WALL + (up ? 1.75 : .1), z], .08, .08, 4) }
    for (let i = 0; i <= n; i++) { const x = -w / 2 + b * i; m.box(x, f + WALL, z / 2, .22, .24, z, ''); m.bar([x, f + WALL - 1.6, .3], [x, f + WALL + .1, z], .07, .07, 4) }
  })
}
export function hall4(m: Mesher, ctx: Ctx, fine: boolean) {
  const { floor: f, low } = level(ctx, HALL4), H = 13.3; m.look({ tex: TEX.concrete, col: 0x9c9a94, rough: .9, age: .4 }).cap(HALL4, f + H - .7)
  edges(m, HALL4, (w, i) => { const a = HALL4[i], b = HALL4[(i + 1) % HALL4.length], nz = b[0] - a[0], nx = -(b[1] - a[1]), l = Math.hypot(nx, nz), lit = nz / l > .5 || nx / l > .6, x0 = -w / 2, x1 = w / 2
    m.look(ROSE); const wall = (y0: number, y1: number, p = x0, q = x1) => m.quad([p, y0, 0], [q, y0, 0], [q, y1, 0], [p, y1, 0]); if (!lit) { wall(low, f + H); return }
    wall(low, f + 7.4); wall(f + 12.5, f + H); wall(f + 7.4, f + 12.5, x0, x0 + 7); wall(f + 7.4, f + 12.5, x1 - 7, x1); m.glass(0x5f96a0, .55, .35, 11, { spandrel: .1 }); m.quad([x0 + 7, f + 7.4, -.12], [x1 - 7, f + 7.4, -.12], [x1 - 7, f + 12.5, -.12], [x0 + 7, f + 12.5, -.12], 0, 0, Math.round((w - 14) / 1.6), 3); if (!fine) return
    m.look({ ...ROSE, col: 0xb08a72 }).box(0, f + 7.36, .05, w - 13.6, .16, .3, 'n').box(0, f + 12.44, .05, w - 13.6, .16, .3, 'n'); if (w < 100) return
    for (const x of [-24, 24]) { m.look({ col: 0x1e2225, rough: .6 }).box(x, f, .05, 15, 3.9, .1, 'bn'); m.glass(0x66747a, .4, .7, 5, { rooms: 3 }); m.quad([x - 7.2, f + .05, .12], [x + 7.2, f + .05, .12], [x + 7.2, f + 3.7, .12], [x - 7.2, f + 3.7, .12], 0, 0, 10, 1); m.look(ROSE).box(x, f + 3.9, 1.3, 16.4, 1, 2.6, 'n'); for (const s of [-1, 1]) m.box(x + s * 7.9, f - .2, 1.3, .6, 4.1, 2.6, 'bn') } })
}
export function office(m: Mesher, ctx: Ctx, fine: boolean) {
  const { floor: f, low } = level(ctx, OFFICE), H = 14.2, F = 3.4; m.look({ tex: TEX.concrete, col: 0x9c9a94, rough: .9, age: .4 }).cap(OFFICE, f + H - .8)
  edges(m, OFFICE, (w, i) => { const a = OFFICE[i], b = OFFICE[(i + 1) % OFFICE.length], front = w > 45 && -(b[1] - a[1]) + (b[0] - a[0]) * 2.5 > 60; m.look(ROSE); m.quad([-w / 2, low, 0], [w / 2, low, 0], [w / 2, f + H, 0], [-w / 2, f + H, 0]); m.look({ ...ROSE, col: 0xa8856d }).box(0, f + H, -.15, w, .12, .4, 'b')
    if (front) { m.glass(0x4f6f78, .5, .5, 21, { spandrel: .15 }); m.quad([-w * .28, f + .1, .1], [w * .28, f + .1, .1], [w * .28, f + 11, .1], [-w * .28, f + 11, .1], 0, 0, Math.round(w * .56 / 1.7), 3); m.look({ col: 0x39454b, rough: .5, metal: .3 }).box(0, f + 4.2, 2.3, w * .42, .35, 4.6, ''); for (const x of [-w * .19, w * .19]) m.bar([x, f - .3, 4.2], [x, f + 4.2, 4.2], .14, .14, 8) }
    if (!fine) return; const n = Math.floor(w / 3.1); for (let k = 0; k < n; k++) for (let r = 0; r < 4; r++) { const x = -w / 2 + (k + .5) * w / n + (r % 2 ? .5 : -.35), y = f + 1.1 + r * F; if (Math.abs(x) > w / 2 - 1 || front && Math.abs(x) < w * .28 + 1 || (k * 7 + r * 5 + i) % 9 === 0) continue; m.look({ col: 0xcfc9bb, rough: .6 }).box(x, y - .05, .03, .95, 2, .08, 'n'); m.glass(0x35444c, .45, .5, k + r * 9 + i, { rooms: 0 }); m.quad([x - .4, y, .08], [x + .4, y, .08], [x + .4, y + 1.9, .08], [x - .4, y + 1.9, .08], 0, 0, 1, 1); m.look({ ...ROSE, col: 0xcba58a }).box(x, y + 1.98, .2, 1.15, .1, .42, 'n') } })
}
/** The leaning ribs of the academy: how far out their outer and inner edge lie at a height. */
const RIB: readonly (readonly [number, number, number])[] = [[-.8, -3.9, -6], [0, -3.4, -5.4], [4.9, -.4, -2.9], [5, -.1, -2.9], [6.3, .7, -2.6], [6.35, .3, -2.6], [9.8, 1.9, -2], [9.85, 2.3, -2], [11.2, 2.3, -2], [11.25, 1.9, -2], [12.9, 3.2, 2.9]], /** the same from afar */ PLAIN_RIB = [RIB[0], RIB[3], RIB[6], RIB[10]]
export function academy(m: Mesher, ctx: Ctx, fine: boolean) {
  const { floor: f, low } = level(ctx, ACADEMY), roof = grow(ACADEMY, -.6), ridge = grow(ACADEMY, -9.5), GREEN = { tex: TEX.ceramic_tile, col: 0x2f5b4c, rough: .35, age: .25 }, PLAIN = { tex: TEX.plaster_clean, col: 0xe9e7df, rough: .85, age: .35 }
  m.look(GREEN); slope(m, roof, f + 11.9, ridge, f + 16.6); m.look({ tex: TEX.concrete, col: 0xa3a199, rough: .9, age: .5 }).cap(ridge, f + 16.6)
  const inner = grow(ACADEMY, -4.5), first = grow(ACADEMY, -1.6), under = (p: readonly Point[], y: number) => { m.look({ ...PLAIN, col: 0xc9c5ba }).cap(p, y, false) }; m.look({ col: 0x34363a, rough: .9, age: .4 }); m.wall([...inner, inner[0]], low, f + 3.25); under(first, f + 3.2); under(ACADEMY, f + 6.5); m.look(PLAIN); m.wall([...first, first[0]], f + 3.2, f + 6.55)
  edges(m, ACADEMY, w => { const n = Math.round(w / 11), b = w / n, z1 = -1.6; m.look(CREAM); m.quad([-w / 2, f + 6.5, 0], [w / 2, f + 6.5, 0], [w / 2, f + 12, 0], [-w / 2, f + 12, 0])
    for (let i = 0; i < n; i++) { const x = -w / 2 + b * (i + .5); m.glass(0x2d3a40, .5, .4, i * 5 + 2); if (!fine) { m.quad([x - 3.6, f + 8, .05], [x + 2.6, f + 8, .05], [x + 2.6, f + 9.3, .05], [x - 3.6, f + 9.3, .05], 0, 0, 6, 1); m.look({ col: 0x2b6a4c, rough: .3 }); panel(m, x - .5, f + 10.1, .05, 6.2, 1.2); m.look({ col: 0x4a4f55, rough: .4 }); panel(m, x, f + 4.8, z1 + .05, 8, 1.1); continue }
      const strip = (x0: number, x1: number, y0: number, y1: number, z: number, k: number, tint: number) => { m.look({ ...CREAM, col: 0x8d8a83 }).box((x0 + x1) / 2, y0 - .08, z + .04, x1 - x0 + .16, y1 - y0 + .16, .08, 'n'); m.glass(tint, .5, .4, i * 5 + k); m.quad([x0, y0, z + .1], [x1, y0, z + .1], [x1, y1, z + .1], [x0, y1, z + .1], 0, 0, k, 1) }
      strip(x - 4, x + 4, f + 4.7, f + 5.95, z1, 8, 0x5a5f63); strip(x - 3.7, x + 2.5, f + 8, f + 9.35, 0, 6, 0x2d3a40); strip(x - 3.7, x + 2.5, f + 10.05, f + 11.3, 0, 5, 0x1f7a50); m.look({ ...CREAM, col: 0xd8c9ac }).box(x - .6, f + 9.42, .3, 6.8, .5, .6, 'n').box(x + 3.4, f + 7.7, .35, 1.5, 3.7, .7, 'n'); m.look({ col: 0x9ea4a8, metal: .5, rough: .4 }).box(x - .6, f + 11.4, .2, 6.6, .6, .5, 'n').box(x + 3.4, f + 11.4, .5, 1.7, .7, 1.1, 'n') }
    for (let i = 0; i <= n; i++) { const x = Math.max(-w / 2 + .5, Math.min(w / 2 - .5, -w / 2 + b * i)); m.look(CREAM); const rib = fine ? RIB : PLAIN_RIB; for (let k = 1; k < rib.length; k++) { const [y0, o0, i0] = rib[k - 1], [y1, o1, i1] = rib[k], p: V3[] = [[x, f + y0, o0], [x, f + y0, i0], [x, f + y1, i1], [x, f + y1, o1]], at = (q: V3, d: number): V3 => [q[0] + d * .5, q[1], q[2]]; if (y1 - y0 > .1) { m.quad(at(p[0], 1), at(p[1], 1), at(p[2], 1), at(p[3], 1)); m.quad(at(p[1], -1), at(p[0], -1), at(p[3], -1), at(p[2], -1)) } m.quad(at(p[0], -1), at(p[0], 1), at(p[3], 1), at(p[3], -1)); if (fine && y1 > 11.3) m.quad(at(p[1], 1), at(p[1], -1), at(p[2], -1), at(p[2], 1)) } } })
}
