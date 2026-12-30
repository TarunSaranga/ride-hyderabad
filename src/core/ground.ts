import { cmIn, heightIn, type Relief } from './relief.ts'
import { SURF, SURFACES } from './surfaces.ts'
export interface Hit { y: number; nx: number; ny: number; nz: number; surface: number; deck: number }
export interface Deck { id: string; kind: string; name: string; pts: [number, number, number][]; w: number; thick: number; rail?: string; surf?: number; walk?: [number, number]; /** metres along pts [from, to] of the footway behind a kerb, where it does not go all the way: side roads come in at the foot of a ramp */ kerb?: [number, number]
  /** all road edges carried; `edge` is the first */ edge?: number; edges?: number[]; /** 1..3, -1 for an underpass */ level?: number
  /** metres along pts [from, to]: solid earth between retaining walls, and boxed-over parts of an underpass */ fill?: [number, number][]; cover?: [number, number][]
  /** flyover: metres along pts [from, to] whose piers and girders a landmark draws */ held?: [number, number][]
  /** one box girder carries this deck and the twin that lies against this side (1 right, -1 left), on single piers with flaring heads. `piers`: those that this half draws under the middle of both:
   *  metres along pts, number on its plate, and for a frame over a road the metres from the middle to its left and right leg */ spine?: 1 | -1; piers?: [number, string, number?, number?][]; /** colour of the pipe on the barriers */ pipe?: 'red'; /** colour of the edge lines */ lines?: 'yellow'
  /** a raised median shared with the twin deck that lies against this side: 1 right, -1 left */ median?: 1 | -1; /** metres along pts [from, to] where a landmark draws what stands on the left edge */ open?: [number, number][]; /** a deck that is part of a crossing: no barrier at all, or only on its left side */ bars?: 'none' | 'left'; /** an arm of a crossing up on columns: metres at its start without railing, without divider, and the same at its end */ corner?: [number, number, number, number]; /** keeps its full width up to a joint with narrower parts, where these are the arms of a fork */ full?: true; /** retaining walls of a ramp: cast blocks that stand out by turns, or ribbed panels; without it plain panels */ wall?: 'blocks' | 'ribs'; /** outer sides painted sand */ tone?: 'sand'; /** ribbed panels and the band over them painted with shapes in many colours */ art?: true }
