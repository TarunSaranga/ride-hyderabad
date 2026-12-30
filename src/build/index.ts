// System 'build': the generic buildings, in blocks of 1024 m that come and go with the rider (blocks.ts). Near blocks are whole: a worker holds their footprints, and plain walls are drawn
// by the facade shader; 128 m squares near the rider get projecting parts, the nearest 64 m cells get full relief. Far blocks are one light mesh each (far.ts), and beyond the reach of the eye there is none.
// Buildings that a landmark really stands on (claims.ts) or with a recipe in world/towers.json are left out everywhere (docs/TOWERS.md).
import { Box3, BufferAttribute, BufferGeometry, DataTexture, Group as Node3, InterleavedBuffer, InterleavedBufferAttribute, LinearFilter, LinearMipmapLinearFilter, Mesh, RGFormat, Sphere, Vector3, type Material } from 'three/webgpu'
import { LAYER, type Ctx, type System, type TileKey } from '../core/types.ts'
import { running } from '../core/engine.ts'
import { clamp } from '../core/geo.ts'
import { Mesher } from '../core/mesh.ts'
import { patch } from '../core/patch.ts'
import { hidden, type Walls } from '../core/hidden.ts'
import { hideStats, hideStep, hiding, mirror, veil } from '../core/veil.ts'
import type { Landmark } from '../landmarks/index.ts'
import { blockAt, blockKey, gapTo, boxOf, groundOf, roadsOf, levelOf, readIndex, topSpeed, type BlockInfo, type Rider } from './blocks.ts'
import { askLandmarks } from './claims.ts'
import { census } from '../landmarks/census.ts'
import { known } from '../towers/claims.ts'
import { CellFade, makeMaterials, type BuildMats } from './facade.ts'
import { Loans, type Loan } from './loans.ts'
import { cellOf, CELL, CELLS, CNX, SLOTS, slotCell } from './plan.ts'
import { PLATE, plateAt, PLATE_H, PLATE_W } from './signs.ts'
import type { SkinOut } from './skin.ts'
import type { Ask, Claims, Drop, Far, Fetch, Init, Ink, Letters, Lost, Made, PartsOut, Ready, Whole } from './worker.ts'

interface Group { meshes: { m: Mesh; part: boolean }[]; cells: number[]; soft: number; tris: number; bytes: number }
interface Square { zone: Zone; key: number; cells: number[]; x0: number; z0: number; x1: number; z1: number; state: 0 | 1 | 2; g: Group | null; want: boolean; d: number; kind: 'near' | 'close'; n: number; /** a near one: how many real names it has, and its plates in the lettering (signs.ts), from the first detail in it to the last */ names: number; loan: Loan | null }
/** A block of the city and what of it is in memory. */
interface Zone extends BlockInfo { key: string; /** metres from the rider's way */ d: number; want: 0 | 1 | 2; /** what a worker is making for it: 2 whole, 1 light */ job: 0 | 1 | 2; /** not before this time, ms: a file did not come */ rest: number
  light: Block | null; whole: Quarter[] | null; /** quarters on their way to the graphics card, drawn once those of the whole block are there */ coming: { q: Quarter; sent: boolean }[]; /** the worker that holds it, and its place (plan.ts, SLOTS); -1: none */ w: number; slot: number; bytes: number; left: number; wait: (() => void)[] }
interface Quarter { b: Block; g: Group }
const NC = CELLS
export const S = { mats: null as unknown as BuildMats, fade: null as unknown as CellFade, workers: [] as Worker[], busy: [] as number[], zones: new Map<string, Zone>(), slots: new Array<Zone | null>(SLOTS).fill(null), jobs: [] as number[], tiles: new Map<string, TileKey>(), roamed: { x: 1e9, z: 1e9 }, /** nothing is spread out over frames: at the start, and after a jump */ rush: true, /** 1 or more: a jump, and the city there has not come yet */ jump: 0, /** any mesh of walls, for the stand-ins */ sample: null as SkinOut | null, lost: 0, city: [] as Block[], clutter: 700, /** the lettering, once a worker has drawn it, and names that came before it */ letters: null as DataTexture | null, inks: [] as Ink[], loans: new Loans(), /** for measuring: 1 skyline, 2 near parts, 4 close relief, 8 their shadows are not drawn */ off: 0, near: [] as Square[], close: [] as Square[], ofNear: new Array<Square | null>(NC).fill(null), ofClose: new Array<Square | null>(NC).fill(null), ofBlock: new Array<Group | null>(NC).fill(null), wNear: new Float32Array(NC), wClose: new Float32Array(NC), active: new Set<number>(), queue: [] as { q: Square; m: Made }[], solids: [] as { owner: string; w: Float32Array; at: number }[], asks: [] as { a: Ask; d: number; z: Zone }[], pend: new Map<number, (m: Made) => void>(), id: 1, px: 1e9, pz: 1e9, cityMs: 0, blockMs: 0, lettersMs: 0, workMs: 0, workN: 0, workMax: 0, upBytes: 0, dirty: false }

