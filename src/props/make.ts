// The heavy start-up work: shapes, surface patterns and the picture atlas. Runs in a worker, or on the page where workers cannot draw.
import { dated } from '../core/dated.ts'
import { fetcher, joined } from '../core/join.ts'
import { open, openJson } from '../core/pack.ts'
import { drawAtlas, drawNames, loadFonts } from './art'
import { ATLAS } from './atlas-layout'
import { makeGrain } from './grain'
import { buildLibrary, type LibOut } from './kit'
import { SHAPES } from './kinds'
export type Atlas = ImageBitmap | HTMLCanvasElement
/** What the draws need comes first; the pictures on boards and stalls take many times longer to draw and follow. */
export interface Made { lib: LibOut; grain: ReturnType<typeof makeGrain>; ms: Record<string, number> }
export interface Pictures { atlas: Atlas; ms: Record<string, number> }
export async function makeEverything(base: string, half: boolean, first: (m: Made) => void): Promise<Pictures> {
  const ms: Record<string, number> = {}; let t = performance.now(); const lap = (k: string) => { const n = performance.now(); ms[k] = Math.round(n - t); t = n }
  const names = joined('world/scatter/props_names.json', fetcher(p => base + dated(p), open, openJson)).catch(() => null), fonts = loadFonts(p => base + p)
  const lib = buildLibrary(SHAPES); lap('shapes'); const grain = makeGrain(); lap('grain'); first({ lib, grain, ms: { ...ms } })
  const page = typeof document !== 'undefined', k = half ? 0.5 : 1, cv: any = page ? document.createElement('canvas') : new OffscreenCanvas(ATLAS.w * k, ATLAS.h * k); if (page) { cv.width = ATLAS.w * k; cv.height = ATLAS.h * k }
  const n = await names; await fonts; lap('wait'); if (half) cv.getContext('2d', { alpha: true }).scale(0.5, 0.5)
  const g = await drawAtlas(cv, page ? () => new Promise(f => setTimeout(f, 0)) : undefined, half); if (n) drawNames(g, n.names); const atlas = page ? cv : cv.transferToImageBitmap(); lap('atlas')
  return { atlas, ms }
}
