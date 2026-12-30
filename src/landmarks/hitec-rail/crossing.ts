// What carries the KPHB Road flyover over the station: a slab square to the tracks on steel girders that reach from a long beam on platform 1 to one on platform 2, each on a row of round columns
// (three pictures of 23 February 2025, Wikimedia Commons). Counted there: 14 columns a side; measured by the photographer's eyes: girders 8 m over the floor, columns 6 m to the beam, +-10 %.
// guess: 70 m along the platforms (the two roads cross at 36 degrees and need that much), 28 girders.
import type { Mesher } from '../../core/mesh.ts'
import type { Solids } from '../../core/solids.ts'
import { TEX } from '../../core/texindex.ts'
import data from './tracks.json' with { type: 'json' }
import { concrete, world } from './site.ts'
import { floor } from './platforms.ts'

const U0 = 298, U1 = 368, ROWS = [-23.4, 2.4] as const, TOP = data.slab, SLAB = .35, GIRDER = 1.5, BEAM = 1.35, COLUMNS = 14
export const MIDDLE = [(U0 + U1) / 2, (ROWS[0] + ROWS[1]) / 2] as const
const GREY = { ...concrete, col: 0xa8a59b, age: .6 }, STEEL = { col: 0x5a5049, rough: .8, metal: .2, age: .6 }, OUTER = { col: 0xa6a49a, rough: .75, metal: .1, age: .5 }
const at = (k: number) => U0 + 2.2 + (U1 - U0 - 4.4) * k / (COLUMNS - 1), under = TOP - SLAB - GIRDER
export function deck(m: Mesher, fine = true) {
  const u = (U0 + U1) / 2, L = U1 - U0, [a, b] = ROWS, v = (a + b) / 2, W = b - a + 2.6; m.look(GREY).box(u, TOP - SLAB, v, L, SLAB, W, '')
  for (const e of [U0, U1]) { const s = e === U0 ? 1 : -1; m.look(GREY).box(e + s * .15, TOP, v, .3, 1.5, W - .2); m.look(OUTER).box(e + s * .3, under, v, .08, GIRDER, W - 1, 't') }
  for (const r of ROWS) { m.look(GREY).box(u, under - BEAM, r, L, BEAM, 2.6, ''); for (let k = 0; k < COLUMNS; k++) { const f = floor(r < -10 ? -1 : 1, at(k)).y - .2; m.look(GREY).bar([at(k), f, r], [at(k), under - BEAM, r], .85, .85, fine ? 18 : 7) } }
  if (!fine) return
  m.look(STEEL); const n = 28; for (let i = 1; i < n; i++) { const x = U0 + L * i / n; m.box(x, under + .06, v, .05, GIRDER - .06, W - 1, 'ns').box(x, under, v, .5, .06, W - 1, '') }
  for (let i = 0; i < n; i++) for (let k = 0; k < 4; k++) { const x0 = U0 + L * i / n, x1 = x0 + L / n, z = a + 1 + (b - a - 2) * k / 3; m.bar([x0, under + .15, z], [x1, TOP - SLAB - .15, z], .05, .05, 4).bar([x0, TOP - SLAB - .15, z], [x1, under + .15, z], .05, .05, 4) }
}
export const solids = (s: Solids) => { for (const r of ROWS) for (let k = 0; k < COLUMNS; k++) { const f = floor(r < -10 ? -1 : 1, at(k)).y; s.addCircle(...world([at(k), r]), .9, f - 1, f + 6) } }
