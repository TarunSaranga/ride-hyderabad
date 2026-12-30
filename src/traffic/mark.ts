// Puts places on the links: bus stops, speed breakers, stretches under a flyover, campuses, the cable bridge. Pure.
import type { RoadEdge, RoadGraph } from '../core/roads.ts'
import { BUS_STOPS } from './places.ts'
import type { TrafficSim } from './sim.ts'
import { AREA } from './types.ts'

interface DeckLike { kind: string; pts: readonly (readonly number[])[]; w: number; edge?: number; edges?: number[] }
const add = (m: Map<number, number[]>, k: number, v: number) => { const l = m.get(k); if (l) l.push(v); else m.set(k, [v]) }
/** guess: rings round the centres of the IT parks (places.md); roads inside them carry the campus mix. */
const CAMPUS: readonly [number, number, number][] = [[-78, -245, 420], [-179, 713, 230], [-200, -1560, 160]]
/** `places`: bus stops as the street furniture has them (world/scatter/props_places.json); without them the table in places.ts. */
export interface StopPlace { x: number; z: number; h: number; y?: number; edge: number; s: number; dir: number }
/** A boom at an office gate; `both`: one arm across the whole lane. */
export interface GatePlace extends StopPlace { id: string; both: boolean; x: number; z: number }
const spot = { x: 0, y: 0, z: 0, tx: 0, tz: 0, lo: 0, hi: 0, slope: 0 }
/** Where along a link the post at x, z stands: the arm lies across the road there. `s` of the gates is up to 5 m before it. */
function beside(net: TrafficSim['net'], link: number, s: number, x: number, z: number) { let best = 1e9, at = s; for (let u = Math.max(0, s - 12); u <= Math.min(net.len[link], s + 12); u += 0.25) { net.at(link, u, 0, spot); const d = Math.hypot(spot.x - x, spot.z - z); if (d < best) { best = d; at = u } } return at }
/** Where a gate or stop lies on the roads there are now. Its file names an edge by number, and numbers shift whenever the roads are baked anew: if that edge does not pass the place, take the road of the same direction nearest to it. */
export function home(g: RoadGraph, q: { x: number; z: number; y?: number; h: number; edge: number; s: number; dir: number; /** an arm across the whole lane: the direction does not matter */ both?: boolean }): { edge: number; s: number; dir: number } | null {
  if (q.edge >= 0 && q.edge < g.edges.length) { const p = g.point(q.edge, q.s, 0, { edge: 0, s: 0, side: 0, dist: 0, x: 0, y: 0, z: 0, heading: 0 }); if (Math.hypot(p.x - q.x, p.z - q.z) < 9 && along(p.heading, q) > 0.9) return q }
  let best: { edge: number; s: number; dir: number } | null = null, D = 9
  const r = g.nearest(q.x, q.z, 9, q.y, e => { if (e.cls === 'foot' || e.tunnel) return false; let c = 0; for (let i = 0; i + 1 < e.pts.length; i++) { const a = e.pts[i], b = e.pts[i + 1], t = Math.atan2(b[0] - a[0], -(b[2] - a[2])), dx = (a[0] + b[0]) / 2 - q.x, dz = (a[2] + b[2]) / 2 - q.z; if (Math.hypot(dx, dz) < 9 + Math.hypot(b[0] - a[0], b[2] - a[2]) / 2) c = Math.max(c, e.oneway && !q.both ? Math.cos(t - q.h * Math.PI / 180) : Math.abs(Math.cos(t - q.h * Math.PI / 180))) } return c > 0.8 })
  if (r && r.dist < D) { D = r.dist; best = { edge: r.edge, s: r.s, dir: g.edges[r.edge].oneway && !q.both || Math.cos(r.heading - q.h * Math.PI / 180) > 0 ? 1 : -1 } } return best
}
const along = (heading: number, q: { h: number; dir: number }) => Math.cos(heading + (q.dir > 0 ? 0 : Math.PI) - q.h * Math.PI / 180)
type Places = [bumps: readonly number[][], decks: readonly DeckLike[], places?: readonly StopPlace[] | null, gates?: readonly GatePlace[]]
export function mark(s: TrafficSim, ...a: Places) {
  s.stops.clear(); s.bumps.clear(); s.shelter.clear(); s.booms.clear(); s.boomId.length = 0; for (const _ of markNew(s, 0, false, ...a)); let n = 0, b = 0; for (const l of s.stops.values()) n += l.length; for (const l of s.bumps.values()) b += l.length
  return { gates: s.boomId.length, stops: n, bumps: b, shelters: s.shelter.size }
}
/** A place may lie this far from its road, so also outside the roads of its area. */
const BESIDE = 40
/** The same for the links from number `from` on, those of an area that has just come (Net.add), in small pieces; false: all are new. */
export function* markNew(s: TrafficSim, from: number, part: boolean, bumps: Places[0], decks: Places[1], places: Places[2] = null, gates: NonNullable<Places[3]> = []): Generator<void> {
  const { net } = s, box = part ? [Infinity, Infinity, -Infinity, -Infinity] : null // round the new roads, some of which run out of their area
  if (box) for (let l = from; l < net.nLinks; l++) if (!net.con[l]) for (let p = net.p0[l]; p < net.p0[l] + net.pn[l]; p++) { const x = net.px[p], z = net.pz[p]; if (x < box[0]) box[0] = x; if (z < box[1]) box[1] = z; if (x > box[2]) box[2] = x; if (z > box[3]) box[3] = z }
  const g = net.g, all = [0, 1], here = (x: number, z: number) => !box || x > box[0] - BESIDE && x < box[2] + BESIDE && z > box[1] - BESIDE && z < box[3] + BESIDE, on = (edge: number, d: number, at: number) => { const l = net.onLink(edge, d, at); return l && l.link >= from ? l : null }; let nStops = 0, nGates = 0, work = 0
  const drive = (e: RoadEdge) => e.cls !== 'foot' && !e.tunnel
  const stop = (l: { link: number; s: number } | null) => { if (!l || net.con[l.link] || net.len[l.link] < 34) return; add(s.stops, l.link, Math.max(16, Math.min(net.len[l.link] - 14, l.s))); nStops++ }
  if (places) for (const o of places) { if (!here(o.x, o.z)) continue; const q = home(g, o); if (q) stop(on(q.edge, q.dir > 0 ? 0 : 1, q.s)) }
  else for (const [x, z] of BUS_STOPS) { // buses stop on their left: take the direction that has the stop on that side
    if (!here(x, z)) continue; const q = g.nearest(x, z, 28, undefined, e => drive(e) && !e.bridge && /primary|secondary|tertiary|trunk/.test(e.cls)); if (!q) continue; const e = g.edges[q.edge]
    for (const d of all) { if (e.oneway ? d === 1 : (d === 0) !== q.side < 0) continue; stop(on(q.edge, d, q.s)) }
  }
  yield; for (const [x, z] of bumps) { if (!here(x, z)) continue; if (++work % 16 === 0) yield; const q = g.nearest(x, z, 6, undefined, drive); if (!q) continue; for (const d of all) { const l = on(q.edge, d, q.s); if (l && l.s > 0 && l.s < net.len[l.link]) add(s.bumps, l.link, l.s) } }
  for (const m of [s.stops, s.bumps]) for (const [k, l] of m) if (k >= from) l.sort((a, b) => a - b)
  // Under a deck: points every few metres, joined to stretches.
  const under = new Map<number, number[]>()
  for (const d of decks) if (d.kind === 'flyover' || d.kind === 'metro') for (const p of d.pts) { if (!here(p[0], p[2])) continue; if (++work % 8 === 0) yield; for (const off of [-0.5, 0.5]) { const q = g.nearest(p[0], p[2], d.w / 2 + 1, undefined, e => drive(e) && !e.bridge); void off; if (!q || p[1] - q.y < 4.5 || p[1] - q.y > 14) continue; for (const k of all) { const l = on(q.edge, k, q.s); if (l) add(under, l.link, l.s) } } }
  under.forEach((v, l) => { v.sort((a, b) => a - b); let a = v[0], b = a; const out: number[] = []; for (const q of [...v.slice(1), 1e9]) { if (q - b > 14) { if (b - a > 8) out.push(a, b); a = q } b = q } if (out.length) s.shelter.set(l, out) })
  const bridge = new Set(decks.filter(d => d.kind === 'cable').flatMap(d => d.edges ?? (d.edge !== undefined ? [d.edge] : [])))
  yield; for (let l = from; l < net.nLinks; l++) { if (net.con[l]) continue; if (++work % 128 === 0) yield; const p = net.plain(() => net.at(l, net.len[l] / 2, 0, spot)); if (net.chainInfo(l).halves.some(h => bridge.has(h >> 1))) s.area[l] = AREA.BRIDGE; else if (net.rank[l] <= 3 && CAMPUS.some(c => Math.hypot(c[0] - p.x, c[1] - p.z) < c[2])) s.area[l] = AREA.CAMPUS }
  yield; for (const o of gates) { let k = s.boomId.indexOf(o.id); if (k >= 0 && !here(o.x, o.z)) continue; const q = home(g, o); if (!q) continue; if (k < 0) { k = s.boomId.length; s.boomId.push(o.id) } for (const d of o.both ? all : [q.dir > 0 ? 0 : 1]) { const l = on(q.edge, d, q.s); if (l && !net.con[l.link]) { const b = s.booms.get(l.link), at = net.plain(() => beside(net, l.link, l.s, o.x, o.z)); nGates++; if (b) b.push(at, k); else s.booms.set(l.link, [at, k]) } } }
  yield; const by = (list: readonly { x: number; z: number }[], m: number) => !box || list.some(o => o.x > box[0] - m && o.x < box[2] + m && o.z > box[1] - m && o.z < box[3] + m) // these reach that far along the road, so an area without any may still count
  if (!from || nGates || by(gates, 1000)) yield* s.gateWork(); yield; if (!from || nStops || by(places ?? [], 800)) yield* s.busWork()
}
