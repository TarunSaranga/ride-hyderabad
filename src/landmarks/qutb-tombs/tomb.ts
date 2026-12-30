// A royal tomb of the Qutb Shahi kings in two storeys: an arcade of seven arches a side round the crypt, on its roof the square chamber with five arches a side, over that the drum and the bulb.
import type { Landmark, Part } from '..'
import type { Mesher } from '../../core/mesh.ts'
import type { Solids } from '../../core/solids.ts'
import { DARK, DEEP, LIME, TILE, WORN, arcade, bulb, coarse, finial, leaves, ledge, lime, petals, screen, smooth, turret, type P } from './kit.ts'

export interface Tomb {
  id: string; name: string; at: [number, number]; /** heading of the front that looks nearly north */ turn: number
  /** half the width of the arcade, of the chamber above; radius of the drum */ base: number; room: number; drum: number
  /** heights: roof of the arcade, roof of the chamber, foot of the dome */ y1: number; y2: number; y3: number
  /** towers on the corners of the arcade and of the chamber: distance from the middle, radius, height up to the bulb, ring galleries */ low: [number, number, number, number[]]; high: [number, number, number, number[]]
}
const CORNER = [[-1, -1], [1, -1], [1, 1], [-1, 1]] as const
const sides = (m: Mesher, f: (q: number) => void) => { for (let q = 0; q < 4; q++) { m.push().turn(q * 90); f(q); m.pop() } }

