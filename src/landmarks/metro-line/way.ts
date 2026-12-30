// The metro viaducts as lines with metres along them: where the masts of the overhead line stand and where its wires hang. Nothing is drawn here.
// All heights hang on the decks, so masts and wires follow when a deck gets another height.
// Measured (aerial pictures, December 2026, +-1 m): the first three pairs of masts at the end of the Red Line, 15, 45 and 78 m from the end, both masts of a pair opposite each other, 6.5 m over the parapet.
// guess: everywhere else the masts go on in the same steps, closer in bends; portals over the turnout; which wires hang on the masts.
import type { Ctx } from '../../core/types.ts'
import type { V3 } from '../../core/mesh.ts'
import { fork, LEAD, MAIN, TURN } from '../../areas/miyapur/depot-lead.ts'
import { PLATFORM } from '../../areas/miyapur/transit.ts'
import { SITES, track } from '../metro-stations/line.ts'

export const BLUE = 'Hyderabad Metro Blue Line'
/** The Red Line from Kukatpally station to Erragadda, a deck of its own until the section `kukatpally` closes the gap of 1.2 km to KPHB Colony. */
export const RED_SOUTH = 'Red Line, Kukatpally to Erragadda'
/** Its piece from S.R. Nagar over Ameerpet to Punjagutta, until Sanathnagar and Khairatabad go on with it. */
export const RED_INNER = 'Red Line, Ameerpet'
/** Metres over the line of the deck: rail (src/ground/deck.ts), contact wire 5.0 m over it (WIRE in src/traffic/train.ts), the wire that carries it, the wire along the mast heads, top of the masts, top of the parapet. */
export const RAIL = 0.34, CONTACT = RAIL + 5, CARRY = CONTACT + 1.3, EARTH = 7.15, HEAD = 7.55, PARAPET = 1.05
/** Middle of a mast beyond the edge of the deck; the wire over a track beside the axis (PLAN.track in src/traffic/metro.ts); the longest span. */
export const OUT = 0.2, TRACK = 2, SPAN = 31
/** Wires inside a station: src/landmarks/metro-stations/roof.ts, `overhead`. */
const INSIDE = CONTACT + 1.1, /** under the station's roof, 4 m beside the middle: 1.32 to the platform floor and `arc(4)` of the same file */ EAVE = 1.32 + 6.2

export class Way {
  readonly cum = [0]; readonly len: number; readonly half: number; private p: readonly (readonly number[])[]
  constructor(p: readonly (readonly number[])[], w: number) { this.p = p; this.half = w / 2; for (let i = 1; i < p.length; i++) this.cum.push(this.cum[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][2] - p[i - 1][2])); this.len = this.cum[p.length - 1] }
  private on(s: number): V3 { const c = this.cum; let lo = 0, hi = c.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (c[m] <= s) lo = m; else hi = m } const a = this.p[lo], b = this.p[hi], t = (s - c[lo]) / (c[hi] - c[lo] || 1); return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t] }
  /** Unit direction along the line, taken over 8 m. */
  dir(s: number): [number, number] { const a = this.on(Math.max(0, s - 4)), b = this.on(Math.min(this.len, s + 4)), l = Math.hypot(b[0] - a[0], b[2] - a[2]) || 1; return [(b[0] - a[0]) / l, (b[2] - a[2]) / l] }
  /** Point `off` metres to the right of the line and `up` over it. */
  at(s: number, off = 0, up = 0): V3 { const p = this.on(s), d = this.dir(s); return [p[0] - d[1] * off, p[1] + up, p[2] + d[0] * off] }
  /** Metres along the line beside a place, and how far to the right of it the place lies. */
  find(x: number, z: number): [s: number, off: number] {
    let b = 1e9, s = 0; for (let i = 0; i + 1 < this.p.length; i++) { const p = this.p[i], q = this.p[i + 1], ex = q[0] - p[0], ez = q[2] - p[2], t = Math.max(0, Math.min(1, ((x - p[0]) * ex + (z - p[2]) * ez) / (ex * ex + ez * ez || 1))), d = Math.hypot(p[0] + ex * t - x, p[2] + ez * t - z); if (d < b) { b = d; s = this.cum[i] + (this.cum[i + 1] - this.cum[i]) * t } }
    const a = this.on(s), d = this.dir(s); return [s, (z - a[2]) * d[0] - (x - a[0]) * d[1]]
  }
  /** The longest span that keeps the straight wire within 0.3 m of the middle of the track. */
  span(s: number) { const a = this.dir(s - 12), b = this.dir(s + 12), k = Math.abs(a[0] * b[1] - a[1] * b[0]) / 24; return Math.min(SPAN, Math.sqrt(8 * 0.3 / (k + 1e-6))) }
}
/** An arm that holds the wires of one track: from its post to the wire, both in metres from the mast towards the line. */
export interface Arm { from: number; to: number }
export interface Mast { s: number; x: number; /** the deck's line */ y: number; z: number; /** towards the line */ ix: number; iz: number; arms: Arm[]; /** posts that hang from the beam of a portal of this length */ beam?: number; hung?: number[]; /** empty brackets beside it, metres along */ spare: number[]; /** the wires end here */ last?: boolean; no: string }
export interface Wire { s: number; a: V3; b: V3; sag: number; r: number }
export interface Net { way: Way; masts: Mast[]; wires: Wire[]; /** open stretches, [from, to] */ open: [number, number][] }
interface Hold { s: number; p: V3; carry: number }

