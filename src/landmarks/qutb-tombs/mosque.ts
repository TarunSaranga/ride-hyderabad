// The Great Mosque beside the tomb of Hayat Bakshi Begum: a prayer hall open to the east with five arches, a tall round tower at each end of the front, fifteen small domes on the roof.
import type { Landmark, Part } from '..'
import type { Solids } from '../../core/solids.ts'
import { DARK, DEEP, LIME, TILE, WORN, arcade, bulb, coarse, finial, leaves, ledge, lime, turret } from './kit.ts'

/** Middle of the hall, half its length along the front and half its depth; heading of the front. */
const AT: [number, number] = [1451.7, 4546.6], L = 12.7, W = 8.7, TURN = 96, FLOOR = 1.0, ROOF = 9.2, YARD = 6.5
const inside = (f: Part): Part => (m, c, y) => { m.push().turn(TURN); f(m, c, y); m.pop() }
const hall: Part = m => {
  lime(m, WORN, 0.9).box(0, -2.5, 0, 2 * L + 1.2, 2.5 + FLOOR, 2 * W + 1.2, 'b').box(0, -2.5, -W - YARD / 2, 2 * L + 1.2, 2.5 + FLOOR * 0.8, YARD, 'bs')
  arcade(m, -L + 1.0, L - 1.0, FLOOR, ROOF, -W, 5, { w: 3.5, spring: 3.3, rise: 2.35, deep: 1.0 }, { frame: true, seg: 14 })
  lime(m); for (const s of [-1, 1]) m.box(s * (L - 0.5), FLOOR, -W + 0.3, 1.0, ROOF - FLOOR, 0.6, 'bs')
  // inside: a row of piers, and the wall towards Mecca with its niche
  const back = 5.2; lime(m, 0x9b907d, 0.8).quad([L - 0.6, FLOOR, back], [-L + 0.6, FLOOR, back], [-L + 0.6, ROOF - 0.6, back], [L - 0.6, ROOF - 0.6, back]); lime(m, DEEP, 0.9).quad([-L + 0.6, ROOF - 0.6, -W + 1], [L - 0.6, ROOF - 0.6, -W + 1], [L - 0.6, ROOF - 0.6, back], [-L + 0.6, ROOF - 0.6, back])
  lime(m, DARK, 0.8); for (let i = 1; i < 5; i++) m.box(-L + 1 + i * (2 * L - 2) / 5, FLOOR, -1.6, 1.2, ROOF - FLOOR - 0.6, 1.2, 'bt'); m.look({ col: 0x3a352f, rough: 0.95 }).box(0, FLOOR, back - 0.05, 1.8, 3.0, 0.12, 'bs')
  for (let i = 0; i < 4; i++) { lime(m, WORN, 0.9); m.box(0, 0, -W - YARD - 0.32 * (i + 0.5), 6, FLOOR * 0.8 * (1 - (i + 1) / 5), 0.33, 'bs') }
}
const walls: Part = m => {
  for (const [t, z, half, n] of [[90, -L, W, 3], [180, -W, L, 5], [270, -L, W, 3]] as const) { m.push().turn(t); arcade(m, -half, half, FLOOR, ROOF, z, n, { w: 2.6, spring: 3.3, rise: 1.9, deep: 0.35 }, { back: 0xaea28d, foot: FLOOR + 0.6 }); m.pop() }
}
const crown: Part = m => {
  lime(m, WORN, 0.9).box(0, ROOF - 0.3, 0, 2 * L, 0.3, 2 * W, 'b')
  for (const [t, z, half] of [[0, -W, L], [90, -L, W], [180, -W, L], [270, -L, W]] as const) { m.push().turn(t); lime(m, LIME, 0.8); ledge(m, half, ROOF - 0.5, z, t ? 0.45 : 1.1, t ? 0 : 0.95); lime(m, LIME, 0.8).box(0, ROOF, z + 0.2, 2 * half, 0.9, 0.36, 'b')
    if (!t) { lime(m, TILE, 0.95); for (let i = 0; i < 30; i++) if ((i * 7919 + 5) % 89 < 34) m.box(-L + 1.2 + i * (2 * L - 2.4) / 29, ROOF + 0.3, z + 0.01, 0.3, 0.3, 0.05, 'bs') }
    lime(m, 0xcabfab, 0.75); leaves(m, half - 0.2, ROOF + 0.9, z + 0.2, 0.6, 0.75); m.pop() }
}
const cupolas = (n: number, fine: boolean): Part => m => { for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) { const x = -L + 1 + (i + 0.5) * (2 * L - 2) / 5, z = -W + 1 + (j + 0.5) * (2 * W - 2) / 3; lime(m, LIME, 0.85); m.lathe(x, ROOF, z, fine ? [[1.75, 0], [1.75, 0.5], [1.85, 0.55], [1.85, 0.7], [1.6, 0.75]] : [[1.75, 0], [1.75, 0.7]], n); lime(m, 0xb3a895, 0.9); m.lathe(x, ROOF + 0.7, z, fine ? bulb(1.65) : coarse(1.65).filter((_, i) => i !== 1 && i !== 4), n); if (fine) finial(m, x, ROOF + 0.7 + 1.9, z, 0.55, 5) } }
/** Two towers at the ends of the front, twelve-sided, with two ring galleries. */
const towers = (n: number, fine: boolean): Part => m => { for (const s of [-1, 1]) { lime(m, LIME, 0.8).box(s * (L - 0.1), FLOOR, -W + 0.1, 2.7, ROOF - FLOOR + 0.9, 2.7, 'b'); turret(m, s * (L - 0.1), ROOF + 0.9, -W + 0.1, 1.12, 9.6, [2.6, 7.4], n, fine, 0xb3a895) } }
const PIECES = [hall, walls, crown, cupolas(16, true), towers(12, true)].map(inside)
export const mosque: Landmark = {
  id: 'qutb-great-mosque', name: 'Great Mosque of the Qutb Shahi tombs', at: AT, r: 21, reach: 400,
  far(m, c, y) { inside((m, c, y) => { lime(m, WORN, 0.9).box(0, -2.5, -YARD / 2, 2 * L + 1.2, 2.5 + FLOOR * 0.8, 2 * W + YARD, 'b'); arcade(m, -L, L, FLOOR, ROOF + 1.4, -W, 5, { w: 3.5, spring: 3.3, rise: 2.35, deep: 1 }, { seg: 4, back: DEEP, flat: true }); lime(m, LIME, 0.8).box(0, FLOOR, 0.02, 2 * L, ROOF + 1.4 - FLOOR, 2 * W, 'bn'); cupolas(6, false)(m, c, y); towers(6, false)(m, c, y) })(m, c, y) },
  near: PIECES[0], parts: PIECES.slice(1),
  solids(s: Solids, _, y) { const a = TURN * Math.PI / 180, c = Math.cos(a), d = Math.sin(a), p = ([[-L, -W - YARD], [L, -W - YARD], [L, W], [-L, W]] as const).map(([u, v]) => [AT[0] + u * c - v * d, AT[1] + u * d + v * c]); p.forEach((q, i) => { const r = p[(i + 1) % 4]; s.addWall(q[0], q[1], r[0], r[1], y - 2, y + (i ? ROOF : FLOOR)) }) },
}
