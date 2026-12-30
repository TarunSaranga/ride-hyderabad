// A railway on its bank, for any section: tracks, stones, sleepers, bridges over what passes below, overhead line, plain platforms. The line itself (place, height of the rails, crossings,
// platforms) comes from pipeline/section/rail.py: OpenStreetMap for the plan, NASA laser points for the height. Broad gauge, 1.676 m.
// guess, everywhere: sleepers .6 m apart (Indian Railways lays 1,660 a kilometre on main lines), slope of the bank 1 in 1.5 with dry grass on it, masts 58 m apart (measured 56 to 60 m at Hafeezpet), wires as at Hafeezpet.
import type { Look, Mesher, V3 } from '../core/mesh.ts'
import { inside } from '../core/geo.ts'
import { TEX } from '../core/texindex.ts'
import type { Ctx } from '../core/types.ts'
import type { Solids } from '../core/solids.ts'
import type { Landmark, Part } from './index.ts'

export interface Gap { x: number; z: number; /** width of the road below */ w: number; /** its direction */ dir: number[]; /** its height */ floor: number; /** below a wide yard: how far its edges reach along the main track, before and behind the crossing, where it bends */ reach?: number[]; /** a long bridge: metres from the crossing along the main track to each of its piers */ piers?: number[] }
/** x and z of the edge at the tracks, x and z of the back, height of the floor */
export type Row = readonly number[]
export interface Line { tracks: { id: string; p: number[][] }[]; gaps: Gap[]; over: { x: number; z: number; floor: number }[]; platforms: Row[][]; /** roads close beside the bank: a piece of their middle line and half their width */ lanes?: number[][]; /** where a road or a flyover's deck lies so close beside the tracks that no mast can stand: x, z */ bare?: number[][]; /** where a road crosses on the level of the rails: x, z, half its width along the line */ cross?: number[][] }
interface Stop { x: number; y: number; z: number; s: number }
type Q = readonly Stop[]

const MID = [1, 2, 3, 4, 5, 6, 7].map(k => k / 8), HALF = .838 + .036, TOP = .19, BED = 2.6, SLOPE = 1.5
const stones: Look = { tex: TEX.stone_rubble, col: 0x77736c, rough: .96, bump: .5, age: .3 }, earth: Look = { tex: TEX.grass_dry, col: 0x6e6747, rough: .97, age: .5 }, sleeper: Look = { tex: TEX.concrete, col: 0x8f8b81, rough: .92, age: .55 }
/** a bank steeper than 45 degrees is faced with stone */ const masonry: Look = { tex: TEX.stone_rubble, col: 0x8d857a, rough: .92, age: .5 }
const web: Look = { col: 0x53392b, rough: .88, age: .4 }, head: Look = { col: 0xaaa9a5, metal: .65, rough: .28, age: .2 }, grey: Look = { tex: TEX.concrete, col: 0xa19c92, rough: .9, age: .75 }
export const steel: Look = { col: 0x9da2a3, metal: .5, rough: .5, age: .5 }
const wire: Look = { col: 0x4a4643, rough: .6, metal: .4 }