function skinGeometry(s: SkinOut) {
  const g = new BufferGeometry(), a = new InterleavedBuffer(s.a, 6), n = new InterleavedBuffer(s.n, 4), c = new InterleavedBuffer(s.c, 8)
  g.setAttribute('position', new InterleavedBufferAttribute(a, 4, 0, true)); g.setAttribute('cell2', new InterleavedBufferAttribute(a, 2, 2, true)); g.setAttribute('uv', new InterleavedBufferAttribute(a, 2, 4, true)); g.setAttribute('normal', new InterleavedBufferAttribute(n, 4, 0, true)); g.setAttribute('nm4', new InterleavedBufferAttribute(n, 4, 0, true)); g.setAttribute('bA', new InterleavedBufferAttribute(c, 4, 0, true)); g.setAttribute('bB', new InterleavedBufferAttribute(c, 4, 4, true))
  g.setIndex(new BufferAttribute(s.index, 1)); const [cx, cy, cz] = s.sphere, [ox, oy, oz] = s.o; g.boundingBox = new Box3(new Vector3(), new Vector3(2 * (cx - ox) / s.s, 2 * (cy - oy) / s.s, 2 * (cz - oz) / s.s)); g.boundingSphere = new Sphere(new Vector3((s.sphere[0] - s.o[0]) / s.s, (s.sphere[1] - s.o[1]) / s.s, (s.sphere[2] - s.o[2]) / s.s), s.sphere[3] / s.s); return g
}
function skinMesh(s: SkinOut, name: string) {
  const m = new Mesh(skinGeometry(s), S.mats.hard); m.name = name; m.matrixAutoUpdate = false; m.matrix.makeScale(s.s, s.s, s.s).setPosition(s.o[0], s.o[1], s.o[2]); m.updateMatrixWorld(true); m.matrixWorldAutoUpdate = false; m.castShadow = m.receiveShadow = true; return m
}
interface Block { /** null: a far block, no near shadow falls there */ shade: Mesh | null; base: Mesh; /** what is in view beyond the widest gaps of the run */ tail: Mesh[]; extra: Mesh | null; sp: number[]; cl: number[]; /** highest points of the pieces in `sp` and `cl`; without them middle and radius do */ tops?: number[]; clTops?: number[]; /** what its houses hide while it stands (core/hidden.ts); a far block hides nothing */ walls?: Walls; ni: number; d: number; tris: number; all: Mesh[] }
const TAILS = 2
/** A skyline block as meshes over one set of buffers: walls and rooftop clutter for the camera, all walls for the far shadow, the run of pieces round the rider for the near shadows. */
function cityMeshes(ctx: Ctx, s: SkinOut, name: string, light = false): Block {
  const g = skinGeometry(s), sp = s.split!, base = s.base!, piece = (a: number, n: number, layer: number) => {
    const p = new BufferGeometry(); for (const k in g.attributes) p.setAttribute(k, g.attributes[k]); p.setIndex(g.index); p.setDrawRange(a, n); p.boundingSphere = g.boundingSphere
    const m = new Mesh(p, S.mats.hard); m.matrixAutoUpdate = false; m.matrix.makeScale(s.s, s.s, s.s).setPosition(s.o[0], s.o[1], s.o[2]); m.updateMatrixWorld(true); m.matrixWorldAutoUpdate = false; m.receiveShadow = true; m.castShadow = layer !== LAYER.MAIN; m.name = name; m.layers.set(layer); ctx.scene.add(m); return m
  }
  const shade = light ? null : piece(0, base, LAYER.SHADOW_NEAR); if (shade) shade.visible = false
  const cast = piece(0, base, LAYER.SHADOW_FAR), b = piece(0, base, LAYER.MAIN); b.frustumCulled = false; const tail = Array.from({ length: TAILS }, () => { const t = piece(0, 0, LAYER.MAIN); t.frustumCulled = false; t.visible = false; return t }), extra = s.ni > base ? piece(base, s.ni - base, LAYER.MAIN) : null; return { shade, base: b, tail, extra, sp, cl: s.clutter ?? [], tops: s.tops, clTops: s.clutterTops, ni: base, d: 0, tris: s.ni / 3, all: [shade, cast, b, ...tail, extra].filter(m => !!m) }
}
function hide(off: number) { S.off = off; for (const [l, b] of [[S.near, 2], [S.close, 4]] as const) for (const s of l) if (s.g) for (const q of s.g.meshes) { q.m.visible = !(off & b); q.m.castShadow = q.part && !(off & 8) } }
/** Runs of the index that are to be drawn, [begin, end] each. */ const runs: number[] = []
const eye = new Vector3(), ax = new Vector3(), ay = new Vector3(), az = new Vector3()
/** Cuts each block to the runs of pieces the camera can see: in its view, 20 m generous, and not behind houses (core/hidden.ts). The lake's mirror sees more, and it draws the same meshes. */
function cull(ctx: Ctx) {
  const off = S.off, c = ctx.camera as any, ty = Math.tan(c.fov * Math.PI / 360) / (c.zoom || 1), tx = ty * c.aspect, hx = 1 / Math.hypot(1, tx), hy = 1 / Math.hypot(1, ty); c.matrixWorld.extractBasis(ax, ay, az); eye.setFromMatrixPosition(c.matrixWorld)
  S.mats.high.value = eye.y - ctx.ground.base(eye.x, eye.z) > 5 ? 1 : 0
  const hide = hiding() && !mirror.on, seen = (p: number[], i: number, tops?: number[]) => { const x = p[i + 2] - eye.x, y = p[i + 3] - eye.y, z = p[i + 4] - eye.z, r = p[i + 5] + 20, f = -(x * az.x + y * az.y + z * az.z); return f < -r || (Math.abs(x * ax.x + y * ax.y + z * ax.z) - f * tx) * hx > r || (Math.abs(x * ay.x + y * ay.y + z * ay.z) - f * ty) * hy > r ? 1e9 : hide && hidden.covers(p[i + 2], p[i + 4], p[i + 5], tops ? tops[i / 6] : p[i + 3] + p[i + 5]) ? 1e9 : Math.hypot(x, y, z) - r }
  for (const b of S.city) {
    let a = -1, e = 0, near = 1e9, sa = -1, se = 0; const p = b.sp, P = ctx.player; runs.length = 0
    for (let i = 0; i < p.length; i += 6) {
      if (Math.hypot(p[i + 2] - P.x, p[i + 4] - P.z) < p[i + 5] + 175) { if (sa < 0) sa = p[i]; se = p[i] + p[i + 1] }
      const d = seen(p, i, b.tops); if (d === 1e9) continue; near = Math.min(near, d); const n = runs.length; if (n && p[i] - runs[n - 1] < 600) runs[n - 1] = p[i] + p[i + 1]; else runs.push(p[i], p[i] + p[i + 1])
    }
    while (runs.length > 2 + 2 * TAILS) { let k = 2; for (let i = 4; i < runs.length; i += 2) if (runs[i] - runs[i - 1] < runs[k] - runs[k - 1]) k = i; runs.splice(k - 1, 2) } // the narrowest gap is drawn after all
    if (b.shade) { b.shade.visible = sa >= 0 && !(off & 8); if (sa >= 0) b.shade.geometry.setDrawRange(sa, se - sa) }
    const order = -18 + Math.min(9, Math.max(0, near) / 200 | 0); for (let k = 0; k <= TAILS; k++) { const m = k ? b.tail[k - 1] : b.base, on = runs.length > k * 2; m.visible = on && !(off & 1); m.renderOrder = order; if (on) m.geometry.setDrawRange(runs[k * 2], runs[k * 2 + 1] - runs[k * 2]) } if (!b.extra) continue
    // Rooftop clutter: only the pieces that are near enough to be made out.
    a = -1; if (near < S.clutter && !(off & 1)) for (let i = 0; i < b.cl.length; i += 6) if (seen(b.cl, i, b.clTops) < S.clutter) { if (a < 0) a = b.cl[i]; e = b.cl[i] + b.cl[i + 1] }
    b.extra.visible = a >= 0; if (a >= 0) b.extra.geometry.setDrawRange(a, e - a)
  }
}
function partMeshes(ctx: Ctx, p: PartsOut, name: string) {
  const list = ctx.mats.meshes(p.built as any, name).filter(m => m.material === ctx.mats.solid)
  for (const m of list) { m.geometry.setAttribute('cell2', new InterleavedBufferAttribute(new InterleavedBuffer(p.codes, 2), 2, 0, true)); m.material = S.mats.partHard; m.updateMatrixWorld(true); m.matrixWorldAutoUpdate = false } return list
}
/** One hidden triangle or box for each of my materials, laid out and set like the real meshes. The start draws them once behind the loading screen
 *  (core/warm.ts), so that no shader is left to be made at the first cross-fade. */
