// Two overhead water tanks north of the railway at Serilingampally. What is known and what is a guess: docs/research/landmarks/masjid-banda-tanks.json
import type { Landmark } from '../index.ts'
import type { Look, Mesher } from '../../core/mesh.ts'
import { TEX } from '../../core/texindex.ts'
import type { Ctx } from '../../core/types.ts'
import { world } from '../rail.ts'

export interface Tank { id: string; name?: string; at: [number, number]; /** top above the ground */ h: number; /** radius of the bowl */ r: number; col: number }
const TANKS: Tank[] = [{ id: 'serilingampally-tank-east', at: [-5485, -5160], h: 16, r: 6.6, col: 0xb9c2c4 }, { id: 'serilingampally-tank-west', at: [-5630, -5195], h: 20, r: 7.4, col: 0xc9bfa8 }]
const shaft: Look = { tex: TEX.concrete, col: 0x9d988e, rough: .9, age: .7 }, rail: Look = { col: 0x7d8689, metal: .4, rough: .55, age: .6 }

/** guess: the usual form of the city's water board: eight columns with two rings of beams, a round bowl with a cone below and a flat dome above, a ladder in a cage and a rail round the gallery. */
function tank(m: Mesher, ctx: Ctx, t: Tank, far: boolean) {
  const [x, z] = t.at, g = ctx.ground.base(x, z), bowl = Math.min(6, t.h * .34), y = g + t.h - bowl, R = t.r * .72, n = far ? 10 : 28, P = (k: number, r = R) => [x + Math.cos(k * Math.PI / 4) * r, z + Math.sin(k * Math.PI / 4) * r] as const
  for (let k = 0; k < 8; k++) { const [a, b] = P(k), [c, d] = P(k + 1), low = ctx.ground.base(a, b) - .6; m.look(shaft).bar([a, low, b], [a, y - .9, b], .32, .32, far ? 4 : 10); for (const f of [.34, .68]) m.bar([a, g + (y - g) * f, b], [c, g + (y - g) * f, d], .22, .22, 4) }
  m.look(shaft).lathe(x, y, z, [[R + .5, -1.2], [R + .5, -.7], [t.r + .8, 0], [t.r + .8, .16], [t.r, .16]], n)
  m.look({ tex: TEX.concrete, col: t.col, rough: .8, age: .55 }).lathe(x, y, z, [[t.r, .16], [t.r, bowl - 1.1], [t.r + .18, bowl - 1.1], [t.r + .18, bowl - .85], [t.r * .75, bowl - .35], [t.r * .35, bowl - .05], [0, bowl]], n); if (far) return
  m.look(shaft).lathe(x, y, z, [[0, -.72], [R + .5, -.72]].reverse() as [number, number][], n)
  m.look(rail); for (let i = 0; i < 40; i++) { const p = (k: number) => [x + Math.cos(k * Math.PI / 20) * (t.r + .72), z + Math.sin(k * Math.PI / 20) * (t.r + .72)] as const, [a, b] = p(i), [c, d] = p(i + 1); m.bar([a, y + .16, b], [a, y + 1.2, b], .025, .025, 4); for (const h of [.65, 1.2]) m.bar([a, y + h, b], [c, y + h, d], .022, .022, 4) }
  for (const s of [-.22, .22]) m.bar([x + R + .6, g - .3, z + s], [x + R + .6, y + 1.2, z + s], .03, .03, 5); for (let h = .3; h < y - g + 1; h += .32) m.bar([x + R + .6, g + h, z - .22], [x + R + .6, g + h, z + .22], .015, .015, 4)
  m.look({ col: 0x3f5a73, rough: .5, metal: .3, age: .5 }).bar([x, g - .5, z], [x, y - .7, z], .28, .28, 10); m.bar([x + 1.6, g - .5, z + 1.2], [x + 1.6, y - .7, z + 1.2], .16, .16, 8)
}
/** A tank of this form for any section. */
export const overhead = (t: Tank): Landmark => ({
  id: t.id, name: t.name ?? 'Overhead water tank, Serilingampally', at: t.at, r: t.r + 1, reach: 220, far: world(t.at, (m, ctx) => tank(m, ctx, t, true)), near: world(t.at, (m, ctx) => tank(m, ctx, t, false)),
  solids: (s, ctx) => { const g = ctx.ground.base(t.at[0], t.at[1]); for (let k = 0; k < 8; k++) s.addCircle(t.at[0] + Math.cos(k * Math.PI / 4) * t.r * .72, t.at[1] + Math.sin(k * Math.PI / 4) * t.r * .72, .34, g - 1, g + t.h) },
})
export const each: Landmark[] = TANKS.map(overhead)
