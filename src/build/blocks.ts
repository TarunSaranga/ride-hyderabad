// The city in squares of 1024 m, and which of them are in memory. Near the rider a block has everything: records, walls, shops, roof clutter, and detail on request (index.ts).
// Farther away it is one light mesh of outlines and flat roofs, and beyond the reach of the eye it is not there at all. So what the game holds depends on where the rider is, not on how large the map is.
// The files are written by pack.mjs. Pure code: page, workers, bake and tests.
import { AREAS } from '../core/geo.ts'
import { inArea, type Get } from '../core/join.ts'
import type { RoadGraph } from '../core/roads.ts'
import { cut, type Source } from '../core/relief.ts'
import { TARGETS } from '../bike/params.ts'
import type { BuildingRec } from './styles.ts'

export const BLOCK = 1024
/** A corner of the lattice: that of the 256 m tiles and of the 64 m cells (plan.ts). */
export const BX = -256, BZ = -512
export const blockAt = (x: number, z: number): [number, number] => [Math.floor((x - BX) / BLOCK), Math.floor((z - BZ) / BLOCK)]
export const blockKey = (i: number, j: number) => `${i}_${j}`
export const boxOf = (i: number, j: number) => ({ x0: BX + i * BLOCK, z0: BZ + j * BLOCK, x1: BX + (i + 1) * BLOCK, z1: BZ + (j + 1) * BLOCK })
/** The ground a worker needs for a whole block: houses belong to the block their middle is in, so the largest reach over its edge, and those of the rim stand beyond it. */
export const groundOf = (g: Source, i: number, j: number) => { const q = boxOf(i, j); return cut(g, q.x0, q.z0, q.x1, q.z1, 200) }
/** And the roads: houses ask for the nearest within 34 m of their walls. */
export const roadsOf = (r: RoadGraph, i: number, j: number) => { const q = boxOf(i, j); return r.piece(q.x0 - 260, q.z0 - 260, q.x1 + 260, q.z1 + 260) }
/** So far round a block its file also holds the buildings of the neighbours (`rim`), metres: a wall looks 9 m out for what stands before it, a fence as far and 1.6 m to the side. */
export const RIM = 14

/** `rim`: belongs to another block and is here only so that walls know what they look at. */
export type FileRec = BuildingRec & { rim?: 1 }
/** What must be known of the whole map, wherever the rider is: which blocks there are, and the buildings that a landmark may take over. */
export interface Index { blocks: [i: number, j: number, n: number][]; /** outlines of the buildings with a landmark */ special: BuildingRec[]; /** one building for each look, in the order of the full list: for the table of looks (core/citymap.ts) */ looks: BuildingRec[] }
export interface BlockInfo { i: number; j: number; n: number; /** the files it is made of, one for each area that has buildings there */ files: string[] }
export const INDEX = 'world/buildings/index.json'
export const blockFile = (i: number, j: number, area: string) => inArea(`world/buildings/b_${blockKey(i, j)}.json`, area)
export function joinIndex(list: { id: string; index: Index | null }[]) {
  const blocks = new Map<string, BlockInfo>(), special: BuildingRec[] = [], looks: BuildingRec[] = []
  for (const { id, index } of list) { if (!index) continue; for (const [i, j, n] of index.blocks) { const k = blockKey(i, j), b = blocks.get(k), f = blockFile(i, j, id); if (b) { b.n += n; b.files.push(f) } else blocks.set(k, { i, j, n, files: [f] }) } for (const r of index.special) special.push(r); for (const r of index.looks) looks.push(r) }
  return { blocks: [...blocks.values()], special, looks }
}
export type Town = ReturnType<typeof joinIndex>
/** The index of all areas. One that is missing leaves its area without plain buildings. */
export const readIndex = async (get: Get): Promise<Town> => joinIndex(await Promise.all(AREAS.map(async a => ({ id: a.id, index: await get<Index>(inArea(INDEX, a.id), 'json').catch((e: unknown) => { if (a.id === 'hitec') throw e; console.warn('[map]', a.id, 'has no index of buildings:', String(e)); return null }) }))))
/** All records of a block. A building in the rim of one area's file may be at home in another's: then only the home counts. */
export async function readBlock(b: Pick<BlockInfo, 'files'>, get: Get): Promise<FileRec[]> {
  const l = (await Promise.all(b.files.map(f => get<FileRec[]>(f, 'json')))).flat(); if (b.files.length < 2) return l
  const home = new Set(l.filter(r => !r.rim).map(r => r.id)), seen = new Set<string>(); return l.filter(r => { if (r.rim && (home.has(r.id) || seen.has(r.id))) return false; seen.add(r.id); return true })
}

/** Seconds of riding between asking for a block and needing it: fetching, building and sending it to the graphics card. */
const LEAD = 8
/** Top speed of what the player sits on, m/s (bike/params.ts). On foot nobody is faster than a cycle. */
export const topSpeed = (vehicle: string, mode = 'ride') => TARGETS[mode === 'walk' || !(vehicle in TARGETS) ? 'cycle' : vehicle as keyof typeof TARGETS].top.value / 3.6
/** How far from the rider blocks are whole, by quality: beyond the farthest roof clutter that is drawn (index.ts), and never less than the tiles one can ride on. */
export const WHOLE = [350, 400, 450, 1200]
/** How far one sees houses at all. The camera ends at 6000 m. */
export const SIGHT = [3500, 4500, 6000, 6000]
/** A block that is in stays until it is this much farther away, so that nobody riding to and fro along a line has it made again and again. */
const KEEP = [200, 300]
export interface Rider { x: number; z: number; vx: number; vz: number; /** top speed, m/s */ top: number }
/** Metres from a block to the way the rider will take in the next seconds, if they go on as they do now. */
export function gapTo(b: { i: number; j: number }, r: Rider): number {
  const q = boxOf(b.i, b.j); let d = 1e9
  for (let t = 0; t <= LEAD; t += 2) { const x = r.x + r.vx * t, z = r.z + r.vz * t; d = Math.min(d, Math.hypot(Math.max(q.x0 - x, 0, x - q.x1), Math.max(q.z0 - z, 0, z - q.z1))) } return d
}
/** What a block should be: 2 whole, 1 the light mesh, 0 not there. `was`: what it is now. `tiles`: how far out ground is loaded that one can ride on. Half the lead counts at top speed even for who stands still: one may turn round and go. */
export function levelOf(d: number, r: Rider, quality: number, tiles: number, was: 0 | 1 | 2): 0 | 1 | 2 {
  const whole = Math.max(WHOLE[quality], tiles + 48) + r.top * LEAD / 2; return d < whole + (was === 2 ? KEEP[0] : 0) ? 2 : d < SIGHT[quality] + (was ? KEEP[1] : 0) ? 1 : 0
}
