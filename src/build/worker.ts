// Geometry worker. Holds the footprints of the blocks near the rider that it was given (blocks.ts), builds their walls, then near parts (128 m squares) and close relief (64 m cells)
// on request; of far blocks it makes the light mesh and forgets them. Nothing here touches the DOM or three.js.
import { dated } from '../core/dated.ts'
import { fetcher, joined, type Get } from '../core/join.ts'
import { heightIn, type Relief } from '../core/relief.ts'
import { wallBuffers, WallList, type Walls } from '../core/hidden.ts'
import { open, openJson } from '../core/pack.ts'
import { Mesher } from '../core/mesh.ts'
import type { Levels } from '../core/levels.ts'
import { RoadGraph, type RoadPiece } from '../core/roads.ts'
import { cityBuilding, cityClutter, eave, posts } from './city.ts'
import { leftOut } from './claims.ts'
import type { Claim } from '../towers/claims.ts'
import { detail, type Env } from './detail.ts'
import { readBlock, type FileRec } from './blocks.ts'
import { farBuilding } from './far.ts'
import { City, clean, type Plan } from './plan.ts'
import type { Loan } from './loans.ts'
import { INVENTED, invented, realNames, SMALL, type Lettering } from './names.ts'
import { drawAtlas, drawPlates, PLATE } from './signs.ts'
import { buffersOf, Skin, type SkinOut } from './skin.ts'
import { towerIds } from './tower-ids.ts'
import { fence, fenceSolids, flight, flightSolids } from './street.ts'
import type { BuildingRec } from './styles.ts'

/** `scale`: size of the lettering. `letters`: this worker draws what is the same for all. */
export interface Init { t: 'init'; base: string; scale: number; letters: boolean; special: BuildingRec[] }
/** What the landmarks take over (claims.ts). */
export interface Claims { t: 'claims'; list: Claim[]; /** known already (landmarks/census.ts): the ids of the houses that go */ gone?: readonly string[] }
/** Work on a block that is whole in this worker. The cells of one ask lie in one square of 128 m; `loan`: the room for its names. */
export interface Ask { t: 'near' | 'close' | 'solids'; id: number; block: string; key: number; list: number[]; loan?: Loan | null }
/** A block, whole (it stays in this worker until `drop`) or as the light mesh. */
export interface Fetch { t: 'whole' | 'far'; block: string; files: string[]; slot: number; /** the ground under a whole block and round it */ h?: Relief | null; /** and the roads there */ roads?: RoadPiece }
export interface Drop { t: 'drop'; block: string }
export interface PartsOut { built: ReturnType<Mesher['out']>; codes: Uint16Array; /** the first so many indices throw shadows */ cast: number }
/** Sorts the triangles so that those wide enough to throw a visible shadow come first; bars and wires have none. */
function castFirst(b: { pos: Float32Array; index: Uint16Array | Uint32Array; ni: number }) {
  const p = b.pos, x = b.index, thin: number[] = [], V = (i: number, j: number) => { const a = x[i] * 3, c = x[j] * 3; return Math.hypot(p[a] - p[c], p[a + 1] - p[c + 1], p[a + 2] - p[c + 2]) }; let n = 0
  for (let i = 0; i < b.ni; i += 3) { const e = V(i, i + 1), f = V(i + 1, i + 2), g = V(i + 2, i), h = (e + f + g) / 2, wide = 2 * Math.sqrt(Math.max(0, h * (h - e) * (h - f) * (h - g))) / Math.max(e, f, g, 1e-6), q = [x[i], x[i + 1], x[i + 2]]; if (wide > 0.05) { x[n++] = q[0]; x[n++] = q[1]; x[n++] = q[2] } else thin.push(...q) }
  for (let i = 0; i < thin.length; i++) x[n + i] = thin[i]; return n
}
/** Names and claims are known: blocks can be built. */
export interface Ready { t: 'ready'; ms: number }
/** A quarter of a whole block (512 m), or a light one. */
export interface Quarter { skin: SkinOut; cells: number[]; /** what its houses hide (core/hidden.ts) */ walls: Walls }
export interface Whole { t: 'whole'; block: string; /** box of each of the 256 cells, NaN where nothing stands, and how many buildings are in it */ cells: Float32Array; count: Uint16Array; /** how many real names each of the 64 squares has */ names: Uint16Array; n: number; left: number; quarters: Quarter[]; ms: number }
export interface Far { t: 'far'; block: string; skin: SkinOut | null; ms: number }
export interface Lost { t: 'lost'; block: string; error: string }
export interface Letters { t: 'letters'; data: Uint8Array; w: number; h: number; telugu: boolean; ms: number }
/** The real names of a square, drawn for the plates it was lent. */
export interface Ink extends Levels, Loan { t: 'ink' }
export interface Made { t: 'made'; id: number; kind: string; key: number; skin: SkinOut | null; parts: PartsOut | null; walls: Float32Array | null; ms: number; tris: number }

