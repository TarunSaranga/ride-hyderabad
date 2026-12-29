// The railway through Chandanagar and its station: two tracks on a bank up to 4 m high, two platforms with short roofs, a foot bridge (its deck is baked with the roads).
// What is known and what is a guess: docs/research/landmarks/chandanagar-rail.json
import type { Landmark } from '../index.ts'
import type { Mesher, V3 } from '../../core/mesh.ts'
import { TEX } from '../../core/texindex.ts'
import type { Ctx } from '../../core/types.ts'
import type { Solids } from '../../core/solids.ts'
import { word } from '../metro-stations/boards.ts'
import { railway, steel, type Line, type Row } from '../rail.ts'
import line from './line.json' with { type: 'json' }
import names from './words.json' with { type: 'json' }
import { AT, BOARDS, LAMPS, ROOFS, at as spot } from './site.ts'

type Word = Parameters<typeof word>[1]
const NAMES = names as unknown as Record<'te' | 'hi' | 'en' | 'ur', Word>
const R = railway(line as unknown as Line, 'chandanagar-tracks', 'Railway at Chandanagar')
const P = line.platforms as unknown as Row[][]
const paint = (col: number, rough = .5) => ({ col, rough, age: .4 })
/** A row runs from the edge at the tracks to the back; south of the tracks the back lies to the right. */
const south = P.map(p => p[0][3] > p[0][1])