export function standIns(ctx: Ctx, s: SkinOut) {
  const g = new Node3(), box = new Mesher(); g.name = 'building warm-up'; g.visible = false; box.look({ col: 0x808080 }).box(0, -60, 0, 0.01, 0.01, 0.01)
  for (const m of [S.mats.hard, S.mats.soft]) { const q = skinMesh({ ...s, a: s.a.slice(0, 18), n: s.n.slice(0, 12), c: s.c.slice(0, 24), index: new Uint16Array([0, 1, 2]), nv: 3, ni: 3 }, 'warm-build'); q.material = m as typeof q.material; q.castShadow = false; q.layers.set(LAYER.MAIN); g.add(q) }
  for (const m of [S.mats.partHard, S.mats.partSoft]) for (const q of partMeshes(ctx, { built: box.out(), codes: new Uint16Array(box.b[0].nv * 2), cast: 0 }, 'warm-build')) { q.material = m as Mesh['material']; q.layers.set(LAYER.MAIN); q.layers.enable(LAYER.SHADOW_NEAR); g.add(q) }
  ctx.scene.add(g)
}
const sizeOf = (m: Mesh) => { const b = new Set<any>(); for (const a of Object.values(m.geometry.attributes) as any[]) b.add(a.data?.array ?? a.array); b.add(m.geometry.index!.array); let n = 0; for (const v of b) n += v.byteLength; return n }
const groupOf = (cells: number[], tris: number, meshes: Group['meshes']): Group => ({ cells, tris, soft: 0, meshes, bytes: meshes.reduce((n, q) => n + sizeOf(q.m), 0) })
const setSoft = (g: Group, d: number) => { const was = g.soft > 0; g.soft += d; const now = g.soft > 0; if (was !== now) for (const q of g.meshes) { const own = q.m.geometry.attributes.bA, solid = !own; q.m.material = (now ? solid ? S.mats.partSoft : S.mats.soft : solid ? S.mats.partHard : S.mats.hard) as Material } }
const eachGroup = (c: number, d: number) => { const b = S.ofBlock[c], n = S.ofNear[c]?.g, k = S.ofClose[c]?.g; if (b) setSoft(b, d); if (n) setSoft(n, d); if (k) setSoft(k, d) }
const drop = (ctx: Ctx, g: Group) => { for (const q of g.meshes) { ctx.scene.remove(q.m); q.m.geometry.dispose() } }

