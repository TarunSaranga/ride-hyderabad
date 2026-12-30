// Nexus Hyderabad Mall at the Forum junction of KPHB Road. Outline: OpenStreetMap; height: NASA's laser (28.9 m); the walls: a round picture of the junction by Tushar0034, November 2025 (Wikimedia
// Commons, CC BY-SA 4.0): grey-beige stone panels over a white screen with slanting joints, a dark gap between them, a white parapet and a stair house on the roof. Facts: docs/research/landmarks/nexus-hyderabad.json
// guess: the height of the gap (15.5 m, by its share of the wall), the glass doors behind the trees, that the sides away from the junction look alike. The mall's sign is left out.
import type { Landmark } from '../index.ts'
import type { Mesher } from '../../core/mesh.ts'
import type { Ctx } from '../../core/types.ts'
import { TEX } from '../../core/texindex.ts'
import { edges, inWorld, level, middle, panel, walls, type Point } from '../hitex/site.ts'
import { grow } from '../hitex/houses.ts'

/** Outside to the right of every edge. The corner towards the junction is round. */
const P: Point[] = ([[576.9, -5184.3], [581.5, -5011.7], [655.1, -5012], [655, -5034.4], [661.1, -5034.4], [661, -5042.9], [670.3, -5042.9], [670.2, -5049.8], [677.2, -5049.8], [677, -5128], [675.6, -5136.5], [672.4, -5144.2], [667.6, -5150.6], [661.6, -5155.8], [654.8, -5159.8], [599.7, -5185.1]] as Point[]), AT = middle(P), GAP = 15.5, TOP = 27.2, HIGH = 28.9
const STONE = { tex: TEX.ceramic_tile, col: 0x9d9585, rough: .8, bump: .7, age: .35 }, SCREEN = { tex: TEX.acp_panel, col: 0xdededb, rough: .55, age: .25 }
/** The street climbs 6 m along the house: its floor lies at the level of the middle, from which the laser's height counts. */
const stand = (ctx: Ctx) => ({ f: ctx.ground.base(...AT) + .1, low: level(ctx, P).low })
function mall(m: Mesher, ctx: Ctx, fine: boolean) {
  const { f, low } = stand(ctx), out = grow(P, .5), back = grow(P, -1.6), ring = (p: Point[], y0: number, y1: number) => m.wall([...p, p[0]], y0, y1)
  m.look(STONE); ring(out, f + GAP, f + TOP); m.look({ ...STONE, col: 0xaaa394 }).cap(out, f + GAP, false).cap(out, f + TOP); m.look({ tex: TEX.plaster_clean, col: 0xe6e6e2, rough: .85, age: .4 }); ring(back, f + TOP, f + HIGH); m.look({ tex: TEX.concrete, col: 0x9b9a95, rough: .9, age: .5 }).cap(back, f + HIGH - .8); m.look({ col: 0x2a2d30, rough: .7 }); ring(P, f + GAP - .7, f + GAP); m.look(SCREEN); ring(P, f + 5, f + GAP - .7); m.look({ ...STONE, col: 0x6d6a66 }); ring(P, low, f + .5)
  m.look({ tex: TEX.plaster_clean, col: 0xdcdcd8, rough: .85, age: .45 }).box(650, f + TOP, -5136, 9, 6.6, 13).box(610, f + HIGH - .8, -5090, 22, 3.2, 14).box(632, f + HIGH - .8, -5050, 9, 4, 9)
  edges(m, P, (w, i) => { const n = Math.max(1, Math.round(w / 1.6)); m.glass(0x3c4d56, .5, .7, i * 5 + 1, { rooms: 2 }); m.quad([-w / 2, f + .5, 0], [w / 2, f + .5, 0], [w / 2, f + 5, 0], [-w / 2, f + 5, 0], 0, 0, n, 1); if (!fine) return
    // Slanting joints cross on the screen; level and upright ones on the stone.
    m.look({ col: 0x8f9294, rough: .6 }); const h = GAP - .7 - 5, step = 2.4; for (const d of [-1, 1]) for (let x = -w / 2 - h * .55; x < w / 2 + h * .55; x += step) { let a = x, b = x + d * h * .55, ya = 0, yb = h; const cut = (e: number) => { const y = (e - a) / (b - a) * (yb - ya) + ya; return y }; if (Math.min(a, b) < -w / 2) { const y = cut(-w / 2); if (a < b) { ya = y; a = -w / 2 } else { yb = y; b = -w / 2 } } if (Math.max(a, b) > w / 2) { const y = cut(w / 2); if (a > b) { ya = y; a = w / 2 } else { yb = y; b = w / 2 } } if (yb - ya < .3 || Math.abs(a) > w / 2 + .01 || Math.abs(b) > w / 2 + .01) continue; m.quad([a - .04, f + 5 + ya, .02], [a + .04, f + 5 + ya, .02], [b + .04, f + 5 + yb, .02], [b - .04, f + 5 + yb, .02]) }
    m.look({ col: 0x7d776a, rough: .8 }); for (let y = GAP + 1.2; y < TOP; y += 1.2) panel(m, 0, f + y, .52, w, .04); m.look({ col: 0xc9ccce, rough: .4, metal: .3 }).box(0, f + 4.9, .25, w, .3, .5, 'n')
    if (w > 50) for (const x of [-w * .25, w * .2]) { m.look({ col: 0xe9e9e6, rough: .5 }).box(x, f + 3.9, 1.9, 13, .45, 3.8, 'n'); for (const s of [-1, 1]) m.look({ col: 0xb9bdc0, rough: .4, metal: .4 }).bar([x + s * 5.6, f - .3, 3.3], [x + s * 5.6, f + 3.9, 3.3], .14, .14, 8) } })
}
const nexus: Landmark = { id: 'nexus-hyderabad', name: 'Nexus Hyderabad Mall', at: AT, r: Math.max(...P.map(q => Math.hypot(q[0] - AT[0], q[1] - AT[1]))) + 5, reach: 260, far: inWorld(AT, (m, ctx) => mall(m, ctx, false)), near: inWorld(AT, (m, ctx) => mall(m, ctx, true)), solids: (s, ctx) => { const { f, low } = stand(ctx); walls(s, P, low, f + HIGH) } }
export default nexus
