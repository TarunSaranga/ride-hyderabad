// WaveRock, the office park at Nanakramguda by Pei Cobb Freed & Partners: a long block of glass in the east and a chain of three stone ones in the west, joined by lower blocks of glass with plants on their
// roofs. The waves of the architects' drawings were not built: photographs show straight walls all round. What is known and what is a guess: docs/research/landmarks/waverock.json
import type { Landmark } from '../index.ts'
import type { Look, Mesher, V3 } from '../../core/mesh.ts'
import { TEX } from '../../core/texindex.ts'
import type { Ctx } from '../../core/types.ts'
import type { Solids } from '../../core/solids.ts'
import { words, wordsWidth } from '../../build/letters.ts'
import { world } from '../rail.ts'

type P = [number, number]
/** `p`: corners, outside to the right of the way round; the walls are north end, west (or the other way round), south end, east; `bay`: walls with a bay of glass that stands out in the middle. */
interface Block { id: string; p: P[]; h: number; floors: number; foot: number; blank?: number; bays?: number[]; names?: boolean; dome?: boolean }
const ONE: Block = { id: 'Tower 1', p: [[-3661.9, 2092.9], [-3687.7, 2078.2], [-3815.7, 2208.4], [-3799.9, 2221]], h: 54.2, floors: 13, foot: 3 }
const STONE: Block[] = [      // north end, west wall, south end, wall to the garden
  { id: 'Tower 2.1', p: [[-3862.6, 2210.4], [-3893.3, 2192], [-3940.1, 2270.4], [-3909, 2288.5]], h: 86.5, floors: 19, foot: 3, blank: 1, bays: [0], names: true, dome: true },
  { id: 'Tower 2.2', p: [[-3805.6, 2118.9], [-3836.9, 2100.8], [-3879.9, 2172.7], [-3849.2, 2191.1]], h: 53.3, floors: 12, foot: 2, blank: 1, bays: [0, 2] },
  { id: 'Tower 2.3', p: [[-3746.6, 2031.7], [-3780.5, 2011.2], [-3823.4, 2081.3], [-3792.1, 2100.6]], h: 50.5, floors: 12, foot: 2, blank: 1, bays: [2] },
]
/** Blocks of glass between the stone ones, five metres behind their long walls. */
const LINKS: { p: P[]; h: number }[] = [[STONE[1], STONE[0]], [STONE[2], STONE[1]]].map(([n, s]) => { const a = n.p[2], b = s.p[1], c = s.p[0], d = n.p[3], t = 5 / Math.hypot(d[0] - a[0], d[1] - a[1]), k = (p: P, q: P): P => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]; return { p: [k(a, d), k(b, c), k(c, b), k(d, a)], h: 41 } })
/** On the wall towards Honeywell; three marks that cannot be told in plain letters are left out. */
const NAMES: [string, number, number][] = [['WAVEROCK', 3.6, 0xf3f3ef], ['DBS', 2.4, 0xb8242a], ['birlasoft', 1.7, 0xb8242a], ['PERSISTENT', 2.2, 0xd0662d], ['Gap Inc.', 2.6, 0xf0f0ea], ['CORTEVA', 2.1, 0x2f62a6], ['AVEVA', 2.1, 0x3b78bd], ['DUPONT', 1.7, 0xb8242a], ['SS&C', 1.9, 0x2f86c4]]