const ask = (z: Zone, a: Omit<Ask, 'id' | 'block'>, d: number) => new Promise<Made>(done => { const id = S.id++; S.pend.set(id, done); S.asks.push({ a: { ...a, id, block: z.key }, d, z }) })
/** Each worker gets the nearest of what is wanted in its blocks, one thing at a time. */
function pumpAsks() { for (let w = 0; w < S.busy.length; w++) { if (S.busy[w] > 0) continue; let b = -1; for (let i = 0; i < S.asks.length; i++) if (S.asks[i].z.w === w && (b < 0 || S.asks[i].d < S.asks[b].d)) b = i; if (b < 0) continue; const q = S.asks.splice(b, 1)[0]; S.busy[w]++; S.workers[w].postMessage(q.a) } }

// ---- blocks that come and go
/** Which blocks should be whole, light or gone, from where the rider is, how fast they ride and how fast they could. */
function roam(ctx: Ctx) {
  const p = ctx.player, me: Rider = { x: p.x, z: p.z, vx: p.vx, vz: p.vz, top: Math.max(topSpeed(p.vehicle, p.mode), Math.hypot(p.vx, p.vz)) }, { level, p: q } = ctx.quality; S.roamed.x = p.x; S.roamed.z = p.z
  for (const z of S.zones.values()) { z.d = gapTo(z, me); z.want = levelOf(z.d, me, level, q.near, z.whole || z.coming.length ? 2 : z.light ? 1 : 0); if (z.want < 2 && z.job !== 2 && z.light) unload(ctx, z); if (!z.want) { if (z.job !== 2) unload(ctx, z); if (z.light) { dropBlock(ctx, z.light); z.light = null } if (!z.job) told(z) } }
  pumpZones(ctx)
}
const told = (z: Zone) => { for (const f of z.wait.splice(0)) f() }
/** Hands out blocks, the nearest first, one at a time to each worker, so that detail near the rider has its turn; after a jump four, because nothing is to be seen before they are there. */
const exact = (g: Ctx['ground'], z: Zone) => { const q = boxOf(z.i, z.j); return !g.nx || g.knows(q.x0, q.z0, q.x1, q.z1) } // else it waits for the exact ground
function pumpZones(ctx: Ctx) {
  const g = ctx.ground
  const now = performance.now(), todo: Zone[] = []; for (const z of S.zones.values()) if (!z.job && z.rest <= now && (z.want === 2 ? z.slot < 0 && exact(g, z) : z.want === 1 && !z.light)) todo.push(z); todo.sort((a, b) => a.d - b.d)
  for (const z of todo) {
    let w = -1; for (let i = 0; i < S.workers.length; i++) if (S.jobs[i] < (S.rush ? 4 : 1) && (w < 0 || S.jobs[i] < S.jobs[w] || S.jobs[i] === S.jobs[w] && held(i) < held(w))) w = i; if (w < 0) return
    const m: Fetch = { t: z.want === 2 ? 'whole' : 'far', block: z.key, files: z.files, slot: -1 }; if (z.want === 2) { const s = S.slots.indexOf(null); if (s < 0) continue; S.slots[s] = z; z.slot = m.slot = s; z.w = w; m.h = g.nx ? groundOf(g, z.i, z.j) : null; m.roads = roadsOf(ctx.roads, z.i, z.j) } z.job = z.want as 1 | 2; S.jobs[w]++; S.workers[w].postMessage(m, [m.h?.h.buffer, m.roads?.at.buffer].filter(b => b) as ArrayBuffer[])
  }
}
const held = (w: number) => { let n = 0; for (const z of S.slots) if (z?.w === w) n += z.n; return n }
const dropBlock = (ctx: Ctx, b: Block) => { for (const m of b.all) { ctx.scene.remove(m); m.geometry.dispose() } if (b.walls) hidden.drop(b.walls); const i = S.city.indexOf(b); if (i >= 0) S.city.splice(i, 1) }
/** Takes a whole block out of memory: meshes, detail and what its worker holds. Walls to run into stay with their tile. */
function unload(ctx: Ctx, z: Zone) {
  if (z.slot < 0) return; for (const q of [...z.whole ?? [], ...z.coming.map(c => c.q)]) dropBlock(ctx, q.b); z.whole = null; z.coming = []
  const mine = (s: Square) => { if (s.zone !== z) return true; giveBack(s); if (s.g) { drop(ctx, s.g); s.g = null } s.want = false; s.state = 0; return false }; S.near = S.near.filter(mine); S.close = S.close.filter(mine); S.queue = S.queue.filter(q => q.q.zone !== z)
  S.asks = S.asks.filter(q => { if (q.z !== z) return true; const f = S.pend.get(q.a.id); S.pend.delete(q.a.id); f?.({ t: 'made', id: q.a.id, kind: q.a.t, key: q.a.key, skin: null, parts: null, walls: null, ms: 0, tris: 0 }); return false })
  for (let c = z.slot << 8, e = c + 256; c < e; c++) { S.active.delete(c); S.ofBlock[c] = S.ofNear[c] = S.ofClose[c] = null; if (S.wNear[c] || S.wClose[c]) { S.wNear[c] = S.wClose[c] = 0; write(c) } }
  S.workers[z.w].postMessage({ t: 'drop', block: z.key } satisfies Drop); S.slots[z.slot] = null; z.slot = z.w = -1
}
function takeLight(ctx: Ctx, z: Zone, m: Far) {
  if (!z.want || z.want === 2 && z.slot >= 0) { told(z); return } if (m.skin) { S.sample ??= m.skin; const b = cityMeshes(ctx, m.skin, 'build-far-' + z.key, true); S.city.push(b); z.light = b } else z.light = { all: [], sp: [], cl: [], tris: 0 } as unknown as Block; unload(ctx, z); if (z.want === 1) told(z)
}
function takeWhole(ctx: Ctx, z: Zone, m: Whole) {
  z.left = m.left; if (z.want < 2) { unload(ctx, z); told(z); return }
  if (m.quarters.length) S.sample ??= m.quarters[0].skin; z.coming = m.quarters.map(({ skin, cells, walls }, i) => { const b = cityMeshes(ctx, skin, `build-city-${z.key}-${i}`); b.walls = walls; for (const q of b.all) q.visible = false; const g: Group = { cells, tris: skin.ni / 3, soft: 0, meshes: [b.base, ...b.tail, b.extra].flatMap(m => m ? [{ m, part: false }] : []), bytes: skin.a.byteLength + skin.n.byteLength + skin.c.byteLength + skin.index.byteLength }; return { q: { b, g }, sent: false } })
  const quads = new Map<number, Square>(), at = z.slot << 8
  for (let k = 0; k < 256; k++) {
    if (!m.count[k]) continue; const o = k * 4, c = at | k, n = m.count[k], b = { x0: m.cells[o], z0: m.cells[o + 1], x1: m.cells[o + 2], z1: m.cells[o + 3] }, h = (k >> 5) * 8 + (k >> 1 & 7), base = { zone: z, ...b, state: 0 as const, g: null, want: false, d: 0, n, names: 0, loan: null }
    S.close.push(S.ofClose[c] = { ...base, key: c, cells: [c], kind: 'close' })
    const q = quads.get(h); if (q) { q.cells.push(c); q.n += n; q.x0 = Math.min(q.x0, b.x0); q.z0 = Math.min(q.z0, b.z0); q.x1 = Math.max(q.x1, b.x1); q.z1 = Math.max(q.z1, b.z1) } else quads.set(h, { ...base, key: at | h, cells: [c], kind: 'near', names: m.names[h] })
  }
  for (const q of quads.values()) { S.near.push(q); for (const c of q.cells) S.ofNear[c] = q }
  for (const t of S.tiles.values()) if (zoneAt(t) === z) void solid(ctx, z, t); if (S.rush) while (bring(ctx));
  S.px = 1e9
}
/** Sends one quarter of a block that has come to the graphics card, as a mesh that draws nothing yet, so that no picture waits for more than about 2 MB. When all four are there the block stands, and its light mesh goes. */
function bring(ctx: Ctx): number {
  let z: Zone | null = null; for (const s of S.slots) if (s && !s.job && !s.whole && (!z || s.d < z.d)) z = s; if (!z) return 0
  const c = z.coming.find(c => !c.sent); if (c) { c.sent = true; if (!S.rush) { const b = c.q.b.base; b.visible = true; b.geometry.setDrawRange(0, 0) } S.upBytes += c.q.g.bytes; return c.q.g.bytes }
  if (z.light) { dropBlock(ctx, z.light); z.light = null } z.whole = z.coming.map(c => c.q); z.coming = []
  for (const { b, g } of z.whole) { for (const m of b.all) if (m.castShadow && m !== b.shade) m.visible = true; S.city.push(b); if (b.walls) hidden.add(b.walls); for (const c of g.cells) { S.ofBlock[c] = g; if (S.active.has(c)) setSoft(g, 1) } } told(z); return 1
}
const zoneAt = (t: TileKey) => S.zones.get(blockKey(...blockAt((t.i + 0.5) * 256, (t.j + 0.5) * 256))) ?? null
/** Walls to run into, for a tile one can ride on. */
function solid(ctx: Ctx, z: Zone, t: TileKey): Promise<void> {
  const owner = `build:${t.key}`, my = (gen.get(owner) ?? 0) + 1, list: number[] = []; gen.set(owner, my); for (let a = 0; a < 4; a++) for (let b = 0; b < 4; b++) list.push(slotCell(z.slot, cellOf(t.i * 256 + (a + 0.5) * CELL, t.j * 256 + (b + 0.5) * CELL)))
  const id = S.id++, p = new Promise<Made>(done => S.pend.set(id, done)).then(m => { if (m.walls && gen.get(owner) === my) { ctx.solids.remove(owner); S.solids = S.solids.filter(s => s.owner !== owner); S.solids.push({ owner, w: m.walls, at: 0 }); if (S.rush) addSolids(ctx, 1e9) } }); S.workers[z.w].postMessage({ t: 'solids', id, block: z.key, key: 0, list } satisfies Ask) /* at once, before any detail: it takes a few ms */; return p
}