/** Where masts stand between two places: `a` and `b` say whether a post stands there already (a station, a measured mast) or the line is open. */
function places(way: Way, from: number, to: number, a: boolean, b: boolean): number[] {
  const D = [0], n = Math.max(2, Math.ceil((to - from) / 2)), S = (i: number) => from + (to - from) * i / n; for (let i = 1; i <= n; i++) D.push(D[i - 1] + (S(i) - S(i - 1)) / way.span((S(i) + S(i - 1)) / 2))
  const half = (a ? 0 : 0.5) + (b ? 0 : 0.5), N = Math.max(1, Math.round(D[n] - half)), step = D[n] / (N + half), out: number[] = []; let i = 0
  for (let k = a ? 1 : 0; ; k++) { const d = (k + (a ? 0 : 0.5)) * step; if (d > D[n] - (b ? 0.5 : 0.3) * step) break; while (D[i + 1] < d) i++; out.push(S(i) + (S(i + 1) - S(i)) * (d - D[i]) / (D[i + 1] - D[i])) } return out
}
/** Contact wire, the wire that carries it and the droppers between, from support to support. */
function string(out: Wire[], H: readonly Hold[]) {
  for (let i = 0; i + 1 < H.length; i++) { const a = H[i], b = H[i + 1], L = Math.hypot(b.p[0] - a.p[0], b.p[2] - a.p[2]), s = (a.s + b.s) / 2, up = (q: Hold, h: number): V3 => [q.p[0], q.p[1] + h, q.p[2]], sag = L * L / 2800 /* guess: 0.34 m in a span of 31 m */; if (L < 0.5) continue
    out.push({ s, a: up(a, CONTACT), b: up(b, CONTACT), sag: 0, r: 0.0065 }, { s, a: up(a, a.carry), b: up(b, b.carry), sag, r: 0.007 }); const n = Math.max(1, Math.round(L / 6.5))
    for (let k = 0; k < n; k++) { const t = (k + 0.5) / n, x = a.p[0] + (b.p[0] - a.p[0]) * t, z = a.p[2] + (b.p[2] - a.p[2]) * t, y = a.p[1] + (b.p[1] - a.p[1]) * t; out.push({ s, a: [x, y + CONTACT, z], b: [x, y + a.carry + (b.carry - a.carry) * t - 4 * sag * t * (1 - t), z], sag: 0, r: 0.0035 }) } }
}
/** Wires of one line that runs between stations. `ends` are [from, to] of its stations; `fixed` the measured masts at a dead end that comes first. */
function net(way: Way, ends: [number, number][], dead: number[] | null, sep?: (s: number) => number, lead?: Hold[][]): Net {
  const N: Net = { way, masts: [], wires: [], open: [] }, reach = way.half + OUT - TRACK; let from = 0, no = 1
  for (let e = 0; e <= ends.length; e++) {
    const to = e < ends.length ? ends[e][0] : way.len, st = [e > 0, e < ends.length]; if (to - from > 2) { N.open.push([from, to])
      // The posts in a station stand 5 m inside its ends.
      const known = !e && dead ? dead : [], a0 = known.length ? known[known.length - 1] : st[0] ? from - 5 : from, S = [...known, ...places(way, a0, st[1] ? to + 5 : to, st[0] || !!known.length, st[1])], T: Hold[][] = [[], []], E: Hold[][] = [[], []]
      const hold = (s: number, off: number, carry = CARRY): Hold => ({ s, p: way.at(s, off), carry }), roof = (s: number, k: number): Hold => ({ s, p: way.at(s, k * 4, EAVE), carry: 0 })
      if (st[0]) for (const i of [0, 1]) { const k = i ? 1 : -1; T[i].push(hold(from, k * TRACK, INSIDE)); E[i].push(roof(from, k)) }
      S.forEach((s, j) => {
        const d = way.dir(s), last = !e && !!dead && !j, g = sep ? sep(s) : 0, gate = g > 1.2 && g < 9.6, near = way.span(s) < 28, z = near ? 0 : j % 2 ? 0.2 : -0.2 /* the wire goes from side to side so that it does not cut a groove into the pantograph */, spare = dead?.length && s < 200 ? [-7, 7] : j % 2 ? [7] : []
        for (const i of [0, 1]) { const k = i ? 1 : -1, shift = !i && g > 0 && g < 9.6 ? g : 0, off = k * (way.half + OUT + shift), p = way.at(s, off), t = k * TRACK + z
          const M: Mast = { s, x: p[0], y: p[1], z: p[2], ix: d[1] * k, iz: -d[0] * k, arms: [], spare: gate ? [] : spare, last, no: `${Math.floor(s / 1000)}/${no++}` }; N.masts.push(M)
          if (last) T[i].push(hold(s, off - k * 0.2)); else if (gate) { // Three or four tracks between two masts: a beam from one to the other, and posts that hang from it between the tracks.
            if (i) { M.beam = 2 * (way.half + OUT) + g; M.arms.push({ from: 0, to: reach - z }, { from: way.half + OUT, to: way.half + OUT + TRACK - z }); M.hung = [way.half + OUT]; if (g > 3.2) { M.hung.push(way.half + OUT + g); M.arms.push({ from: way.half + OUT + g, to: way.half + OUT + g - TRACK - z }) } T[1].push(hold(s, t)) }
            else { M.arms.push({ from: 0, to: reach + z }); T[0].push(hold(s, t)); lead![0].push(hold(s, -g - TRACK + z)); if (g > 3.2) lead![1].push(hold(s, -g + TRACK + z)) } }
          else { M.arms.push({ from: 0, to: reach + shift - k * z }); T[i].push(hold(s, t)); if (!i && sep && g <= 1.2) for (const l of lead!) { l.length = 0; l.push(hold(s, t)) } }
          E[i].push({ s, p: [p[0] + M.ix * 0.5, p[1] + EARTH, p[2] + M.iz * 0.5], carry: 0 }) } })
      if (st[1]) for (const i of [0, 1]) { const k = i ? 1 : -1; T[i].push(hold(to, k * TRACK, INSIDE)); E[i].push(roof(to, k)) } else for (const i of [0, 1]) { const k = i ? 1 : -1; T[i].push(hold(to, k * TRACK)); E[i].push({ s: to, p: way.at(to, k * (way.half - 0.3), EARTH), carry: 0 }) }
      for (const t of T) string(N.wires, t); for (const l of E) for (let j = 0; j + 1 < l.length; j++) { const a = l[j].p, b = l[j + 1].p, L = Math.hypot(b[0] - a[0], b[2] - a[2]); N.wires.push({ s: (l[j].s + l[j + 1].s) / 2, a, b, sag: L * L / 2200, r: 0.0075 }) } }
    if (e < ends.length) from = ends[e][1] } return N
}
const ends = (way: Way, S: readonly (readonly number[])[]): [number, number][] => S.map(q => [way.find(q[0], q[1])[0], way.find(q[2], q[3])[0]].sort((a, b) => a - b) as [number, number]).sort((a, b) => a[0] - b[0])

