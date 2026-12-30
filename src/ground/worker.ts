// Loads and builds ground tiles off the main thread. Everything it returns is transferred, never copied.
import { MeshoptSimplifier } from 'meshoptimizer'
import { dated } from '../core/dated.ts'
import { open } from '../core/pack.ts'
import { heightIn, reader, type Mosaic, type Relief } from '../core/relief.ts'
import { compact, groundMesh, infoRaster, Locator, merge, paintMesh, refine, shadeRoads, skirt, TILE, trodden, unpack, type GroundMesh } from './build'
import { decals, type DecalEdge } from './decals'
import { buildDecks, deckSquares, solidsIn, type DeckLine, type Under } from './deck'
import { noiseTexture } from './noise'
import { synthHeight, synthTile } from './synth'
let base = '/', synth = false, classes = false, fit = false, light = false, edges: DecalEdge[] = [], byTile = new Map<string, number[]>(), /** the ground round the tile that is being made */ bed: Relief | null = null, /** the ground below the flyovers */ below = (_x: number, _z: number) => 0, mud: Mosaic = new Map()
const post = (m: any, t: Transferable[] = []) => (self as any).postMessage(m, t)
async function bin(p: string): Promise<{ buf: ArrayBuffer; bytes: number } | null> {
  for (let k = 0; ; k++) try {
    const r = await fetch(base + dated(p)); if (r.status === 404 || (r.headers.get('content-type') ?? '').startsWith('text/html')) return null; if (!r.ok) throw new Error(p + ' ' + r.status)
    const b = await r.arrayBuffer(); return { buf: await open(b), bytes: b.byteLength }
  } catch (e) { if (k >= 3) throw e; await new Promise(f => setTimeout(f, 250 * 2 ** k)) }
}
const height = (x: number, z: number) => synth ? synthHeight(x, z) : bed ? heightIn(bed, x, z) : 0
/** How far the ground lies below its surroundings, in metres: rain runs there. */
const hollow = (x: number, z: number) => { const c = height(x, z); let s = 0; for (const [a, b] of [[8, 0], [-8, 0], [0, 8], [0, -8]]) s += height(x + a, z + b); let t = 0; for (const [a, b] of [[20, 0], [-20, 0], [0, 20], [0, -20], [14, 14], [-14, 14], [14, -14], [-14, -14]]) t += height(x + a, z + b); return Math.max(-0.3, Math.min(0.3, (s / 4 - c) * 1.6 + (t / 8 - c) * 0.35)) }
export interface Packed { nv: number; ni: number; pos: Float32Array; nrm: Int8Array; a: Uint8Array; b: Uint16Array; c: Uint16Array; index: Uint16Array | Uint32Array; sphere: [number, number, number, number]; box: number[] }
function pack(m: GroundMesh): Packed {
  const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9], p = m.pos; for (let v = 0; v < m.nv; v++) for (let k = 0; k < 3; k++) { const q = p[v * 3 + k]; if (q < lo[k]) lo[k] = q; if (q > hi[k]) hi[k] = q }
  const c = [0, 1, 2].map(k => (lo[k] + hi[k]) / 2); return { nv: m.nv, ni: m.index.length, pos: m.pos, nrm: m.nrm, a: m.a, b: m.b, c: m.c, index: m.nv < 65536 ? new Uint16Array(m.index) : m.index, sphere: [c[0], c[1], c[2], Math.hypot(hi[0] - c[0], hi[1] - c[1], hi[2] - c[2])], box: [...lo, ...hi] }
}
const moved = (p: Packed) => [p.pos.buffer, p.nrm.buffer, p.a.buffer, p.b.buffer, p.c.buffer, p.index.buffer] as Transferable[]
/** Fewer triangles for the middle distance. Tile edges stay as they are, so neighbours still meet. */
function thin(m: GroundMesh, share: number, error: number): GroundMesh {
  const at = new Float32Array(m.nv * 4); for (let v = 0; v < m.nv; v++) { at[v * 4] = m.b[v * 4] / 65535; at[v * 4 + 1] = m.b[v * 4 + 1] / 65535; at[v * 4 + 2] = m.nrm[v * 4] / 127; at[v * 4 + 3] = m.nrm[v * 4 + 2] / 127 }
  const s = 1 / MeshoptSimplifier.getScale(m.pos, 3), [index] = MeshoptSimplifier.simplifyWithAttributes(m.index, m.pos, 3, at, 4, [2, 2, 0.4, 0.4], null, Math.floor(m.index.length * share / 3) * 3, error * s, ['LockBorder']); return compact({ ...m, index })
}
const rasters = new Map<string, Promise<any>>(); void rasters
async function tile(i: number, j: number, lod: number, h: Relief | null) {
  const t0 = performance.now(), k = `${i}_${j}`; let g: ArrayBuffer | null = null, p: ArrayBuffer | null = null, s: Uint8Array | null = null, bytes = 0
  if (synth) { const y = synthTile(i, j); g = y.ground; p = y.paint; s = lod === 0 ? y.surf : null } else {
    const [a, b, c] = await Promise.all([bin(`world/ground/t_${k}.bin`), bin(`world/paint/t_${k}.bin`), lod === 0 ? bin(`world/surf/t_${k}.bin`) : null]); g = a?.buf ?? null; p = b?.buf ?? null; s = c ? new Uint8Array(c.buf) : null; bytes = (a?.bytes ?? 0) + (b?.bytes ?? 0) + (c?.bytes ?? 0)
  }
  bed = h /* from here on nothing waits, so no other tile comes in between */; const t1 = performance.now(), move: Transferable[] = []; let mesh: Packed | null = null, info: Uint8Array | null = null
  if (g) {
    let full = groundMesh(unpack(g, i, j), classes); if (fit && s && lod === 0 && s.length >= 1048576) full = refine(full, height, trodden(s, i, j)); const parts: GroundMesh[] = []; let near: Locator | null = null
    if (lod === 0) parts.push(full); else parts.push(thin(full, 0.3, 0.12))
    if (p && p.byteLength > 20) { near = new Locator(full, i * TILE, j * TILE); parts.push(paintMesh(unpack(p, i, j), near)) }
    if (lod === 0) { near ??= new Locator(full, i * TILE, j * TILE); const d = decals(edges, byTile.get(k) ?? [], i, j, near); if (d.nv) parts.push(d) }
    parts.push(skirt(parts[0], i, j, lod === 0 ? 1.5 : 5)); const all = merge(parts); if (light) shadeRoads(all, (byTile.get(k) ?? []).map(id => edges[id] as any).filter(e => e.flat && e.surf === 1)); mesh = pack(all); move.push(...moved(mesh))
  }
  if (s && s.length >= 1048576) { info = infoRaster(s, hollow, i, j); if (s.byteOffset || s.byteLength !== s.buffer.byteLength) s = s.slice(); move.push(info.buffer, s.buffer) } else s = null
  post({ t: 'tile', i, j, lod, mesh, surf: s, info, bytes, load: t1 - t0, build: performance.now() - t1 }, move)
}
/** What of a square of flyovers is asked for: all of it, the small parts that are only drawn near by, the plain mesh for far away, walls and posts to run into. */
export interface DeckPart { key: string; base: boolean; fine: boolean; far: boolean; solids: boolean }
let decks: DeckLine[] = [], under: Under[] = [], squares = new Map<string, number[]>()
/** Builds some squares of flyovers in one go: what they share is worked out once. */
function raise(list: DeckPart[]) {
  const t0 = performance.now(), build = (l: DeckPart[], coarse: boolean) => { const ids = [...new Set(l.flatMap(q => squares.get(q.key) ?? []))].sort((a, b) => a - b); return l.length ? buildDecks(ids.map(i => decks[i]), under, below, { keys: new Set(l.map(q => q.key)), ids }, coarse) : null }
  const full = build(list.filter(q => q.base || q.fine || q.solids), false), low = build(list.filter(q => q.far), true), get = (d: typeof full, key: string, cable: boolean) => { const c = d?.chunks.find(c => c.key === key && c.cable === cable); return c ? pack(c.mesh) : null }
  const out = list.map(q => ({ key: q.key, base: q.base ? get(full, q.key, false) : null, fine: q.fine ? get(full, q.key, true) : null, far: q.far ? get(low, q.key, false) : null, solids: q.solids && full ? solidsIn(q.key, full.walls, full.posts) : null }))
  post({ t: 'decks', list: out, ms: performance.now() - t0 }, out.flatMap(q => [q.base, q.fine, q.far].flatMap(m => m ? moved(m) : []).concat(q.solids ? [q.solids.walls.buffer, q.solids.posts.buffer] as Transferable[] : [])))
}
self.onmessage = async (ev: MessageEvent) => {
  const m = ev.data
  try {
    if (m.t === 'init') {
      base = m.base; synth = m.synth; fit = m.fit; light = m.light; if (synth) below = synthHeight; else if (m.bed) { let n = 0; mud = m.bed; below = reader(mud, (x, z) => { if (n++ < 3) console.warn(`[ground] no height sent for the flyover at ${x.toFixed()}, ${z.toFixed()}`) }) } const [, about] = await Promise.all([MeshoptSimplifier.ready, synth ? null : fetch(base + dated('world/height.json')).then(r => r.json()).catch(() => null)]); classes = about?.kerbClass === 1; edges = m.edges; byTile = new Map()
      edges.forEach((e, id) => { const seen = new Set<string>(); for (const p of e.pts) seen.add(`${Math.floor(p[0] / TILE)}_${Math.floor(p[2] / TILE)}`); for (const k of seen) { const l = byTile.get(k); if (l) l.push(id); else byTile.set(k, [id]) } })
      const n = noiseTexture(); post({ t: 'noise', data: n }, [n.buffer])
      decks = m.decks; under = m.under; squares = deckSquares(decks); post({ t: 'squares', keys: [...squares.keys()] })
    } else if (m.t === 'tile') await tile(m.i, m.j, m.lod, m.h); else if (m.t === 'decks') raise(m.list); else if (m.t === 'bed') for (const [k, r] of m.bed) mud.set(k, r) // exact now
  } catch (e) { post({ t: 'error', of: m.t, keys: m.t === 'decks' ? m.list.map((q: DeckPart) => q.key) : undefined, i: m.i, j: m.j, lod: m.lod, text: String((e as Error)?.stack ?? e) }) }
}