interface Town { city: City; h: Relief | null; /** the buildings of each cell, by its short number */ byCell: Map<number, number[]>; /** the names of each of its 64 squares */ squares: (Square | undefined)[] }
interface Square extends Lettering { /** number of the loan its names have been drawn for */ no: number }
const towns = new Map<string, Town>(); let scale = 0, ground: Relief | null = null, towers = new Set<string>(), claims: Claim[] = [], known: ReadonlySet<string> | null = null, carried: BuildingRec[] = [], get: Get
/** Ground height under a point, for compound walls and steps: in the block that is being worked on. */
const groundAt = (x: number, z: number) => ground ? heightIn(ground, x, z) : 0
const NONE: Lettering = { real: [], at: new Map(), plates: [], cells: new Map(), houses: [0] }, env: Env = { ground: groundAt, names: NONE }
const said = new Set<string>(), breath = () => new Promise<void>(f => setTimeout(f, 0))
/** Which of these buildings are drawn by a landmark or by src/towers. A finished landmark takes its buildings together, wherever they stand, so all that carry one are asked with them. */
function away(recs: BuildingRec[]) {
  if (known) { const k = known; return (r: BuildingRec) => k.has(r.id) || towers.has(r.id) }
  const mine = new Set(recs.map(r => r.id)), { gone, note } = leftOut([...recs, ...carried.filter(r => !mine.has(r.id))], claims); for (const n of note) if (mine.has(n.slice(0, n.indexOf(' '))) && !said.has(n)) { said.add(n); console.warn('[build]', n) }
  return (r: BuildingRec) => gone.has(r.id) || towers.has(r.id)
}