function slabs(m: Mesher, ctx: Ctx) {
  P.forEach((rows, k) => { const s = south[k], F = (r: Row, w: number, down = 0): V3 => { const l = Math.hypot(r[2] - r[0], r[3] - r[1]), f = w < 0 ? 1 : Math.min(1, w / l); return [r[0] + (r[2] - r[0]) * f, r[4] - down, r[1] + (r[3] - r[1]) * f] }
    const up = (a: Row, b: Row, w0: number, w1: number) => { const u = Math.hypot(b[0] - a[0], b[1] - a[1]), t = w1 < 0 ? 8 : w1; if (s) m.quad(F(a, w0), F(a, w1), F(b, w1), F(b, w0), w0, 0, t, u); else m.quad(F(b, w0), F(b, w1), F(a, w1), F(a, w0), w0, 0, t, u) }
    for (let i = 1; i < rows.length; i++) { const a = rows[i - 1], b = rows[i]
      // White and yellow edge, a tactile strip behind it, grey paving, as at Hafizpet.
      m.look({ tex: TEX.concrete, col: 0xd8cfa6, rough: .9, age: .6 }); up(a, b, 0, .45); m.look({ tex: TEX.footpath_tile, col: 0xa7a29a, rough: .92, age: .65 }); up(a, b, .45, .9); up(a, b, 1.2, -1); m.look({ tex: TEX.tactile_yellow, rough: .9, age: .6 }); up(a, b, .9, 1.2)
      m.look({ tex: TEX.concrete, col: 0x9c968b, rough: .9, age: .8 }); const low = (r: Row): V3 => { const q = F(r, -1); return [q[0], Math.min(q[1] - .3, ctx.ground.base(q[0], q[2]) - .4), q[2]] }
      const face = (p: V3, q: V3, u: V3, v: V3, out: boolean) => out ? m.quad(p, q, u, v) : m.quad(q, p, v, u)
      face(F(b, 0, 1.4), F(a, 0, 1.4), F(a, 0), F(b, 0), s); face(low(a), low(b), F(b, -1), F(a, -1), s) }
    for (const [r, first] of [[rows[0], true], [rows[rows.length - 1], false]] as const) { const q = F(r, -1), g = ctx.ground.base(q[0], q[2]) - .4, a: V3 = [r[0], r[4] - 1.4, r[1]], b: V3 = [q[0], Math.min(g, r[4] - 1.4), q[2]]; if (first === s) m.quad(a, b, q, F(r, 0)); else m.quad(b, a, F(r, 0), q) } })
}
/** guess: grey sheet on two rows of posts, 3.9 m over the floor. Where the roofs stand shows in the height map of 2023. */
function roofs(m: Mesher, far: boolean) {
  for (const o of ROOFS) { const n = Math.round(o.long / (far ? 28 : 7)); for (let i = 0; i < n; i++) { const a = spot(o.k, o.from + o.long * i / n), b = spot(o.k, o.from + o.long * (i + 1) / n), C = (r: typeof a, w: number, h: number): V3 => [r.x + r.dx * w, r.y + h, r.z + r.dz * w], mid = o.w / 2 + 1.1, q = (h: number, side: 0 | 1, flip: boolean) => { const p: V3[] = side ? [C(a, mid, h + .55), C(a, o.w + 1.4, h), C(b, o.w + 1.4, h), C(b, mid, h + .55)] : [C(a, .9, h), C(a, mid, h + .55), C(b, mid, h + .55), C(b, .9, h)]; if (south[o.k] === flip) p.reverse(); m.quad(p[0], p[1], p[2], p[3]) }
      m.look({ tex: TEX.corrugated, col: 0x9a9e9d, rough: .6, metal: .3, age: .6 }); q(3.9, 0, false); q(3.9, 1, false); m.look({ tex: TEX.corrugated, col: 0x7e8180, rough: .7, age: .5 }); q(3.86, 0, true); q(3.86, 1, true); if (far) continue
      m.look(paint(0x66747d)); for (const w of [2.1, o.w + .3]) { m.bar(C(a, w, 0), C(a, w, 4.1), .07, .07, 7); if (i === n - 1) m.bar(C(b, w, 0), C(b, w, 4.1), .07, .07, 7) } m.bar(C(a, 1, 3.85), C(a, o.w + 1.3, 3.85), .05, .05, 5)
      if (i % 2 === 0) { const c = C(a, mid, 0), e = C(b, mid, 0), x = (c[0] + e[0]) / 2, z = (c[2] + e[2]) / 2; m.look({ tex: TEX.granite_clad, col: 0x6f6a66, rough: .45, age: .4 }); m.push().move(x, c[1], z).turn(a.turn); m.box(0, .4, 0, 1.8, .07, .5, ''); for (const d of [-.65, .65]) m.box(d, 0, 0, .14, .4, .44); m.pop() } } }
}
/** Yellow boards of the Indian railways at the ends of the platforms, across the tracks. */
function boards(m: Mesher, text: boolean) {
  for (const b of BOARDS) { const p = spot(b.k, b.s); for (const d of [-1, 1]) { m.push().move(p.x + p.dx * 4.2, p.y, p.z + p.dz * 4.2).turn(p.turn + d * 90)
    if (!text) { if (d > 0) { m.look(paint(0x2b2b2b, .3)); for (const x of [-1.6, 1.6]) m.box(x, 0, 0, .12, 3.7, .1) } m.look({ col: 0xf0c313, rough: .5, age: .35 }).box(0, 1.3, .035, 3.9, 2.6, .05, 'n') }
    else { m.look({ col: 0x17171a, rough: .6, age: .2 }); for (const [k, y] of [['te', 3.42], ['hi', 2.88], ['en', 2.34], ['ur', 1.72]] as const) { const w = NAMES[k], em = Math.min(.5, 3.4 / w.w * 1000), s = em / 1000; word(m, w, -w.w * s / 2, y - w.h * s / 2 + w.b * s, .07, em, 0, 'front') } }
    m.pop() } }
}
function lampPosts(m: Mesher) { for (const l of LAMPS) { const p = spot(l.k, l.s), w = 5.4, x = p.x + p.dx * w, z = p.z + p.dz * w; m.look(steel).bar([x, p.y, z], [x, p.y + 6, z], .07, .045, 8); for (const d of [-1, 1]) { const [ex, ez] = [x + p.dx * d * 1.1, z + p.dz * d * 1.1]; m.look(steel).bar([x, p.y + 5.9, z], [ex, p.y + 6.15, ez], .03, .03, 5); m.look({ col: 0xe9edf0, rough: .5, glow: .9 }).box(ex, p.y + 6.08, ez, .5, .06, .2, '') } } }
const station: Landmark = {
  id: 'chandanagar-station', name: 'Chandanagar railway station', at: AT, r: 165, reach: 260, closeReach: 60,
  far: R.world(AT, (m, ctx) => { slabs(m, ctx); roofs(m, true); boards(m, false) }), near: R.world(AT, (m, ctx) => slabs(m, ctx)), parts: [R.world(AT, m => roofs(m, false)), R.world(AT, m => { boards(m, false); boards(m, true); lampPosts(m) })],
  solids: (s: Solids, ctx) => { P.forEach(rows => { for (let i = 1; i < rows.length; i++) { const a = rows[i - 1], b = rows[i]; s.addWall(a[0], a[1], b[0], b[1], a[4] - 1.6, a[4]); s.addWall(a[2], a[3], b[2], b[3], Math.min(a[4] - .4, ctx.ground.base(a[2], a[3]) - .5), a[4]) } for (const r of [rows[0], rows[rows.length - 1]]) s.addWall(r[0], r[1], r[2], r[3], r[4] - 2.5, r[4]) })
    for (const l of LAMPS) { const p = spot(l.k, l.s); s.addCircle(p.x + p.dx * 5.4, p.z + p.dz * 5.4, .1, p.y, p.y + 6) } },
}
export const each: Landmark[] = [station, ...R.each]
