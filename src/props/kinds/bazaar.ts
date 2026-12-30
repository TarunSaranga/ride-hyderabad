// What stands on the bare earth beside a main road, as street photos of Manikonda show it (Mapillary, June 2020; docs/research/street/street-kit.md, section 16): huts of bamboo and blue tarpaulin
// with vegetables in front, push carts with and without a cloth on four sticks, walls of blue sheet iron round building sites and of cement blocks round empty plots. Sizes are read against people and cars in the photos, good to about 15 %.
import type { Kit, Shape } from '../kit'
import { SLOT } from '../kit'
import { meta } from '../meta'
import { bulb, COL, G, mound } from './parts'
import { cart } from './stalls'
const BAMBOO = 0xa98f5c, VEG = [0xb5301f, 0x7d3a52, 0xb08a55, 0x54803a, 0xd9782a, 0x47264f, 0xd8c23a, 0x6f9a3c]
/** Heaps of vegetables or fruit side by side, each in its own colour; near by, single ones lie on top. */
const heaps = (k: Kit, lv: number, x0: number, y: number, z: number, n: number, r: number, from: number, h = 0.2) => {
  for (let i = 0; i < n; i++) {
    const x = x0 + i * r * 2.06, col = VEG[(from + i * 3) % VEG.length]; k.c(col, 0.75, 0, { tex: G.clutter }); if (lv) { k.box(x, y, z, r * 1.6, h * 0.8, r * 1.6, 'b'); continue }
    mound(k, x, z, r, h, 10, i + from, 3, y - 0.01); k.c(col, 0.5); for (let j = 0; j < 7; j++) { const a = j * 2.4, q = 0.25 + (j % 3) * 0.24; k.ball(x + Math.cos(a) * r * q, y + h * (1 - q * q) * 0.98, z + Math.sin(a) * r * q, r * 0.17, r * 0.15, r * 0.17, 5, 2) }
  }
}
/** Plastic crate; `full`: colour of what is in it. */
const crate = (k: Kit, lv: number, x: number, y: number, z: number, col: number, full = 0) => { k.c(col, 0.55, 0, lv ? {} : { tex: G.worn }).box(x, y, z, 0.52, 0.28, 0.36, full ? 'bt' : 'b'); if (full) k.c(full, 0.7, 0, { tex: G.clutter }).box(x, y + 0.2, z, 0.48, 0.11, 0.32, 'b') }
const pole = (k: Kit, lv: number, x: number, z: number, h: number, dx = 0) => k.c(BAMBOO, 0.85, 0, { tex: G.wood }).bar([x, -0.25, z], [x + dx, h, z], 0.034, 0.027, lv ? 3 : 6)
/** Tarpaulin over poles, front edge first: slack in the middle, loose at the rim. */
const tarp = (k: Kit, lv: number, w: number, z0: number, y0: number, z1: number, y1: number, sag: number) => {
  k.c(0xffffff, 0.55, 0, { tex: G.cloth, bump: 0.35 }); k.cloth([-w, y0, z0], [w, y0 + 0.06, z0], [w - 0.05, y1 + 0.04, z1], [-w + 0.04, y1, z1], lv ? 1 : 7, lv ? 1 : 5, (u, v) => 0.15 + 0.7 * Math.min(1, 5 * Math.abs(u - 0.5) * Math.abs(v - 0.5)), SLOT.CLOTH_TINT, [0, 0, 3, 2.4], lv ? 0 : sag)
  k.cloth([-w, y0 - 0.3, z0 + 0.05], [w, y0 - 0.2, z0 + 0.05], [w, y0 + 0.06, z0], [-w, y0, z0], lv ? 1 : 9, 1, (_u, v) => (1 - v) * 0.8, SLOT.CLOTH_TINT, [0, 0, 3, 0.3])
}
/** Hut 3 m wide and 2.6 m deep: seven poles, a blue tarpaulin over them and down the back and one side. */
const hut = (k: Kit, lv: number, open: boolean) => {
  const w = 1.5, f = 1.0, b = -1.55; for (const [x, z, h, d] of [[-w, f, 2.2, 0.06], [w, f, 2.26, -0.05], [-w, b, 1.8, 0.04], [w, b, 1.84, 0], [0, f, 2.18, 0.03]]) pole(k, lv, x, z, h, d); if (!lv) { k.c(BAMBOO, 0.85, 0, { tex: G.wood }).bar([-w - 0.2, 2.13, f], [w + 0.2, 2.19, f], 0.03, 0.026, 6).bar([-w - 0.2, 1.76, b], [w + 0.2, 1.8, b], 0.03, 0.026, 6); k.bar([-w, 2.1, f], [-w, 1.72, b], 0.026, 0.026, 5).bar([w, 2.14, f], [w, 1.76, b], 0.026, 0.026, 5) }
  tarp(k, lv, w + 0.28, f + 0.42, 2.16, b - 0.2, 1.8, 0.1); k.c(0xffffff, 0.6, 0, { tex: G.cloth, bump: 0.35 })
  k.cloth([-w, 0.02, b - 0.02], [w, 0.02, b - 0.02], [w, 1.8, b - 0.02], [-w, 1.76, b - 0.02], lv ? 1 : 6, lv ? 1 : 3, (_u, v) => (1 - v) * 0.3, SLOT.CLOTH_TINT, [0, 0, 3, 1.8]).cloth([-w - 0.02, 0.05, b], [-w - 0.02, 0.05, f - 0.3], [-w - 0.02, 2.05, f - 0.3], [-w - 0.02, 1.76, b], lv ? 1 : 5, lv ? 1 : 3, (_u, v) => (1 - v) * 0.3, SLOT.CLOTH_TINT, [0, 0, 2.2, 1.9])
  if (!open) { k.cloth([-w, 0.04, f + 0.06], [w, 0.04, f + 0.06], [w, 2.14, f + 0.04], [-w, 2.1, f + 0.04], lv ? 1 : 6, lv ? 1 : 4, (_u, v) => (1 - v) * 0.5, SLOT.CLOTH_TINT, [0, 0, 3, 2.1]); return }
  k.c(0x7a6040, 0.85, 0, { tex: G.wood }).box(0, 0.66, 0.55, 2.8, 0.05, 0.85, ''); if (!lv) for (const x of [-1.2, 0, 1.2]) for (const z of [0.25, 0.85]) k.box(x, -0.05, z, 0.07, 0.72, 0.07); k.c(0x9a8f7a, 0.95, 0, { tex: G.cloth, bump: 0.35 }).box(0, 0.1, 0.96, 2.76, 0.56, 0.02, 'b')
  heaps(k, lv, -1.12, 0.71, 0.72, 5, 0.19, 0); heaps(k, lv, -0.9, 0.71, 0.34, 3, 0.18, 4, 0.16); crate(k, lv, 1.05, 0.71, 0.62, 0xb02a24, 0xb5301f); crate(k, lv, 1.05, 0, 1.3, 0x2a5fa8, 0x54803a); crate(k, lv, 0.42, 0, 1.28, 0xb02a24, 0xd9782a); crate(k, lv, 0.96, 0, -1.1, 0x2f7d4a); crate(k, lv, 0.98, 0.29, -1.12, 0x2a5fa8)
  if (lv) return; crate(k, lv, -1.02, 0, -1.15, 0xb02a24); for (const [x, c] of [[-0.35, 0xb9a67e], [0.1, 0xa98f5f]]) k.c(c, 0.95, 0, { tex: G.cloth, bump: 0.35 }).lathe(x, 0, -1.12, [[0.19, 0], [0.23, 0.2], [0.2, 0.5], [0.08, 0.6], [0.11, 0.66]], 8)
  k.c(0x2a6ab0, 0.4, 0.3).box(0.42, 0.71, 0.34, 0.26, 0.11, 0.22, ''); k.c(0xcdd0d2, 0.28, 0.9).lathe(0.42, 0.82, 0.34, [[0.03, 0], [0.13, 0.02], [0.15, 0.05], [0, 0.025]], 10); bulb(k, 0.1, 1.72, 0.5)
}
/** Push cart of a vegetable or fruit seller, open to the sky or under a cloth on four sticks. */
const thela = (k: Kit, lv: number, roof: boolean) => {
  const w = 2.05, d = 1.12, h = 0.86; cart(k, lv, w, d, h, 0.1, false); k.c(0x8f9a6a, 0.95, 0, { tex: G.cloth, bump: 0.35 }).box(0, h + 0.012, 0, w, 0.012, d, '')
  heaps(k, lv, -0.82, h + 0.02, 0.3, 5, 0.19, roof ? 6 : 1, roof ? 0.24 : 0.18); heaps(k, lv, -0.8, h + 0.02, -0.24, roof ? 2 : 4, 0.2, roof ? 4 : 3, 0.2); crate(k, lv, 0.76, h + 0.02, -0.28, 0x2a5fa8, roof ? 0xd8a22a : 0x54803a); if (roof) crate(k, lv, 0.16, h + 0.02, -0.28, 0xb02a24, 0xd8a22a)
  if (!lv) { k.c(0x2a6ab0, 0.4, 0.3).box(0.32, h + 0.02, roof ? 0.05 : -0.05, 0.24, 0.1, 0.2, ''); k.c(0xcdd0d2, 0.28, 0.9).lathe(0.32, h + 0.12, roof ? 0.05 : -0.05, [[0.03, 0], [0.12, 0.02], [0.14, 0.05], [0, 0.025]], 10) }
  if (roof) { for (const [x, z, y, q] of [[-0.98, 0.5, 2.12, -0.05], [0.98, 0.5, 2.2, 0.07], [-0.98, -0.5, 1.92, 0], [0.98, -0.5, 1.98, 0.04]]) k.c(BAMBOO, 0.85, 0, { tex: G.wood }).bar([x, h - 0.3, z], [x + q, y, z], 0.022, 0.018, lv ? 3 : 5); tarp(k, lv, 1.24, 0.86, 2.1, -0.74, 1.94, 0.08) }
}
/** Sheet iron on pipes, 4.8 m long and 2.4 m high, the folds 20 cm apart, the sheets not quite level; the road is on +z. */
const sheet = (k: Kit, lv: number) => {
  const L = 2.4, H = 2.4, q = 0.05, top = [0, 0.06, -0.05, 0.03, -0.02, 0.08]; k.slot = SLOT.TINT; k.c(0xffffff, 0.45, 0.35, { tex: G.worn })
  if (lv) k.quad([-L, -0.5, 0], [L, -0.5, 0], [L, H, 0], [-L, H, 0]); else for (let i = 0; i < 24; i++) { const x = -L + i * 0.2, h = H + top[i >> 2]; k.quad([x, -0.5, 0], [x + 0.1, -0.5, q], [x + 0.1, h, q], [x, h, 0]).quad([x + 0.1, -0.5, q], [x + 0.2, -0.5, 0], [x + 0.2, h, 0], [x + 0.1, h, q]) }
  k.quad([L, -0.5, -0.002], [-L, -0.5, -0.002], [-L, H, -0.002], [L, H, -0.002]); k.slot = 0; if (lv) return; k.c(COL.rust, 0.8, 0.2); for (const y of [0.5, 1.9]) k.box(0, y, -0.05, 2 * L, 0.05, 0.05, 'ew'); for (const x of [-1.6, 1.6]) k.box(x, -0.5, -0.1, 0.06, H + 0.45, 0.06, 'b').bar([x, 1.7, -0.12], [x, -0.1, -1.1], 0.024, 0.024, 4)
}
/** Wall of cement blocks round an empty plot, 4.8 m long and 1.7 m high, a pier at one end; some are painted. */
const plot = (k: Kit, lv: number) => {
  k.slot = SLOT.TINT; k.c(0xffffff, 0.95, 0, lv ? {} : { tex: G.brick }).box(0, -0.6, 0, 4.8, 2.3, 0.15, lv ? 'btew' : 'bew'); if (!lv) k.box(-2.25, -0.6, 0, 0.3, 2.42, 0.3, 'b'); k.slot = 0
}
/** Boards of the builder on top of the sheets, 4.7 x 2.3 m. */
const board = (k: Kit, lv: number) => { k.anySign(0, 2.2, 0.12, 4.7, 2.3, { rough: 0.5 }); k.c(0x5a5f62, 0.6, 0.4).box(0, 2.17, 0.06, 4.76, 2.36, 0.08, 'bs'); if (!lv) for (const x of [-1.9, 0, 1.9]) k.bar([x, -0.2, -0.16], [x, 4.4, -0.02], 0.035, 0.035, 5).bar([x, -0.1, -1.5], [x, 3.4, -0.05], 0.025, 0.025, 4) }
const two = (f: (k: Kit, lv: number) => void): Shape => ({ near: k => f(k, 0), mid: k => f(k, 1) })
export const bazaar: Record<string, Shape> = { tarp_hut: two((k, lv) => hut(k, lv, true)), tarp_shut: two((k, lv) => hut(k, lv, false)), veg_cart: two((k, lv) => thela(k, lv, false)), tarp_cart: two((k, lv) => thela(k, lv, true)), wall_sheet: two(sheet), wall_plot: two(plot), sheet_board: two(board) }
const lamp = { h: 1.8, p: 0.5, c: [1, 0.8, 0.52] as const }, box = [[-1.02, 0.56, 1.02, 0.56, 1.2], [1.02, 0.56, 1.02, -0.56, 1.2], [1.02, -0.56, -1.02, -0.56, 1.2], [-1.02, -0.56, -1.02, 0.56, 1.2]] as const
// Of 14 tarpaulins over huts in the photos 11 are blue; over carts they are orange, blue or green.
const BLUE = [0x1f5096, 0x2a5c94, 0x1b4888, 0x2456a0], TARPS = [...BLUE, ...BLUE, 0xb0582a, 0x3a6a44], solid = [[-1.5, 1.0, 1.5, 1.0, 1.4], [1.5, 1.0, 1.5, 0.15, 2], [1.5, -1.55, -1.5, -1.55, 1.8], [-1.5, -1.55, -1.5, 1.0, 1.9]] as const
meta({
  tarp_hut: { solid, range: [26, 200, 201], hours: [6, 22], tints: TARPS, lamp, spill: [['orange', 7], ['apple', 7], ['basket', 1]] }, tarp_shut: { solid, range: [26, 200, 201], tints: TARPS },
  veg_cart: { solid: box, range: [24, 150, 151], hours: [6.5, 21], gone: true, spill: [['apple', 7], ['orange', 5]] }, tarp_cart: { solid: box, range: [24, 170, 171], hours: [8, 21.5], tints: [0xb84a28, 0xc05c2c, 0x1f5096, 0x3a6a44], lamp, spill: [['orange', 9], ['basket', 1]] },
  wall_sheet: { solid: [[-2.4, 0, 2.4, 0, 2.4]], range: [34, 460, 461], tints: [0x24588e, 0x2b6196, 0x1f4f84, 0x33689a, 0x24588e, 0x2b6196, 0x7f8b92, 0x1f6f78] }, // of ten seen, eight are blue, one is bare, one sea green
  wall_plot: { solid: [[-2.4, 0, 2.4, 0, 1.7]], range: [40, 400, 401], tints: [0x9a958c, 0x8d8a84, 0xa79f90, 0xb9a98c, 0xc2b69c] }, sheet_board: { range: [40, 400, 401], pics: Array.from({ length: 12 }, (_, i) => 'ad' + i) },
})