/** Within this many metres of the eye parking and shops under a house can be modelled as rooms (index.ts: rClose + 14), and at a corner one can look through them. */
const OPEN = 85
/** A house nobody can look through: walls all round, not posts, a bare frame or a hall that is open below. */
const shut = (pl: Plan) => pl.st.pattern !== 'open' && pl.st.pattern !== 'net' && pl.st.ground !== 'open'
async function init(m: Init) {
  const t0 = performance.now(); get = fetcher(p => m.base + dated(p), open, openJson)
  const [t, c] = await Promise.all([joined('world/towers.json', get).catch(() => null), told])
  towers = towerIds(t); claims = c.list; if (c.gone) known = new Set(c.gone); carried = m.special.filter(r => r.lm); scale = m.scale
  if (m.letters) { try { const t = performance.now(), a = drawAtlas(INVENTED, SMALL, scale); postMessage({ t: 'letters', ...a, ms: performance.now() - t } satisfies Letters, [a.data.buffer] as any) } catch (e) { console.warn('[build] lettering', e) } }
  postMessage({ t: 'ready', ms: performance.now() - t0 } satisfies Ready)
}
let bad = 0
/** Sorted by piece (128 m, far away 256 m), so each is one run of the index and can be culled by itself. With the highest point of each. */
function pieces(s: Skin, list: { at: number; draw: () => void; id: string }[]) {
  const split: number[] = [], tops: number[] = []; let now = -1, v0 = s.nv, i0 = s.ni; const close = () => { if (s.ni > i0) { split.push(i0, s.ni - i0, ...s.ball(v0)); tops.push(s.top(v0)) } v0 = s.nv; i0 = s.ni }
  for (const q of list) { if (q.at !== now) { close(); now = q.at } try { q.draw() } catch (e) { if (bad++ < 5) console.warn('[build] building', q.id, e) } } close(); return { split, tops }
}
const mean = (p: readonly (readonly number[])[]) => { let x = 0, z = 0; for (const q of p) { x += q[0] / p.length; z += q[1] / p.length } return [x, z] }
/** The far block: one mesh, from the records alone. They are not kept. */
async function far(m: Fetch) {
  const recs = (await readBlock(m, get)).filter(r => !r.rim), t0 = performance.now(), gone = away(recs), s = new Skin()
  const list = recs.flatMap(r => { if (gone(r)) return []; const { p } = clean(r.p); if (p.length < 3) return []; const [x, z] = mean(p); return [{ at: (Math.floor(z / 256) & 3) * 4 + (Math.floor(x / 256) & 3), id: r.id, draw: () => farBuilding(s, r) }] }).sort((a, b) => a.at - b.at)
  const { split, tops } = pieces(s, list), skin = s.out(); if (skin) { skin.split = split; skin.tops = tops; skin.base = skin.ni } postMessage({ t: 'far', block: m.block, skin, ms: performance.now() - t0 } satisfies Far, buffersOf(skin) as any)
}
/** The whole block. Built a quarter at a time: in between, detail that is wanted near the rider has its turn. */
async function whole(m: Fetch) {
  const recs = await readBlock(m, get); let t0 = performance.now(), ms = 0; const gone = away(recs), city = new City(m.slot), byCell: Town['byCell'] = new Map(), cells = new Float32Array(256 * 4).fill(NaN), count = new Uint16Array(256), names = new Uint16Array(64), within: BuildingRec[][] = [], drawn: BuildingRec[] = [], parts: number[][] = [[], [], [], []]; let left = 0, n = 0
  city.roads = m.roads ? RoadGraph.of(m.roads) : null; if (m.h) { const h = m.h; city.ground = (x, z) => heightIn(h, x, z) } city.add(recs)
  // Landmarks and towers draw and collide for themselves. Their footprints stay in `city`, so neighbours still see a wall there.
  city.recs.forEach((r, k) => {
    if ((r as FileRec).rim) return; n++; if (gone(r)) { left++; return }
    const p = city.polys[k], [cx, cz] = mean(p); let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (const q of p) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); z0 = Math.min(z0, q[1]); z1 = Math.max(z1, q[1]) }
    const c = city.cell(cx, cz), l = byCell.get(c), a = c & 255, o = a * 4; if (l) l.push(k); else byCell.set(c, [k]); count[a]++; (within[squareOf(a)] ??= []).push(r); drawn.push(r); parts[(a >> 7) * 2 + (a >> 3 & 1)].push(k)
    if (cells[o] !== cells[o]) { cells[o] = x0; cells[o + 1] = z0; cells[o + 2] = x1; cells[o + 3] = z1 } else { cells[o] = Math.min(cells[o], x0); cells[o + 1] = Math.min(cells[o + 1], z0); cells[o + 2] = Math.max(cells[o + 2], x1); cells[o + 3] = Math.max(cells[o + 3], z1) }
  })
  const beside = invented(drawn), squares: Town['squares'] = []; within.forEach((l, i) => { const own = realNames(l); names[i] = own.real.length; squares[i] = { ...own, ...beside, plates: [], no: 0 } })
  towns.set(m.block, { city, byCell, squares, h: m.h ?? null }); const out: Quarter[] = []; ms += performance.now() - t0
  for (const part of parts) {
    if (!part.length) continue; await breath(); if (!towns.has(m.block)) return; t0 = performance.now(); const s = new Skin(), cs = new Set<number>(), solid = new WallList()
    const list = part.map(k => { const c = city.plan(k).cell; cs.add(c); return { k, at: (c >> 6 & 1) * 8 + (c >> 2 & 1) * 4 + (c >> 5 & 1) * 2 + (c >> 1 & 1), id: city.recs[k].id } }).sort((a, b) => a.at - b.at)
    // Rooftop clutter comes last: a run of its own, drawn only near by.
    const raise = (pl: Plan) => { cityBuilding(s, pl); if (shut(pl)) solid.add(pl.poly, Math.min(pl.roof, eave(pl)), pl.walls.some(w => w.ground === 'stilt' || w.ground === 'shops') ? OPEN : 0) }
    const { split, tops } = pieces(s, list.map(q => ({ ...q, draw: () => raise(city.plan(q.k)) }))), base = s.ni, clutter = pieces(s, list.map(q => ({ ...q, draw: () => cityClutter(s, city.plan(q.k)) }))), skin = s.out()
    if (skin) { skin.split = split; skin.tops = tops; skin.clutter = clutter.split; skin.clutterTops = clutter.tops; skin.base = base; out.push({ skin, cells: [...cs], walls: solid.out() }) } ms += performance.now() - t0
  }
  postMessage({ t: 'whole', block: m.block, cells, count, names, n, left, quarters: out, ms } satisfies Whole, [cells.buffer, count.buffer, names.buffer, ...out.flatMap(q => [...buffersOf(q.skin), ...wallBuffers(q.walls)])] as any)
}
/** The square of 128 m that a cell of a block lies in. */
const squareOf = (c: number) => (c >> 5 & 7) * 8 + (c >> 1 & 7)
/** Draws the names of a square on the plates it was lent, once for each loan. What cannot be drawn gives way to an invented name. */
function write(s: Square, loan: Loan) {
  if (s.no === loan.no) return; s.no = loan.no; s.plates = []; if (!scale || !loan.at.length) return
  try { const p = drawPlates(s.real, Math.min(loan.at.length, Math.ceil(s.real.length / PLATE)), scale); postMessage({ t: 'ink', ...loan, ...p } satisfies Ink, p.levels.map(l => l.buffer) as any); s.plates = loan.at } catch (e) { console.warn('[build] names', e) }
}
function make(a: Ask) {
  const t0 = performance.now(), town = towns.get(a.block); ground = town?.h ?? null; const { city, byCell } = town ?? { city: null as unknown as City, byCell: new Map<number, number[]>() } /* left behind in the meantime: nothing */; let skin: SkinOut | null = null, parts: PartsOut | null = null, walls: Float32Array | null = null, tris = 0
  if (a.t === 'solids') {
    const w: number[] = []; for (const c of a.list) for (const n of byCell.get(c) ?? []) { const pl = city.plan(n); if (pl.st.pattern === 'open') { for (const [x, z] of posts(pl)) w.push(1, x, z, 0.24, 0, pl.foot, pl.top); continue } for (const e of pl.walls) w.push(0, e.ax, e.az, e.bx, e.bz, pl.foot, pl.top); const f = fence(city, pl); if (f) fenceSolids(pl, f, w); const u = flight(pl); if (u) flightSolids(pl, u, w) }
    walls = new Float32Array(w)
  } else {
    const s = new Skin(), m = new Mesher(), codes: number[] = [], lod = a.t === 'close' ? 2 : 1, q = town?.squares[squareOf(a.list[0])]; if (q && a.loan) write(q, a.loan); env.names = q ?? NONE
    for (const c of a.list) for (const n of byCell.get(c) ?? []) { try { detail(city, city.plan(n), s, m, lod, env) } catch (e) { console.warn('[build] detail', city.recs[n].id, e) } while (codes.length < m.b[0].nv) codes.push(lod << 13 | c) }
    skin = s.out(); tris = s.tris + m.tris; if (m.b[0].ni) { const cc = new Uint16Array(codes.length * 2); for (let i = 0; i < codes.length; i++) cc[i * 2 + 1] = codes[i]; const built = m.out(); parts = { built, codes: cc, cast: castFirst(built[0]) } }
  }
  const msg: Made = { t: 'made', id: a.id, kind: a.t, key: a.key, skin, parts, walls, ms: performance.now() - t0, tris }
  const tr = new Set<ArrayBufferLike>(buffersOf(skin)); if (parts) { tr.add(parts.codes.buffer); for (const b of parts.built) for (const v of Object.values(b)) if (ArrayBuffer.isView(v)) tr.add(v.buffer) } if (walls) tr.add(walls.buffer)
  postMessage(msg, [...tr] as any)
}
let ready: Promise<void>, tell: (c: Claims) => void; const told = new Promise<Claims>(ok => { tell = ok })
const block = (m: Fetch) => (m.t === 'whole' ? whole(m) : far(m)).catch(e => { if (m.t === 'whole') towns.delete(m.block); postMessage({ t: 'lost', block: m.block, error: String(e?.stack ?? e) } satisfies Lost) })
onmessage = (e: MessageEvent<Init | Claims | Ask | Fetch | Drop>) => {
  const m = e.data
  if (m.t === 'init') { ready = init(m); ready.catch(err => { console.error('[build] worker init', err); postMessage({ t: 'failed', error: String(err?.stack ?? err) }) }) } else if (m.t === 'claims') tell(m); else void ready.then(() => { if (m.t === 'whole' || m.t === 'far') void block(m as Fetch); else if (m.t === 'drop') towns.delete(m.block); else make(m as Ask) }, () => {})
}
