// The roads that the worker for ground and flyovers needs, and no others: with each tile those that have a point in it, and at the start those near flyovers.
import type { RoadEdge, RoadGraph } from '../core/roads.ts'
import { TILE } from './build.ts'
import type { TileRoad } from './decals.ts'
import type { Under } from './deck.ts'
import { toneOf } from './tones.ts'
const flat = (e: RoadEdge) => !e.bridge && !e.tunnel && !(e.layer > 0)
export const tileRoads = (g: RoadGraph, i: number, j: number): TileRoad[] => g.within(i * TILE, j * TILE, (i + 1) * TILE, (j + 1) * TILE).flatMap(id => {
  const e = g.edges[id], { pts } = e; if (!pts.some(p => Math.floor(p[0] / TILE) === i && Math.floor(p[2] / TILE) === j)) return []
  return [{ id, pts, w: e.w, cls: e.cls, surf: e.surf ?? 1, oneway: e.oneway, flat: flat(e), a: e.a, b: e.b, tone: toneOf(e) }]
})
/** Farther from a flyover's middle line than half its width and this, no road matters to its piers and barriers: `buildDecks` looks from points on it or a few metres beside it, at roads up to 27 m away. */
const BY = 60
/** The roads on the ground beside and below the flyovers. */
export function underDecks(g: RoadGraph, decks: readonly { pts: readonly (readonly number[])[]; w: number }[]): Under[] {
  const has = new Set<number>(); for (const d of decks) for (let k = 0; k + 1 < d.pts.length; k++) { const a = d.pts[k], b = d.pts[k + 1], m = d.w / 2 + BY; for (const id of g.within(Math.min(a[0], b[0]) - m, Math.min(a[2], b[2]) - m, Math.max(a[0], b[0]) + m, Math.max(a[2], b[2]) + m)) has.add(id) }
  return [...has].sort((a, b) => a - b).flatMap(id => { const e = g.edges[id]; return flat(e) && e.cls !== 'foot' ? [{ pts: e.pts, w: e.w }] : [] })
}
