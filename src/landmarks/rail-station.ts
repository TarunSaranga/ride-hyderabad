// A plain station on a railway made with rail.ts, for any section: platforms, short roofs of sheet, yellow name boards, lamps, a foot bridge with stairs. What a station has comes from its site.ts.
// First made for Chandanagar. guess, everywhere: colours, posts and slopes; the photos known so far show no such halt from near by.
import type { Landmark } from './index.ts'
import type { Look, Mesher, V3 } from '../core/mesh.ts'
import { TEX } from '../core/texindex.ts'
import type { Ctx } from '../core/types.ts'
import type { Solids } from '../core/solids.ts'
import { word } from './metro-stations/boards.ts'
import { steel, world, type Row } from './rail.ts'
import type { Bridge, Site } from './rail-site.ts'

type Word = Parameters<typeof word>[1]
export type Names = Record<'te' | 'hi' | 'en' | 'ur', Word>
const paint = (col: number, rough = .5) => ({ col, rough, age: .4 }), grey = { tex: TEX.concrete, col: 0xa19c92, rough: .9, age: .7 }, sheet = { tex: TEX.corrugated, col: 0x8d9a9e, rough: .6, metal: .3, age: .55 }
function slabs(S: Site, m: Mesher, ctx: Ctx, far = false) {
  S.P.forEach((all, k) => { const rows = far ? all.filter((_, i) => i % 8 === 0 || i === all.length - 1) : all, s = S.south[k], F = (r: Row, w: number, down = 0): V3 => { const l = Math.hypot(r[2] - r[0], r[3] - r[1]), f = w < 0 ? 1 : Math.min(1, w / l); return [r[0] + (r[2] - r[0]) * f, r[4] - down, r[1] + (r[3] - r[1]) * f] }
    const up = (a: Row, b: Row, w0: number, w1: number) => { const u = Math.hypot(b[0] - a[0], b[1] - a[1]), t = w1 < 0 ? 8 : w1; if (s) m.quad(F(a, w0), F(a, w1), F(b, w1), F(b, w0), w0, 0, t, u); else m.quad(F(b, w0), F(b, w1), F(a, w1), F(a, w0), w0, 0, t, u) }
    for (let i = 1; i < rows.length; i++) { const a = rows[i - 1], b = rows[i]
      // White and yellow edge, a tactile strip behind it, grey paving, as at Hafizpet.
      if (far) { m.look({ tex: TEX.footpath_tile, col: 0xa7a29a, rough: .92, age: .65 }); up(a, b, 0, -1) }
      else { m.look({ tex: TEX.concrete, col: 0xd8cfa6, rough: .9, age: .6 }); up(a, b, 0, .45); m.look({ tex: TEX.footpath_tile, col: 0xa7a29a, rough: .92, age: .65 }); up(a, b, .45, .9); up(a, b, 1.2, -1); m.look({ tex: TEX.tactile_yellow, rough: .9, age: .6 }); up(a, b, .9, 1.2) }
      m.look({ tex: TEX.concrete, col: 0x9c968b, rough: .9, age: .8 }); const low = (r: Row): V3 => { const q = F(r, -1); return [q[0], Math.min(q[1] - .3, ctx.ground.base(q[0], q[2]) - .4), q[2]] }
      const face = (p: V3, q: V3, u: V3, v: V3, out: boolean) => out ? m.quad(p, q, u, v) : m.quad(q, p, v, u)
      face(F(b, 0, 1.4), F(a, 0, 1.4), F(a, 0), F(b, 0), s); face(low(a), low(b), F(b, -1), F(a, -1), s) }
    for (const [r, first] of [[rows[0], true], [rows[rows.length - 1], false]] as const) { const q = F(r, -1), g = ctx.ground.base(q[0], q[2]) - .4, a: V3 = [r[0], r[4] - 1.4, r[1]], b: V3 = [q[0], Math.min(g, r[4] - 1.4), q[2]]; if (first === s) m.quad(a, b, q, F(r, 0)); else m.quad(b, a, F(r, 0), q) } })
}
/** Two wings that rise from a gutter in the middle, light blue bands of sheet along the eaves, dark below with tubes of light: Lingampally, Mapillary 1159964091083244, 7 February 2021. guess: 4.2 m to the gutter, .7 m of rise. */
function wings(S: Site, o: Site['roofs'][number], mid: number, m: Mesher, far: boolean) {
  const n = Math.max(1, Math.round(o.long / (far ? 42 : 7))), top: Look = { tex: TEX.corrugated, col: 0x7fa3b4, rough: .55, metal: .3, age: .45 }, band: Look = { tex: TEX.corrugated, col: 0x8fcbe2, rough: .5, metal: .15, age: .3 }, dark: Look = { tex: TEX.corrugated, col: 0x545c60, rough: .8, age: .5 }
  for (let i = 0; i < n; i++) { const a = S.at(o.k, o.from + o.long * i / n), b = S.at(o.k, o.from + o.long * (i + 1) / n), C = (r: typeof a, w: number, h: number): V3 => [r.x + r.dx * w, r.y + h, r.z + r.dz * w], q = (p: V3, r: V3, u: V3, v: V3, flip: boolean) => flip ? m.quad(v, u, r, p) : m.quad(p, r, u, v), s = S.south[o.k]
    for (const d of [-1, 1]) { const e = mid + d * o.w / 2, F = (d > 0) === s
      m.look(top); q(C(a, mid, 4.24), C(a, e, 4.94), C(b, e, 4.94), C(b, mid, 4.24), !F); m.look(dark); q(C(a, mid, 4.18), C(a, e, 4.86), C(b, e, 4.86), C(b, mid, 4.18), F)
      m.look(band); q(C(a, e, 4.35), C(b, e, 4.35), C(b, e, 5.1), C(a, e, 5.1), F); q(C(a, e - d * .03, 4.35), C(b, e - d * .03, 4.35), C(b, e - d * .03, 5.1), C(a, e - d * .03, 5.1), !F)
      for (const [r, f] of [[a, i === 0], [b, i === n - 1]] as const) if (f) for (const k of [true, false]) q(C(r, mid, 3.7), C(r, e, 4.35), C(r, e, 5.1), C(r, mid, 4.45), k) }
    if (far) continue
    for (const r of i === n - 1 ? [a, b] : [a]) { m.look(paint(0x7f959e)).bar(C(r, mid, 0), C(r, mid, 4.2), .11, .11, 8); for (const d of [-1, 1]) m.bar(C(r, mid, 3.5), C(r, mid + d * o.w * .42, 4.72), .045, .045, 5) }
    m.look({ col: 0xeef2f4, rough: .4, glow: .7 }); for (const d of [-1, 1]) { const p = C(a, mid + d * 1.7, 4.3), r = C(b, mid + d * 1.7, 4.3), f = (t: number): V3 => [p[0] + (r[0] - p[0]) * t, p[1], p[2] + (r[2] - p[2]) * t]; m.bar(f(.4), f(.6), .03, .03, 5) }
    if (i % 2 === 0) { const c = C(a, mid, 0), e = C(b, mid, 0); m.look({ tex: TEX.granite_clad, col: 0x8a5a50, rough: .5, age: .4 }); m.push().move((c[0] + e[0]) / 2, c[1], (c[2] + e[2]) / 2).turn(a.turn); m.box(0, .4, 0, 1.8, .07, .9, ''); m.box(0, .47, 0, 1.8, .4, .06, 'b'); for (const x of [-.65, .65]) m.box(x, 0, 0, .14, .4, .7); m.pop() } }
}
/** guess: grey sheet on two rows of posts, 3.9 m over the floor. Where the roofs stand shows in the height map of 2023. */
function roofs(S: Site, m: Mesher, far: boolean) {
  for (const o of S.roofs) { if (o.wings) { wings(S, o, o.wings, m, far); continue } const n = Math.round(o.long / (far ? 56 : 7)); for (let i = 0; i < n; i++) { const a = S.at(o.k, o.from + o.long * i / n), b = S.at(o.k, o.from + o.long * (i + 1) / n), C = (r: typeof a, w: number, h: number): V3 => [r.x + r.dx * w, r.y + h, r.z + r.dz * w], mid = o.w / 2 + 1.1, q = (h: number, side: 0 | 1, flip: boolean) => { const p: V3[] = side ? [C(a, mid, h + .55), C(a, o.w + 1.4, h), C(b, o.w + 1.4, h), C(b, mid, h + .55)] : [C(a, .9, h), C(a, mid, h + .55), C(b, mid, h + .55), C(b, .9, h)]; if (S.south[o.k] === flip) p.reverse(); m.quad(p[0], p[1], p[2], p[3]) }
      m.look({ tex: TEX.corrugated, col: o.col ?? 0x9a9e9d, rough: .6, metal: .3, age: .6 }); q(3.9, 0, false); q(3.9, 1, false); m.look({ tex: TEX.corrugated, col: 0x7e8180, rough: .7, age: .5 }); q(3.86, 0, true); q(3.86, 1, true); if (far) continue
      m.look(paint(0x66747d)); for (const w of [2.1, o.w + .3]) { m.bar(C(a, w, 0), C(a, w, 4.1), .07, .07, 7); if (i === n - 1) m.bar(C(b, w, 0), C(b, w, 4.1), .07, .07, 7) } m.bar(C(a, 1, 3.85), C(a, o.w + 1.3, 3.85), .05, .05, 5)
      if (i % 2 === 0) { const c = C(a, mid, 0), e = C(b, mid, 0), x = (c[0] + e[0]) / 2, z = (c[2] + e[2]) / 2; m.look({ tex: TEX.granite_clad, col: 0x6f6a66, rough: .45, age: .4 }); m.push().move(x, c[1], z).turn(a.turn); m.box(0, .4, 0, 1.8, .07, .5, ''); for (const d of [-.65, .65]) m.box(d, 0, 0, .14, .4, .44); m.pop() } } }
}
/** Yellow boards of the Indian railways at the ends of the platforms, across the tracks. */
function boards(S: Site, NAMES: Names, m: Mesher, text: boolean, far = false) {
  for (const b of S.boards) { const p = S.at(b.k, b.s); for (const d of [-1, 1]) { m.push().move(p.x + p.dx * 4.2, p.y, p.z + p.dz * 4.2).turn(p.turn + d * 90)
    if (!text) { if (d > 0 && !far) { m.look(paint(0x2b2b2b, .3)); for (const x of [-1.6, 1.6]) m.box(x, 0, 0, .12, 3.7, .1) } m.look({ col: 0xf0c313, rough: .5, age: .35 }).box(0, 1.3, .035, 3.9, 2.6, .05, 'n') }
    else { m.look({ col: 0x17171a, rough: .6, age: .2 }); for (const [k, y] of [['te', 3.42], ['hi', 2.88], ['en', 2.34], ['ur', 1.72]] as const) { const w = NAMES[k], em = Math.min(.5, 3.4 / w.w * 1000), s = em / 1000; word(m, w, -w.w * s / 2, y - w.h * s / 2 + w.b * s, .07, em, 0, 'front') } }
    m.pop() } }
}
function lampPosts(S: Site, m: Mesher) { for (const l of S.lamps) { const p = S.at(l.k, l.s), w = 5.4, x = p.x + p.dx * w, z = p.z + p.dz * w; m.look(steel).bar([x, p.y, z], [x, p.y + 6, z], .07, .045, 8); for (const d of [-1, 1]) { const [ex, ez] = [x + p.dx * d * 1.1, z + p.dz * d * 1.1]; m.look(steel).bar([x, p.y + 5.9, z], [ex, p.y + 6.15, ez], .03, .03, 5); m.look({ col: 0xe9edf0, rough: .5, glow: .9 }).box(ex, p.y + 6.08, ez, .5, .06, .2, '') } } }
/** Where the stairs of a foot bridge begin, in their order along the bridge: outside, platform, platform, outside. `t`: metres along the bridge, `drop`: down to the foot, `ramp`: a slope without steps. */
interface Landing { x: number; z: number; turn: number; t: number; drop: number; dir: number; run: number; ramp: boolean }
function landings(S: Site, B: Bridge): Landing[] {
  const [p, q] = B.ends.map(e => { const p = S.at(e.k, e.s), foot = S.at(e.k, e.s + B.dir * B.run); return { x: p.x + p.dx * e.w, z: p.z + p.dz * e.w, turn: p.turn, drop: B.y - foot.y, dir: B.dir as number, run: B.run, ramp: false } }), l = Math.hypot(q.x - p.x, q.z - p.z), u = [(q.x - p.x) / l, (q.z - p.z) / l], [a, b] = B.out ?? [], w = a ? a.w : 0
  return [...a ? [{ ...p, ...a, x: p.x - u[0] * a.w, z: p.z - u[1] * a.w, t: 0, ramp: true }] : [], { ...p, t: w }, { ...q, t: w + l }, ...b ? [{ ...q, ...b, x: q.x + u[0] * b.w, z: q.z + u[1] * b.w, t: w + l + b.w, ramp: true }] : []]
}
/** Foot bridge from platform to platform, and on to the streets beside the railway where `out` says so: slab on concrete frames, sheet as high as one's chest on both sides because of the wires below, straight stairs along the platforms. */
function footBridge(S: Site, B: Bridge, m: Mesher, far: boolean) {
  const E = landings(S, B), h = B.wide / 2, Z = E[E.length - 1], turn = Math.atan2(Z.z - E[0].z, Z.x - E[0].x) * 180 / Math.PI, L = Z.t
  m.push().move(E[0].x, B.y, E[0].z).turn(turn); m.look(grey).box(L / 2, -.3, 0, L + B.wide, .3, B.wide); for (const z of [-h + .15, h - .15]) m.box(L / 2, -.75, z, L + B.wide, .45, .3, 't')
  for (let i = 1; i < E.length; i++) if (E[i].t - E[i - 1].t > 24) { const e = E[i].ramp ? E[i] : E[i - 1]; m.box((E[i].t + E[i - 1].t) / 2, -e.drop - .3, 0, .5, e.drop - .4, B.wide - .5, 't') }
  m.look(sheet); for (const z of [-h, h]) { let u = -h; const wall = (a: number, b: number) => { if (b - a < .05) return; m.box((a + b) / 2, 0, z, b - a, 1.35, .04, far ? 'ewtb' : 'b'); if (!far) m.look(steel).bar([a, 1.38, z], [b, 1.38, z], .035, .035, 5).look(sheet) }; for (const e of E) if ((S.south[B.ends[0].k] ? 1 : -1) * e.dir * z > 0) { wall(u, e.t - h); u = e.t + h } wall(u, L + h) } for (const x of [-h, L + h]) m.box(x, 0, 0, .04, 1.35, B.wide, far ? 'nstb' : 'b'); m.pop()
  for (const e of E) { const n = Math.round(e.drop / .165), a = B.wide / 2, len = e.run - a, d = e.dir, X = (t: number) => d * (a + len * t), Y = (t: number) => -e.drop * t
    m.push().move(e.x, B.y, e.z).turn(e.turn); m.look(grey); for (const x of [-h + .25, h - .25]) for (const z of [-h + .25, h - .25]) if (!far || x * z > 0) m.box(x, -e.drop - .3, z, .4, e.drop - .4, .4, 't')
    m.look({ ...grey, col: 0x8f8b83 }); if (!far && !e.ramp) for (let i = 0; i < n; i++) { const x0 = X(i / n), x1 = X((i + 1) / n), y = Y((i + 1) / n), lo = Math.min(x0, x1), hi = Math.max(x0, x1); m.quad([lo, y, h - .1], [hi, y, h - .1], [hi, y, -h + .1], [lo, y, -h + .1]); if (d > 0) m.quad([x0, y, h - .1], [x0, y, -h + .1], [x0, y + e.drop / n, -h + .1], [x0, y + e.drop / n, h - .1]); else m.quad([x0, y, -h + .1], [x0, y, h - .1], [x0, y + e.drop / n, h - .1], [x0, y + e.drop / n, -h + .1]) }
    // cheeks and underside
    const P = (t: number, o: number, z: number): V3 => [X(t), Math.max(-e.drop - .3, Y(t) + o), z], q = (p: V3, r: V3, u: V3, v: V3, flip: boolean) => flip ? m.quad(r, p, v, u) : m.quad(p, r, u, v)
    m.look(grey); for (const z of [-h, h]) for (const [o, w] of [[z, Math.sign(z)], [z - Math.sign(z) * .1, -Math.sign(z)]]) q(P(0, -.45, o), P(1, -.45, o), P(1, .2, o), P(0, .2, o), w * d < 0); if (!far) for (const z of [-h, h - .1]) q(P(0, .2, z + .1), P(1, .2, z + .1), P(1, .2, z), P(0, .2, z), d < 0); q(P(0, -.45, -h), P(1, -.45, -h), P(1, -.45, h), P(0, -.45, h), d < 0); if (far || e.ramp) q(P(0, 0, h), P(1, 0, h), P(1, 0, -h), P(0, 0, -h), d < 0)
    for (const t of e.ramp && !far ? [.2, .4, .6, .8] : [.45]) m.box(X(t), -e.drop - .3, 0, .4, e.drop * (1 - t) - .15, B.wide - .5, 't')
    if (!far) { const n = e.ramp ? Math.round(e.run / 2.4) : 8; m.look(steel); for (const z of [-h + .05, h - .05]) { for (const o of [.65, 1.1]) m.bar(P(0, o, z), P(1, o, z), .025, .025, 5); for (let i = 0; i <= n; i++) m.bar(P(i / n, .15, z), P(i / n, 1.1, z), .022, .022, 4) } }
    m.pop() }
}
/** The whole station as one landmark that stands at `at`. */
export function railStation(id: string, name: string, S: Site, names: unknown, r = 165): Landmark {
  const N = names as Names, A = S.place, B = S.bridge
  return {
    id, name, at: A, r, reach: 260, closeReach: 60,
    far: world(A, (m, ctx) => { slabs(S, m, ctx, true); roofs(S, m, true); boards(S, N, m, false, true); if (B) footBridge(S, B, m, true) }), near: world(A, (m, ctx) => slabs(S, m, ctx)), parts: [world(A, m => { roofs(S, m, false); if (B) footBridge(S, B, m, false) }), world(A, m => { boards(S, N, m, false); boards(S, N, m, true); lampPosts(S, m) })],
    solids: (s: Solids, ctx) => { S.P.forEach(rows => { for (let i = 1; i < rows.length; i++) { const a = rows[i - 1], b = rows[i]; s.addWall(a[0], a[1], b[0], b[1], a[4] - 1.6, a[4]); s.addWall(a[2], a[3], b[2], b[3], Math.min(a[4] - .4, ctx.ground.base(a[2], a[3]) - .5), a[4]) } for (const r of [rows[0], rows[rows.length - 1]]) s.addWall(r[0], r[1], r[2], r[3], r[4] - 2.5, r[4]) })
      for (const l of S.lamps) { const p = S.at(l.k, l.s); s.addCircle(p.x + p.dx * 5.4, p.z + p.dz * 5.4, .1, p.y, p.y + 6) }
      if (B) for (const e of landings(S, B)) { const y = B.y - e.drop, c = Math.cos(e.turn * Math.PI / 180), n = Math.sin(e.turn * Math.PI / 180), h = B.wide / 2, W = (x: number, z: number) => [e.x + x * c - z * n, e.z + x * n + z * c] as const, t0 = e.run * (2.4 / e.drop), P = [W(e.dir * (e.run - t0), -h), W(e.dir * e.run, -h), W(e.dir * e.run, h), W(e.dir * (e.run - t0), h)]; for (let j = 0; j < 4; j++) s.addWall(...P[j], ...P[(j + 1) % 4], y - .3, y + 2.6); for (const x of [-h + .25, h - .25]) for (const z of [-h + .25, h - .25]) s.addCircle(...W(x, z), .25, y, B.y) } },
  }
}
