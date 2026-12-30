// Dividers built as long planters, as street photos of Balanagar show them (KartaView 1515123033, 1515123561 of June 2022; Mapillary 29516455841323967 of November 2026): a wall on each side of the strip, earth
// between them; of the wide strip below the expressway from Rethibowli to Attapur; and of the gardens in Pragathi Nagar Road. One piece is one wall, 4.8 m long, with the strip of earth behind it; the road is on +z. Heights over the road, read against scooters and cars in the photos, good to about 10 cm.
import type { Kit, Shape } from '../kit'
import { SLOT } from '../kit'
import { meta } from '../meta'
import { G } from './parts'
const L = 2.4
/** Earth behind the wall, a little higher at the wall, so that the pieces of both sides cross in the middle of the strip. */
const earth = (k: Kit, y: number, deep: number) => k.c(0x6f4d33, 1).quad([-L, y + 0.03, -0.07], [L, y + 0.03, -0.07], [L, y - 0.03, -deep], [-L, y - 0.03, -deep])
/** Bare concrete with a coping in yellow and black, 0.4 m each. */
const striped = (k: Kit, lv: number) => {
  k.c(0xb3aea4, 0.92, 0, lv ? {} : { tex: G.concrete }).box(0, -0.25, 0, 2 * L, 0.95, 0.15, 'btew'); k.c(0x8d877b, 0.95, 0, lv ? {} : { tex: G.worn }).box(0, -0.25, 0.05, 2 * L, 0.33, 0.16, 'bewn')
  for (let i = 0; i < 12; i++) k.c(i % 2 ? 0x26272a : 0xe0a520, 0.8, 0, lv ? {} : { tex: G.worn }).box(-L + 0.2 + i * 0.4, 0.7, 0.01, 0.4, 0.16, 0.19, 'bew'); earth(k, 0.64, 1.45)
}
/** Black from the road to the top, with slanting yellow bars. */
const black = (k: Kit, lv: number) => {
  k.c(0x2b2c2e, 0.85, 0, lv ? {} : { tex: G.worn }).box(0, -0.25, 0, 2 * L, 1.15, 0.16, 'bew'); k.c(0xc99a26, 0.8, 0, lv ? {} : { tex: G.worn })
  for (let i = 0; i < 8; i++) { const x = -L + 0.1 + i * 0.6; k.quad([x, 0.1, 0.084], [x + 0.2, 0.1, 0.084], [x + 0.42, 0.84, 0.084], [x + 0.22, 0.84, 0.084]) } earth(k, 0.7, 1.45)
}
/** Low and grey, not painted. */
const low = (k: Kit, lv: number) => { k.slot = SLOT.TINT; k.c(0xffffff, 0.95, 0, lv ? {} : { tex: G.concrete }).box(0, -0.25, 0, 2 * L, 0.75, 0.15, 'bew'); k.slot = 0; earth(k, 0.36, 1.1) }
/** The wide strip below the expressway at Rethibowli: dark concrete with yellow bars that lean a little (Mapillary 2990142771275344, 30 June 2020). The earth reaches to the middle of a strip 7 m wide. */
const bars = (k: Kit, lv: number) => {
  k.c(0x4a4a4b, 0.92, 0, lv ? {} : { tex: G.worn }).box(0, -0.25, 0, 2 * L, 0.99, 0.18, 'bew'); k.c(0x39383a, 0.95, 0, lv ? {} : { tex: G.concrete }).box(0, 0.68, -0.01, 2 * L, 0.07, 0.24, 'bew'); k.c(0xbd9a3c, 0.85, 0, lv ? {} : { tex: G.worn })
  for (let i = 0; i < 7; i++) { const x = -L + 0.12 + i * 2 * L / 7; k.quad([x, 0.05, 0.094], [x + 0.32, 0.05, 0.094], [x + 0.42, 0.68, 0.094], [x + 0.1, 0.68, 0.094]) } earth(k, 0.66, 3.6)
}
/** The same strip at Attapur: four courses of grey stone and a coping, a foot behind the road's own kerb (Mapillary 322037902901549 and 4092813110784698, 13 June 2020). */
const stone = (k: Kit, lv: number) => {
  const z = -0.38, f = z + 0.1; k.c(0x77736b, 0.95, 0, lv ? {} : { tex: G.granite }).box(0, -0.25, z, 2 * L, 0.99, 0.2, 'bew'); k.c(0x65625c, 0.95, 0, lv ? {} : { tex: G.concrete }).box(0, 0.7, z, 2 * L, 0.09, 0.28, 'bew')
  if (!lv) { k.c(0x3d3b37, 1); for (let c = 0; c < 4; c++) { const y = 0.08 + c * 0.155; if (c) k.quad([-L, y - 0.006, f + 0.004], [L, y - 0.006, f + 0.004], [L, y + 0.006, f + 0.004], [-L, y + 0.006, f + 0.004]); for (let i = 0; i < 12; i++) { const x = -L + 0.1 + (c % 2) * 0.2 + i * 0.4 + ((i * 7 + c * 5) % 4) * 0.03; k.quad([x - 0.005, y, f + 0.004], [x + 0.005, y, f + 0.004], [x + 0.005, y + 0.155, f + 0.004], [x - 0.005, y + 0.155, f + 0.004]) } } }
  k.c(0x6f4d33, 1).quad([-L, 0.69, z - 0.07], [L, 0.69, z - 0.07], [L, 0.63, -3.6], [-L, 0.63, -3.6])
}
/** Painted with half circles, a fence of yellow and black panels on top: Pragathi Nagar Road (Mapillary 2345402135869699, 887855084264616 and 962957103264155, 12 April 2026). Wall and fence read against scooters; which colour follows which is not copied. */
const PAINT = [[0x8e3b4e, 0xc9743a], [0x3f78ad, 0x7fa9c9], [0x4f9457, 0xa9bb58], [0x6d4c86, 0xb48bb0], [0xc98d2e, 0xb5483a], [0x3d8a92, 0xd9c27a]] as const
const mural = (k: Kit, lv: number) => {
  const T = 0.72, f = 0.076, half = (x: number, y: number, r: number, up: number, col: number, z: number) => { const n = lv ? 4 : 9; k.c(col, 0.9, 0, lv ? {} : { tex: G.plaster }); for (let i = 0; i < n; i += 1) { const a = i / n * 3.1416, b = (i + 1) / n * 3.1416, A: [number, number, number] = [x + Math.cos(a) * r, y + up * Math.sin(a) * r, z], B: [number, number, number] = [x + Math.cos(b) * r, y + up * Math.sin(b) * r, z], C: [number, number, number] = [x, y, z]; if (up > 0) k.quad(C, A, B, C); else k.quad(C, B, A, C) } }
  k.c(0xb9a9b4, 0.92, 0, lv ? {} : { tex: G.plaster }).box(0, -0.25, 0, 2 * L, 0.25 + T, 0.15, 'btew'); k.c(0xa39d92, 0.93, 0, lv ? {} : { tex: G.concrete }).box(0, T, -0.05, 2 * L, 0.09, 0.32, 'bew')
  for (let i = 0; i < 6; i++) { const [a, b] = PAINT[i], x = -L + 0.4 + i * 0.8; half(x, 0.03, 0.38, 1, a, f); half(x, 0.03, 0.21, 1, b, f + 0.004); if (!lv) half(x + 0.4 > L - 0.3 ? L - 0.27 : x + 0.4, T - 0.01, 0.25, -1, PAINT[(i + 3) % 6][0], f + 0.002) }
  const y = T + 0.09, z = -0.09; for (let p = 0; p < 2; p++) { const x = -L + p * L; k.c(p ? 0x2a2b2d : 0xd8961f, 0.55, 0.2); for (const h of [0.2, 0.92]) k.box(x + L / 2, y + h, z, L - 0.05, 0.045, 0.03, 'ew'); const n = lv ? 9 : 17; for (let i = 0; i < n; i++) k.box(x + 0.1 + i * (L - 0.2) / (n - 1), y + 0.07, z + 0.022, lv ? 0.08 : 0.048, 1.1, 0.012, 'b') }
  if (!lv) { k.c(0x33353a, 0.5, 0.4); for (const x of [-L + 0.03, 0.01]) k.box(x, y, z, 0.05, 1.16, 0.05, 'b') } earth(k, 0.7, 2.7)
}
/** Bare grey concrete as high as a table, with a flat top: the north of Pragathi Nagar Road (Mapillary 947826101543678 and 1478650990331307, 12 April 2026). */
const high = (k: Kit, lv: number) => { k.c(0x8e8980, 0.93, 0, lv ? {} : { tex: G.worn }).box(0, -0.25, 0, 2 * L, 1.02, 0.18, 'btew'); k.c(0xa8a297, 0.92, 0, lv ? {} : { tex: G.concrete }).box(0, 0.77, -0.04, 2 * L, 0.08, 0.3, 'bew'); if (!lv) { k.c(0x5d5952, 1); for (const x of [-1.2, 1.2]) k.box(x, 0, 0.086, 0.02, 0.77, 0.012, 'bt') } earth(k, 0.74, 2.1) }
/** Squared stone in lime mortar, a coping and a foot course painted yellow and black: Balkampet Road (Mapillary 525765501803339, 934630994058556 of February 2021). */
const masonry = (k: Kit, lv: number) => {
  k.c(0x9a8f86, 0.95, 0, lv ? {} : { tex: G.granite }).box(0, -0.25, 0, 2 * L, 1.17, 0.2, 'btew')
  if (!lv) for (let r = 0; r < 3; r++) { const y = 0.15 + r * 0.26, z = 0.104, j = 0.012; k.c(0xb9b0a4, 1).quad([-L, y, z], [L, y, z], [L, y + j, z], [-L, y + j, z]); for (let i = 0; i < 12; i++) { const x = -L + 0.1 + (r % 2) * 0.2 + i * 0.4 + ((i * 7 + r * 5) % 4) * 0.02; k.quad([x, y, z], [x + j, y, z], [x + j, y + 0.26, z], [x, y + 0.26, z]) } }
  for (let i = 0; i < 12; i++) { const c = i % 2 ? 0x26272a : 0xe0a520, x = -L + 0.2 + i * 0.4; k.c(c, 0.8, 0, lv ? {} : { tex: G.worn }).box(x, 0.92, 0.01, 0.4, 0.12, 0.26, 'bew'); if (!lv) k.c(c, 0.85, 0, { tex: G.worn }).box(x, -0.05, 0.02, 0.4, 0.2, 0.22, 'bewn') } earth(k, 0.92, 1.1)
}
const two = (f: (k: Kit, lv: number) => void): Shape => ({ near: k => f(k, 0), mid: k => f(k, 1) })
export const divider: Record<string, Shape> = { planter_yb: two(striped), planter_black: two(black), planter_grey: two(low), planter_bars: two(bars), planter_stone: two(stone), planter_mural: two(mural), planter_high: two(high), planter_stone_yb: two(masonry) }
const wall = (h: number) => ({ solid: [[-L, 0, L, 0, h]], range: [38, 420, 421] as const, slope: 2 * L })
meta({ planter_yb: wall(0.86), planter_black: wall(0.9), planter_bars: wall(0.75), planter_stone: { ...wall(0.79), solid: [[-L, -0.38, L, -0.38, 0.79]] }, planter_grey: { ...wall(0.5), tints: [0xb0aba0, 0xa7a297, 0xb8b2a5] }, planter_mural: wall(1.95), planter_high: wall(0.85), planter_stone_yb: wall(1.04) })