export function tomb(T: Tomb): Landmark {
  const { base: B, room: R, drum: D, y1, y2, y3 } = T, inside = (f: Part): Part => (m, c, y) => { m.push().turn(T.turn); f(m, c, y); m.pop() }
  const PLINTH = 1.1, top = y3 + 1.18 * D      // guess: the plinth
  /** The arcade: seven open arches a side before a vaulted walk, its inner wall with a door in the middle. */
  const lower: Part = m => {
    lime(m, WORN, 0.9).box(0, -2.5, 0, 2 * B + 1.6, 2.5 + PLINTH, 2 * B + 1.6, 'b')
    sides(m, () => {
      arcade(m, -B + 1.15, B - 1.15, PLINTH, y1 - 0.2, -B, 7, { w: 2.95, spring: 2.55, rise: 1.95, deep: 0.95 }, { frame: true })
      lime(m); for (const s of [-1, 1]) m.box(s * (B - 0.55), PLINTH, -B + 0.2, 1.5, y1 - PLINTH - 0.2, 0.9, 'bs')
      // the walk behind the arches: its inner wall, its ceiling and its floor
      const I = B - 4.3; lime(m, DARK, 0.85).quad([I, PLINTH, -I], [-I, PLINTH, -I], [-I, y1 - 0.9, -I], [I, y1 - 0.9, -I]); lime(m, DEEP, 0.9).quad([-B + 1, y1 - 0.9, -B + 0.9], [B - 1, y1 - 0.9, -B + 0.9], [I, y1 - 0.9, -I], [-I, y1 - 0.9, -I])
      m.look({ col: 0x2b2723, rough: 0.95 }).box(0, PLINTH, -I - 0.03, 2.1, 2.9, 0.1, 'bs')
      lime(m, WORN, 0.9); for (let i = 0; i < 5; i++) m.box(0, 0, -B - 0.8 - 0.32 * (i + 0.5), 5.4, PLINTH * (1 - (i + 1) / 6), 0.33, 'bs')
      lime(m, LIME, 0.8); ledge(m, B - 0.6, y1 - 0.95, -B, 0.85, 1.05)
    })
  }
  const terrace: Part = m => { lime(m, WORN, 0.9).box(0, y1 - 0.35, 0, 2 * B, 0.35, 2 * B, ''); sides(m, () => { lime(m, LIME, 0.8).box(0, y1, -B + 0.2, 2 * B, 0.55, 0.36, 'b'); lime(m, 0xcabfab, 0.75); leaves(m, B - 1.5, y1 + 0.55, -B + 0.2, 0.62, 0.72) }) }
  const upper: Part = m => { sides(m, () => {
    arcade(m, -R + 0.95, R - 0.95, y1, y2 - 2.1, -R, 5, { w: 2.7, spring: 3.0, rise: 1.9, deep: 0.85 }, { frame: true, back: 0x8f8573, foot: y1 + 0.5 })
    lime(m); for (const s of [-1, 1]) m.box(s * (R - 0.5), y1, -R + 0.2, 1.2, y2 - y1 - 2.1, 0.7, 'bs')
    m.look({ col: 0x2b2723, rough: 0.95 }).box(0, y1 + 0.02, -R + 0.82, 1.5, 2.6, 0.1, 'bs')
    // the band with what is left of the tiles, then the hanging balcony of pierced slabs
    lime(m, LIME, 0.8).box(0, y2 - 2.1, -R + 0.25, 2 * R, 2.1, 0.5, 'bs'); lime(m, TILE, 0.95); for (let i = 0; i < 26; i++) { const k = (i * 7919 + 13) % 97 / 97; if (k < 0.42) m.box(-R + 1 + i * (2 * R - 2) / 25, y2 - 2.02, -R - 0.02, 0.34, 0.34, 0.06, 'bs') }
    lime(m, LIME, 0.8); ledge(m, R, y2 - 1.45, -R, 1.05, 0.95); screen(m, R + 0.8, y2 - 1.12, -R - 0.85, 0.95, 1.6); lime(m, 0xcabfab, 0.75); for (let i = 0; i <= 10; i++) m.lathe(-R - 0.8 + i * (2 * R + 1.6) / 10, y2 - 0.07, -R - 0.85, [[0.12, 0], [0.17, 0.14], [0.08, 0.3], [0.01, 0.42]], 5)
    leaves(m, R - 0.3, y2, -R + 0.2, 0.6, 0.66)
  }); lime(m, WORN, 0.9).box(0, y2 - 0.3, 0, 2 * R, 0.3, 2 * R, 'b') }
  const drum = (n: number, fine: boolean): Part => m => { lime(m, LIME, 0.85); m.lathe(0, y2, 0, !fine ? [[D, 0], [D * 1.02, y3 - y2 - 0.6], [D * 0.94, y3 - y2]] : [[D * 1.0, 0], [D * 1.0, 0.9], [D * 1.02, 0.95], [D * 1.02, 1.2], [D * 0.985, 1.25], [D * 0.985, y3 - y2 - 1.0], [D * 1.02, y3 - y2 - 0.9], [D * 1.02, y3 - y2 - 0.6], [D * 0.94, y3 - y2]], n)
    if (fine) { lime(m, 0xcabfab, 0.8); petals(m, 40, D * 0.985, D * 1.075, y3 - 1.3, y3 + 0.75); lime(m, WORN, 0.8); petals(m, 40, D * 0.99, D * 1.04, y3 - 2.2, y3 - 0.7) } }
  const dome = (n: number, k: number): Part => m => { lime(m, 0xb3a895, 0.9); m.lathe(0, y3, 0, k > 1 ? smooth(bulb(D), k) : coarse(D), n); lime(m, WORN, 0.8); m.lathe(0, top, 0, [[D * 0.16, -0.62], [D * 0.13, -0.3], [D * 0.05, 0.1]] as P[], Math.max(6, n >> 2)); finial(m, 0, top, 0, 1.6, Math.max(5, n >> 3)) }
  const towers = (which: 'low' | 'high', n: number, fine: boolean): Part => m => { const [a, r, h, g] = T[which]; for (const [x, z] of CORNER) turret(m, x * a, which === 'low' ? y1 : y2, z * a, r, h, g, n, fine, which === 'low' ? WORN : 0xb3a895) }
  const PIECES = [lower, terrace, upper, towers('low', 12, true), towers('high', 12, true), drum(48, true), dome(48, 3)].map(inside)
  return {
    id: T.id, name: T.name, at: T.at, r: B * 1.5, reach: 420,
    far(m, c, y) { inside((m, c, y) => { lime(m, WORN, 0.9).box(0, -2.5, 0, 2 * B + 1.6, 2.5 + PLINTH, 2 * B + 1.6, 'b'); sides(m, () => { arcade(m, -B, B, PLINTH, y1 + 0.6, -B, 7, { w: 2.95, spring: 2.55, rise: 1.95, deep: 0.8 }, { seg: 4, back: DEEP, flat: true }); arcade(m, -R, R, y1, y2 + 0.4, -R, 5, { w: 2.7, spring: 3.4, rise: 1.9, deep: 0.5 }, { seg: 4, back: DARK, flat: true }) })
      lime(m, WORN, 0.9).box(0, y1 - 0.3, 0, 2 * B, 0.3, 2 * B, 'b').box(0, y2 - 0.3, 0, 2 * R, 0.3, 2 * R, 'b'); lime(m, LIME, 0.8); sides(m, () => ledge(m, R, y2 - 1.45, -R, 1.05)); towers('low', 6, false)(m, c, y); towers('high', 6, false)(m, c, y); drum(16, false)(m, c, y); dome(16, 1)(m, c, y) })(m, c, y) },
    near: PIECES[0], parts: PIECES.slice(1),
    solids(s: Solids, _, y) { const [x, z] = T.at, a = T.turn * Math.PI / 180, c = Math.cos(a), d = Math.sin(a), h = B + 0.8, p = CORNER.map(([u, v]) => [x + u * h * c - v * h * d, z + u * h * d + v * h * c]); p.forEach((q, i) => { const r = p[(i + 1) % 4]; s.addWall(q[0], q[1], r[0], r[1], y - 2, y + y1) }) },
  }
}