/** The floor between two deck ends that meet at a bend or leave a slit: a level piece bounded by both end lines. `a` and `b` are the deck numbers. */
export interface Landing { a: number; b: number; /** corners in order round the piece */ poly: [number, number][]; /** for each deck end: a point on it, its height, and the direction into the deck */ ends: [number, number, number, number, number][] }
/** Deck ends are cut square, so on the outside of a bend a wedge stays open between two parts. Found once from the deck list, for the wheels here and for the drawn deck in src/ground/deck.ts. */
export function landings(decks: Deck[]): Landing[] {
  const E: { d: number; x: number; y: number; z: number; ux: number; uz: number; hw: number }[] = [], out: Landing[] = []
  decks.forEach((k, d) => { const p = k.pts, n = p.length - 1; if (n < 1 || k.kind === 'metro') return; for (const [a, b] of [[p[0], p[1]], [p[n], p[n - 1]]]) { const x = b[0] - a[0], z = b[2] - a[2], l = Math.hypot(x, z) || 1; E.push({ d, x: a[0], y: a[1], z: a[2], ux: x / l, uz: z / l, hw: k.w / 2 }) } })
  for (let i = 0; i < E.length; i++) for (let j = i + 1; j < E.length; j++) {
    const A = E[i], B = E[j]; if (A.d === B.d || Math.abs(A.x - B.x) > 2.2 || Math.abs(A.z - B.z) > 2.2 || Math.abs(A.y - B.y) > 0.5 || A.ux * B.ux + A.uz * B.uz > 0.72) continue
    const pts = [A, B].flatMap(e => [[e.x - e.uz * e.hw, e.z + e.ux * e.hw], [e.x + e.uz * e.hw, e.z - e.ux * e.hw]] as [number, number][]).sort((p, q) => p[0] - q[0] || p[1] - q[1])
    const turn = (o: number[], p: number[], q: number[]) => (p[0] - o[0]) * (q[1] - o[1]) - (p[1] - o[1]) * (q[0] - o[0]), half = (l: [number, number][]) => { const h: [number, number][] = []; for (const p of l) { while (h.length > 1 && turn(h[h.length - 2], h[h.length - 1], p) <= 1e-9) h.pop(); h.push(p) } h.pop(); return h }
    let poly = [...half(pts), ...half([...pts].reverse())]
    for (const e of [A, B]) { const f = (p: [number, number]) => (p[0] - e.x) * e.ux + (p[1] - e.z) * e.uz, cut: [number, number][] = []; poly.forEach((p, k) => { const q = poly[(k + 1) % poly.length], a = f(p), b = f(q); if (a <= 0) cut.push(p); if (a < 0 !== b < 0 && a !== b) { const t = a / (a - b); if (t > 0 && t < 1) cut.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]) } }); poly = cut }
    poly = poly.filter((p, k) => { const q = poly[(k + 1) % poly.length]; return Math.hypot(p[0] - q[0], p[1] - q[1]) > 0.004 }); let area = 0; poly.forEach((p, k) => { const q = poly[(k + 1) % poly.length]; area += (p[0] * q[1] - q[0] * p[1]) / 2 })
    if (poly.length > 2 && area > 0.004) out.push({ a: A.d, b: B.d, poly, ends: [A, B].map(e => [e.x, e.y, e.z, e.ux, e.uz]) })
  }
  return out
}
/** Height of a landing: from the level of one deck end to that of the other. */
export const landingY = (l: Landing, x: number, z: number) => { const [a, b] = l.ends, p = Math.max(0, -((x - a[0]) * a[3] + (z - a[2]) * a[4])) + 1e-4, q = Math.max(0, -((x - b[0]) * b[3] + (z - b[2]) * b[4])) + 1e-4; return (a[1] * q + b[1] * p) / (p + q) }
/** Is a point on the landing, or at most `m` metres beside it? */
export const onLanding = (l: Landing, x: number, z: number, m = 0) => { const P = l.poly; for (let k = 0; k < P.length; k++) { const a = P[k], b = P[(k + 1) % P.length], ex = b[0] - a[0], ez = b[1] - a[1]; if ((ex * (z - a[1]) - ez * (x - a[0])) < -m * Math.sqrt(ex * ex + ez * ez)) return false } return true }
const HOLE = SURF.hole
const CELL = 16
type WaterBox = readonly [minX:number, minZ:number, maxX:number, maxZ:number, y:number]
/** Cells along a square of the height lattice, and points. */ const SQ = 64, SW = 65
export interface Known { x0: number; z0: number; nx: number; nz: number; step: number; lakeY?: number; waters?: readonly (readonly number[])[] }
/** Heights of everything one can stand or ride on: the height grid, raised kerbs from the surface raster, and decks (bridges). */
export class Ground {
  /** the lattice of the whole map */ x0 = 0; z0 = 0; nx = 0; nz = 0; step = 4; lakeY = -1e9
  /** Its heights in squares of 64 cells with both borders, row by row. null: only known roughly, from `coarse`. */
  private squares: (Int16Array | null)[] = []; private across = 0; private coarse: Relief | null = null; private areas = new Map<number, { meta: Known; box: readonly number[] }>()
  /** Areas whose own heights are not here, by number (core/terrain.ts). */
  readonly missing = new Map<number, readonly number[]>(); /** told of an area that somebody needs */ need: ((area: number) => void) | null = null
  /** Called with the box of an area when its heights have come. */
  readonly given: ((box: readonly number[]) => void)[] = []
  /** Called now and then with the place of the rider. */
  readonly follow: ((x: number, z: number) => void)[] = []
  surf = new Map<string, Uint8Array>()
  decks: Deck[] = []
  // deck segments in flat arrays: ax ay az bx by bz halfWidth deck
  private seg = new Float32Array(0)
  private grid = new Map<number, number[]>()
  private raise = new Float32Array(256)
  private lands: Landing[] = []; private landGrid = new Map<number, number[]>()
  readonly hit: Hit = { y: 0, nx: 0, ny: 1, nz: 0, surface: 0, deck: -1 }
  constructor() { for (const s of SURFACES) this.raise[s.id] = s.raise }
  private waters: readonly WaterBox[] = []; private zones: readonly WaterBox[] = []
  /** Different lakes need not share a waterline. Older packs expose a single
   * datum. The surface raster, not elevation alone, tells us where land ends. */
  waterAt(x:number,z:number,surface?:number) {
    // Where one level holds for a whole area (HITEC City), it says how deep one stands, water or not.
    for (const q of this.zones) if (x>=q[0] && z>=q[1] && x<=q[2] && z<=q[3]) return q[4]
    if (!this.waters.length && !this.apart) return this.lakeY
    if ((surface ?? this.surfaceAt(x,z)) !== SURF.water) return -Infinity
    for (const q of this.waters) if (x>=q[0] && z>=q[1] && x<=q[2] && z<=q[3]) return q[4]
    return -Infinity
  }
  /** A map whose heights are all there. */
  setHeights(meta: Known & { zones?: readonly (readonly number[])[] }, h: Int16Array) {
    this.waters = (meta.waters ?? []) as readonly WaterBox[]; this.zones = (meta.zones ?? []) as readonly WaterBox[]; this.apart = false; this.coarse = null; this.areas.clear(); this.missing.clear()
    if (meta.lakeY !== undefined) this.lakeY = meta.lakeY; this.lattice(meta); for (let b = 0, q = 0; b < meta.nz - 1; b += SQ) for (let a = 0; a < meta.nx - 1; a += SQ) { const o = new Int16Array(SW * SW); for (let j = 0; j <= SQ && b + j < meta.nz; j++) { const k = (b + j) * meta.nx + a; o.set(h.subarray(k, Math.min(k + SW, (b + j + 1) * meta.nx)), j * SW) } this.squares[q++] = o }
  }
  private lattice(m: { x0: number; z0: number; nx: number; nz: number; step: number }) { this.x0 = m.x0; this.z0 = m.z0; this.nx = m.nx; this.nz = m.nz; this.step = m.step; this.across = Math.ceil((m.nx - 1) / SQ); this.squares = new Array(this.across * Math.ceil((m.nz - 1) / SQ)).fill(null) }
  private apart = false
  /** `rough` for a whole square: a ring of them round every area is made while somebody rides. */
  private roughly(o: Int16Array, a: number, b: number) {
    const c = this.coarse!, h = c.h, n = c.nx, k = this.step / c.step
    for (let j = 0; j < SW; j++) { const w = Math.min(c.nz - 1.001, (b + j) * k), r = w | 0, f = w - r, e = 1 - f; for (let i = 0; i < SW; i++) { const v = Math.min(n - 1.001, (a + i) * k), q = v | 0, t = v - q, s = 1 - t, p = r * n + q; o[j * SW + i] = Math.round((h[p] * s + h[p + 1] * t) * e + (h[p + n] * s + h[p + n + 1] * t) * f) } }
  }
  /** A map whose areas come and go: for a start the rough heights of all of it (world/around.bin) and the boxes of the areas. */
  setCoarse(c: Relief, step: number, areas: readonly (readonly number[])[]) {
    const k = c.step / step; this.lattice({ x0: c.x0, z0: c.z0, nx: (c.nx - 1) * k + 1, nz: (c.nz - 1) * k + 1, step }); this.coarse = c; this.apart = true; this.areas.clear(); this.waters = []; this.zones = []; this.missing.clear(); areas.forEach((b, i) => this.missing.set(i, b))
  }
  private rough(i: number, j: number) { return Math.round(cmIn(this.coarse!, this.x0 + i * this.step, this.z0 + j * this.step)) }
  /** The own heights of one area. Of two areas that both know a point the later one counts, whichever comes first (joinHeights in core/join.ts). */
  give(area: number, meta: Known, h: Int16Array, box: readonly number[]) {
    const st = this.step, i0 = (meta.x0 - this.x0) / st, j0 = (meta.z0 - this.z0) / st; if (meta.step !== st || i0 % 1 || j0 % 1) throw new Error('the height lattice of an area does not fall together with that of the map')
    const over = [...this.areas].filter(([k]) => k > area).map(([, { meta: m }]) => { const a = (m.x0 - this.x0) / st, b = (m.z0 - this.z0) / st; return [a, b, a + m.nx - 1, b + m.nz - 1] }), i1 = Math.min(this.nx, i0 + meta.nx) - 1, j1 = Math.min(this.nz, j0 + meta.nz) - 1
    this.eachSquare(i0, j0, i1, j1, (q, a, b) => {
      let o = this.squares[q]; if (!o) { this.squares[q] = o = new Int16Array(SW * SW); if (a < i0 || a + SQ > i1 || b < j0 || b + SQ > j1) this.roughly(o, a, b) }
      const u0 = Math.max(0, i0 - a), u1 = Math.min(SQ, i1 - a), hit = over.some(r => a + u0 <= r[2] && a + u1 >= r[0] && b <= r[3] && b + SQ >= r[1])
      for (let j = Math.max(0, j0 - b); j <= Math.min(SQ, j1 - b); j++) if (!hit) { const k = (b + j - j0) * meta.nx + a - i0; o.set(h.subarray(k + u0, k + u1 + 1), j * SW + u0) } else for (let i = u0; i <= u1; i++) { const x = a + i, z = b + j; if (over.some(r => x >= r[0] && x <= r[2] && z >= r[1] && z <= r[3])) continue; o[j * SW + i] = h[(z - j0) * meta.nx + x - i0] }
    })
    this.areas.set(area, { meta, box }); this.missing.delete(area); this.levels(); for (const f of this.given) try { f(box) } catch (e) { console.error('[heights]', e) }
  }
  /** Lets the heights of an area go. A square that another area still needs stays as it is. */
  drop(area: number) {
    const old = this.areas.get(area); if (!old) return; this.areas.delete(area); this.missing.set(area, old.box); this.levels(); const st = this.step, rect = (m: Known) => { const a = (m.x0 - this.x0) / st, b = (m.z0 - this.z0) / st; return [a, b, a + m.nx - 1, b + m.nz - 1] as const }
    const keep = new Set<number>(); for (const { meta } of this.areas.values()) this.eachSquare(...rect(meta), q => keep.add(q)); this.eachSquare(...rect(old.meta), q => { if (!keep.has(q)) this.squares[q] = null })
  }
  private eachSquare(i0: number, j0: number, i1: number, j1: number, f: (q: number, i: number, j: number) => void) { const A = this.across, B = this.squares.length / A; for (let b = Math.max(0, Math.ceil(j0 / SQ) - 1); b <= Math.min(B - 1, Math.floor(j1 / SQ)); b++) for (let a = Math.max(0, Math.ceil(i0 / SQ) - 1); a <= Math.min(A - 1, Math.floor(i1 / SQ)); a++) f(b * A + a, a * SQ, b * SQ) }
  private levels() { const l = [...this.areas].sort((a, b) => a[0] - b[0]).map(q => q[1]); this.zones = l.filter(a => !a.meta.waters?.length && a.meta.lakeY !== undefined).map(a => [...a.box, a.meta.lakeY!] as unknown as WaterBox); this.waters = l.flatMap(a => (a.meta.waters ?? []) as WaterBox[]) }
  /** An area whose heights cannot be had: the rough ones have to do, and `knows` waits for it no longer. It can still be given. */
  without(area: number) { this.lost.add(area) }
  private lost = new Set<number>()
  /** Are the own heights of all areas in this rectangle here? If not, they are sent for. */
  knows(x0: number, z0: number, x1: number, z1: number) { let all = true; for (const [k, b] of this.missing) if (!this.lost.has(k) && b[0] <= x1 && b[2] >= x0 && b[1] <= z1 && b[3] >= z0) { all = false; this.need?.(k) } return all }
  /** A piece of the lattice, row by row. */
  part(i0: number, j0: number, nx: number, nz: number): Int16Array {
    const o = new Int16Array(nx * nz); for (let j = 0; j < nz; j++) { const z = j0 + j, b = Math.min(z >> 6, this.squares.length / this.across - 1), v = z - b * SQ; for (let i = 0; i < nx;) { const x = i0 + i, a = Math.min(x >> 6, this.across - 1), u = x - a * SQ, n = Math.min(nx - i, SW - u), s = this.squares[b * this.across + a]; if (s) o.set(s.subarray(v * SW + u, v * SW + u + n), j * nx + i); else for (let k = 0; k < n; k++) o[j * nx + i + k] = this.rough(x + k, z); i += n } } return o
  }
  /** Bytes held for heights. */
  get bytes() { let n = this.coarse?.h.byteLength ?? 0; for (const s of this.squares) if (s) n += s.byteLength; return n }
  /**
   * Segments of one deck meet along the line that halves their bend, so a wheel is always on exactly one of them: no overlap, which
   * would make a step on a slope, and no wedge-shaped hole on the outside of a bend. Per segment, 12 numbers:
   * a (3), b (3), half width, deck, and for each end the normal of its dividing line, scaled to measure metres along the segment.
   */
  setDecks(d: Deck[]) {
    this.decks = d; this.grid.clear(); const out: number[] = []
    d.forEach((k, di) => {
      const p = k.pts.filter((a, i) => !i || Math.hypot(a[0] - k.pts[i - 1][0], a[2] - k.pts[i - 1][2]) > 1e-3), hw = k.w / 2, n = p.length - 1
      const dir = p.slice(0, -1).map((a, i) => { const x = p[i + 1][0] - a[0], z = p[i + 1][2] - a[2], l = Math.hypot(x, z); return [x / l, z / l] })
      const cut = (i: number, q: number) => { // the line between segments i and q, seen from segment i
        const u = dir[i], v = dir[q]; if (!v) return u
        const x = u[0] + v[0], z = u[1] + v[1], c = x * u[0] + z * u[1]; return c < 0.2 ? u : [x / c, z / c] // hairpins: square ends
      }
      for (let i = 0; i < n; i++) {
        const a = p[i], b = p[i + 1], s = cut(i, i - 1), e = cut(i, i + 1), o = out.length, m = hw * 1.2; out.push(a[0], a[1], a[2], b[0], b[1], b[2], hw, di, s[0], s[1], e[0], e[1])
        const x0 = Math.floor((Math.min(a[0], b[0]) - m) / CELL), x1 = Math.floor((Math.max(a[0], b[0]) + m) / CELL)
        const z0 = Math.floor((Math.min(a[2], b[2]) - m) / CELL), z1 = Math.floor((Math.max(a[2], b[2]) + m) / CELL)
        for (let gx = x0; gx <= x1; gx++) for (let gz = z0; gz <= z1; gz++) { const key = (gx + 4096) * 8192 + gz + 4096; const l = this.grid.get(key); if (l) l.push(o); else this.grid.set(key, [o]) }
      }
    })
    this.seg = new Float32Array(out); this.lands = landings(d); this.landGrid.clear()
    this.lands.forEach((l, i) => { const X = l.poly.map(p => p[0]), Z = l.poly.map(p => p[1]); for (let gx = Math.floor((Math.min(...X) - 0.1) / CELL); gx <= Math.floor((Math.max(...X) + 0.1) / CELL); gx++) for (let gz = Math.floor((Math.min(...Z) - 0.1) / CELL); gz <= Math.floor((Math.max(...Z) + 0.1) / CELL); gz++) { const key = (gx + 4096) * 8192 + gz + 4096, q = this.landGrid.get(key); if (q) q.push(i); else this.landGrid.set(key, [i]) } })
  }
  /** Bare ground height, without kerbs or decks. */
  base(x: number, z: number) {
    if (!this.nx) return 0
    let u = (x - this.x0) / this.step, v = (z - this.z0) / this.step
    u = u < 0 ? 0 : u > this.nx - 1.001 ? this.nx - 1.001 : u; v = v < 0 ? 0 : v > this.nz - 1.001 ? this.nz - 1.001 : v
    const i = u | 0, j = v | 0, h = this.squares[(j >> 6) * this.across + (i >> 6)]; if (!h) return heightIn(this.coarse!, x, z)
    const fu = u - i, fv = v - j, k = (j & 63) * SW + (i & 63); return ((h[k] * (1 - fu) + h[k + 1] * fu) * (1 - fv) + (h[k + SW] * (1 - fu) + h[k + SW + 1] * fu) * fv) * 0.01
  }
  surfaceAt(x: number, z: number) {
    const i = Math.floor(x / 256), j = Math.floor(z / 256), t = this.surf.get(i + '_' + j); if (!t) return 0
    return t[(((z - j * 256) * 4) | 0) * 1024 + (((x - i * 256) * 4) | 0)]
  }
  /**
   * What a wheel or foot at height yHint stands on: ground and decks compete, and the highest one at or below yHint + 0.6 wins.
   * The ground does not exist where the raster says `hole` (open underpass trench, solid ramp). If everything is above the
   * hint, the lowest surface there is returned, so nothing can ever fall out of the world. The result object is reused.
   */
  at(x: number, z: number, yHint = 1e9): Hit {
    const r = this.hit, s = this.surfaceAt(x, z), top = yHint + 0.6, y = this.base(x, z), gy = y + this.raise[s], solid = s !== HOLE
    // best: highest at or below top. low: lowest above it, kept as the way out.
    let best = solid && gy <= top ? gy : -Infinity, pick = -1, low = solid && gy > top ? gy : Infinity, lowPick = -1
    const g = this.seg, cell = (Math.floor(x / CELL) + 4096) * 8192 + Math.floor(z / CELL) + 4096, list = this.grid.get(cell)
    if (list) for (let q = 0; q < list.length; q++) {
      const o = list[q], ax = g[o], az = g[o + 2], bx = g[o + 3], bz = g[o + 5], px = x - ax, pz = z - az
      const da = px * g[o + 8] + pz * g[o + 9], db = (bx - x) * g[o + 10] + (bz - z) * g[o + 11], len = da + db; if (da < -0.03 || db < -0.03 || len < 1e-3) continue
      const dx = bx - ax, dz = bz - az, side = px * dz - pz * dx, hw = g[o + 6]; if (side * side > hw * hw * (dx * dx + dz * dz)) continue
      const t = da < 0 ? 0 : db < 0 ? 1 : da / len
      const yy = g[o + 1] + (g[o + 4] - g[o + 1]) * t
      if (yy <= top) { if (yy > best) { best = yy; pick = o } } else if (yy < low) { low = yy; lowPick = o }
    }
    const near = list && this.landGrid.get(cell); if (near) for (let q = 0; q < near.length; q++) { const l = this.lands[near[q]]; if (!onLanding(l, x, z, 0.03)) continue; const yy = landingY(l, x, z); if (yy <= top) { if (yy > best) { best = yy; pick = -2 - near[q] } } else if (yy < low) { low = yy; lowPick = -2 - near[q] } }
    if (best === -Infinity) { if (low === Infinity) best = gy; else { best = low; pick = lowPick } }
    r.y = best
    if (pick < -1) { const l = this.lands[-2 - pick]; r.nx = r.nz = 0; r.ny = 1; r.surface = this.decks[l.a].surf ?? 1; r.deck = l.a } else if (pick < 0) {
      const dx = (this.base(x + 1, z) - this.base(x - 1, z)) / 2, dz = (this.base(x, z + 1) - this.base(x, z - 1)) / 2, l = 1 / Math.sqrt(dx * dx + dz * dz + 1)
      r.nx = -dx * l; r.ny = l; r.nz = -dz * l; r.surface = s; r.deck = -1
    } else {
      const bx = g[pick + 3] - g[pick], bz = g[pick + 5] - g[pick + 2], L = Math.sqrt(bx * bx + bz * bz), sl = (g[pick + 4] - g[pick + 1]) / L, m = 1 / Math.sqrt(sl * sl + 1), d = g[pick + 7]
      r.nx = -bx / L * sl * m; r.ny = m; r.nz = -bz / L * sl * m; r.surface = this.decks[d].surf ?? 1; r.deck = d
    }
    return r
  }
}