let made: { decks: unknown; nets: Partial<Record<string, Net>> } | null = null
/** The lines with an overhead line of their own, found once from the decks. */
export function nets(ctx: Pick<Ctx, 'ground'>): Partial<Record<string, Net>> {
  const decks = ctx.ground.decks; if (made?.decks === decks) return made.nets; const out: Partial<Record<string, Net>> = {}, mid = (q: { a: number[]; b: number[] }) => [(q.a[0] + q.b[0]) / 2, (q.a[1] + q.b[1]) / 2] as const, over = (q: { a: number[]; b: number[]; line?: string }) => track(decks, ...mid(q), q.line), blue = over(SITES.raidurg), south = over(SITES.erragadda), inner = over(SITES.ameerpet), red = decks.find(d => d.name === MAIN), lead = decks.find(d => d.name === LEAD); made = { decks, nets: out }
  const halts = (d: unknown) => Object.values(SITES).filter(q => over(q) === d).map(q => [...q.a, ...q.b])
  if (blue) { const w = new Way(blue.pts, blue.w); out[BLUE] = net(w, ends(w, halts(blue)), []) }
  if (south && south !== red) { const w = new Way(south.pts, south.w); out[RED_SOUTH] = net(w, ends(w, halts(south)), null) }
  if (inner && inner !== south && inner !== red) { const w = new Way(inner.pts, inner.w); out[RED_INNER] = net(w, ends(w, halts(inner)), null) }
  if (red) { const w = new Way(red.pts, red.w), E = ends(w, [PLATFORM, ...halts(red)]); if (!lead) { out[MAIN] = net(w, E, [15, 45, 78]); return out }
    // Beside the turnout the northern masts stand on the parapet of the lead, until the lead is so far away that it has masts of its own on both sides.
    const line = [...fork(red, lead).route, ...lead.pts.slice(1)].map(p => w.find(p[0], p[2])).filter((p, i, l) => !i || p[0] > l[i - 1][0]), t0 = w.find(TURN, red.pts[0][2])[0], sep = (s: number) => { if (s < t0 || s > line[line.length - 1][0]) return s < t0 ? 0 : 99; let i = 1; while (i < line.length - 1 && line[i][0] < s) i++; const a = line[i - 1], b = line[i]; return -(a[1] + (b[1] - a[1]) * Math.max(0, Math.min(1, (s - a[0]) / (b[0] - a[0] || 1)))) }
    const H: Hold[][] = [[], []]; out[MAIN] = net(w, E, [15, 45, 78], sep, H)
    const v = new Way(lead.pts, lead.w); let s0 = 0; while (s0 < 80 && -w.find(...((p): [number, number] => [p[0], p[2]])(v.at(s0)))[1] < 2 * (w.half + OUT) + 1.8) s0++
    const L: Net = { way: v, masts: [], wires: [], open: [[0, v.len]] }, S = [s0, ...places(v, s0, v.len, true, false)], E2: Hold[][] = [[], []]; let no = 1
    S.forEach((s, j) => { const d = v.dir(s), z = v.span(s) < 28 ? 0 : j % 2 ? 0.2 : -0.2, end = j === S.length - 1; for (const i of [0, 1]) { const k = i ? 1 : -1, off = k * (v.half + OUT), p = v.at(s, off); L.masts.push({ s, x: p[0], y: p[1], z: p[2], ix: d[1] * k, iz: -d[0] * k, arms: end ? [] : [{ from: 0, to: v.half + OUT - TRACK - k * z }], spare: [], last: end, no: `D/${no++}` }); H[i].push({ s, p: v.at(s, end ? off - k * 0.2 : k * TRACK + z), carry: CARRY }); E2[i].push({ s, p: [p[0] + d[1] * k * 0.5, p[1] + EARTH, p[2] - d[0] * k * 0.5], carry: 0 }) } })
    for (const h of H) string(L.wires, h); for (const l of E2) for (let j = 0; j + 1 < l.length; j++) { const a = l[j].p, b = l[j + 1].p, n = Math.hypot(b[0] - a[0], b[2] - a[2]); L.wires.push({ s: (l[j].s + l[j + 1].s) / 2, a, b, sag: n * n / 2200, r: 0.0075 }) }
    for (const q of L.wires) q.s = Math.max(0, Math.min(v.len, v.find((q.a[0] + q.b[0]) / 2, (q.a[2] + q.b[2]) / 2)[0])); out[LEAD] = L }
  return out
}
