// Trees and plants. Every plant round the rider is one line in a table; the planting comes by area and is unpacked by blocks of 512 m, far ones without what is too small to be seen (plot.ts). Close ones are drawn from quads kept in a texture (all kinds and
// levels in one draw), distant ones as pictures (one draw), grass near the rider (one draw), and two draws for shadows.
import { VEG } from '../core/ahead'
import { early } from '../core/early'
import { BufferAttribute, DataTexture, DynamicDrawUsage, FloatType, InstancedBufferGeometry, InstancedInterleavedBuffer, InterleavedBufferAttribute, Mesh, RGBAFormat, Vector2, Vector3 } from 'three/webgpu'
import { LAYER, type Ctx, type System, type TileKey } from '../core/types'
import { EACH } from '../core/crowns'
import { AREAS } from '../core/geo'
import { inArea } from '../core/join'
import { PLANTS } from '../core/kinds'
import { CHUNK } from './expand'
import { Grass, lawn, type Ring } from './grass'
import { LESS, PICTURED, has, inCascade, limits, sunAxes } from './limits'
import { BLOCK, cell, CELL, gap, LATTICE, near, NONE, PER, rankOf, ROWS, Rows, sheet, span, TALL, type Plant, type Sheet } from './plot'
import { shrubMark, shrubsClose, shrubsOpen } from './shrubs'
import { kindFor } from './squeeze'
import type { Ask, Far, VegData } from './load.worker'
import { HEAD, vegMaterials, type VegMats } from './material'
/** Plants in one row of the table, two texels each. */ const ROW = 512
/** An area's list of plants: 0 not here, 1 on its way, 2 here, 3 did not come (asked for again after `rest`). */
interface Lot { k: number; box: number[]; state: 0 | 1 | 2 | 3; s: Sheet | null; rest: number; wait: Promise<void> | null }
/** 512 m of planting: its first cell, the areas that reach into it, how much of it is unpacked (rankOf in plot.ts) and which rows of the table it has. */
interface Block { i: number; j: number; ci: number; cj: number; box: number[]; lots: Lot[]; rank: number; at: number; rows: number; n: number; rest: number }
const S = 8, MAXC = [2600, 5200, 8192, 10500], MAXF = [16000, 30000, 48000, 64000]
/** A list of instances rebuilt when the view has moved. */
class List {
  g = new InstancedBufferGeometry(); a: Float32Array; n = 0; readonly max: number; mesh: Mesh; private b: InstancedInterleavedBuffer; private s: number; readonly tri: number
  constructor(mat: any, name: string, max: number, stride: number, quads: number, layer: number, corner = false) {
    this.max = max; this.s = stride; this.tri = quads * 2; this.a = new Float32Array(max * stride); const b = this.b = new InstancedInterleavedBuffer(this.a, stride, 1), g = this.g, p = new Float32Array(quads * 12), idx = new Uint16Array(quads * 6); b.setUsage(DynamicDrawUsage)
    for (let i = 0; i < quads * 4; i++) if (corner) { p[i * 3] = i === 1 || i === 2 ? 1 : -1; p[i * 3 + 1] = i > 1 ? 1 : -1 } else p[i * 3] = i
    for (let i = 0; i < quads; i++) idx.set([i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3], i * 6)
    g.setAttribute('position', new BufferAttribute(p, 3)); g.setIndex(new BufferAttribute(idx, 1)); if (stride === 8) { g.setAttribute('iA', new InterleavedBufferAttribute(b, 4, 0)); g.setAttribute('iB', new InterleavedBufferAttribute(b, 4, 4)) } else g.setAttribute('iP', new InterleavedBufferAttribute(b, 1, 0)); g.instanceCount = 0
    const m = this.mesh = new Mesh(g, mat); m.name = name; m.frustumCulled = false; m.matrixAutoUpdate = false; m.visible = false; m.layers.set(layer); m.castShadow = layer !== LAYER.MAIN; m.receiveShadow = layer === LAYER.MAIN; m.renderOrder = name === 'plants-far' ? 392 : 390 /* after buildings, which hide many of them, and before the ground (400), which they hide */
  }
  flush() { this.g.instanceCount = this.n; this.mesh.visible = this.n > 0; if (this.n) { this.b.clearUpdateRanges(); this.b.addUpdateRange(0, this.n * this.s); this.b.needsUpdate = true } }
}
/** Cells round a point, nearest first: [di, dj] each. */
const rings = (R: number) => { const o: number[][] = []; for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) { const d = Math.hypot(i, j); if (d <= R + 0.5) o.push([i, j, d]) } o.sort((a, b) => a[2] - b[2]); const a = new Int16Array(o.length * 2); o.forEach((q, k) => { a[k * 2] = q[0]; a[k * 2 + 1] = q[1] }); return a }
const HERE = new Vector3()
class Veg implements System {
  name = 'veg'; after = ['sky', 'ground', 'props']; ready = false
  private n = 0; private x!: Float32Array; private y!: Float32Array; private z!: Float32Array; private k!: Uint8Array; private yaw!: Float32Array; private sc!: Float32Array; private own!: Float32Array; private vr!: Uint8Array; private near!: Float32Array; private mid!: Float32Array; private farD!: Float32Array; private gone!: Float32Array; private hh!: Float32Array
  private paved = (x: number, z: number) => { const i = Math.floor(x * 2), j = Math.floor(z * 2), a = this.floor.get(((i >> 4) + 2048) * 4096 + (j >> 4) + 2048); return a !== undefined && (this.lots[Math.floor(a / 1e8)].s!.floors!.getUint16(a % 1e8 + (j & 15) * 2, true) >> (i & 15) & 1) === 1 }
  /** Floors that landmarks lay over the ground: 8 m blocks of 0.5 m cells, see tools/assets-veg/paving.ts */ private floor = new Map<number, number>()
  /** Lopped over a lane: 0, or 16384 + turn of the road (8 bits) + clear height, distance and sides (6 bits), see `lopped` in the planting script. */ private lop!: Uint16Array
  private x0 = 0; private z0 = 0; private nx = 0; private nz = 0; /** first plant of each cell, and the one after its last */ private start!: Uint32Array; private end!: Uint32Array; private cTop!: Float32Array; private cGone!: Float32Array; private cY!: Float32Array; private order = rings(5); private farOrder = rings(29)
  private d!: VegData; private m!: VegMats; private chunks!: List; private shade!: List; private far!: List; private farShade!: List; private grass!: Grass; private p = new Float32Array(6); private at = new Vector3(1e9, 0, 0); private dir = new Vector3(); private fAt = new Vector3(1e9, 0, 0); private fDir = new Vector3(); private sAt = new Vector3(1e9, 0, 0); private fwd = new Vector3(); private off = new Set<string>(); private green: Uint8Array | null = null; private rings: Ring[] = []
  /** Trials of `?veg=…`, see limits.ts and paint.ts: off by default until measured and looked at. */ private trial: ReadonlySet<string> = new Set(); private lv = limits(this.trial); private sorts = false; private culls = false; private pics = false; private part = 1
  private key = new Float64Array(6000); private low = new Uint32Array(6000); private ax = new Float64Array(5); /** pieces in the near shadow map, pictures in the middle one */ private inNear = 0; private inMid = 0; private cAt = new Vector3(1e9, 0, 0); private sun = new Vector3()
  private lots: Lot[] = []; private blocks: Block[] = []; private rows!: Rows; private kFar = 1; /** the lists name plants that are no longer where they were */ private stale = false; private table: ((b: Block) => void) | null = null; private grassy = false
  private stat = { draws: 0, tris: 0, shadowTris: 0, plants: 0, near: 0, mid: 0, far: 0, grass: 0, over: 0, bytes: 0, rebuilds: 0, ms: 0, worst: 0, fills: 0, fillMs: 0, fillWorst: 0, rowsLeft: 0, full: 0, areas: 0 }
  async init(ctx: Ctx) {
    const q = ctx.quality.level, half = ctx.quality.small, base = new URL(ctx.assets.url('assets/veg/'), location.href).href, held = await ctx.assets.handed(VEG(half)) // what came ahead goes along with the message
    const off = this.off = new Set((ctx.params.get('vegoff') ?? '').split(',')), kind = off.has('squeeze') || off.has('new') ? '' : kindFor(f => !(off.has('bc7') && f === 'texture-compression-bc') && (ctx.renderer as any).hasFeature(f)), two = !half && kind !== ''
    const ask = <T>(part?: Ask['part'], held: Record<string, ArrayBuffer> = {}) => new Promise<T>((ok, no) => { const w = new Worker(new URL('./load.worker.ts', import.meta.url), { type: 'module' }), end = (f: () => void) => { w.terminate(); f() }; w.onmessage = e => end(() => e.data.error ? no(new Error(e.data.error)) : ok(e.data)); w.onerror = e => end(() => no(new Error('veg worker: ' + e.message))); const a: Ask = { base, half: half ? 2 : 1, kind, part, held }; w.postMessage(a, Object.values(held)) })
    const mine = (far: boolean) => Object.fromEntries(Object.entries(held).filter(([f]) => /\/imp-/.test(f) === far))
    this.lattice(ctx.quality.p.trees, ctx.quality.device || q === 0 ? ROWS[0] : ROWS[1]); const [d, far] = await Promise.all([two ? ask<VegData>('leaf', mine(false)) : ask<VegData>(undefined, held), two ? ask<Far>('imp', mine(true)) : null, this.plan(ctx, 900)]); if (far) { d.bytes += far.bytes; d.impCol = far.impCol; d.impDat = far.impDat; d.impKind = far.impKind }
    // ?vegoff=grass,models,far,shadow leaves parts out, for measuring; ?vegoff=free keeps the sources of the textures in memory, ?vegoff=squeeze leaves them unpacked, ?vegoff=bc7 packs them as phones do, where the chip can read that
    this.d = d; const on = this.trial = new Set((ctx.params.get('veg') ?? '').split(',')); this.lv = limits(on); this.sorts = has(on, 'sort'); this.culls = !has(on, 'whole'); this.pics = has(on, 'pic') && this.culls && ctx.quality.p.shadow[2] > 0; this.part = has(on, 'less') ? LESS : 1; for (const b of this.blocks) { const w = this.want(b, ctx); if (w < NONE && this.ready4(b)) this.fill(b, w) } this.stat.bytes += d.bytes
    const W = 1024, V = d.meta.plants.length, head = HEAD.at = Math.ceil(this.n * 2 / W) * W, table = new Float32Array(W * (head / W + Math.ceil(V / W)) * 4)
    const lines = (to: Float32Array, i0: number, n: number) => { for (let i = i0, o = 0; i < i0 + n; i++, o += 8) { to[o] = this.x[i]; to[o + 1] = this.y[i]; to[o + 2] = this.z[i]; to[o + 3] = this.sc[i]; to[o + 4] = this.vr[i]; to[o + 5] = this.yaw[i]; to[o + 6] = this.own[i]; to[o + 7] = this.farD[i] } }; lines(table, 0, this.n)
    for (let i = 0; i < V; i++) { const p = d.meta.plants[i], o = (head + i) * 4; table[o] = p.box[0]; table[o + 1] = p.box[1]; table[o + 2] = p.box[2]; table[o + 3] = p.H } // no closure: it would keep the table alive
    const before = this.off.has('new') ? await import('./material-before') : null; if (before) { this.lop.fill(0); before.HEAD.at = HEAD.at } const m = this.m = ((before?.vegMaterials ?? vegMaterials) as typeof vegMaterials)(d, ctx.env, table, W, ctx.quality.p.samples > 1, this.off.has('free'), on, ctx.quality.up), L = (n: string) => d.meta.layers.indexOf(n), asp = (n: string) => { const f = d.meta.fits[L(n)]; return (f.x1 - f.x0) / (f.y1 - f.y0) }
    this.table = b => { if (!b.rows) return; const a = new Float32Array(b.rows * W * 4), t = new DataTexture(a as any, W, b.rows, RGBAFormat, FloatType); lines(a, b.at * ROW, b.n); t.needsUpdate = true; ctx.renderer.copyTextureToTexture(t, m.plantTex, null, new Vector2(0, b.at)); t.dispose() }
    early(ctx, ...m.early ?? [])
    this.chunks = new List(m.leaves, 'plants', MAXC[q], S, CHUNK, LAYER.MAIN); this.shade = new List(m.leavesShadow, 'plants-shadow', MAXC[q] >> 1, S, CHUNK, LAYER.SHADOW_NEAR); this.far = new List(m.far, 'plants-far', MAXF[q], 1, 1, LAYER.MAIN, true); this.farShade = new List(m.farShadow, 'plants-far-shadow', 16000, 1, 1, LAYER.SHADOW_FAR, true)
    this.grass = new Grass(m.grass, d.meta.grass.map(L), d.meta.grass.map(asp), [22, 30, 40, 46][q], [0.45, 0.75, 1, 1.25][q], [3000, 7000, 13000, 18000][q]); this.grass.green = this.green; this.grass.paved = this.paved; this.grass.bar(this.rings); this.grassy = true; this.grass.patch = on.has('patch')
    if (this.culls) { // One list serves two maps: what the near one can see stands first. The count is set just before each draw and put back after it, for others read it (core/shadows.ts counts casters).
      const L = this.shade, F = this.farShade, half = (c: unknown) => (c as { right: number }).right; L.mesh.onBeforeRender = (_r, _s, c) => { L.g.instanceCount = half(c) < 40 ? this.inNear : L.n }; L.mesh.onAfterRender = () => { L.g.instanceCount = L.n }
      if (this.pics) { F.mesh.layers.enable(LAYER.SHADOW_NEAR); F.mesh.onBeforeRender = (_r, _s, c) => { const h = half(c); F.g.instanceCount = h < 40 ? 0 : h < 200 ? this.inMid : F.n }; F.mesh.onAfterRender = () => { F.g.instanceCount = F.n } }
    }
    for (const o of [this.chunks.mesh, this.shade.mesh, this.far.mesh, this.farShade.mesh, this.grass.mesh]) ctx.scene.add(o)
    ctx.bus.on('tile', (t: any) => { if (t.on) this.grass.forget(t.i * 256, t.j * 256, (t.i + 1) * 256, (t.j + 1) * 256) }); this.ready = true; if (ctx.mats) ctx.mats.trees = this.stand; this.refresh(ctx, true)
  }
  /** The cells and blocks of the whole map, still empty, and room for `rows` rows of plants. */
  private lattice(k: number, rows: number) {
    const { x0, z0, nx, nz } = LATTICE, n = this.n = rows * ROW, F = () => new Float32Array(n); this.kFar = k; this.rows = new Rows(rows); this.x0 = x0; this.z0 = z0; this.nx = nx; this.nz = nz; this.lop = new Uint16Array(n); this.k = new Uint8Array(n); this.vr = new Uint8Array(n)
    this.x = F().fill(1e9); this.y = F(); this.z = F().fill(1e9); this.yaw = F(); this.sc = F(); this.own = F(); this.near = F(); this.mid = F(); this.farD = F(); this.gone = F(); this.hh = F(); this.start = new Uint32Array(nx * nz); this.end = new Uint32Array(nx * nz); this.cTop = new Float32Array(nx * nz); this.cGone = new Float32Array(nx * nz); this.cY = new Float32Array(nx * nz)
    this.green = new Uint8Array(nx * nz * 4).fill(110); lawn.x0 = x0; lawn.z0 = z0; lawn.nx = nx * 2; lawn.nz = nz * 2; this.lots = AREAS.map((_, k) => ({ k, box: span(k), state: 0, s: null, rest: 0, wait: null }))
    for (let cj = 0; cj < nz; cj += PER) for (let ci = 0; ci < nx; ci += PER) { const X = x0 + ci * CELL, Z = z0 + cj * CELL, box = [X, Z, X + BLOCK, Z + BLOCK], lots = this.lots.filter(l => l.box[0] < box[2] && l.box[2] > X && l.box[1] < box[3] && l.box[3] > Z); if (lots.length) this.blocks.push({ i: X / BLOCK, j: Z / BLOCK, ci, cj, box, lots, rank: NONE, at: 0, rows: 0, n: 0, rest: 0 }) }
  }
  /** Everything of one list, wherever the rider is: for tests. */
  private read(raw: ArrayBuffer, k: number) { this.lattice(k, 1024); for (const l of this.lots) { l.state = l.k ? 3 : 2; l.s = l.k ? null : sheet(raw, 0) } for (const b of this.blocks) this.fill(b, 0); this.ground() }
  private reach = (ctx: Ctx) => Math.min(3700, ctx.quality.p.far)
  private want(b: Block, ctx: Ctx) { return rankOf(near(b.box, ctx.player), this.reach(ctx), b.rank) }
  private ready4 = (b: Block) => b.lots.every(l => l.state > 1)
  /** Fetches the lists of the areas that come into reach and lets go of those left behind. Resolves when those within `soon` metres are here. */
  private plan(ctx: Ctx, soon = -1): Promise<unknown> {
    const now = performance.now(), R = this.reach(ctx), must: Promise<void>[] = []
    for (const l of this.lots) { const d = near(l.box, ctx.player)
      if (d < R + 700 && (l.state === 0 || l.state === 3 && l.rest < now)) { const was = l.state, path = (import.meta.env.DEV && !l.k && ctx.params.get('vegfile')) /* a trial planting, for looking at before it is published */ || inArea('world/scatter/plants_all.bin', AREAS[l.k].id); if (!was) l.state = 1; l.rest = Infinity
        l.wait = ctx.assets.bin(path, true).then(raw => { l.s = sheet(raw, l.k); l.state = 2; this.stat.bytes += raw.byteLength; for (const b of this.blocks) if (b.rank < NONE && b.lots.includes(l)) this.redo.add(b); this.ground(l) }, e => { l.state = 3; l.rest = performance.now() + 20000; console.warn('[veg] no plants of', AREAS[l.k].id, String(e)) }) }
      else if (l.state === 2 && gap(l.box, ctx.player.x, ctx.player.z) > R + 1500) { l.state = 0; l.s = null; l.wait = null; this.ground() }
      if (l.wait && d < soon) must.push(l.wait) }
    this.stat.areas = this.lots.filter(l => l.s).length; return Promise.all(must)
  }
  /** Blocks unpacked before all their areas were there. */ private redo = new Set<Block>()
  /** What the lists say about the ground: how green it is, rings that landmarks keep clear (no weeds in them, and in paved ones no grass either) and floors. */
  private ground(fresh?: Lot) {
    const G = this.green!, w = lawn.nx; this.rings = []; this.floor.clear()
    this.lots.forEach((l, k) => { const s = l.s; if (!s) return; this.rings.push(...s.rings); if (s.floors) for (let a = 0; a < s.floors.byteLength; a += 36) this.floor.set((s.floors.getInt16(a, true) + 2048) * 4096 + s.floors.getInt16(a + 2, true) + 2048, k * 1e8 + a + 4)
      if (s.green) { const i = (s.x0 - lawn.x0) / 16, j = (s.z0 - lawn.z0) / 16, n = s.nx * 2; for (let r = 0; r < s.nz * 2; r++) G.set(s.green.subarray(r * n, (r + 1) * n), (j + r) * w + i) } })
    if (this.grassy) { this.grass.bar(this.rings); if (fresh) this.grass.forget(fresh.box[0], fresh.box[1], fresh.box[2], fresh.box[3]) }
  }
  private kindAt: number[] = []; private many: number[] = []; private boxed = new Set<number>()
  private heap = Array.from({ length: 8 }, () => new Float64Array(8192))
  /** Unpacks a block as far as `rank` says and gives it rows in the table; NONE clears it. Works out, per plant, which model it is and how far each level reaches. */
  private fill(b: Block, rank: number): void {
    const t0 = performance.now(), M = this.d.meta.plants; if (!this.kindAt.length) for (const p of PLANTS) { this.kindAt[p.id] = M.findIndex(m => m.key === p.key); this.many[p.id] = M.filter(m => m.key === p.key).length; if (p.key === 'hedge' || p.key === 'ixora' || p.key === 'duranta') this.boxed.add(p.id) }
    this.redo.delete(b); this.stale = true; const from = b.at, held = b.rows; this.stat.plants -= b.n; b.rows = b.n = 0
    const ends: number[] = [], g = this.heap; let m = 0, order: Uint32Array | null = null
    // eight numbers a plant: x, y, z, scale (less than 0: half bare), height, kind and turn, model and lopping, number in its area
    const put = (p: Plant) => { const sd = Math.imul(p.i + 1, 0x9e3779b1) >>> 20, q = this.many[p.kind], vr = q > 0 ? this.kindAt[p.kind] + sd % q : 0, H = q > 0 ? M[vr].H * p.scale : 0; if (rank && H <= TALL[rank]) return; if (m === g[0].length) for (let k = 0; k < 8; k++) { const w = new Float64Array(m * 2); w.set(g[k]); g[k] = w } g[0][m] = p.x; g[1][m] = p.y; g[2][m] = p.z; g[3][m] = p.bare ? -p.scale : p.scale; g[4][m] = H; g[5][m] = p.kind * 256 + p.turn; g[6][m] = vr * 65536 + p.lop; g[7][m++] = sd }
    if (rank < NONE) for (let c = 0; c < PER * PER; c++) { const X = b.box[0] + c % PER * CELL, Z = b.box[1] + Math.floor(c / PER) * CELL, n = m; let some = 0; for (const l of b.lots) if (l.s) { const had = m; cell(l.s, X, Z, put); if (m > had) some++ } if (some > 1) { const o: Uint32Array = order && order.length >= m ? order : new Uint32Array(m * 2 + 64).map((_, k) => k); if (order && o !== order) o.set(order); order = o; o.subarray(n, m).sort((a, b) => g[4][b] - g[4][a]) } /* where two areas share a cell: tallest first again */ ends.push(m) }
    this.rows.give(from, held); const need = Math.ceil(m / ROW); let at = need ? this.rows.take(need) : 0
    if (at < 0) { this.stat.full++; b.rest = performance.now() + 3000; if (rank < NONE - 1) return this.fill(b, rank + 1); at = 0; m = 0; ends.fill(0) } // no room: at least the tall ones
    b.at = at; b.rows = m ? need : 0; b.n = m; b.rank = rank; const low = rank === 0; if (low) shrubsOpen(b.i, b.j); else shrubsClose(b.i, b.j)
    for (let c = 0, q = at * ROW, i = 0; c < PER * PER; c++) {
      const o = (b.cj + Math.floor(c / PER)) * this.nx + b.ci + c % PER; this.start[o] = q; let top = 0, gone = 0, y = 0
      for (const to = ends[c] ?? 0; i < to; i++, q++) {
        const e = order && i < order.length ? order[i] : i, x = g[0][e], z = g[2][e], scale = Math.abs(g[3][e]), H = g[4][e], kind = Math.floor(g[5][e] / 256), turn = g[5][e] & 255, vr = Math.floor(g[6][e] / 65536), sd = g[7][e], k = this.kFar, P = PLANTS[kind - 1]
        this.x[q] = x; this.y[q] = y = g[1][e]; this.z[q] = z; this.k[q] = kind; this.sc[q] = scale; this.lop[q] = g[6][e] & 65535; this.vr[q] = vr; this.hh[q] = H /* kinds without a model yet stay out */
        this.yaw[q] = turn === 8 && !this.boxed.has(kind) ? sd * 0.0061 % 6.28318 : turn / 256 * 6.28318 /* 8 on anything but a hedge: any way round */; this.own[q] = (sd * 97 + 13) % 256 / 256 + (g[3][e] < 0 ? 2 : 0)
        this.near[q] = this.lv.near(H) * k; this.farD[q] = this.mid[q] = this.lv.mid(H) * k /* then the far picture, sharp enough from here */; this.gone[q] = H * this.lv.gone * Math.min(1, k)
        if (low && H > 0.35 && !P.tree && !P.r) shrubMark(x, z, M[vr].box[0] * scale * 0.75)
        top = Math.max(top, H); gone = Math.max(gone, this.gone[q])
      }
      this.end[o] = q; this.cTop[o] = top; this.cGone[o] = gone; this.cY[o] = y
    }
    this.table?.(b); const ms = performance.now() - t0; this.stat.plants += b.n; this.stat.fills++; this.stat.fillMs += ms; if (this.table) this.stat.fillWorst = Math.max(this.stat.fillWorst, ms)
  }
  /** Once a frame: what the rider left behind goes, and of what is missing the nearest blocks come, as many as fit into 2 ms, at least one. */
  private follow(ctx: Ctx) { if ((ctx.frame & 63) === 0) void this.plan(ctx); const t = performance.now(); while (this.nearest(ctx) && performance.now() - t < 2); this.stat.rowsLeft = this.rows.left }
  private nearest(ctx: Ctx): boolean {
    let next: Block | null = null, best = 1e9, to = NONE; const now = performance.now()
    for (const b of this.blocks) { const w = this.want(b, ctx); if (w === NONE && b.rank < NONE) { this.fill(b, NONE); continue } if (w === b.rank && !this.redo.has(b) || w === NONE || b.rest > now || !this.ready4(b)) continue; const d = near(b.box, ctx.player) + (w > b.rank ? 1e4 : 0); if (d < best) { best = d; next = b; to = w } }
    if (next) this.fill(next, to); return next !== null
  }
  /** Left and right planes of the view, on the map, widened by `slack` radians. */
  private planes(cam: Ctx['camera'], slack: number) {
    const f = this.fwd, half = Math.tan(cam.fov * Math.PI / 360) * cam.aspect, l = Math.hypot(f.x, f.z), p = this.p; if (l < 0.55) { p.fill(0); return }
    const a = Math.atan2(f.z, f.x), h = Math.min(1.5, Math.atan(half / Math.max(0.3, l)) + slack); for (let s = 0; s < 2; s++) { const b = a + (s ? h : -h), nx = s ? Math.sin(b) : -Math.sin(b), nz = s ? -Math.cos(b) : Math.cos(b); p[s * 3] = nx; p[s * 3 + 1] = nz; p[s * 3 + 2] = -(nx * cam.position.x + nz * cam.position.z) }
  }
  private put(l: List, i: number, lod: number, from: number, to: number, part = 1) {
    const t = this.d.table, v = this.vr[i] * 6 + lod * 2, first = t[v], c = Math.ceil(t[v + 1] * part), a = l.a; if (l.n + c > l.max) { this.stat.over++; return } let o = l.n * S; const code = Math.round(from) + Math.round(to) * 1024
    for (let q = 0; q < c; q++) { a[o++] = this.x[i]; a[o++] = this.y[i]; a[o++] = this.z[i]; a[o++] = this.sc[i]; a[o++] = first + q * CHUNK * 4; a[o++] = this.yaw[i] + this.lop[i] * 8; a[o++] = code; a[o++] = this.own[i] } l.n += c
  }
  private closeUp(cam: Ctx['camera']) {
    const ex = cam.position.x, ey = cam.position.y, ez = cam.position.z, ci = Math.floor((ex - this.x0) / CELL), cj = Math.floor((ez - this.z0) / CELL), L = this.chunks, P = this.p, o = this.order, K = this.key; L.n = 0; let a = 0, b = 0, m = 0
    for (let k = 0; k < o.length; k += 2) {
      const i = ci + o[k], j = cj + o[k + 1]; if (i < 0 || j < 0 || i >= this.nx || j >= this.nz) continue; const cell = j * this.nx + i, s0 = this.start[cell], s1 = this.end[cell]; if (s0 === s1) continue
      const x = this.x0 + (i + 0.5) * CELL, z = this.z0 + (j + 0.5) * CELL, R = 23 + this.cTop[cell] * 0.6; if (P[0] * x + P[1] * z + P[2] < -R || P[3] * x + P[4] * z + P[5] < -R) continue
      for (let q = s0; q < s1; q++) {
        const px = this.x[q], pz = this.z[q], dx = px - ex, dy = this.y[q] - ey, dz = pz - ez, d = Math.sqrt(dx * dx + dy * dy + dz * dz), f = this.farD[q]; if (d > f * 1.16 || !this.hh[q]) continue
        const r = 1.2 + this.hh[q] * 0.62; if (P[0] * px + P[1] * pz + P[2] < -r || P[3] * px + P[4] * pz + P[5] < -r) continue
        const n = this.near[q], far = this.mid[q], one = d < n * 1.16, two = d > n * 0.98 && d < far * 1.16; if (one) a++; if (two) b++
        if (this.sorts && m < K.length - 1) { const at = Math.floor(d * 64) * 1048576 + q * 2; if (one) K[m++] = at; if (two) K[m++] = at + 1; continue } /* number of the plant < 2^19, the level in the last bit */ if (one) this.put(L, q, 0, 0, n); if (two) this.put(L, q, 1, n, far)
      }
    }
    if (m) { K.subarray(0, m).sort(); for (let i = 0; i < m; i++) { const v = K[i] % 1048576, q = Math.floor(v / 2); if (v % 2) this.put(L, q, 1, this.near[q], this.mid[q]); else this.put(L, q, 0, 0, this.near[q]) } }
    L.flush(); this.stat.near = a; this.stat.mid = b
  }
  /** Casters for the two near shadow maps, all round because shade falls into view from behind too. */
  private shadows(cam: Ctx['camera']) {
    const ex = cam.position.x, ez = cam.position.z, L = this.shade, ci = Math.floor((ex + this.fwd.x * 55 - this.x0) / CELL), cj = Math.floor((ez + this.fwd.z * 55 - this.z0) / CELL), o = this.order; L.n = 0
    for (let k = 0; k < o.length; k += 2) { const i = ci + o[k], j = cj + o[k + 1]; if (i < 0 || j < 0 || i >= this.nx || j >= this.nz) continue; const cell = j * this.nx + i; for (let q = this.start[cell]; q < this.end[cell]; q++) { const d = Math.hypot(this.x[q] - ex, this.z[q] - ez), h = this.hh[q]; if (h < 0.5 || (h < 1 && d > 30) || (h < 2.2 && d > 60)) continue; this.put(L, q, d < Math.max(14, h * 2.6) ? 1 : 2, 0, 1023) } } L.flush()
  }
  private distant(cam: Ctx['camera'], reach: number) {
    const ex = cam.position.x, ey = cam.position.y, ez = cam.position.z, P = this.p, L = this.far, B = 4, bi = Math.floor((ex - this.x0) / CELL / B), bj = Math.floor((ez - this.z0) / CELL / B), o = this.farOrder, a = L.a, nx = this.nx, nz = this.nz; let n = 0
    for (let k = 0; k < o.length && n < L.max - 600; k += 2) {
      const I = bi + o[k], J = bj + o[k + 1]; if (I < 0 || J < 0 || I * B >= nx || J * B >= nz) continue; const cx = this.x0 + (I + 0.5) * CELL * B, cz = this.z0 + (J + 0.5) * CELL * B; if (P[0] * cx + P[1] * cz + P[2] < -100 || P[3] * cx + P[4] * cz + P[5] < -100 || Math.hypot(cx - ex, cz - ez) - 92 > reach) continue
      for (let j = J * B; j < Math.min(nz, (J + 1) * B); j++) for (let i = I * B; i < Math.min(nx, (I + 1) * B); i++) {
        const c = j * nx + i, s0 = this.start[c], s1 = this.end[c]; if (s0 === s1) continue; const x = this.x0 + (i + 0.5) * CELL, z = this.z0 + (j + 0.5) * CELL, d = Math.max(0, Math.sqrt((x - ex) ** 2 + (z - ez) ** 2 + (this.cY[c] - ey) ** 2) - 24); if (d > this.cGone[c] || P[0] * x + P[1] * z + P[2] < -34 || P[3] * x + P[4] * z + P[5] < -34) continue
        // Tallest first in every cell: once one is too small to see, the rest are too. Those near enough for a model are listed too, for the mirror of the lake; for the eye the shader folds them up.
        for (let q = s0; q < s1 && n < L.max; q++) { if (this.gone[q] < d) break; a[n++] = q }
      }
    }
    L.n = n; L.flush(); this.stat.far = n
  }
  /** The same with `cull`: first the pieces of plants that the near map can see (nearest to the sun first), then what only the middle map needs: shrubs, and trees too unless they cast there as pictures. */
  private casters(cam: Ctx['camera'], light: Vector3) {
    const p = cam.position, f = this.fwd, l = Math.hypot(f.x, f.z) || 1, cx = p.x + f.x / l * 18, cz = p.z + f.z / l * 18, L = this.shade, o = this.order, K = this.key, W = this.low, A = sunAxes(light.x, light.y, light.z, this.ax), ci = Math.floor((p.x + f.x * 55 - this.x0) / CELL), cj = Math.floor((p.z + f.z * 55 - this.z0) / CELL); let m = 0, w = 0; L.n = 0
    for (let k = 0; k < o.length; k += 2) { const i = ci + o[k], j = cj + o[k + 1]; if (i < 0 || j < 0 || i >= this.nx || j >= this.nz) continue; const cell = j * this.nx + i; for (let q = this.start[cell]; q < this.end[cell]; q++) {
      const h = this.hh[q]; if (h < 0.5) continue; const dx = this.x[q] - p.x, dz = this.z[q] - p.z; if (this.lv.shade(h, Math.sqrt(dx * dx + dz * dz)) < 0) continue; const y = this.y[q] + h / 2 - p.y
      if (inCascade(A, this.x[q] - cx, y, this.z[q] - cz, h * 0.75 + 7 /* 1 m of play and 6 m that the rider may go or turn before the next list */, 26, false)) { if (m < K.length) K[m++] = (this.sorts ? Math.floor((2000 - dx * light.x - y * light.y - dz * light.z) * 8) : m) * 1048576 + q } else if ((!this.pics || h < PICTURED) && w < W.length) W[w++] = q
    } }
    if (this.sorts) K.subarray(0, m).sort(); const add = (q: number) => { const dx = this.x[q] - p.x, dz = this.z[q] - p.z; this.put(L, q, this.lv.shade(this.hh[q], Math.sqrt(dx * dx + dz * dz)), 0, 1023, this.part) }
    for (let i = 0; i < m; i++) add(K[i] % 1048576); this.inNear = L.n; for (let i = 0; i < w; i++) add(W[i]); L.flush()
  }
  private farShadows(x: number, z: number) {
    const L = this.farShade, a = L.a, R = 860, i0 = Math.max(0, Math.floor((x - R - this.x0) / CELL)), i1 = Math.min(this.nx - 1, Math.floor((x + R - this.x0) / CELL)), j0 = Math.max(0, Math.floor((z - R - this.z0) / CELL)), j1 = Math.min(this.nz - 1, Math.floor((z + R - this.z0) / CELL)); let n = 0; this.inMid = 0
    // With `pic` in two rounds: first the cells within 260 m, whose trees also cast into the middle map (110 m to each side of a point 70 m ahead, in any direction, and what stands towards the sun).
    for (let turn = this.pics ? 0 : 1; turn < 2; turn++) { for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { if (this.pics && Math.hypot(this.x0 + (i + 0.5) * CELL - x, this.z0 + (j + 0.5) * CELL - z) < 260 === (turn === 1)) continue; const c = j * this.nx + i; for (let q = this.start[c]; q < this.end[c] && n < L.max; q++) { if (this.hh[q] < PICTURED) break; a[n++] = q } } if (!turn) this.inMid = n } L.n = n; L.flush()
  }
  private refresh(ctx: Ctx, all = false) {
    const start = all; all ||= this.stale; this.stale = false
    const cam = ctx.camera, t = performance.now(), p = cam.position, odd = ctx.frame & 1; cam.getWorldDirection(this.fwd)
    const moved = all || p.distanceToSquared(this.at) > 0.6 || this.fwd.distanceToSquared(this.dir) > 0.0022, grown = this.grass.follow(p.x, p.z, ctx, start ? 500 : 6)
    // Lists are spread over frames so that no single frame pays for all of them.
    if (moved || grown) { this.planes(cam, 0.09); if (!this.off.has('grass')) this.grass.pack(p.x, p.y, p.z, this.p) }
    if (moved) { this.at.copy(p); this.dir.copy(this.fwd); if (!this.off.has('models')) this.closeUp(cam); this.stat.rebuilds++ }
    if (all || (odd && (p.distanceToSquared(this.fAt) > 36 || this.fwd.distanceToSquared(this.fDir) > 0.0022))) { this.fAt.copy(p); this.fDir.copy(this.fwd); this.planes(cam, 0.12); if (!this.off.has('far')) this.distant(cam, Math.min(3700, ctx.quality.p.far)) }
    if (this.culls && !this.off.has('shadow') && (all || !odd)) { const f = this.fwd, l = Math.hypot(f.x, f.z) || 1, s = ctx.env.lightDir; HERE.set(p.x + f.x / l * 18, p.y, p.z + f.z / l * 18); if (all || HERE.distanceToSquared(this.cAt) > 25 || s.dot(this.sun) < 0.9997 /* 1.4 degrees */) { this.cAt.copy(HERE); this.sun.copy(s); this.casters(cam, s) } }
    if (all || (!odd && p.distanceToSquared(this.sAt) > 64)) { this.sAt.copy(p); if (!this.off.has('shadow')) { if (!this.culls) this.shadows(cam); if (ctx.quality.p.shadow[2]) this.farShadows(p.x, p.z) } }
    const ms = performance.now() - t; this.stat.ms = this.stat.ms * 0.98 + ms * 0.02; if (!start) this.stat.worst = Math.max(this.stat.worst, ms)
  }
  /** Trees round a point for the reflections (core/crowns.ts), the nearest cells first: foot, height, half width of the crown, a tone of its own. */
  private stand = (x: number, z: number, out: Float32Array, most: number) => {
    const o = this.order, M = this.d.meta.plants, ci = Math.floor((x - this.x0) / CELL), cj = Math.floor((z - this.z0) / CELL); let n = 0
    for (let k = 0; k < o.length && n < most; k += 2) { const i = ci + o[k], j = cj + o[k + 1]; if (i < 0 || j < 0 || i >= this.nx || j >= this.nz) continue; const c = j * this.nx + i; for (let q = this.start[c]; q < this.end[c] && n < most && this.hh[q] >= 3; q++) { const e = n++ * EACH; out[e] = this.x[q]; out[e + 1] = this.y[q]; out[e + 2] = this.z[q]; out[e + 3] = this.hh[q]; out[e + 4] = M[this.vr[q]].box[0] * this.sc[q] * 0.85; out[e + 5] = this.own[q] % 1 } }
    return n
  }
  update(_dt: number, ctx: Ctx) { if (this.ready) { this.follow(ctx); this.refresh(ctx) } }
  tile(t: TileKey, on: boolean, ctx: Ctx): Promise<void> | void {
    const key = 'veg_' + t.key; ctx.solids.remove(key); if (!on || t.lod > 0 || !this.ready) return
    const b = this.blocks.find(b => b.i === t.i >> 1 && b.j === t.j >> 1); if (!b) return; if (this.ready4(b)) return this.stems(t, key, b, ctx)
    void this.plan(ctx); return Promise.all(b.lots.map(l => l.wait)).then(() => this.stems(t, key, b, ctx)) // the list of a new area is on its way
  }
  /** Trunks to run into. */
  private stems(t: TileKey, key: string, b: Block, ctx: Ctx) {
    if (b.rank || this.redo.has(b)) this.fill(b, 0); ctx.solids.remove(key); ctx.solids.begin(key)
    const i0 = Math.round((t.i * 256 - this.x0) / CELL), j0 = Math.round((t.j * 256 - this.z0) / CELL); for (let j = Math.max(0, j0); j < Math.min(this.nz, j0 + 8); j++) for (let i = Math.max(0, i0); i < Math.min(this.nx, i0 + 8); i++) { const c = j * this.nx + i; for (let q = this.start[c]; q < this.end[c]; q++) { const r = PLANTS[this.k[q] - 1].r * this.sc[q]; if (r > 0) ctx.solids.addCircle(this.x[q], this.z[q], r, this.y[q] - 0.5, this.y[q] + this.hh[q] * 0.45, 2) } }
    ctx.solids.end()
  }
  stats(): Record<string, number> {
    if (!this.ready) return {}; const s = this.stat, on = (m: Mesh) => +m.visible; s.draws = on(this.chunks.mesh) + on(this.far.mesh) + on(this.grass.mesh); s.tris = this.chunks.n * this.chunks.tri + this.far.n * 2 + this.grass.n * 6; s.shadowTris = this.shade.n * 64; s.grass = this.grass.n; return { ...s }
  }
}
export default new Veg()