const mix = (a: Stop, b: Stop, f: number): Stop => ({ x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f, z: a.z + (b.z - a.z) * f, s: a.s + (b.s - a.s) * f })
/** A point at least every `step` metres. */
function stops(p: readonly number[][], step = 8): Stop[] {
  const o: Stop[] = [{ x: p[0][0], z: p[0][1], y: p[0][2], s: 0 }]
  for (let i = 1; i < p.length; i++) { const a = o[o.length - 1], l = Math.hypot(p[i][0] - a.x, p[i][1] - a.z), b = { x: p[i][0], z: p[i][1], y: p[i][2], s: a.s + l }, n = Math.max(1, Math.ceil(l / step)); for (let k = 1; k <= n; k++) o.push(mix(a, b, k / n)) }
  return o
}
const on = (q: Q, s: number): Stop => { let i = 1; while (i < q.length - 1 && q[i].s < s) i++; return mix(q[i - 1], q[i], (s - q[i - 1].s) / (q[i].s - q[i - 1].s || 1)) }
const piece = (q: Q, a: number, b: number): Stop[] => b - a < .3 ? [] : [on(q, a), ...q.filter(p => p.s > a + .2 && p.s < b - .2), on(q, b)]
const dir = (q: Q, s: number) => { const a = on(q, Math.max(0, s - 2)), b = on(q, Math.min(q[q.length - 1].s, s + 2)), l = Math.hypot(b.x - a.x, b.z - a.z) || 1; return [(b.x - a.x) / l, (b.z - a.z) / l] as const }
/** Nearest place on a track: metres along it, and how far to the right of it. */
function beside(q: Q, x: number, z: number) { let best = { s: 0, v: 1e9 }; for (let i = 1; i < q.length; i++) { const a = q[i - 1], b = q[i], dx = b.x - a.x, dz = b.z - a.z, l = Math.hypot(dx, dz), f = Math.max(0, Math.min(1, ((x - a.x) * dx + (z - a.z) * dz) / (l * l))), v = Math.hypot(a.x + dx * f - x, a.z + dz * f - z); if (v < Math.abs(best.v)) best = { s: a.s + l * f, v: v * Math.sign(dx * (z - a.z) - dz * (x - a.x) || 1) } } return best }

