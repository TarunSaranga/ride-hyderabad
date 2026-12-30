import type { Mesher } from '../../core/mesh'
import type { Ctx } from '../../core/types'
/**
 * Where the Blue Line stations stand and how they hang on the track. Facts: docs/research/landmarks/metro-stations.json.
 * Everything is modelled in the station's own frame: `s` metres along the line from the middle of the station (first end negative), `v` metres to the
 * right of that way, `h` metres above the platform floor. In the Mesher that is x = v, y = h, z = -s.
 * The track is the one in decks.json. While it lies lower or beside the measured one, station and platforms follow it, so that trains keep to the edge.
 */
export interface Site { id: string; name: string; /** the two ends of the box, x and z, along the middle of the road */ a: [number, number]; b: [number, number]; /** measured height of the platform floor, m above 560 */ platform: number; /** the spine sits this much shallower on its piers than at the measured stations, m */ lift?: number; /** name of its line, where two lines run side by side */ line?: string; /** the box stands on columns of its own, not on a spine: nothing below the platform is ever pressed together */ box?: true
  /** everything left of the line from 4.4 m on is drawn narrower, so that the edge of the platform lies here: the next line is that near */ narrow?: number }
export const SITES: Record<'raidurg' | 'hitec' | 'durgam' | 'madhapur' | 'peddamma' | 'checkpost' | 'road5' | 'yusufguda' | 'jntu' | 'kphb' | 'madhura' | 'ameerpetBlue' | 'begumpet' | 'kukatpally' | 'balanagar' | 'moosapet' | 'bharat' | 'erragadda' | 'srnagar' | 'esi' | 'ameerpet' | 'punjagutta' | 'khairatabad', Site> = {
  raidurg: { id: 'metro-raidurg', name: 'Raidurg metro station', a: [-619.1, -536.1], b: [-616.7, -397.1], platform: 50.0 },
  hitec: { id: 'metro-hitec', name: 'HITEC City metro station', a: [-20.9, -1265.5], b: [65.4, -1157.6], platform: 37.4 },
  durgam: { id: 'metro-durgam', name: 'Durgam Cheruvu metro station', a: [464.9, -603.4], b: [517.2, -474.3], platform: 27.0 },
  madhapur: { id: 'metro-madhapur', name: 'Madhapur metro station', a: [1809.9, 8.8], b: [1879.8, 127.7], platform: 32.3 },
  /** laser on the tracks, 41.3 */ peddamma: { id: 'metro-peddamma', name: 'Peddamma Gudi metro station', a: [2648.75, 783.54], b: [2765.72, 858.46], platform: 42.5 },
  /** level +-1.5 m, from the slope of the line beside it */ checkpost: { id: 'metro-checkpost', name: 'Jubilee Hills Check Post metro station', a: [3198.74, 1017], b: [3325.18, 1150.53], platform: 54.0 },
  /** laser on the ridge of the roof */ road5: { id: 'metro-road5', name: 'Road No. 5 Jubilee Hills metro station', a: [4195.6, 855.85], b: [4327.05, 900.25], platform: 17.9 },
  /** level not measured: 15 m from the street to the deck, as at the others (pipeline/section/metro.py) */ yusufguda: { id: 'metro-yusufguda', name: 'Yusufguda metro station', a: [4681.55, 384.6], b: [4731.05, 254.85], platform: 5.9 },
  // Red Line, east of Miyapur. Boxes: OpenStreetMap ways 635386173 and 635386174. Levels: NASA's laser on the viaduct 80 and 160 m east of JNTU College and between the roof halves of KPHB Colony (pipeline/kphb/facts.py).
  jntu: { id: 'metro-jntu', name: 'JNTU College metro station', a: [557.55, -6721.35], b: [695.35, -6702.45], platform: 49.92, lift: 1.4 },
  kphb: { id: 'metro-kphb', name: 'KPHB Colony metro station', a: [1931.15, -6203.8], b: [2056.2, -6142.4], platform: 38.04, lift: 1.4 },
  // Boxes: OpenStreetMap ways 635386175 to 635386179. Levels: laser beside Balanagar; Bharat Nagar from the flyover next to it on photos; guess: 15 m over the street at the other two (pipeline/moosapet/facts.py).
  kukatpally: { id: 'metro-kukatpally', name: 'Kukatpally metro station', a: [2999.98, -5271.57], b: [3080.18, -5156.25], platform: 22.3, lift: 1.4 },
  balanagar: { id: 'metro-balanagar', name: 'Dr. B.R. Ambedkar Balanagar metro station', a: [4083.94, -4335.55], b: [4198.68, -4258.4], platform: 0.7, lift: 1.4 },
  moosapet: { id: 'metro-moosapet', name: 'Moosapet metro station', a: [4525.38, -3828.66], b: [4602.92, -3712.41], platform: -0.3, lift: 1.4 },
  bharat: { id: 'metro-bharat', name: 'Bharat Nagar metro station', a: [4969.28, -2941.96], b: [5026.54, -2814.25], platform: -2.6, lift: 1.4 },
  /** on the Red Line; level not measured either */ erragadda: { id: 'metro-erragadda', name: 'Erragadda metro station', a: [5336.25, -2193.05], b: [5391.75, -2062.4], platform: 5.6 },
  // Ameerpet's section; heights and places: pipeline/ameerpet/facts.py. Madhura Nagar and Punjagutta: the crown of their roofs by laser. Ameerpet: two lines on two floors of one box, solved on street photos of 2018 to 2020; the level itself +-1.5 m
  madhura: { id: 'metro-madhura', name: 'Madhura Nagar metro station', a: [5898.9, 165.1], b: [6006.1, 76.35], platform: -8.38 },
  ameerpetBlue: { id: 'metro-ameerpet-blue', name: 'Ameerpet metro station, Blue Line', a: [6494.0, 210.6], b: [6565.6, 337.0], platform: -15.88, line: 'Hyderabad Metro Blue Line', box: true, narrow: 7.62 },
  begumpet: { id: 'metro-begumpet', name: 'Begumpet metro station', a: [7826.0, 103.5], b: [7885.5, -27.5], platform: -18.38 },
  /** level: the crown of the roof by laser (pipeline/sanathnagar/facts.py) */ esi: { id: 'metro-esi', name: 'ESI Hospital metro station', a: [5848.5, -1098.1], b: [5913.1, -972.6], platform: 1.17, lift: 1.4 },
  srnagar: { id: 'metro-srnagar', name: 'S.R. Nagar metro station', a: [6198.0, -462.75], b: [6267.2, -343.95], platform: -3.88, lift: 1.4 },
  ameerpet: { id: 'metro-ameerpet', name: 'Ameerpet metro station', a: [6512.6, 203.7], b: [6584.0, 330.0], platform: -9.68, line: 'Miyapur Red Line', box: true },
  punjagutta: { id: 'metro-punjagutta', name: 'Punjagutta metro station', a: [7202.7, 989.0], b: [7280.2, 1104.8], platform: -12.58, box: true },
  // Box: OpenStreetMap way 635386189. Level: laser on the viaduct 60 m before and 150 m behind it (pipeline/hussain-sagar/facts.py).
  khairatabad: { id: 'metro-khairatabad', name: 'Khairatabad metro station', a: [8258.05, 2876.5], b: [8277.1, 2998.9], platform: -28.38, lift: 1.4 },
}
/** Platform floor over the line of decks.json: top of the rail 0.34 (src/ground/deck.ts, PLAN.rail in src/traffic/metro.ts) and door sill 0.95 above it, 3 cm to spare. */
const OVER = 1.32
/** Levels in metres from the platform floor. */
export const LV = { floor: -7.3, box: -7.5, spine: -10.3, eave: 3.8, crown: 7.3, soffit: -0.55, half: 10, edge: 3.55 }
/** Lowest clear height under the spine in the middle of the road; the box itself stays higher. */
const CLEAR = 5.1
/** Where the shallower spine of the Red Line stations begins to differ, and where all of the difference is reached: below the floor of the box, above the heads of the piers; only between the edges of the box. */
const KINK = -7.7, FULL = -10.3, SIDE = 9.99
const raise = (h: number, d: number) => !d || h >= KINK ? h : h <= FULL ? h + d : h + d * (KINK - h) / (KINK - FULL)
const lower = (h: number, d: number) => !d || h >= KINK ? h : h <= FULL + d ? h - d : KINK - (KINK - h) / (1 - d / (KINK - FULL))

