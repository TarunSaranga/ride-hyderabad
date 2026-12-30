// Builds towers away from the frame loop. One message in, finished buffers out.
import { openJson } from '../core/pack.ts'
import { reader, type Mosaic } from '../core/relief.ts'
import { Mesher, transfer, type Built } from '../core/mesh.ts'
import { BASE, build, CLOSE, FAR, HULL, INFO, NEAR, newExtra, plan, walls, type Plan } from './kit.ts'
import { craneJib } from './under.ts'
import { centre, distTo, offset } from './poly.ts'
import { wallBuffers, WallList, type Walls } from '../core/hidden.ts'
import { Leaves } from './green.ts'
import { loadType } from './type.ts'
import type { Tower } from './recipe.ts'
import { handOver, type Claim } from './claims.ts'
export interface Start { type: 'start'; towers: Tower[] | null; fonts?: string; url: string; tex: Record<string, number>; /** the ground round the towers and their plots; null: flat */ h: Mosaic | null; block: number; cell: number; /** edge of the squares that leaves come in */ leaf: number; /** what landmarks take over */ claims: Claim[]; /** or known already (landmarks/census.ts): the ids of the towers that go */ gone?: readonly string[] }
const yielded = (l: Tower[], a: Start) => { if (!a.gone) return handOver<Tower>(l, a.claims); const go = new Set(a.gone); return { stay: l.filter(t => !go.has(t.id)), gone: l.flatMap(t => go.has(t.id) ? [t.id] : []), note: [] as string[] } }
export interface Info { id: string; x: number; z: number; r: number; y: number; top: number; walls: Float32Array; note: string[] }
export interface Started { type: 'started'; info: Info[]; blocks: { key: string; list: number[] }[]; cells: { key: string; list: number[] }[]; leaves: { x: number; z: number; list: number[] }[]; far: Built[]; farCell: Float32Array[]; /** for each material and tower, in the order of the blocks: tower, block, first index, count, middle x and z, radius, top */ farAt: number[][]; /** what the towers hide (core/hidden.ts) */ solid: Walls; hull: Built[]; jib: Built[]; lights: number[]; cranes: number[]; ms: number; bad: string[]; /** taken over by a landmark, and claims that were not good enough */ gone: string[]; note: string[] }
export interface Ask { type: 'ask'; id: number; lv: number; list: number[]; ox: number; oy: number; oz: number; /** only the leaves inside this square */ sq?: [number, number, number, number] }
/** The exact ground under some of the towers, which so far stood on the rough one (core/terrain.ts), and the answer: what there is to run into now. */
export interface Stand { type: 'stand'; h: Mosaic; list: number[] }
export interface Stood { type: 'stood'; list: { i: number; walls: Float32Array }[] }
export interface Done { type: 'done'; id: number; built: Built[]; ms: number; tris: number }
let P: Plan[] = [], tex: Record<string, number> = {}
let gy = (_x: number, _z: number) => 0, under: Mosaic = new Map()
/** What there is to run into: walls and posts. */
const round = (p: Plan) => new Float32Array(walls(p, gy))
const group = (size: number, info: Info[]) => { const m = new Map<string, number[]>(); info.forEach((q, i) => { const k = `${Math.floor(q.x / size)}_${Math.floor(q.z / size)}`; const l = m.get(k); if (l) l.push(i); else m.set(k, [i]) }); return [...m].map(([key, list]) => ({ key, list })) }
/** The closed parts of a tower as outlines that hide what is behind them: 1.5 m inside the walls, because balconies and loggias are open at the corners. Bare frames, leaning walls and domes hide nothing, and towers on columns neither. */
function shut(p: Plan, to: WallList) {
  const r = p.t.r, face = r.ground?.face ?? (p.t.use === 'apartments' ? 'stilt' : 'glass'); if (r.dome || r.state === 'construction' || p.lean.length || face === 'stilt' || r.ground?.recess && !p.pod || r.podium?.face === 'open') return
  const foot = p.podPoly, low = offset(foot, -1.5); if (low) to.add(low, (p.pod ?? p.ground).y1)
  // A higher part counts only if it stands on the lower ones all round: nobody looks through under it.
  for (const T of p.tiers) { const q = offset(T.ring.p, -1.5); if (q?.every(c => within(foot, c[0], c[1])) && p.tiers.every(L => L.y0 >= T.y0 || q.every(c => within(L.ring.p, c[0], c[1])))) to.add(q, T.last ? p.roofY : T.y1) }
}
const within = (p: readonly (readonly number[])[], x: number, z: number) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if (p[i][1] > z !== p[j][1] > z && x < (p[j][0] - p[i][0]) * (z - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) c = !c; return c }
async function start(a: Start) {
  const t0 = performance.now(); tex = a.tex; if (a.h) { let n = 0; under = a.h; gy = reader(under, (x, z) => { if (n++ < 3) console.warn(`[towers] no ground height sent for ${x.toFixed()}, ${z.toFixed()}`) }) } const type = loadType(a.fonts ?? new URL('../assets/props/', a.url).href), { stay: list, gone, note } = yielded(a.towers ?? ((await openJson(await (await fetch(a.url)).arrayBuffer())).towers ?? []), a), bad: string[] = [], info: Info[] = []; P = []; await type
  for (const t of list) try { const p = plan(t, gy), c = centre(p.poly), w = round(p); P.push(p); info.push({ id: t.id, x: c[0], z: c[1], r: Math.max(...p.podPoly.map(q => Math.hypot(q[0] - c[0], q[1] - c[1]))), y: t.y, top: p.topY, walls: w, note: p.note }) } catch (e) { bad.push(`${t.id}: ${(e as Error).message}`) }
  const blocks = group(a.block, info), cells = group(a.cell, info), far = new Mesher(), hull = new Mesher(), dry = new Mesher(), jib = new Mesher(), out = newExtra(), cell: number[][] = [[], [], []], farAt: number[][] = [[], [], []], solid = new WallList(); for (const p of P) shut(p, solid)
  blocks.forEach((b, bi) => { for (const i of b.list) { const was = far.b.map(q => [q.nv, q.ni]); try { build(far, P[i], FAR, gy, tex); build(hull, P[i], HULL, gy, tex); build(dry, P[i], INFO, gy, tex, out) } catch (e) { bad.push(`${P[i].t.id} far: ${(e as Error).message}`) } far.b.forEach((q, k) => { const [v0, i0] = was[k]; if (q.ni === i0) return; let x0 = 1e9, x1 = -1e9, y1 = -1e9, z0 = 1e9, z1 = -1e9; for (let v = v0 * 3; v < q.nv * 3; v += 3) { const x = q.pos[v], z = q.pos[v + 2]; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y1 = Math.max(y1, q.pos[v + 1]); z0 = Math.min(z0, z); z1 = Math.max(z1, z) } farAt[k].push(i, bi, i0, q.ni - i0, (x0 + x1) / 2, (z0 + z1) / 2, Math.hypot(x1 - x0, z1 - z0) / 2 + 0.5, y1 + 0.5) }) } far.b.forEach((q, k) => { const c = cell[k]; while (c.length < q.nv) c.push(bi) }) })
  // Squares that a planted wall of a tower or of its plot runs through.
  const sq = new Map<string, number[]>(), E = a.leaf; P.forEach((p, i) => { for (const q of [p.podPoly, p.t.site?.ring]) if (q && q.length > 2) { const X = q.map(v => v[0]), Z = q.map(v => v[1]); for (let x = Math.floor((Math.min(...X) - 3) / E); x <= (Math.max(...X) + 3) / E; x++) for (let z = Math.floor((Math.min(...Z) - 3) / E); z <= (Math.max(...Z) + 3) / E; z++) if (distTo(q, (x + 0.5) * E, (z + 0.5) * E) < E * 0.71 + 3) { const k = `${x}_${z}`, l = sq.get(k); if (!l) sq.set(k, [i]); else if (!l.includes(i)) l.push(i) } } })
  const leaves = [...sq].map(([k, list]) => { const [x, z] = k.split('_').map(Number); return { x: x * E, z: z * E, list } })
  craneJib(jib); const r: Started = { type: 'started', info, blocks, cells, leaves, far: far.out(), farCell: cell.map(c => new Float32Array(c)), farAt, solid: solid.out(), hull: hull.out(), jib: jib.out(), lights: out.lights, cranes: out.cranes, ms: performance.now() - t0, bad, gone, note }
  postMessage(r, { transfer: [...transfer(r.far), ...transfer(r.hull), ...transfer(r.jib), ...r.farCell.map(c => c.buffer as ArrayBuffer), ...wallBuffers(r.solid) as ArrayBuffer[]] })
}
function stand(a: Stand) {
  for (const [k, r] of a.h) under.set(k, r); const list: Stood['list'] = []; for (const i of a.list) try { const p = plan(P[i].t, gy), w = round(p); P[i] = p; list.push({ i, walls: w }) } catch (x) { console.error(`[tower ${P[i].t.id}]`, x) }
  postMessage({ type: 'stood', list } satisfies Stood, { transfer: list.map(q => q.walls.buffer as ArrayBuffer) })
}
onmessage = (e: MessageEvent<Start | Ask | Stand>) => {
  const a = e.data; if (a.type === 'start') { start(a).catch(x => postMessage({ type: 'failed', error: String(x) })); return }
  if (a.type === 'stand') { stand(a); return }
  const t0 = performance.now(), m = a.sq ? new Leaves(a.sq) : new Mesher(); m.move(-a.ox, -a.oy, -a.oz)
  for (const i of a.list) try { build(m, P[i], a.lv, gy, tex) } catch (x) { console.error(`[tower ${P[i].t.id} level ${a.lv}]`, x) }
  const built = m.out(), r: Done = { type: 'done', id: a.id, built, ms: performance.now() - t0, tris: m.tris }; postMessage(r, { transfer: transfer(built) })
}
void BASE; void NEAR; void CLOSE