/** A part drawn in the coordinates of the whole map, for a landmark that stands at `at`. */
export const world = (at: readonly [number, number], f: (m: Mesher, ctx: Ctx) => void): Part => (m, ctx, y) => { m.push().move(-at[0], -y, -at[1]); f(m, ctx); m.pop() }
export function railway(line: Line, id: string, name: string, o: { length?: number; low?: number; /** a station yard: tracks up to so many metres beside the main one lie on the same bed, and gantries of steel carry their wires */ wide?: number; /** a siding without wires */ bare?: boolean } = {}) {
  const T = line.tracks.map(t => ({ id: t.id, q: stops(t.p) })), M = T[0].q, END = M[M.length - 1].s
  /** At a place of the main track: its point, the way across, and the outermost tracks beside it, to the right of the direction east. */
  const across = (s: number) => { const p = on(M, s), [x, z] = dir(M, s); let lo = 0, hi = 0; const all = [0], tops: [number, number][] = [[0, p.y]]; for (const t of T.slice(1)) { const b = beside(t.q, p.x, p.z), h = on(t.q, b.s), v = (h.x - p.x) * -z + (h.z - p.z) * x; if (Math.hypot(h.x - p.x, h.z - p.z) < (o.wide ?? 14) && Math.abs((h.x - p.x) * x + (h.z - p.z) * z) < 1) { lo = Math.min(lo, v); hi = Math.max(hi, v); all.push(v); tops.push([v, h.y]) } } return { p, lo, hi, all: all.sort((p, q) => p - q), tops: tops.sort((p, q) => p[0] - q[0]), at: (v: number, y: number): V3 => [p.x - z * v, y, p.z + x * v] } }
  const cuts = line.gaps.map(g => { const s = beside(M, g.x, g.z).s, [x, z] = dir(M, s), skew = Math.max(.5, Math.abs(x * g.dir[1] - z * g.dir[0])), h = (g.w / 2 + .7) / skew; return { s, a: s - (g.reach?.[0] ?? h), b: s + (g.reach?.[1] ?? h), floor: g.floor, piers: g.piers?.map(p => s + p) } })
  const low = line.over.map(b => ({ s: beside(M, b.x, b.z).s, room: b.floor - .5 - on(M, beside(M, b.x, b.z).s).y }))
  const HANG = { contact: 5.4, carrier: 6.65 }
  const under = (s: number) => { let k = 0; for (const b of low) if (b.room < 7.3) k = Math.max(k, 1 - Math.max(0, Math.abs(s - b.s) - 6) / 45); return k }
  const contact = (s: number) => HANG.contact - .3 * under(s)
  /** Stretches of a main-track range that lie on the bank. */
  const solid = (a: number, b: number) => { const o: [number, number][] = []; let u = a; for (const c of [...cuts].sort((p, q) => p.a - q.a)) { if (c.b < a || c.a > b) continue; if (c.a > u) o.push([u, c.a]); u = Math.max(u, c.b) } if (u < b) o.push([u, b]); return o }
  /** Whether a road lies there: the slope of the bank ends at its edge, as steep as it then has to be. */
  const LC = 16, laneAt = new Map<string, number[][]>(); for (const l of line.lanes ?? []) { const [a, b, c, d, w] = l, r = w + .4; for (let i = Math.floor((Math.min(a, c) - r) / LC); i <= Math.floor((Math.max(a, c) + r) / LC); i++) for (let j = Math.floor((Math.min(b, d) - r) / LC); j <= Math.floor((Math.max(b, d) + r) / LC); j++) { const k = i + ' ' + j, o = laneAt.get(k); if (o) o.push(l); else laneAt.set(k, [l]) } }
  const lane = (x: number, _: number, z: number) => laneAt.size > 0 && !!laneAt.get(Math.floor(x / LC) + ' ' + Math.floor(z / LC))?.some(([a, b, c, d, w]) => { const u = c - a, v = d - b, f = Math.max(0, Math.min(1, ((x - a) * u + (z - b) * v) / (u * u + v * v || 1))); return Math.hypot(a + u * f - x, b + v * f - z) < w + .3 })
  /** Cross-section of the bank: foot, edge, edge, foot. In a yard the stones between the edges follow the height of each track. */
  const shape = (ctx: Ctx, s: number) => { const c = across(s), y = c.p.y - TOP - .012, T = c.tops, h = (v: number) => { if (!o.wide) return y; let i = 1; while (i < T.length - 1 && T[i][0] < v) i++; const a = T[i - 1], b = T[Math.min(i, T.length - 1)]; return a[1] + (b[1] - a[1]) * Math.max(0, Math.min(1, (v - a[0]) / (b[0] - a[0] || 1))) - TOP - .012 }, side = (e: number, d: number): V3 => { const top = h(e) - .12; for (let r = .2; r < 14; r += .4) { const p = c.at(e + d * r, 0), g = ctx.ground.base(p[0], p[2]); if (top - r / SLOPE <= g + .02 || lane(...c.at(e + d * (r + .4), 0))) return [p[0], Math.min(top, g) - .12, p[2]] } const p = c.at(e + d * 14, 0); return [p[0], Math.min(top - 9.3, ctx.ground.base(p[0], p[2])) - .1, p[2]] }
    const l = c.lo - BED, r = c.hi + BED, mid = o.wide ? MID.map(f => l + 1 + (r - l - 2) * f).map(v => c.at(v, h(v))) : []
    return [side(l, -1), c.at(l, h(l) - .12), c.at(l + 1, h(l + 1)), ...mid, c.at(r - 1, h(r - 1)), c.at(r, h(r) - .12), side(r, 1)] }
  const ends = (a: number, b: number, step: number) => { const n = Math.max(1, Math.round((b - a) / step)); return Array.from({ length: n + 1 }, (_, i) => a + (b - a) * i / n) }
  /** Cross-sections from `a` to `b`, closer together where a foot of the bank jumps in between: at the corner of a road beside it. */
  const rows = (ctx: Ctx, a: number, b: number, step: number) => { const S = ends(a, b, step), o = [S[0]], R = [shape(ctx, S[0])]
    const add = (s: number, r: V3[], deep: number) => { const p = R[R.length - 1], k = o[o.length - 1]; if (deep && line.lanes?.length) { const h = (k + s) / 2, q = shape(ctx, h); if ([0, q.length - 1].some(j => Math.hypot(q[j][0] - (p[j][0] + r[j][0]) / 2, q[j][2] - (p[j][2] + r[j][2]) / 2) > .5)) { add(h, q, deep - 1); add(s, r, deep - 1); return } } o.push(s); R.push(r) }
    for (const s of S.slice(1)) add(s, shape(ctx, s), 3); return { S: o, R } }
  function bank(m: Mesher, ctx: Ctx, a: number, b: number, step: number, far = false) {
    for (const [u, v] of solid(a, b)) { const { S, R } = far ? { S: ends(u, v, step), R: ends(u, v, step).map(s => shape(ctx, s)) } : rows(ctx, u, v, step), Z = R[0].length - 1
      if (far) { for (let i = 1; i < R.length; i++) for (const [j, k] of [[0, 1], [1, Z - 1], [Z - 1, Z]]) { const p = R[i - 1], q = R[i]; m.look(j === 1 ? stones : earth); m.quad(p[j], p[k], q[k], q[j], 0, S[i - 1], Math.hypot(p[k][0] - p[j][0], p[k][2] - p[j][2]), S[i]) } continue }
      for (let i = 1; i < R.length; i++) for (let j = 0; j < Z; j++) { const p = R[i - 1], q = R[i], w = Math.hypot(p[j + 1][0] - p[j][0], p[j + 1][1] - p[j][1], p[j + 1][2] - p[j][2]); if (j === 0 || j === Z - 1) { m.look(Math.abs(p[j + 1][1] - p[j][1]) > Math.hypot(p[j + 1][0] - p[j][0], p[j + 1][2] - p[j][2]) ? masonry : earth); m.quad(p[j], p[j + 1], q[j + 1], q[j], 0, S[i - 1], w, S[i]) } else { m.look(stones); const k = 6 /* stones of 4 to 6 cm: a sixth of the size of the wall texture */; m.quad(p[j], p[j + 1], q[j + 1], q[j], 0, S[i - 1] * k, w * k, S[i] * k) } }
      // Where a road passes below, the bank ends in a wall of concrete.
      for (const [e, r, d] of [[u, R[0], -1], [v, R[R.length - 1], 1]] as const) { const c = cuts.find(c => Math.abs((d < 0 ? c.b : c.a) - e) < .01); if (!c) continue; m.look(grey); const f = Math.min(c.floor, r[0][1], r[Z][1]) - .8, foot = r.map(p => [p[0], f, p[2]] as V3); for (let j = 0; j < Z; j++) if (d < 0) m.quad(foot[j], foot[j + 1], r[j + 1], r[j]); else m.quad(foot[j + 1], foot[j], r[j], r[j + 1]) } }
  }
  /** A long bridge: girders of concrete, two under each track, from pier to pier, a slab with a low kerb and railings of bars. guess: girders 1.45 m deep, walls of piers 1.2 m thick under a cross beam (looked at: Mapillary 527636124938418, 1168041010275586). */
  function long(m: Mesher, ctx: Ctx, c: typeof cuts[number], far: boolean) {
    const S = [c.a - .3, ...c.piers!, c.b + .3], X = S.map(across); m.look(grey)
    for (let i = 1; i < X.length; i++) { const A = X[i - 1], B = X[i], lo = Math.min(A.lo, B.lo) - BED - .2, hi = Math.max(A.hi, B.hi) + BED + .2, t = (e: number, v: number, h: number) => { const k = e ? B : A; return k.at(v, k.p.y - TOP - .02 - h) }, bar = (v0: number, v1: number, h0: number, h1: number, sides = true) => { m.quad(t(0, v1, h0), t(1, v1, h0), t(1, v0, h0), t(0, v0, h0)); m.quad(t(0, v0, h1), t(1, v0, h1), t(1, v1, h1), t(0, v1, h1)); if (sides) { m.quad(t(0, v1, h1), t(1, v1, h1), t(1, v1, h0), t(0, v1, h0)); m.quad(t(1, v0, h1), t(0, v0, h1), t(0, v0, h0), t(1, v0, h0)) } }
      m.look(grey); bar(lo, hi, 0, .35); for (const v of far ? [(A.lo + A.hi) / 2] : A.all.flatMap(v => [v - 1.15, v + 1.15])) { const w = far ? (hi - lo) / 2 - .9 : .42; bar(v - w, v + w, .35, 1.45); if (!far) bar(v - .62, v + .62, 1.2, 1.451) } for (const v of [lo, hi - .2]) bar(v, v + .2, -.35, 0)
      if (!far) { m.look(steel); const n = Math.round((S[i] - S[i - 1]) / 2); for (const v of [lo + .1, hi - .1]) { for (const h of [.75, 1.1, 1.45]) m.bar(t(0, v, -h), t(1, v, -h), .025, .025, 5); for (let k = i > 1 ? 1 : 0; k <= n; k++) { const f = k / n, p = t(0, v, -.3), q = t(1, v, -.3), P = (h: number): V3 => [p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f + h, p[2] + (q[2] - p[2]) * f]; m.bar(P(0), P(1.17), .03, .03, 5) } } }
      if (i === X.length - 1) continue
      const [dx, dz] = dir(M, S[i]), mid = (lo + hi) / 2, p = B.at(mid, 0), top = B.p.y - TOP - 1.47, g = Math.min(...[lo + .8, mid, hi - .8].map(v => { const q = B.at(v, 0); return ctx.ground.base(q[0], q[2]) })) - .6; m.look(grey).push().move(p[0], 0, p[2]).turn(Math.atan2(dz, dx) * 180 / Math.PI); m.box(0, top - .8, 0, 1.7, .8, hi - lo - .4); m.box(0, g, 0, 1.2, top - .8 - g, hi - lo - 2, 'tb'); m.pop() }
  }
  function decks(m: Mesher, ctx: Ctx, a: number, b: number, far = false) {
    for (const c of cuts) { if (c.s < a || c.s >= b) continue; if (c.piers) { long(m, ctx, c, far); continue } const A = across(c.a - .3), B = across(c.b + .3), t = (k: typeof A, v: number, h: number) => k.at(v, k.p.y - TOP - .02 - h), lo = Math.min(A.lo, B.lo) - BED - .2, hi = Math.max(A.hi, B.hi) + BED + .2, d = .8
      m.look(grey); m.quad(t(A, hi, 0), t(B, hi, 0), t(B, lo, 0), t(A, lo, 0)); m.quad(t(A, lo, d), t(B, lo, d), t(B, hi, d), t(A, hi, d)); m.quad(t(A, hi, d), t(B, hi, d), t(B, hi, -.35), t(A, hi, -.35)); m.quad(t(B, lo, d), t(A, lo, d), t(A, lo, -.35), t(B, lo, -.35)); m.quad(t(B, hi - .2, 0), t(A, hi - .2, 0), t(A, hi - .2, -.35), t(B, hi - .2, -.35)); m.quad(t(A, lo + .2, 0), t(B, lo + .2, 0), t(B, lo + .2, -.35), t(A, lo + .2, -.35))
      if (far) continue; for (const v of [lo + .2, hi]) m.quad(t(A, v, -.35), t(B, v, -.35), t(B, v - .2, -.35), t(A, v - .2, -.35))
      m.look(steel); for (const v of [lo + .1, hi - .1]) for (const h of [.85, 1.35]) m.bar(t(A, v, -h), t(B, v, -h), .03, .03, 5); for (const v of [lo + .1, hi - .1]) for (const k of [A, B]) m.bar(t(k, v, -.3), t(k, v, -1.37), .035, .035, 5) }
  }
  const AWAY = Math.max(60, o.wide ?? 0), part = (t: { q: Q }, a: number, b: number) => { const p = on(M, a), q = on(M, b), u = beside(t.q, p.x, p.z), v = beside(t.q, q.x, q.z); return Math.abs(u.v) > AWAY && Math.abs(v.v) > AWAY ? [] : piece(t.q, u.s, v.s) }
  /** Only corners where the line bends or its slope changes. */
  const thin = (q: Stop[]) => { const o = [q[0]]; let last = 0; for (let i = 1; i + 1 < q.length; i++) { const a = o[o.length - 1], b = q[i], c = q[i + 1], l = Math.hypot(b.x - a.x, b.z - a.z) || 1, n = Math.hypot(c.x - b.x, c.z - b.z) || 1; if (Math.abs((b.x - a.x) * (c.z - b.z) - (b.z - a.z) * (c.x - b.x)) / l / n > .006 || Math.abs((b.y - a.y) / l - (c.y - b.y) / n) > .004 || i - last >= 3) { o.push(b); last = i } } o.push(q[q.length - 1]); return o }
  function rails(m: Mesher, q: Stop[]) {
    if (q.length < 2) return
    m.look(sleeper); for (let i = 1; i < q.length; i++) { const a = q[i - 1], b = q[i], L = b.s - a.s, x = (b.x - a.x) / L, z = (b.z - a.z) / L; for (let s = Math.ceil(a.s / .6) * .6; s < b.s; s += .6) { const c = mix(a, b, (s - a.s) / L), P = (u: number, v: number): V3 => [c.x + x * u - z * v, c.y - TOP + .012, c.z + z * u + x * v]; m.quad(P(-.12, 1.37), P(.12, 1.37), P(.12, -1.37), P(-.12, -1.37)) } }
    const p = thin(q).map((s): V3 => [s.x, s.y, s.z]); for (const d of [-HALF, HALF]) { m.look(web).sweep(p, [[d - .075, -TOP], [d - .036, -.012], [d + .036, -.012], [d + .075, -TOP]], false); m.look(head).sweep(p, [[d - .036, 0], [d + .036, 0]], false) }
  }
  const STAND = ends(0, END, 58).filter(s => s > 4 && s < END - 4 && !cuts.some(c => s > c.a - 3 && s < c.b + 3) && !low.some(b => Math.abs(s - b.s) < 8))
  /** One mast on the outer side of each outer track, .4 m behind the edge of a platform where there is one. In a yard each bundle of tracks between two platforms has its own; `span`: a gantry from this post to the next bundle's side. */
  const room = ({ v, c }: { v: number; c: ReturnType<typeof across> }) => { const p = c.at(v, 0); return !line.bare?.some(q => Math.hypot(q[0] - p[0], q[1] - p[2]) < 2.6) }
  const posts = (s: number) => { const c = across(s), out: { v: number; d: number; c: typeof c; t: number; span?: number[] }[] = []; let from = 0
    if (!o.wide) return [{ v: c.lo - 2.9, d: -1, c, t: c.lo }, { v: c.hi + 2.9, d: 1, c, t: c.hi }].filter(room) as typeof out
    for (let i = 1; i <= c.all.length; i++) { if (i < c.all.length && c.all[i] - c.all[i - 1] < 7.6) continue; const g = c.all.slice(from, i), lo = g[0], hi = g[g.length - 1]; from = i; out.push({ v: lo - 2.9, d: -1, c, t: lo, ...(hi - lo > 6.5 ? { span: g } : {}) }); if (hi - lo > 1.5) out.push({ v: hi + 2.9, d: 1, c, t: hi, ...(hi - lo > 6.5 ? { span: [] } : {}) }) }
    return out }
  /** Lattice of light steel: legs at the corners of a box and zigzags on its sides, from p to q, `w` wide. As the gantries of Lingampally station (Mapillary 1159964091083244 and 302118834795692, February 2021). */
  function lattice(m: Mesher, p: V3, q: V3, w: number) {
    const up = Math.abs(q[1] - p[1]) > 1, h = w / 2, C: [number, number][] = [[-h, -h], [h, -h], [h, h], [-h, h]], n = Math.max(3, Math.round(Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]) / .85))
    const at = (f: number, [a, b]: [number, number]): V3 => up ? [p[0] + a, p[1] + (q[1] - p[1]) * f, p[2] + b] : [p[0] + a, p[1] + b, p[2] + (q[2] - p[2]) * f]
    for (const c of C) m.bar(at(0, c), at(1, c), .035, .035, 4)
    for (let i = 0; i < n; i++) for (const j of [0, 1, 2, 3]) if (up || j % 2 === 1 || i % 2 === 0) { const e = (i + j) % 2; m.bar(at(i / n, C[(j + e) % 4]), at((i + 1) / n, C[(j + 1 - e) % 4]), .014, .014, 3) }
  }
  function masts(m: Mesher, ctx: Ctx, a: number, b: number) {
    for (const s of STAND) { if (s < a || s >= b) continue; const [dx, dz] = dir(M, s), turn = Math.atan2(dz, dx) * 180 / Math.PI
      for (const { v, d, c, t, span } of posts(s)) { const [x, , z] = c.at(v, 0), y = c.p.y, g = Math.min(ctx.ground.base(x, z), y - .3) - .4; m.push().move(x, 0, z).turn(turn); m.look(grey).box(0, g, 0, .7, y + .1 - g, .7); m.look(steel)
        if (span) { lattice(m, [0, y + .1, 0], [0, y + 8.5, 0], .42); if (span.length) { const L = span[span.length - 1] + 2.9 - v; lattice(m, [0, y + 8.25, 0], [0, y + 8.25, L], .5)
          for (const q of span.slice(1, -1)) { const u = q - v + 2.35, k = contact(s); m.look(steel).bar([0, y + 8, u], [0, y + 5.3, u], .07, .07, 6); m.bar([0, y + 6.65, u], [0, y + 6.65, u - 2.35], .025, .025, 4); m.bar([0, y + 5.5, u], [0, y + 6.6, u - 2.3], .025, .025, 4); m.bar([0, y + 5.7, u - .4], [0, y + k, u - 2.35], .015, .015, 3) } } }
        else for (const e of [-.13, .13]) m.box(0, y + .1, e, .18, 7.4, .06, 'b'); m.look(steel); for (let k = 0; k < 9; k++) if (!span) m.bar([0, y + .3 + k * .8, k % 2 ? .1 : -.1], [0, y + 1.1 + k * .8, k % 2 ? -.1 : .1], .018, .018, 3)
        const r = (t - v), h = contact(s); m.bar([0, y + 6.65, 0], [0, y + 6.65, r], .025, .025, 4); m.bar([0, y + 5.5, 0], [0, y + 6.6, r - d * -.1], .025, .025, 4); m.bar([0, y + 5.75, r * .15], [0, y + h, r], .015, .015, 3); m.look({ col: 0x6a3b2a, rough: .35, age: .2 }).bar([0, y + 6.65, r * .06], [0, y + 6.65, r * .19], .06, .06, 6); m.pop() } }
  }
  /** Contact wire, the wire that carries it, and the thin ones between them. */
  function wires(m: Mesher, a: number, b: number) {
    m.look(wire); const all = [0, ...STAND, END]; for (const t of T) for (let i = 1; i < all.length; i++) { if (all[i - 1] < a || all[i - 1] >= b) continue; const q = part(t, all[i - 1], all[i]); if (q.length < 2) continue; const L = q[q.length - 1].s - q[0].s, n = Math.max(2, Math.round(L / 10)), P = (k: number) => { const s = all[i - 1] + (all[i] - all[i - 1]) * k / n, p = on(q, q[0].s + L * k / n), w = 1 - (2 * k / n - 1) ** 2, u = under(s), c = contact(s), h = Math.min(c + 1.25 - .55 * w, 9) * (1 - u) + (c + .12) * u; return [[p.x, p.y + c, p.z], [p.x, p.y + h, p.z]] as [V3, V3] }
      let last = P(0); for (let k = 1; k <= n; k++) { const p = P(k); m.bar(last[0], p[0], .012, .012, 3); m.bar(last[1], p[1], .012, .012, 3); if (k < n) m.bar(p[0], p[1], .007, .007, 3); last = p } }
  }
  function far(m: Mesher, ctx: Ctx, a: number, b: number) {
    bank(m, ctx, a, b, 80, true); decks(m, ctx, a, b, true) // no rails: from 300 m on one is a quarter of a pixel wide
    m.look(steel); if (!o.bare) for (const s of STAND) if (s >= a && s < b) for (const { v, c, span } of posts(s)) { const [x, , z] = c.at(v, 0); m.bar([x, c.p.y - .4, z], [x, c.p.y + (span ? 8.4 : 7.5), z], .15, .15, 3); if (span?.length) m.bar([x, c.p.y + 8.2, z], c.at(span[span.length - 1] + 2.9, c.p.y + 8.2), .2, .2, 3) }
  }
  function solids(s: Solids, ctx: Ctx, a: number, b: number) {
    const gates = (line.cross ?? []).map(q => { const u = beside(M, q[0], q[1]).s; return [u - q[2], u + q[2]] }).sort((p, q) => p[0] - q[0]), shut = solid(a, b).flatMap(([u, v]) => { const o: [number, number][] = []; for (const [p, q] of gates) { if (q < u || p > v) continue; if (p > u) o.push([u, p]); u = Math.max(u, q) } if (u < v) o.push([u, v]); return o })
    for (const [u, v] of shut) { const { R } = rows(ctx, u, v, 10); /* the last ones at the edge of the map stand beyond it */ for (let i = 1; i < R.length; i++) for (const [f, e] of [[0, 1], [R[0].length - 1, R[0].length - 2]]) { const w = (r: V3[]) => { const k = Math.min(1, .45 / Math.max(.45, r[e][1] - r[f][1])); return [r[f][0] + (r[e][0] - r[f][0]) * k, r[f][2] + (r[e][2] - r[f][2]) * k] as const }, p = w(R[i - 1]), q = w(R[i]); if (inside(...p) && inside(...q)) s.addWall(...p, ...q, Math.min(R[i - 1][f][1], R[i][f][1]) - 1, Math.max(R[i - 1][e][1], R[i][e][1]) + .3) }
      for (const [e, r] of [[u, R[0]], [v, R[R.length - 1]]] as const) if (cuts.some(c => Math.abs(c.a - e) < .01 || Math.abs(c.b - e) < .01)) s.addWall(r[0][0], r[0][2], r[r.length - 1][0], r[r.length - 1][2], Math.min(r[0][1], r[r.length - 1][1]) - 4, r[2][1]) }
    for (const c of cuts) if (c.s >= a && c.s < b) for (const q of c.piers ?? []) { const x = across(q), l = x.lo - BED + .8, r = x.hi + BED - .8, [dx, dz] = dir(M, q), y = x.p.y - TOP - 1.5, P = ([[-.6, l], [.6, l], [.6, r], [-.6, r]] as const).map(([u, v]) => { const w = x.at(v, 0); return [w[0] + dx * u, w[2] + dz * u] as const }); for (let i = 0; i < 4; i++) s.addWall(...P[i], ...P[(i + 1) % 4], y - 9, y) }
    if (!o.bare) for (const k of STAND) if (k >= a && k < b) for (const { v, c } of posts(k)) { const [x, , z] = c.at(v, 0); if (inside(x, z)) s.addCircle(x, z, .4, c.p.y - 3, c.p.y + 7) }
  }
  /** the bank of a yard with many tracks is drawn in three goes, or one of them takes longer than a frame */ const PARTS = o.wide && T.length > 8 ? 3 : 1
  const n = Math.ceil(END / (o.length ?? 330)), each: Landmark[] = Array.from({ length: n }, (_, i) => {
    const a = END * i / n, b = END * (i + 1) / n, p = on(M, (a + b) / 2), at: [number, number] = [Math.round(p.x), Math.round(p.z)]
    return { id: `${id}-${i + 1}`, name, at, r: (b - a) / 2 + 16, reach: 260, far: world(at, (m, ctx) => far(m, ctx, a, b)), near: world(at, (m, ctx) => { bank(m, ctx, a, a + (b - a) / PARTS, 8); decks(m, ctx, a, b) }),
      parts: [...Array.from({ length: PARTS - 1 }, (_, k) => world(at, (m, ctx) => bank(m, ctx, a + (b - a) * (k + 1) / PARTS, a + (b - a) * (k + 2) / PARTS, 8))), ...T.map(t => world(at, m => rails(m, part(t, a, b)))), ...o.bare ? [] : [world(at, (m, ctx) => masts(m, ctx, a, b)), world(at, m => wires(m, a, b))]], solids: (s, ctx) => solids(s, ctx, a, b) } })
  return { each, main: M, on, dir, beside, across, cuts }
}
