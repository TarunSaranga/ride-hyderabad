// Bakes the map for reflections away from the main thread, block by block, as the rider comes along: see citymap.ts. It holds the trees and landmark walls of all areas and the houses round the rider, and lives as long as the page.
import { blockAt, blockKey, boxOf, readBlock, readIndex, type BlockInfo } from '../build/blocks.ts'
import { BLOCK, CityPlan, STEP, WINDOW, type Heights, type House, type Model, type Piece } from './citymap.ts'
import { dated } from './dated.ts'
import { joined } from './join.ts'
import { open, openJson } from './pack.ts'
export interface City { t: 'city'; base: string; g: Heights; models: Model[]; natural: number[][] }
export interface Ask { t: 'ask'; i: number; j: number }
export type Answer = { t: 'looks'; looks: Uint8Array; n: number; ms: Record<string, number> } | { t: 'block'; i: number; j: number; piece: Piece; ms: number } | { t: 'error'; error: string }
const missing: string[] = []
/** A list of plants with nothing in it, on the lattice of all others. */
const bare = () => { const b = new ArrayBuffer(24 + 2 + 4), v = new DataView(b); v.setUint32(0, 0x33544c50, true); v.setFloat32(16, 32, true); v.setFloat32(20, 32, true); return b }
/** An area may not have all its files: then there is simply nothing to mirror. */
const from = (base: string) => async (path: string, kind: 'json' | 'bin'): Promise<any> => {
  const r = await fetch(base + dated(path)).catch(() => null); if (r?.ok && !(r.headers.get('content-type') ?? '').startsWith('text/html')) { const b = await r.arrayBuffer(); return kind === 'bin' ? open(b) : openJson(b) }
  missing.push(path); return kind === 'bin' ? bare() : path.endsWith('towers.json') ? { towers: [] } : path.endsWith('index.json') ? { blocks: [], special: [], looks: [] } : []
}
/** A block of buildings that does not come must not read as an empty one. */
let base = ''; const readAgain = async (path: string, kind: 'json' | 'bin'): Promise<any> => { for (let t = 0; ; t++) try { const r = await fetch(base + dated(path)); if (!r.ok) throw new Error(`${path}: ${r.status}`); const b = await r.arrayBuffer(); return kind === 'bin' ? open(b) : openJson(b) } catch (e) { if (t > 2) throw e; await new Promise(f => setTimeout(f, 500 << t)) } }
const say = (m: Answer, move: ArrayBufferLike[] = []) => (postMessage as any)(m, move)
async function gather(m: City): Promise<CityPlan> {
  base = m.base; const t0 = performance.now(), get = from(m.base), [houses, towers, veg] = await Promise.all([readIndex(get), joined('world/towers.json', get), joined('world/scatter/plants_all.bin', get).catch(() => null)])
  if (missing.length) console.warn('[glass] nothing to mirror from', missing.join(' ')); const t1 = performance.now(), p = new CityPlan(houses.looks as House[], towers.towers, veg, m.g, m.models, m.natural, undefined, undefined, true); for (const b of houses.blocks) lots.set(blockKey(b.i, b.j), b); say({ t: 'looks', looks: p.looks, n: p.nLooks, ms: { files: Math.round(t1 - t0), ...p.ms, gather: Math.round(performance.now() - t1) } }); return p
}
/** All blocks of buildings there are, and those whose houses are in the plan. */
const lots = new Map<string, BlockInfo>(), here = new Set<string>()
/** The houses that a piece of the map needs: its own and those up to 170 m round it, the stack asks for them. What the window has left behind goes. A block that does not come is asked for again with the next piece that needs it. */
async function houses(p: CityPlan, i: number, j: number) {
  const x = i * BLOCK, z = j * BLOCK, [i0, j0] = blockAt(x - 170, z - 170), [i1, j1] = blockAt(x + BLOCK + 170, z + BLOCK + 170), need: Promise<void>[] = [], far = BLOCK * WINDOW
  for (let a = i0; a <= i1; a++) for (let b = j0; b <= j1; b++) { const k = blockKey(a, b), lot = lots.get(k); if (lot && !here.has(k)) { here.add(k); need.push(readBlock(lot, readAgain).then(l => p.add(k, l.filter(r => !r.rim) as House[]), e => { here.delete(k); console.warn('[glass] nothing to mirror from block', k, String(e)) })) } }
  await Promise.all(need); for (const k of here) { const [a, b] = k.split('_').map(Number), q = boxOf(a, b); if (q.x0 > x + far || q.x1 < x - far || q.z0 > z + far || q.z1 < z - far) { here.delete(k); p.drop(k) } }
}
let plan: Promise<CityPlan>, /** one piece after another, so that none takes away the houses of the next */ line: Promise<void> = Promise.resolve(); const wrong = (x: unknown) => say({ t: 'error', error: String((x as Error)?.stack ?? x) })
onmessage = (e: MessageEvent<City | Ask>) => {
  const m = e.data; if (m.t === 'city') { plan = gather(m); plan.catch(wrong); return }
  line = line.then(() => plan).then(async p => { await houses(p, m.i, m.j); const t = performance.now(), n = BLOCK / STEP, piece = p.piece(m.i * n, m.j * n, n, n); say({ t: 'block', i: m.i, j: m.j, piece, ms: performance.now() - t }, [piece.map.buffer, piece.stack.buffer, piece.roofs.buffer]) }).catch(wrong)
}
