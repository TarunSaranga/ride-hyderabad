// The old booking hall behind platform 1, on Kukatpally's side. Outline: OpenStreetMap; its bent front with the blue portal: a picture of 23 February 2025 (Wikimedia Commons), measured by the people in its
// door: 5.4 m from the floor to the parapet, the floor 0.85 m over the forecourt, the portal 11.5 m wide with an opening of 6.6 m by 3.2 m. Its other sides: the picture from the old footbridge.
// guess: that it still looked so after the works of 2026; the depth of the porch.
import type { Mesher } from '../../core/mesh.ts'
import type { Solids } from '../../core/solids.ts'
import type { Ctx } from '../../core/types.ts'
import { TEX } from '../../core/texindex.ts'
import { concrete, paint, steel, world, type Point } from './site.ts'
import { floor } from './platforms.ts'

/** The front bends from one end to the other: middle of the building, half its width, its back, the front's ends and its middle. */
const MID = 65.6, HALF = 13.2, BACK = -26.4, END = -33.3, APEX = -37.4, HIGH = 5.4, N = 12
const front = (k: number): Point => { const t = k / N * 2 - 1; return [MID + t * HALF, APEX + (END - APEX) * t * t] }
const WHITE = { tex: TEX.plaster_clean, col: 0xe7e6e2, rough: .9, age: .55 }, YELLOW = { tex: TEX.plaster_clean, col: 0xd7b41c, rough: .85, age: .5 }, TILE = { tex: TEX.footpath_tile, col: 0x3f7fc4, rough: .5, age: .35 }
const level = () => floor(-1, MID).y + .1
/** Outline from the front's left end (seen from the front: large u first) round the back. */
const outline = (): Point[] => [...Array.from({ length: N + 1 }, (_, k) => front(k)), [MID + HALF, BACK], [MID - HALF, BACK]]
export function house(m: Mesher, ctx: Ctx, fine = true) {
  const y = level(), P = outline(), g = Math.min(...[front(0), front(N / 2), front(N)].map(p => ctx.ground.base(...world([p[0], p[1] - 3])))) - .6, ring = (y0: number, y1: number, out: number) => { const Q = P.map(([u, v]): Point => [MID + (u - MID) * (1 + out / HALF), v < -30 ? v - out : v + out]); m.wall([...Q, Q[0]].reverse(), y0, y1) }
  m.look({ ...concrete, col: 0xb0aa9e, age: .7 }); ring(g, y, .06); m.look(WHITE); ring(y, y + 4.45, 0); m.look(YELLOW); ring(y + 4.45, y + 5.2, .03); m.look({ ...WHITE, age: .7 }); ring(y + 5.2, y + HIGH, .1); if (fine) { ring(y + 4.3, y + 4.45, .12); ring(y + 5.16, y + 5.22, .12) }
  m.look({ tex: TEX.concrete, col: 0xa29c90, rough: .9, age: .6 }).cap(P, y + HIGH - .3)
  // The blue portal: two broad piers, their tops falling to the lower middle.
  const v = APEX - 2.6, b = 5.75, a = 3.3, top = 4.95, low = 3.85; m.look(TILE)
  for (const s of [-1, 1]) { const x0 = MID + s * a, x1 = MID + s * b; m.box((x0 + x1) / 2, g, v + 1.6, b - a, y + low - g, 3.2, 'tb'); const c = [[x1, y + low], [MID + s * 2.2, y + low], [MID + s * 4.2, y + top], [x1, y + top]] as [number, number][], q = c.map(([x, h]): [number, number, number] => [x, h, v]), r = c.map(([x, h]): [number, number, number] => [x, h, v + 3.2]); if (s < 0) { m.quad(q[1], q[0], q[3], q[2]); m.quad(r[0], r[1], r[2], r[3]) } else { m.quad(q[0], q[1], q[2], q[3]); m.quad(r[1], r[0], r[3], r[2]) }
    m.quad(...(s > 0 ? [r[1], q[1], q[2], r[2]] : [q[1], r[1], r[2], q[2]]) as [typeof q[0], typeof q[0], typeof q[0], typeof q[0]]); m.box((MID + s * 4.2 + x1) / 2, y + low, v + 1.6, b - 4.2, top - low, 3.2, s > 0 ? 'nswb' : 'nseb') }
  m.box(MID, y + 3.2, v + 1.6, 2 * a, low - 3.2, 3.2, 'ewb'); m.look({ ...WHITE, col: 0xd8d5cc }); m.quad([MID - a, y + 3.2, v], [MID + a, y + 3.2, v], [MID + a, y + 3.2, v + 3.2], [MID - a, y + 3.2, v + 3.2]); if (!fine) return
  m.look({ tex: TEX.granite_clad, col: 0x7c7d7a, rough: .5, age: .4 }).box(MID, g, v + 1.6, 2 * a, y - g, 3.2, 'b'); const n = Math.max(2, Math.round((y - g - .6) / .17)), rise = (y - g - .6) / n; for (let i = 0; i < n; i++) m.box(MID, g, v - .3 * (n - i) + .15, 4.8, .6 + rise * i, .3, 'bs')
  const put = (x: number, f: () => void) => { let k = 0; while (k < N - 1 && front(k + 1)[0] < x) k++; const p = front(k), q = front(k + 1), t = (x - p[0]) / (q[0] - p[0]); m.push().move(x, y, p[1] + (q[1] - p[1]) * t).turn(180 + Math.atan2(q[1] - p[1], q[0] - p[0]) * 180 / Math.PI); f(); m.pop() }
  for (const x of [-10.8, -7.9, 7.9, 10.8]) put(MID + x, () => { if (Math.abs(x) > 9) { m.look(WHITE).box(0, 0, .1, .75, 4.3, .24, 'bn').box(0, 3.95, .16, 1.05, .35, .4, 'n'); return } m.look({ col: 0x8a9298, rough: .5 }).box(0, 1, .02, 1.75, 1.75, .1, 'n'); m.glass(0x46525a, .4, .3, 5); m.quad([-.8, 1.05, .08], [.8, 1.05, .08], [.8, 2.7, .08], [-.8, 2.7, .08], 0, 0, 2, 1); m.look({ ...WHITE, col: 0xa9c3d6 }).box(0, 2.95, .4, 2.6, .14, .8, 'n').box(0, 2.82, .3, 2.4, .13, .6, 'n') })
  put(MID, () => { m.look({ tex: TEX.granite_clad, col: 0x1d1c1e, rough: .3, age: .2 }); for (const s of [-1, 1]) m.box(s * 2.4, 0, .1, .9, 2.95, .3, 'n'); m.glass(0x5b6a70, .4, .7, 9, { rooms: 3 }); m.quad([-1.95, .05, .1], [1.95, .05, .1], [1.95, 2.9, .1], [-1.95, 2.9, .1], 0, 0, 3, 1); m.look({ col: 0xb9bdbf, metal: .5, rough: .4 }); for (const x of [-1.95, -.65, .65, 1.95]) m.box(x, 0, .14, .07, 2.9, .07, 'b'); m.box(0, 2.25, .14, 3.9, .07, .07, '') }); m.look({ col: 0xf4f1e4, glow: .9, rough: .5 }).box(MID, y + 3.12, v + 1.6, 1.3, .06, .12, 't')
  // Behind platform 1: doors and windows under small awnings.
  for (const [x, door] of [[55.5, 0], [59.5, 1], [64, 0], [68.5, 1], [73.5, 0]] as const) { const z = BACK + .02; m.look({ col: 0x7c8286, rough: .5 }).box(x, y + (door ? 0 : 1) - .02, z, door ? 1.7 : 1.5, door ? 2.5 : 1.5, .1, 'nb'); m.glass(0x4a565c, .4, .5, 7); const w = door ? .75 : .65, y0 = y + (door ? .05 : 1.06), y1 = y0 + (door ? 2.35 : 1.36); m.quad([x - w, y0, z + .06], [x + w, y0, z + .06], [x + w, y1, z + .06], [x - w, y1, z + .06], 0, 0, 2, 1); m.look({ ...WHITE, col: 0xa9c3d6 }).box(x, y + 2.75, z + .3, 2.2, .12, .7, 'n') }
  // Antennas and a water tank on the roof.
  const r = y + HIGH - .3; for (const [x, z, h] of [[58.4, -31, 6.8], [63, -30, 6.2], [68.4, -31.5, 6]] as const) { m.look(steel).bar([x, r, z], [x, r + h, z], .07, .05, 6); for (const [d, e] of [[-.8, 0], [.8, .6]]) m.bar([x + d, r, z + e], [x, r + h * .5, z], .035, .035, 4); m.look(paint(0xdcdcd6, .5)); for (let k = 0; k < 3; k++) { const t = k * 2.1 + x; m.box(x + Math.cos(t) * .42, r + h - 2.3, z + Math.sin(t) * .42, .28, 2, .28, '') } }
  m.look({ col: 0x5e6468, rough: .7, age: .4 }).bar([56, r, -29.5], [56, r + 1.35, -29.5], .75, .7, 14, true)
}
export function solids(s: Solids) { const y = level(), P = outline(); P.forEach((p, i) => s.addWall(...world(p), ...world(P[(i + 1) % P.length]), y - 2.5, y + HIGH)); for (const e of [-1, 1]) for (const [a, b] of [[3.3, 3.3], [5.75, 5.75], [3.3, 5.75]]) s.addWall(...world([MID + e * a, APEX - (a === b ? 0 : 2.6)]), ...world([MID + e * b, APEX - 2.6]), y - 2.5, y + 5) }