const stone: Look = { tex: TEX.granite_clad, col: 0x96948d, rough: .72, age: .4 }, metal: Look = { col: 0xc9cbca, rough: .42, metal: .45, age: .35 }, ends: Look = { tex: TEX.acp_panel, col: 0xa3a29b, rough: .5, metal: .2, age: .35 }, frit: Look = { tex: TEX.acp_panel, col: 0x76837f, rough: .28, metal: .25, age: .2 }, bar: Look = { col: 0xb9c1c2, rough: .4, metal: .5, age: .2 }, slab: Look = { tex: TEX.concrete, col: 0x9d9b95, rough: .9, age: .55 }, leaf: Look = { col: 0x55703a, rough: .95 }, rubble: Look = { tex: TEX.stone_rubble, col: 0xd8c4b0, rough: .95, age: .5 }
const BLUE = 0x2b5475, SKY = 0x4a72a8, BACK = .3, PITCH = 2.95, WIDE = 1.25
interface Edge { a: P; u: P; n: P; l: number; y: number }
/** A place on a wall: metres along it, metres in front of it, height. */
const at = (e: Edge, s: number, o: number, y: number): V3 => [e.a[0] + e.u[0] * s + e.n[0] * o, y, e.a[1] + e.u[1] * s + e.n[1] * o]
const edge = (p: P[], i: number, y: number): Edge => { const a = p[i], c = p[(i + 1) % p.length], l = Math.hypot(c[0] - a[0], c[1] - a[1]), u: P = [(c[0] - a[0]) / l, (c[1] - a[1]) / l]; return { a, u, n: [-u[1], u[0]], l, y } }
const low = (ctx: Ctx, p: P[]) => Math.min(...p.map(q => ctx.ground.base(q[0], q[1])))
const front = (m: Mesher, e: Edge, s0: number, s1: number, o: number, y0: number, y1: number, u1 = NaN, v1 = NaN) => m.quad(at(e, s0, o, y0), at(e, s1, o, y0), at(e, s1, o, y1), at(e, s0, o, y1), 0, 0, u1, v1)
const ledge = (m: Mesher, e: Edge, s0: number, s1: number, o0: number, o1: number, y: number, up: boolean) => up ? m.quad(at(e, s0, o1, y), at(e, s1, o1, y), at(e, s1, o0, y), at(e, s0, o0, y)) : m.quad(at(e, s0, o0, y), at(e, s1, o0, y), at(e, s1, o1, y), at(e, s0, o1, y))
const cheek = (m: Mesher, e: Edge, s: number, o0: number, o1: number, y0: number, y1: number, right: boolean) => right ? m.quad(at(e, s, o1, y0), at(e, s, o0, y0), at(e, s, o0, y1), at(e, s, o1, y1)) : m.quad(at(e, s, o0, y0), at(e, s, o1, y0), at(e, s, o1, y1), at(e, s, o0, y1))
const text = (m: Mesher, e: Edge, t: string, s: number, y: number, h: number, col: number, o = .1) => { const c = at(e, s, o, 0); m.push().move(c[0], 0, c[2]).turn(Math.atan2(e.n[0], -e.n[1]) * 180 / Math.PI + 180).look({ col, rough: .5, glow: .35 }); words(m, t, 0, y, 0, h, { mid: true, d: .15 }); m.pop() }