/** Which squares and cells should have detail, from where the rider is and is going. */
function want(ctx: Ctx, x: number, z: number) {
  const q = ctx.quality.level; S.clutter = [350, 400, 450, 1200][q]; const rNear = [50, 70, 95, 150][q], rClose = [0, 28, 42, 64][q], cap = [0, 50e3, 88e3, 360e3][q], capN = [30e3, 45e3, 60e3, 220e3][q]
  const dist = (s: Square) => Math.hypot(Math.max(s.x0 - x, 0, x - s.x1), Math.max(s.z0 - z, 0, z - s.z1))
  const nl: Square[] = []; for (const s of S.near) { s.d = dist(s); s.want = false; if (s.d < rNear + (s.state ? 20 : 0)) nl.push(s) }
  nl.sort((a, b) => a.d - b.d); let tn = 0; for (const s of nl) { const e = s.g?.tris ?? s.n * 700; if (tn + e > capN * (s.state ? 1.15 : 1) && s.d > 30) continue; tn += e; s.want = true }
  const l: Square[] = []; for (const s of S.close) { s.d = dist(s); s.want = false; if (s.d < rClose + (s.state ? 14 : 0)) l.push(s) }
  l.sort((a, b) => a.d - b.d); let t = 0; for (const s of l) { const e = s.g?.tris ?? s.n * 2600; if (t + e > cap && s.d > 12) continue; t += e; s.want = true }
  for (const list of [S.close, S.near]) for (const s of list) {
    if (s.want && s.state === 0 && !s.g) { s.state = 1; ask(s.zone, { t: s.kind, key: s.key, list: s.cells, loan: lend(s) }, s.d + (s.kind === 'near' ? 0 : 10)).then(m => { if (s.zone.slot < 0 || (s.kind === 'close' ? S.ofClose : S.ofNear)[s.cells[0]] !== s) return /* its block has gone */; S.workMs += m.ms; S.workN++; S.workMax = Math.max(S.workMax, m.ms); S.queue.push({ q: s, m }) }) }
    else if (s.want && s.state === 0) { s.state = 2; s.cells.forEach(begin) }
    else if (!s.want && s.state === 2) { s.state = 0; s.cells.forEach(begin) }
  }
}
const target = (c: number, close: boolean) => { const s = close ? S.ofClose[c] : S.ofNear[c]; return s && s.state === 2 ? 1 : 0 }
/** Starts a cross-fade in one cell. Meshes that hold it use the dithering material until it ends. */
const begin = (c: number) => { if (!S.active.has(c)) { S.active.add(c); eachGroup(c, 1) } }
const write = (c: number) => { const o = c * 4, d = S.fade.data, n = S.wNear[c], k = S.wClose[c]; d[o] = Math.round((1 - k) * 255); d[o + 1] = k >= 1 ? 0 : Math.round(n * 255); d[o + 2] = Math.round(k * 255); d[o + 3] = Math.round((1 - Math.max(n, k)) * 255); S.dirty = true }
function arrive(ctx: Ctx, s: Square, m: Made) {
  if (!s.want) { s.state = 0; unlettered(s); return 0 }
  const meshes: Group['meshes'] = [], name = `build-${s.kind}-${s.key}`; if (m.skin) meshes.push({ m: skinMesh(m.skin, name), part: false }); const casters: Mesh[] = []; if (m.parts) for (const k of partMeshes(ctx, m.parts, name)) { meshes.push({ m: k, part: false }); if (!m.parts.cast || +(ctx.params.get('bx') ?? 0) & 4) continue; const g = new BufferGeometry(); for (const a in k.geometry.attributes) g.setAttribute(a, k.geometry.attributes[a]); g.setIndex(k.geometry.index); g.boundingSphere = k.geometry.boundingSphere; g.setDrawRange(0, m.parts.cast); const c = new Mesh(g, k.material); c.name = name; c.matrixAutoUpdate = false; c.matrix.copy(k.matrix); c.updateMatrixWorld(true); c.matrixWorldAutoUpdate = false; casters.push(c) }
  // The plain block goes on casting the shadow of the walls; only what stands out of them adds its own.
  // Nearest first, so that what they hide is not shaded.
  for (const q of meshes) { q.m.renderOrder = s.kind === 'close' ? -20 : -19; q.m.layers.set(LAYER.MAIN); q.m.castShadow = false; veil(q.m); ctx.scene.add(q.m) }
  s.g = groupOf(s.cells, m.tris, meshes); for (const c of casters) { c.layers.set(LAYER.SHADOW_NEAR); c.castShadow = true; s.g.meshes.push({ m: c, part: true }); ctx.scene.add(c) } s.state = 2; for (const c of s.cells) if (S.active.has(c)) setSoft(s.g, 1); else begin(c)
  S.upBytes += s.g.bytes; return s.g.bytes
}
function addSolids(ctx: Ctx, n: number) {
  while (n > 0 && S.solids.length) { const s = S.solids[0], w = s.w; ctx.solids.begin(s.owner); for (; s.at < w.length && n > 0; s.at += 7, n--) { const o = s.at; if (w[o] === 0) ctx.solids.addWall(w[o + 1], w[o + 2], w[o + 3], w[o + 4], w[o + 5], w[o + 6], 0); else ctx.solids.addCircle(w[o + 1], w[o + 2], w[o + 3], w[o + 5], w[o + 6], 0) } ctx.solids.end(); if (s.at >= w.length) S.solids.shift() }
}

