// Round water towers of concrete, for any section: a shaft with a gallery below the tank and a ladder. Form and paint from the tower of the Food Corporation of India at Erragadda
// (Mapillary 501359614346853 and 1078606032663587, February 2020): cream coat with rain streaks, rows of small holes in the shaft, letters round the tank.
import type { Look, Mesher, V3 } from '../core/mesh.ts'
import { inside } from '../core/geo.ts'
import { TEX } from '../core/texindex.ts'
import type { Landmark } from './index.ts'

type P2 = readonly [number, number]
export interface Tank { id: string; name: string; at: [number, number]; /** width of the shaft */ d: number; /** height of the roof */ h: number; col?: number; /** F, C and I are drawn */ text?: string }
const rail: Look = { col: 0x8b8f8e, rough: .55, metal: .4, age: .5 }, hole: Look = { col: 0x4a463e, rough: 1 }, ink: Look = { col: 0x2e2c2a, rough: .7, age: .3 }
/** Strokes of a letter 1 wide and 1 high: from x, from y, width, height. */
const STROKES: Record<string, readonly (readonly [number, number, number, number])[]> = { F: [[0, 0, .24, 1], [.24, .78, .56, .22], [.24, .4, .42, .2]], C: [[0, .12, .24, .76], [.12, 0, .66, .22], [.12, .78, .66, .22]], I: [[.3, 0, .26, 1]] }

export function waterTower(t: Tank): Landmark {
  const r = t.d / 2, g = t.h - 3.7, coat: Look = { tex: TEX.plaster_stained, col: t.col ?? 0xe6d3a0, rough: .9, age: .55 }, slab: Look = { tex: TEX.concrete, col: 0xc9b98e, rough: .9, age: .7 }
  const round = (m: Mesher, n: number, ring: boolean) => { m.look(coat).lathe(0, 0, 0, ring ? [[r + .25, -.6], [r + .25, .5], [r, .55], [r, g - .5], [r + .12, g - .3]] : [[r, -.6], [r, g]], n)
    m.look(slab).lathe(0, 0, 0, ring ? [[r + .12, g - .3], [r + .7, g - .12], [r + .7, g + .06], [r, g + .07]] : [[r + .7, g - .15], [r, g]], n); m.look(coat).lathe(0, 0, 0, ring ? [[r, g + .06], [r, t.h - .5], [r + .14, t.h - .45], [r + .14, t.h - .15], [r - .1, t.h], [0, t.h + .55]] : [[r, g], [r, t.h - .2], [0, t.h + .5]], n) }
  const on = (m: Mesher, a: number, y: number, R: number, f: () => void) => { const c = Math.cos(a), s = Math.sin(a); m.push().move(c * R, y, s * R).turn(a * 180 / Math.PI + 90); f(); m.pop() }
  return {
    id: t.id, name: t.name, at: t.at, r: r + 1, reach: 260, closeReach: 45, far: m => round(m, 6, false),
    near(m) {
      round(m, 28, true); const R = r + .62, N = 24, p = (i: number, y: number): V3 => [Math.cos(i / N * Math.PI * 2) * R, g + y, Math.sin(i / N * Math.PI * 2) * R]
      m.look(rail); for (let i = 0; i < N; i++) { m.bar(p(i, .05), p(i, 1.05), .025, .025, 4); for (const y of [.55, 1.05]) m.bar(p(i, y), p(i + 1, y), .022, .022, 4) }
      if (t.text) { m.look(ink); const n = t.text.length, em = 1.25; for (let k = 0; k < 2; k++) for (let i = 0; i < n; i++) on(m, k * Math.PI - i * Math.PI / n + .4, g + 1.75, r + .015, () => { for (const [x, y, w, h] of STROKES[t.text![i]] ?? []) m.box((.4 - x - w / 2) * em, y * em, 0, w * em, h * em, .07, '') }) }
    },
    close(m) {
      m.look(hole); for (let y = 2.2; y < g - 1; y += 2.4) for (let i = 0; i < 6; i++) on(m, i * Math.PI / 3 + (Math.round(y / 2.4) % 2) * .5, y, r + .004, () => m.box(0, 0, 0, .14, .14, .02, ''))
      m.look(rail); on(m, 2.2, 0, r + .22, () => { for (const x of [-.22, .22]) m.bar([x, 0, 0], [x, g + 1, 0], .025, .025, 4); for (let y = .4; y < g + .9; y += .35) m.bar([-.22, y, 0], [.22, y, 0], .014, .014, 3) })
    },
    solids: (s, ctx, y) => { if (inside(...t.at)) s.addCircle(t.at[0], t.at[1], r + .1, y - 1, y + t.h) }, // one beyond the edge of the map is only seen
  }
}
