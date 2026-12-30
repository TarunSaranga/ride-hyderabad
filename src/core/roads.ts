export interface RoadEdge { a: number; b: number; pts: [number, number, number][]; w: number; lanes: number; oneway: boolean; cls: string; name: string; layer: number; bridge: boolean; tunnel: boolean; kmh: number; surf: number; /** added on load */ len: number; cum: Float32Array; id: number }
/** Some roads, packed to be sent: the points of all of them in one row, x, y, z. `no`: the number in the graph they come from. */
export interface RoadPiece { at: Float64Array<ArrayBuffer>; list: (Pick<RoadEdge, 'w' | 'cls' | 'bridge' | 'tunnel' | 'name'> & { no: number; /** points */ n: number })[] }
export const NODE = { SIGNAL: 1, ROUNDABOUT: 2, DEAD_END: 4, WORLD_EDGE: 8 } as const
export interface OnRoad { edge: number; s: number; side: number; dist: number; x: number; y: number; z: number; heading: number }
const CELL = 32, keyOf = (a: number, b: number) => (a + 2048) * 4096 + b + 2048
type Line = [number, number, number][]
/** How many roads keep their points unpacked. */
const FRESH = 1024
/** The points of all roads in one row, x, y, z, in centimetres (`k` = 100), or as they are if a file has finer ones (`k` = 1), and the distance of each along its road. As lists of lists they took eight times the memory. */
class Points {
  at: Int32Array | Float64Array; k = 100; cum: Float32Array; private ring: (Road | undefined)[] = new Array(FRESH); private next = 0
  constructor(lines: readonly Line[]) {
    let n = 0, fine = false; for (const l of lines) { n += l.length; for (const p of l) for (let c = 0; c < 3; c++) if (Math.round(p[c] * 100) / 100 !== p[c]) fine = true }
    if (fine) this.k = 1; this.at = fine ? new Float64Array(n * 3) : new Int32Array(n * 3); this.cum = new Float32Array(n); let o = 0
    for (const l of lines) for (let i = 0; i < l.length; i++, o++) { const p = l[i]; for (let c = 0; c < 3; c++) this.at[o * 3 + c] = fine ? p[c] : Math.round(p[c] * 100); if (i) this.cum[o] = this.cum[o - 1] + Math.hypot(p[0] - l[i - 1][0], p[2] - l[i - 1][2]) }
  }
  open(e: Road, from: number, n: number): Line {
    const { at, k } = this, l: Line = new Array(n); for (let i = 0, o = from * 3; i < n; i++, o += 3) l[i] = [at[o] / k, at[o + 1] / k, at[o + 2] / k]
    this.ring[this.next]?.fold(); this.ring[this.next] = e; this.next = (this.next + 1) % FRESH; return l
  }
}
/** A road of the graph. `pts` and `cum` are unpacked when they are asked for: do not change them, and do not send a road to a worker as it is, for they would stay behind. */
class Road implements RoadEdge {
  a: number; b: number; w: number; lanes: number; oneway: boolean; cls: string; name: string; layer: number; bridge: boolean; tunnel: boolean; kmh: number; surf: number; len: number; id: number; /** see RoadPiece */ no?: number
  readonly from: number; readonly n: number; private of: Points; private line: Line | undefined; private along: Float32Array | undefined
  constructor(e: RoadEdge & { no?: number }, id: number, of: Points, from: number, n: number) {
    this.a = e.a; this.b = e.b; this.w = e.w; this.lanes = e.lanes; this.oneway = e.oneway; this.cls = e.cls; this.name = e.name; this.layer = e.layer; this.bridge = e.bridge; this.tunnel = e.tunnel; this.kmh = e.kmh; this.surf = e.surf; this.id = id; if (e.no !== undefined) this.no = e.no
    this.of = of; this.from = from; this.n = n; this.len = of.cum[from + n - 1]
  }
  get pts(): Line { return this.line ??= this.of.open(this, this.from, this.n) }
  get cum(): Float32Array { return this.along ??= this.of.cum.subarray(this.from, this.from + this.n) }
  fold() { this.line = undefined; this.along = undefined }
}
/** The road graph with distance along each edge and a nearest-road lookup. It knows the roads of the whole map, for the way to a far place and the map on the screen need them; what costs more for each road belongs only round the rider. */
export class RoadGraph {
  nodes: [number, number, number, number][] = []; edges: RoadEdge[] = []; out: number[][] = []; in: number[][] = []
  private points = new Points([])
  /** by cell of CELL metres: where its list of road and piece of road begins in `list`, and at the next place the end */ private cell = new Map<number, number>(); private start = new Uint32Array(1); private list = new Uint32Array(0)
  /** number of the first road of each area, in the order of AREAS */ parts: number[] = [0]
  load(j: { nodes: any[]; edges: any[]; /** of joined files (join.ts) */ shifts?: readonly { edge: number }[] }) {
    this.parts = j.shifts?.map(s => s.edge) ?? [0]
    this.nodes = j.nodes; this.out = j.nodes.map(() => []); this.in = j.nodes.map(() => []); const P = this.points = new Points(j.edges.map(e => e.pts)); let from = 0
    this.edges = j.edges.map((e, id) => { const r = new Road(e, id, P, from, e.pts.length); from += e.pts.length; return r })
    for (const e of this.edges) { const id = e.id; this.out[e.a].push(id); this.in[e.b].push(id); if (!e.oneway) { this.out[e.b].push(id); this.in[e.a].push(id) } }
    // twice over all pieces: first how many each cell gets, then which
    const each = (f: (k: number, id: number, i: number) => void) => j.edges.forEach((e, id) => { const p = e.pts; for (let i = 0; i + 1 < p.length; i++) { const x0 = Math.floor(Math.min(p[i][0], p[i + 1][0]) / CELL), x1 = Math.floor(Math.max(p[i][0], p[i + 1][0]) / CELL), z0 = Math.floor(Math.min(p[i][2], p[i + 1][2]) / CELL), z1 = Math.floor(Math.max(p[i][2], p[i + 1][2]) / CELL); for (let a = x0; a <= x1; a++) for (let b = z0; b <= z1; b++) f(keyOf(a, b), id, i) } })
    const many: number[] = []; this.cell.clear(); each(k => { let c = this.cell.get(k); if (c === undefined) { c = many.length; this.cell.set(k, c); many.push(0) } many[c] += 2 })
    this.start = new Uint32Array(many.length + 1); many.forEach((n, c) => { this.start[c + 1] = this.start[c] + n }); this.list = new Uint32Array(this.start[many.length]); const at = this.start.slice(); each((k, id, i) => { const c = this.cell.get(k)!; this.list[at[c]++] = id; this.list[at[c]++] = i })
  }
  /** Numbers of the roads in the cells that touch a rectangle, in order: those that reach into it, and some that pass close by. */
  within(x0: number, z0: number, x1: number, z1: number): number[] {
    const has = new Set<number>(); for (let a = Math.floor(x0 / CELL); a <= Math.floor(x1 / CELL); a++) for (let b = Math.floor(z0 / CELL); b <= Math.floor(z1 / CELL); b++) { const c = this.cell.get(keyOf(a, b)); if (c !== undefined) for (let k = this.start[c]; k < this.start[c + 1]; k += 2) has.add(this.list[k]) } return [...has].sort((a, b) => a - b)
  }
  /** Point at distance s along an edge, moved `side` metres to the right of a -> b. */
  point(edge: number, s: number, side: number, out: OnRoad) {
    const e = this.edges[edge] as Road, c = this.points.cum, p = this.points.at, u = this.points.k; let lo = e.from, hi = lo + e.n - 1; s = s < 0 ? 0 : s > e.len ? e.len : s
    while (hi - lo > 1) { const m = (lo + hi) >> 1; if (c[m] <= s) lo = m; else hi = m }
    const A = lo * 3, B = hi * 3, a = [p[A] / u, p[A + 1] / u, p[A + 2] / u], b = [p[B] / u, p[B + 1] / u, p[B + 2] / u], L = c[hi] - c[lo] || 1e-6, t = (s - c[lo]) / L, dx = (b[0] - a[0]) / L, dz = (b[2] - a[2]) / L
    out.edge = edge; out.s = s; out.side = side; out.x = a[0] + (b[0] - a[0]) * t - dz * side; out.z = a[2] + (b[2] - a[2]) * t + dx * side; out.y = a[1] + (b[1] - a[1]) * t; out.heading = Math.atan2(dx, -dz); return out
  }
  /** The roads that touch a rectangle, for a worker: only what is asked of them there, in the same order, so that of two equally near ones the same is found. `no` is the number in this graph. */
  piece(x0: number, z0: number, x1: number, z1: number): RoadPiece {
    let n = 0, o = 0; const list = this.within(x0, z0, x1, z1).map(no => { const { pts, w, cls, bridge, tunnel, name } = this.edges[no]; n += pts.length; return { no, n: pts.length, w, cls, bridge, tunnel, name } }), at = new Float64Array(n * 3)
    for (const { no } of list) for (const p of this.edges[no].pts) { at[o++] = p[0]; at[o++] = p[1]; at[o++] = p[2] } return { at, list }
  }
  /** A graph of such a piece: for looking up the nearest road, not for finding a way. */
  static of({ at, list }: RoadPiece) { const g = new RoadGraph(); let o = 0; g.load({ nodes: [[0, 0, 0, 0]], edges: list.map(e => ({ ...e, a: 0, b: 0, pts: Array.from({ length: e.n }, () => { o += 3; return [at[o - 3], at[o - 2], at[o - 1]] }) })) }); return g }
  /** Nearest road to a point. yHint tells a flyover from the road below it. Returns null if none within r. */
  nearest(x: number, z: number, r = 60, yHint?: number, ok?: (e: RoadEdge) => boolean): OnRoad | null {
    const { at, k: u } = this.points, l = this.list; let best = r, res: OnRoad | null = null; const R = Math.ceil(r / CELL), gx = Math.floor(x / CELL), gz = Math.floor(z / CELL)
    for (let a = gx - R; a <= gx + R; a++) for (let b = gz - R; b <= gz + R; b++) {
      const c = this.cell.get(keyOf(a, b)); if (c === undefined) continue
      for (let k = this.start[c]; k < this.start[c + 1]; k += 2) {
        const e = this.edges[l[k]] as Road, i = e.from + l[k + 1], o = i * 3, px = at[o] / u, pz = at[o + 2] / u, dx = at[o + 3] / u - px, dz = at[o + 5] / u - pz, L2 = dx * dx + dz * dz || 1e-9; let t = ((x - px) * dx + (z - pz) * dz) / L2; t = t < 0 ? 0 : t > 1 ? 1 : t
        const cx = px + dx * t, cz = pz + dz * t, y0 = at[o + 1] / u, y = y0 + (at[o + 4] / u - y0) * t; let d = Math.hypot(x - cx, z - cz); if (yHint !== undefined) d += Math.abs(y - yHint) * 2; if (d >= best || (ok && !ok(e))) continue
        const L = Math.sqrt(L2); best = d; res = { edge: l[k], s: this.points.cum[i] + L * t, side: ((x - cx) * -dz + (z - cz) * dx) / L, dist: Math.hypot(x - cx, z - cz), x: cx, y, z: cz, heading: Math.atan2(dx, -dz) }
      }
    }
    return res
  }
}