// ---- real names: plates of the lettering, lent to the squares that have detail
/** A square borrows when the first detail in it is asked for. */
const lend = (s: Square) => { const q = S.ofNear[s.cells[0]]!; return q.loan ??= S.loans.lend(q.names) }
const giveBack = (q: Square) => { if (q.loan) S.loans.back(q.loan); q.loan = null }
/** Some detail of a square has gone. With the last of it the plates are free again. */
const unlettered = (s: Square) => { const q = S.ofNear[s.cells[0]], has = (k: Square | null) => !!k && (!!k.g || k.state > 0); if (q?.loan && !has(q) && !q.cells.some(c => has(S.ofClose[c]))) giveBack(q) }
/** Puts the names of a square on their plates. */
function setInk(ctx: Ctx, k: Ink) {
  if (!S.loans.open(k.no)) return /* the square has gone in the meantime */; if (!S.letters) { S.inks.push(k); return }
  const f = k.w / PLATE_W; patch(ctx.renderer, S.letters, RGFormat, k, PLATE_H * f, k.at.map(p => { const q = plateAt(p); return { x: q.x * f, y: q.y * f } }))
}
/** The lettering arrives while the city is still being built; every material that shows boards then reads the new texture. */
function setLetters(ctx: Ctx, l: Letters) {
  const t = new DataTexture(l.data, l.w, l.h, RGFormat); t.magFilter = LinearFilter; t.minFilter = LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.unpackAlignment = 2; t.needsUpdate = true
  S.mats.signNode.value = S.letters = t; S.mats.signH.value = l.h * 4096 / l.w; S.lettersMs = l.ms; for (const k of S.inks.splice(0)) setInk(ctx, k); if (!l.telugu) console.warn('[build] no Telugu font on this machine: boards are in English only')
}
let started = false, rushEnd = 0
/** What landmarks take over, and the landmarks themselves (claims.ts). */
const IDS = () => import.meta.glob<{ ids?: readonly string[] }>('../landmarks/*/ids.ts'), MODELS = () => import.meta.glob<{ default?: Landmark; each?: Landmark[] }>('../landmarks/*/index.ts')
const gen = new Map<string, number>()
/** Waits until every block round the rider is what it should be, or has failed to come. After a jump only the whole ones count: the far view may follow a moment later. */
async function arrived(ctx: Ctx, near = false) {
  roam(ctx); for (;;) { const now = performance.now(), due = [...S.zones.values()].filter(z => z.rest <= now && (z.want === 2 ? !z.whole : z.want === 1 && !near && !z.light)); if (!due.length) return; await Promise.all(due.map(z => new Promise<void>(f => z.wait.push(f)))) }
}
function lose(ctx: Ctx, z: Zone, m: Lost) { if (S.lost++ < 5) console.warn('[build] block', z.key, 'did not come, again in 5 s:', m.error); z.rest = performance.now() + 5000; unload(ctx, z); told(z) }
const sys: System = {
  name: 'build', first: true,
  async init(ctx) {
    const p = ctx.params, base = new URL(import.meta.env.BASE_URL, location.href).href, t0 = performance.now()
    S.fade = new CellFade(); const blank = new DataTexture(new Uint8Array([0, 0]), 1, 1, RGFormat); blank.needsUpdate = true; S.mats = makeMaterials(ctx, S.fade, blank)
    const g = ctx.ground
    const far = (l: Landmark) => { const [x, z] = l.at, y = g.base(x, z), m = new Mesher(); l.far(m, ctx, y); return { built: m.out(), x, y, z } }
    const town = await ctx.assets.town(); for (const b of town.blocks) { const key = blockKey(b.i, b.j); S.zones.set(key, { ...b, key, d: 1e9, want: 0, job: 0, rest: 0, light: null, whole: null, coming: [], w: -1, slot: -1, bytes: 0, left: 0, wait: [] }) }
    const n = ctx.quality.lean || ctx.quality.device ? 1 /* each holds the houses round the rider (core/rescue.ts) */ : clamp(Math.floor((navigator.hardwareConcurrency || 4) / 3), 2, 3)
    const ready = Promise.all(Array.from({ length: n }, (_, index) => new Promise<void>((ok, no) => {
      const w = new Worker(new URL('./worker.ts', import.meta.url), { type: 'module', name: 'buildings' }); S.workers.push(w); S.busy.push(0); S.jobs.push(0); w.onerror = e => no(new Error('building worker: ' + e.message))
      const done = (key: string) => { S.jobs[index]--; const z = S.zones.get(key)!; z.job = 0; return z }
      w.onmessage = (e: MessageEvent<Ready | Letters | Ink | Whole | Far | Lost | Made | { t: 'failed'; error: string }>) => {
        const m = e.data; if (m.t === 'ready') ok(); else if (m.t === 'letters') setLetters(ctx, m); else if (m.t === 'ink') setInk(ctx, m); else if (m.t === 'failed') no(new Error(m.error))
        else if (m.t === 'made') { if (m.kind !== 'solids') S.busy[index]--; const f = S.pend.get(m.id); S.pend.delete(m.id); f?.(m); pumpAsks() }
        else { const z = done(m.block); if (m.t === 'lost') lose(ctx, z, m); else { S.blockMs = Math.max(S.blockMs, m.ms); if (m.t === 'whole') takeWhole(ctx, z, m); else takeLight(ctx, z, m) } pumpZones(ctx); pumpAsks() }
      }
      const m: Init = { t: 'init', base, special: town.special, scale: ctx.quality.level > 1 ? 1 : 0.5, letters: !index }; w.postMessage(m)
    })))
    const c = await census(p), list = c ? [] : await askLandmarks([...new Set(town.special.flatMap(r => r.lm ? [r.lm] : []))], IDS(), MODELS(), p, far, undefined, known).catch(e => { console.error('[build] landmarks', e); return [] }); for (const q of S.workers) q.postMessage({ t: 'claims', list, gone: c?.houses } satisfies Claims)
    await ready; await arrived(ctx); S.cityMs = performance.now() - t0
    if (S.sample) standIns(ctx, S.sample)
    ctx.env.before.unshift(() => { hideStep(ctx); cull(ctx) }) // when the camera stands where the picture is taken from, and before the mirror is drawn
    want(ctx, ctx.player.x, ctx.player.z); S.px = ctx.player.x; S.pz = ctx.player.z; pumpAsks()
  },
  async tile(t: TileKey, on, ctx) {
    const owner = `build:${t.key}`; if (!on || t.lod > 0) { S.tiles.delete(t.key); gen.set(owner, (gen.get(owner) ?? 0) + 1); ctx.solids.remove(owner); S.solids = S.solids.filter(s => s.owner !== owner); return }
    if (S.tiles.has(t.key)) return; S.tiles.set(t.key, t); const z = zoneAt(t); if (!z) return
    // After a jump the city there must stand before the ride goes on. On the way it has long been there.
    if (Math.hypot(ctx.player.x - S.roamed.x, ctx.player.z - S.roamed.z) > 90) S.rush = true; if (S.rush) { S.jump++; try { await arrived(ctx, true) } finally { S.jump--; rushEnd = Math.max(rushEnd, ctx.frame + 40) } }
    if (z.slot < 0 || z.job || S.tiles.get(t.key) !== t) return // the block will see to it when it comes (takeWhole)
    const p = solid(ctx, z, t); if (S.rush) await p
  },
  update(dt, ctx) {
    const p = ctx.player, far = Math.hypot(p.x - S.px, p.z - S.pz), gone = Math.hypot(p.x - S.roamed.x, p.z - S.roamed.z); if (!started || gone > 90) rushEnd = ctx.frame + 40; if (ctx.frame > 4) started = true; const rush = S.rush = ctx.frame < rushEnd || S.jump > 0
    if (gone > 20 || ctx.frame % 90 === 0) roam(ctx)
    if (far > 6 || ctx.frame % 60 === 0) { S.px = p.x; S.pz = p.z; want(ctx, p.x + p.vx * 1.2, p.z + p.vz * 1.2); pumpAsks() }
    // Uploads: at most 2 MB a frame while riding; after a jump, everything that is ready.
    let room = rush ? 64e6 : 2e6; if (rush) while (bring(ctx)); else room -= bring(ctx); while (S.queue.length && room > 0) { let i = 0; for (let k = 1; k < S.queue.length; k++) if (S.queue[k].q.d < S.queue[i].q.d) i = k; const [q] = S.queue.splice(i, 1); room -= arrive(ctx, q.q, q.m) }
    addSolids(ctx, rush ? 4000 : 160)
    // A whole step begins and ends within this call, so the dithering materials never reach the screen: needed while their pipelines are missing.
    const step = rush || running.engine?.fades === false ? 1 : clamp(dt, 0, 0.05) / 0.35
    for (const c of S.active) {
      const n = target(c, false), k = target(c, true); let a = S.wNear[c], b = S.wClose[c]; a = a < n ? Math.min(n, a + step) : Math.max(n, a - step); b = b < k ? Math.min(k, b + step) : Math.max(k, b - step); S.wNear[c] = a; S.wClose[c] = b; write(c)
      if (a !== n || b !== k) continue
      S.active.delete(c); eachGroup(c, -1); for (const s of [S.ofNear[c], S.ofClose[c]]) if (s?.g && s.state === 0 && s.cells.every(q => !S.active.has(q))) { drop(ctx, s.g); s.g = null; unlettered(s) }
    }
    if (ctx.params.has('boff')) hide(+ctx.params.get('boff')!); if (S.dirty) { S.dirty = false; S.fade.tex.needsUpdate = true }
    const hr = ctx.env.hour < 12 ? ctx.env.hour + 24 : ctx.env.hour, eve = (a: number, b: number) => clamp(hr - a, 0, 1) * clamp(b - hr, 0, 1); S.mats.lit.value.set(Math.min(1, eve(17, 21.5) * 0.95 + eve(20.5, 32) * 0.3), Math.min(1, eve(17.5, 23.5) + eve(22.5, 31) * 0.1), Math.min(1, eve(17, 23) + eve(22, 32) * 0.12), Math.min(1, eve(17, 24) * 0.9 + eve(23, 31) * 0.35))
  },
  stats: () => ({ buildings: [...S.zones.values()].reduce((n, z) => n + (z.whole ? z.n - z.left : 0), 0), ofAll: [...S.zones.values()].reduce((n, z) => n + z.n, 0), whole: S.slots.filter(z => z?.whole).length, light: [...S.zones.values()].filter(z => z.light).length, blocks: S.zones.size, blocksDue: [...S.zones.values()].filter(z => z.job || z.coming.length).length, lost: S.lost, blockMs: Math.round(S.blockMs), realNames: S.loans.names, noRoom: S.near.reduce((n, q) => n + (q.g ? q.names - Math.min(q.names, (q.loan?.at.length ?? 0) * PLATE) : 0), 0), plates: S.loans.left, cityMs: Math.round(S.cityMs), lettersMs: Math.round(S.lettersMs), near: S.near.filter(s => s.g).length, close: S.close.filter(s => s.g).length, closeTris: S.close.reduce((n, s) => n + (s.g?.tris ?? 0), 0), nearTris: S.near.reduce((n, s) => n + (s.g?.tris ?? 0), 0), cityTris: S.city.reduce((n, b) => n + b.tris, 0), workAvg: +(S.workMs / Math.max(1, S.workN)).toFixed(1), workMax: +S.workMax.toFixed(1), waiting: S.queue.length + S.asks.length + S.pend.size, mbUp: +(S.upBytes / 1e6).toFixed(1), ...hideStats() }),
}
export default sys