/** The viaduct that passes a place: a line whose middle part is not built yet has several pieces of one name. */
export const track = <D extends { kind: string; name?: string; pts: readonly (readonly number[])[] }>(decks: readonly D[] | undefined, x: number, z: number, name?: string, within = 40): D | undefined => {
  let best: D | undefined, bd = within; for (const d of decks ?? []) { if (d.kind !== 'metro' || name && d.name !== name) continue; for (const p of d.pts) { const q = Math.hypot(p[0] - x, p[2] - z); if (q < bd) { bd = q; best = d } } } return best
}

export class Frame {
  readonly L: number; readonly x: number; readonly z: number; readonly ux: number; readonly uz: number; readonly h: number; readonly site: Site; /** where the line ends behind the last end, metres from the middle; 0 where it runs on */ tail = 0; private ground: Ctx['ground']
  /** per metre from s = -LIM: sideways shift, platform height, and how far the part below the platform is pressed together (1 = as measured) */
  private off: Float32Array; private py: Float32Array; private k: Float32Array; private static LIM = 110
  constructor(site: Site, ground: Ctx['ground'], measured: boolean) {
    this.site = site; this.ground = ground
    const [a, b] = [site.a, site.b], N = Frame.LIM * 2 + 1; this.L = Math.hypot(b[0] - a[0], b[1] - a[1]); this.x = (a[0] + b[0]) / 2; this.z = (a[1] + b[1]) / 2; this.ux = (b[0] - a[0]) / this.L; this.uz = (b[1] - a[1]) / this.L; this.h = Math.atan2(this.ux, -this.uz) * 180 / Math.PI
    this.off = new Float32Array(N); this.py = new Float32Array(N).fill(site.platform); this.k = new Float32Array(N).fill(1)
    const line = measured ? undefined : track(ground.decks, this.x, this.z, site.line)?.pts, seg: number[][] = []; if (!line) return
    for (let i = 0; i + 1 < line.length; i++) { const p = line[i], q = line[i + 1], s0 = this.s(p[0], p[2]), s1 = this.s(q[0], q[2]), v0 = this.v(p[0], p[2]); if (Math.abs(v0) < 25 && Math.max(s0, s1) > -Frame.LIM - 20 && Math.min(s0, s1) < Frame.LIM + 20 && s1 !== s0) seg.push([s0, s1, v0, this.v(q[0], q[2]), p[1], q[1]]) }
    const H = this.L / 2; let lo = 1e9; if (!seg.length) return
    for (const p of [line[0], line[line.length - 1]]) { const s = this.s(p[0], p[2]); if (Math.abs(this.v(p[0], p[2])) < 12 && s > H && s < H + 80) this.tail = s }
    for (let i = 0; i < N; i++) { const s = i - Frame.LIM; let best = seg[0], bd = 1e9; for (const g of seg) { const d = Math.max(Math.min(g[0], g[1]) - s, s - Math.max(g[0], g[1]), 0); if (d < bd) { bd = d; best = g } } const t = Math.max(0, Math.min(1, (s - best[0]) / (best[1] - best[0]))); this.off[i] = best[2] + (best[3] - best[2]) * t; this.py[i] = best[4] + (best[5] - best[4]) * t + OVER }
    // Beyond the ends the station keeps the level it has there: bridges and stairs start level.
    const i0 = Math.ceil(Frame.LIM - H), i1 = Math.floor(Frame.LIM + H); for (let i = 0; i < N; i++) if (i < i0 || i > i1) { const e = i < i0 ? i0 : i1; this.py[i] = this.py[e]; this.off[i] = this.off[e] }
    for (let i = i0; i <= i1; i++) { const p = this.at(i - Frame.LIM, 0); lo = Math.min(lo, (this.py[i] - ground.base(p[0], p[1]) - CLEAR) / -(LV.spine + (site.lift ?? 0))) } if (!site.box) this.k.fill(Math.max(0.5, Math.min(1, lo)))
  }
  s(x: number, z: number) { return (x - this.x) * this.ux + (z - this.z) * this.uz }
  v(x: number, z: number) { return -(x - this.x) * this.uz + (z - this.z) * this.ux }
  private tab(t: Float32Array, s: number) { const q = Math.max(0, Math.min(t.length - 1.001, s + Frame.LIM)), i = q | 0; return t[i] + (t[i + 1] - t[i]) * (q - i) }
  /** World x and z of a point of the station. */
  at(s: number, v: number): [number, number] { const o = v + this.tab(this.off, s); return [this.x + this.ux * s - this.uz * o, this.z + this.uz * s + this.ux * o] }
  /** World height of level h at s; `v` matters under the box only, where the spine of some stations is shallower. */
  y(s: number, h: number, v = 1e9) { const q = Math.abs(v) < SIDE ? raise(h, this.site.lift ?? 0) : h; return this.tab(this.py, s) + (q < 0 ? q * this.tab(this.k, s) : q) }
  /** Level that has world height y at s. */
  lev(s: number, y: number, v = 1e9) { const d = y - this.tab(this.py, s), q = d < 0 ? d / this.tab(this.k, s) : d; return Math.abs(v) < SIDE ? lower(q, this.site.lift ?? 0) : q }
  /** Ground under a point, world height and as a level. */
  ground0(s: number, v: number) { const p = this.at(s, v); return this.ground.base(p[0], p[1]) } low(s: number, v: number) { return this.lev(s, this.ground0(s, v), v) }
  /** Compass heading of a direction given in the station's frame: 0 = along the line, 90 = to its right. */
  head(d: number) { return ((this.h + d) % 360 + 360) % 360 }
  /** Sideways place after the narrowing of `narrow`: 4.4 m stays, 10 m becomes `narrow`. */
  private slim(v: number) { const w = this.site.narrow; return !w || v > -4.4 ? v : v > -10 ? -4.4 + (v + 4.4) * (w - 4.4) / 5.6 : -w + (v + 10) * 0.02 }
  /** Runs `f` in the station's frame (x = v, y = level, z = -s) and then lays the new corners on the real line. */
  draw(m: Mesher, at: readonly [number, number], y0: number, f: () => void) {
    const n0 = m.b.map(b => b.nv), box = m.b.map(b => b.box); for (const b of m.b) b.box = [Infinity, Infinity, Infinity, -Infinity, -Infinity, -Infinity]
    m.push().move(this.x - at[0], 0, this.z - at[1]).turn(this.h); f(); m.pop(); const ox = this.x - at[0], oz = this.z - at[1], { ux, uz } = this
    m.b.forEach((b, i) => { const P = b.pos, B = box[i]; for (let j = n0[i] * 3, e = b.nv * 3; j < e; j += 3) { const s = (P[j] - ox) * ux + (P[j + 2] - oz) * uz, v = (P[j + 2] - oz) * ux - (P[j] - ox) * uz, o = this.tab(this.off, s) + this.slim(v) - v, X = P[j] -= uz * o, Y = P[j + 1] = this.y(s, P[j + 1], v) - y0, Z = P[j + 2] += ux * o
      if (X < B[0]) B[0] = X; if (Y < B[1]) B[1] = Y; if (Z < B[2]) B[2] = Z; if (X > B[3]) B[3] = X; if (Y > B[4]) B[4] = Y; if (Z > B[5]) B[5] = Z } b.box = B })
  }
}
const made = new WeakMap<object, Map<string, Frame>>()
/** One frame per station and world, made once. `?metro=measured` shows the stations at their measured heights whatever the line does (for pictures beside photos). */
export const frame = (site: Site, ctx: Ctx) => { let m = made.get(ctx.ground); if (!m) made.set(ctx.ground, m = new Map()); let f = m.get(site.id); if (!f) m.set(site.id, f = new Frame(site, ctx.ground, ctx.params?.get('metro') === 'measured')); return f }