/** Stone with upright windows, each two storeys high with a dark strip at the floor between; a band of stone after every second storey. */
function stoneWall(m: Mesher, b: Block, e: Edge, from: number, to: number, seed: number, near: boolean) {
  const fh = b.h / b.floors, top = e.y + b.h - 1.5, y0 = e.y + b.foot * fh, n = Math.max(1, Math.round((to - from) / PITCH)), w = (to - from) / n, r = (w - WIDE) / 2, groups = Math.round((b.floors - b.foot) / 2), gh = (top - y0) / groups
  m.glass(BLUE, .5, .42, seed, { spandrel: .24, joints: 0 }); front(m, e, from, to, -BACK, y0, top, n, groups * 2); m.look(stone)
  if (near) for (let i = 0; i <= n; i++) { const c = from + i * w, a = Math.max(from, c - r), z = Math.min(to, c + r); front(m, e, a, z, 0, y0, top); if (i) cheek(m, e, a, -BACK, 0, y0, top, false); if (i < n) cheek(m, e, z, -BACK, 0, y0, top, true) }
  else for (let i = 0; i <= n; i += 2) front(m, e, Math.max(from, from + i * w - r * 2), Math.min(to, from + i * w + r * 2), 0, y0, top)
  for (let k = near ? 0 : groups; k <= groups; k++) { const y = y0 + k * gh, lo = k ? y - .45 : y - .1, hi = k < groups ? y + .45 : e.y + b.h; front(m, e, from, to, .02, lo, hi); if (near && k) ledge(m, e, from, to, -BACK, .02, lo, false); if (near && k < groups) ledge(m, e, from, to, -BACK, .02, hi, true) }
  front(m, e, from, to, .02, e.y - 2, y0); m.glass(BLUE, .5, .5, seed + 7, { spandrel: 0, joints: 0 })      // the storeys at the foot: closed, with a row of windows each
  for (let k = 0; k < b.foot; k++) if (near) for (let i = 0; i < n; i++) front(m, e, from + i * w + r, from + i * w + r + WIDE, .04, e.y + k * fh + (k ? .9 : .5), e.y + (k + 1) * fh - .8, 1, 1); else if (k) front(m, e, from + r, to - r, .04, e.y + k * fh + 1.6, e.y + (k + 1) * fh - 1.6, n, 1)
}
/** Closed stone with the names on it, a strip of louvres at its left. */
function blank(m: Mesher, b: Block, e: Edge, from: number, to: number, near: boolean) {
  const top = e.y + b.h; m.look(stone); front(m, e, from, to, .02, e.y - 2, top); if (!near) return
  m.look(metal); for (let i = 0; i < 5; i++) m.box(...at(e, from + .5 + i * .45, .12, e.y + b.h * .16), .16, b.h * .8, .24)
  if (b.names) { let y = top - 6; for (const [t, size, col] of NAMES) { const s = Math.min(size, size * (to - from - 5) / wordsWidth(t, size)); text(m, e, t, (from + to) / 2 + 1, y, s, col); y -= s + 2.1 } }
}
/** Dark glass in a light grid, a closed strip at every floor. */
function glassWall(m: Mesher, e: Edge, from: number, to: number, o: number, y0: number, y1: number, seed: number, near: boolean) {
  const rows = Math.round((y1 - y0) / 4.3), fh = (y1 - y0) / rows, n = Math.max(1, Math.round((to - from) / 1.25)); m.glass(BLUE, .55, .45, seed, { spandrel: .23, joints: near ? 0 : 1 }); front(m, e, from, to, o, y0, y1, n, rows); if (!near) return
  m.look(bar); for (let k = 0; k <= rows; k++) for (const d of k < rows ? [0, .98] : [0]) front(m, e, from, to, o + .05, y0 + k * fh + d - .04, y0 + k * fh + d + .04); for (let i = 0; i <= n; i++) { const s = from + (to - from) * i / n; front(m, e, Math.max(from, s - .035), Math.min(to, s + .035), o + .06, y0, y1) }
}
function box3(m: Mesher, e: Edge, from: number, to: number, out: number, y0: number, y1: number, seed: number, near: boolean) {      // the bay of glass at the end of a stone block
  glassWall(m, e, from, to, out, y0, y1, seed, near); m.glass(BLUE, .55, .45, seed + 3, { spandrel: .23, joints: 1 }); const r = Math.round((y1 - y0) / 4.3), u = Math.round(out / 1.25)
  m.quad(at(e, from, 0, y0), at(e, from, out, y0), at(e, from, out, y1), at(e, from, 0, y1), 0, 0, u, r); m.quad(at(e, to, out, y0), at(e, to, 0, y0), at(e, to, 0, y1), at(e, to, out, y1), 0, 0, u, r); m.look(slab); ledge(m, e, from, to, 0, out, y1, true)
}
function stoneBlock(m: Mesher, b: Block, y: number, near: boolean, only?: number[]) {
  for (const i of only ?? [0, 1, 2, 3]) { const e = edge(b.p, i, y), seed = i * 9 + b.floors
    if (b.blank === i) { const s = e.l * .26, t = e.l * .5; stoneWall(m, b, e, 0, s, seed, near); blank(m, b, e, s, t, near); stoneWall(m, b, e, t, e.l, seed + 4, near) }
    else if (i % 2 === 0) { const c = e.l / 2, w = 4.6, bay = b.bays?.includes(i); stoneWall(m, b, e, 0, c - w, seed, near); stoneWall(m, b, e, c + w, e.l, seed + 4, near); if (bay) box3(m, e, c - w, c + w, 4, y - 2, y + b.h, seed, near); else glassWall(m, e, c - w, c + w, -.02, y - 2, y + b.h, seed, near) }
    else stoneWall(m, b, e, 0, e.l, seed, near) }
}
const middle = (p: P[]): P => [0, 1].map(k => p.reduce((s, q) => s + q[k], 0) / p.length) as P
const inside = (p: P[], across: number, along: number): P[] => { const c = middle(p), v: P = [(p[1][0] - p[0][0]) / 2, (p[1][1] - p[0][1]) / 2], w: P = [(p[2][0] - p[1][0]) / 2, (p[2][1] - p[1][1]) / 2], q = (a: number, b: number): P => [c[0] + v[0] * a * across + w[0] * b * along, c[1] + v[1] * a * across + w[1] * b * along]; return [q(-1, -1), q(1, -1), q(1, 1), q(-1, 1)] }
function roof(m: Mesher, b: Block, y: number, near: boolean) {
  const top = y + b.h; m.look(slab); m.cap(b.p, top, true); m.look(metal); m.prism(inside(b.p, .72, .84), top, top + 3); if (!b.dome) return
  const c = middle(b.p); m.push().move(c[0] + 6, top + 3, c[1] - 10); m.lathe(0, 0, 0, [[9, 0], [9, 1.4], [15, 2.1], [15.2, 2.5], [9, 4], [0, 4.4]], near ? 32 : 12); m.pop()      // an open round cover over the plant
}
/** Tower 1: a grid of pale printed glass, one clear blue ribbon to a storey, closed for seven metres under the edge of the roof; both ends closed. */
function towerOne(m: Mesher, y: number, near: boolean, only?: number[]) {
  const fh = ONE.h / ONE.floors, top = y + ONE.h
  for (const i of only ?? [0, 1, 2, 3]) { const e = edge(ONE.p, i, y), long = i % 2 === 1
    if (!long) { m.look(ends); front(m, e, 0, e.l, 0, y - 2, top); if (near) { m.look({ ...ends, col: 0x92928d }); for (let k = 1; k < 17; k++) front(m, e, 0, e.l, .01, y + k * 3.2 - .02, y + k * 3.2 + .02) } continue }
    const n = Math.round(e.l / 1.5), w = e.l / n, rib = 1.3; m.look(frit); front(m, e, 0, e.l, 0, y - 2, top)
    for (let k = 0; k < ONE.floors - 1; k++) { const lo = top - 7 - rib - k * fh; if (lo < y + .5) break; m.glass(SKY, .75, .5, k * 3 + i, { spandrel: 0, joints: near ? 0 : 1 }); front(m, e, 0, e.l, .02, lo, lo + rib, n, 1) }
    if (!near) continue
    m.look(bar); for (let k = 0; k <= n; k++) front(m, e, Math.max(0, k * w - .035), Math.min(e.l, k * w + .035), .06, y, top); for (let q = 0; top - 7 - q * fh > y; q++) for (const d of [0, rib, rib + (fh - rib) / 2]) { const v = top - 7 - q * fh - d; if (v > y) front(m, e, 0, e.l, .05, v - .035, v + .035) } for (const d of [0, 1.75, 3.5, 5.25]) front(m, e, 0, e.l, .05, top - d - .07, top - d)
    if (i === 3) text(m, e, 'WAVEROCK', 118, top - 6, 4, 0xe9ecec); else text(m, e, 'accenture', 16, top - 5.4, 2.3, 0xdfe3e3) }
}
function link(m: Mesher, L: { p: P[]; h: number }, y: number, near: boolean, k: number) {
  const top = y + L.h; for (const i of [0, 2]) { const e = edge(L.p, i, y); glassWall(m, e, 0, e.l, 0, y - 2, top, k * 7 + i, near) } m.look(slab); m.cap(L.p, top, true); m.look(leaf)
  for (const i of [0, 2]) { const e = edge(L.p, i, y), n = near ? 7 : 1; for (let q = 0; q < n; q++) { const c = at(e, e.l * (q + .5) / n, -1.6, top); if (near) m.lathe(c[0], c[1], c[2], [[.12, 0], [.1, .9], [1.1, 1.3], [.9, 2.3], [0, 2.9 + (q * 7 % 5) * .2]], 6); else m.box(...c, 2, 2, 2) } }
}
/** The wall of rubble with the name at the north gate, a lawn in front. Its place is good to 3 m (dossier); Paayilis Road comes in round its eastern end, so it stops before the lane. */
const GATE: P[] = [[-3739.4, 2010.4], [-3729.4, 2018.8]]
function gate(m: Mesher, ctx: Ctx) {
  const [a, b] = GATE, l = Math.hypot(b[0] - a[0], b[1] - a[1]), u: P = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], back: P = [-u[1] * .5, u[0] * .5], p: P[] = [b, a, [a[0] + back[0], a[1] + back[1]], [b[0] + back[0], b[1] + back[1]]], y = low(ctx, p)
  m.look(rubble); m.prism(p, y - 1, y + 2.5); const e = edge(p, 0, y); text(m, e, 'WAVEROCK', l * .42, y + 1.05, .95, 0xb9bbb8, .12)
}
const AT: P = [-3800, 2150], ALL = [ONE, ...STONE]
const PIECES = [
  world(AT, (m, ctx) => { const y = low(ctx, ONE.p); towerOne(m, y, true); roof(m, ONE, y, true); gate(m, ctx) }),
  ...STONE.map(b => world(AT, (m, ctx) => { const y = low(ctx, b.p); stoneBlock(m, b, y, true); roof(m, b, y, true) })),
  world(AT, (m, ctx) => LINKS.forEach((L, k) => link(m, L, low(ctx, L.p), true, k))),
]
const landmark: Landmark = {
  id: 'waverock', name: 'WaveRock', at: AT, r: 200, reach: 430,
  far: world(AT, (m, ctx) => { towerOne(m, low(ctx, ONE.p), false); for (const b of ALL) roof(m, b, low(ctx, b.p), false); for (const b of STONE) stoneBlock(m, b, low(ctx, b.p), false); LINKS.forEach((L, k) => link(m, L, low(ctx, L.p), false, k)) }),
  near: PIECES[0], parts: PIECES.slice(1),
  solids(s: Solids, ctx: Ctx) {
    for (const b of [...ALL, ...LINKS]) { const y = low(ctx, b.p); b.p.forEach((q, i) => { const r = b.p[(i + 1) % 4]; s.addWall(q[0], q[1], r[0], r[1], y - 2, y + b.h) }) }
    const y = low(ctx, GATE); s.addWall(...GATE[0], ...GATE[1], y - 1, y + 2.5)
  },
}
export default landmark
