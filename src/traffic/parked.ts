// Parked two-wheelers, cars, autos and small lorries beside the road: in small groups before houses and shops, on the bare earth or the footpath's edge, in long rows before campuses.
// Nothing stands on the driven part, so the simulation does not have to know; only some at landmarks do (`blocks`, stands.ts). Worked out piece by piece
// as the player comes near.
import type { Ctx } from '../core/types'
import { reserveCurbs } from '../areas/miyapur/curbs.ts'
import { Atlas } from '../game/atlas'
import { hash2 } from '../core/rng'
import { SURF } from '../core/surfaces'
import { open } from '../people/marks'
import { TURN } from './net'
import type { TrafficSim } from './sim'
import type { Row } from './stands'
import type { State } from './blows'
import { AREA, K, TYPES } from './types'

export interface Slot { x: number; y: number; z: number; h: number; type: number; seed: number; grade: number; lean: number; road?: boolean; /** with a delivery box */ box?: boolean; /** packets it was drawn with last (thin.ts) */ bits?: number; /** row in the damage table (harm.ts); its alarm sounds until then */ hurt?: number; alarm?: number; /** its number for others, and what has happened to it (blows.ts) */ ref?: number; state?: State; /** lies on its side: its wall is low */ low?: boolean }
interface Piece { x: number; z: number; slots: Slot[]; key: string }
const STEP = 26, SPAN = 8, REACH = 150
/** Free metres at the ends of a road, where others turn in. Side lanes and driveways cut a busy street into bits of 16 to 25 m: there cars stand up to the mouth of the lane. */ const lead = (len: number) => len < 34 ? Math.min(2, (len - SPAN) / 2) : 8
export class Parked {
  private s: TrafficSim; private ctx: Ctx; private made = new Map<number, Piece>(); private stamp: Int32Array; private tick = 0; private near: number[] = []; private at = { x: 1e9, z: 1e9 }; private todo: { l: number; k: number; d: number }[] = []; /** nearest first */ list: Slot[] = []; version = 0; max: number
  private reserved: (x:number,z:number)=>boolean
  private okay = new Set<number>(); /** rows the landmarks ask for */ rows: Row[] = []; /** those of the list that stand on the driven part */ blocks: Slot[] = []
  constructor(ctx: Ctx, s: TrafficSim, max: number) { this.ctx = ctx; this.s = s; this.max = max; this.stamp = new Int32Array(s.net.nLinks); for (const k of ['dirt', 'shoulder', 'footpath', 'path', 'plaza', 'plot', 'soil']) this.okay.add(SURF[k])
    this.reserved = reserveCurbs(Atlas.of(ctx.roads).halts.values())
  }
  /** Roads of another area have come. */
  grown() { const a = new Int32Array(this.s.net.nLinks); a.set(this.stamp); this.stamp = a }
  update(x: number, z: number) {
    const { net } = this.s; let news = false
    if (Math.hypot(x - this.at.x, z - this.at.z) > 22) {
      this.at = { x, z }; news = true; this.todo.length = 0; net.linksNear(x, z, REACH, this.near, this.stamp, ++this.tick); const p = { x: 0, y: 0, z: 0, tx: 0, tz: 0, lo: 0, hi: 0, slope: 0 }
      // Where side lanes follow each other closely the net has one long crossing, and the way straight over it is part of the street too.
      for (let i = 0, m = this.near.length; i < m; i++) { const l = this.near[i]; if (!net.con[l] && net.rank[l] < 5) for (let c = net.out0[l], e = c + net.outN[l]; c < e; c++) if (net.turn[c] === TURN.STRAIGHT && net.len[c] > 13 && !net.junctions[net.jn[c]]?.signal) this.near.push(c) }
      for (const l of this.near) { if (net.flag[l] & (1 | 8) || net.rank[l] > 4 || net.len[l] < 10 || this.s.area[l] === AREA.BRIDGE) continue; const n = Math.ceil(Math.floor((net.len[l] - 2 * lead(net.len[l])) / SPAN) / 3); for (let k = 0; k < n; k++) { const key = l * 256 + k; if (this.made.has(key)) continue; net.at(l, Math.min(8 + k * STEP + STEP / 2, net.len[l]), 0, p); const d = Math.hypot(p.x - x, p.z - z); if (d < REACH) this.todo.push({ l, k, d }) } }
      this.rows.forEach((q, k) => { const d = Math.hypot(q.x - x, q.z - z); if (d < REACH && !this.made.has(-1 - k) && open(q.m, this.s.world.hour)) this.todo.push({ l: -1, k, d }) })
      this.todo.sort((a, b) => b.d - a.d)
      for (const [k, q] of this.made) if (Math.hypot(q.x - x, q.z - z) > REACH + 60) { if (q.key) this.ctx.solids.remove(q.key); this.made.delete(k) }
    }
    // Two pieces a frame at most: each asks the ground and the walls a few times.
    for (let n = 0; n < 2 && this.todo.length; n++) { const q = this.todo.pop()!; if (q.l < 0 ? this.row(q.k) : this.make(q.l, q.k)) news = true }
    if (news) { const all: Slot[] = []; for (const q of this.made.values()) for (const s of q.slots) all.push(s); all.sort((a, b) => (a.x - x) ** 2 + (a.z - z) ** 2 - (b.x - x) ** 2 - (b.z - z) ** 2); if (all.length > this.max) all.length = this.max; this.list = all; this.blocks = all.filter(q => q.road); this.version++ }
  }
  /** A row at a landmark: its places are given, only the height and the walls are asked. */
  private row(k: number) {
    const q = this.rows[k], G = this.ctx.ground, piece: Piece = { x: q.x, z: q.z, slots: [], key: '' }; this.made.set(-1 - k, piece)
    for (const s of q.list) { const t = TYPES[s.type], g = G.at(s.x, s.z, s.y ?? -1e3), hx = Math.sin(s.h), hz = -Math.cos(s.h); if (this.blocked(s.x, s.z, g.y, t.two ? 0.45 : t.W / 2)) continue; piece.slots.push({ x: s.x, y: g.y, z: s.z, h: s.h, type: s.type, seed: s.seed, grade: Math.atan2(g.nx * -hx + g.nz * -hz, g.ny), lean: t.two ? -0.13 : 0, road: s.road, box: s.box }) }
    return this.walls(piece, 'mark' + k)
  }
  /** Is there a wall within r metres that reaches `tall` metres up? */
  private blocked(x: number, z: number, y: number, r: number, tall = 0.2) {
    const S = this.ctx.solids, D = S.data, q = S.query(x, z, r + 0.3); for (let m = 0; m < q.n; m++) { const o = q.idx[m] * 10; if (D[o + 6] > y + 1.4 || D[o + 7] < y + tall) continue; const ex = D[o + 3] - D[o + 1], ez = D[o + 4] - D[o + 2], w = Math.max(0, Math.min(1, ((x - D[o + 1]) * ex + (z - D[o + 2]) * ez) / (ex * ex + ez * ez || 1))); if (Math.hypot(D[o + 1] + ex * w - x, D[o + 2] + ez * w - z) < D[o + 5] + r) return true } return false
  }
  private make(l: number, k: number) {
    const { net, area } = this.s, G = this.ctx.ground, key = l * 256 + k, u = (n: number) => hash2(key, n) / 4294967296, p = { x: 0, y: 0, z: 0, tx: 0, tz: 0, lo: 0, hi: 0, slope: 0 }, piece: Piece = { x: 0, z: 0, slots: [], key: '' }
    const len = net.len[l], first = lead(len); net.at(l, Math.min(8 + k * STEP + STEP / 2, len), 0, p); piece.x = p.x; piece.z = p.z; this.made.set(key, piece)
    // How much of the roadside is taken. Counted on 18 street photos of Manikonda's main road (Mapillary, June 2020, many shops shut): 8 two-wheelers and 4 cars, autos and small lorries to the
    // 100 m, both sides together, in groups of three to six before the houses, next to none along empty ground. guess: half as many again today, and the other roads by docs/research/street/street-kit.md, section 2.
    const rank = net.rank[l]
    /** Vehicles of one kind, side by side between metre `from` and `from + room` of the piece; `many` of them, or that share of the room; `off` metres from the edge of the road. */
    const group = (v: number, from: number, room: number, what: number, many: number, off: number) => {
      const row = what < 0 ? 0 : what < 0.62 ? 1 : what < 0.84 ? 2 : 3, gap = [0.78, 5.3, 3.3, 5][row], deep = [1.7, 1.95, 1.5, 1.75][row], n = Math.max(1, Math.min(Math.floor(room / gap), Math.round(many < 1 ? many * room / gap : many))), s0 = first + k * STEP + from + u(v) * (room - n * gap), turned = row ? 0 : 1.05 + 0.5 * u(v + 1)
      for (let i = 0; i < n; i++) {
        if (n > 1 && u(v + 20 + i) < 0.14) continue; const s = s0 + (i + 0.5) * gap; if (s > len - first) break; net.at(l, s, 0, p); const d = p.lo - off - deep / 2 - u(v + 50 + i) * 0.15, x = p.x - p.tz * d, z = p.z + p.tx * d
        if (this.reserved?.(x,z)) continue
        if (!this.okay.has(G.surfaceAt(x, z)) || !this.okay.has(G.surfaceAt(x - p.tz * -deep / 2, z + p.tx * -deep / 2))) continue; const g = G.at(x, z, p.y + 0.6), y = g.y; if (g.deck >= 0 || Math.abs(y - p.y) > 0.9) continue
        if ((row ? [-1.3, 0, 1.3].some(q => this.blocked(x + p.tx * q, z + p.tz * q, y, deep / 2 + 0.12)) : this.blocked(x, z, y, 0.85)) || this.rows.some(q => Math.hypot(q.x - x, q.z - z) < 40 && q.list.some(o => Math.hypot(o.x - x, o.z - z) < 3.5))) continue
        const w = u(v + 80 + i), type = row === 0 ? (w < 0.5 ? K.SCOOTER : w < 0.93 ? K.BIKE : K.BIKE + 1) : row === 1 ? (w < 0.4 ? K.HATCH : w < 0.62 ? K.SEDAN : w < 0.72 ? K.SEDAN + 1 : w < 0.86 ? K.SUV : K.SUV + 1) : row === 2 ? K.AUTO : K.LCV + (w < 0.65 ? 0 : 1)
        const h = Math.atan2(p.tx, -p.tz) + (row === 0 ? turned + (u(v + 110 + i) - 0.5) * 0.22 : (u(v + 110 + i) - 0.5) * 0.06), hx = Math.sin(h), hz = -Math.cos(h); piece.slots.push({ x, y, z, h, type, seed: u(v + 140 + i), grade: Math.atan2(g.nx * -hx + g.nz * -hz, g.ny), lean: TYPES[type].two ? -0.13 : 0 }) // on the side stand
      }
    }
    if (area[l] === AREA.CAMPUS) { if (u(1) < 0.62 && len > 34) { const what = u(2); group(0, 1.5, STEP - 3, what < 0.62 ? -1 : what < 0.88 ? 0 : 0.7, 0.4 + 0.599 * u(3), 0.35) } } // long rows before the gates
    else for (let c = 0; c < 3 && first + k * STEP + (c + 1) * SPAN < len - first + 0.5; c++) {
      const v = 200 * (c + 1), seen = u(v + 2); if (u(v + 1) > (rank === 4 ? 0.5 : rank === 3 ? 0.76 : rank === 2 ? 0.7 : 0.5)) continue
      net.at(l, first + k * STEP + (c + 0.5) * SPAN, 0, p); const at = (m: number) => this.blocked(p.x - p.tz * (p.lo - m), p.z + p.tx * (p.lo - m), p.y, 3.2, 2.4); if (u(v + 3) > 0.3 && !at(3.4) && !at(8.4)) continue // most stand before a house
      const two = rank > 2 ? 0.46 : 0.36; group(v, c * SPAN, SPAN, seen < two ? -1 : (seen - two) / (1 - two), seen < two ? 2.5 + 5 * u(v + 4) ** 1.5 : 1 + 1.4 * u(v + 4), seen < two && u(v + 6) < 0.35 ? 1.6 + u(v + 5) : 0.25 + 0.95 * u(v + 5))
    }
    return this.walls(piece, key)
  }
  private piece(s: Slot) { for (const q of this.made.values()) if (q.slots.includes(s)) return q; return null }
  /** The slot with this number. */ find(ref: number) { for (const q of this.made.values()) for (const s of q.slots) if (s.ref === ref) return s; return null }
  /** One of them has fallen over, or stands again: the walls of its row are put up anew. */ rewall(s: Slot) { const q = this.piece(s); if (!q?.key) return; const key = q.key.slice(7); this.ctx.solids.remove(q.key); this.walls(q, key) }
  /** So that nobody rides through them. */
  private walls(piece: Piece, key: number | string) {
    if (!piece.slots.length) return false; const S = this.ctx.solids; piece.key = 'parked:' + key; S.begin(piece.key)
    for (const q of piece.slots) { const t = TYPES[q.type], hx = Math.sin(q.h), hz = -Math.cos(q.h), a = t.L / 2 - 0.1, b = t.two ? 0 : t.W / 2, P = (f: number, r: number): [number, number] => [q.x + hx * f - hz * r, q.z + hz * f + hx * r], lo = q.y - 0.2, hi = q.y + t.H * 0.8; if (t.two) { const m = q.low ? (q.state?.fall?.side ?? 0) * 0.4 : 0; S.addWall(...P(a, m), ...P(-a, m), lo, q.y + (q.low ? 0.5 : 1)) } else { S.addWall(...P(a, b), ...P(a, -b), lo, hi); S.addWall(...P(-a, b), ...P(-a, -b), lo, hi); S.addWall(...P(a, b), ...P(-a, b), lo, hi); S.addWall(...P(a, -b), ...P(-a, -b), lo, hi) } }
    S.end(); return true
  }
}
