import type { Landmark } from '../index.ts'
import type { Mesher } from '../../core/mesh.ts'
import type { K } from '../../towers/facade.ts'
import { TEX } from '../../core/texindex.ts'
import { words } from '../../build/letters.ts'
import { bush } from '../../towers/green.ts'
import { frame } from '../../areas/miyapur/geometry.ts'
import { word } from '../metro-stations/boards.ts'
import W from './words.json' with { type: 'json' }
/**
 * Gate of the flats Tulasi Vanam on Gajularamaram Road. Frame: x along the road (south-east), y up, +z towards the road, 0 in the middle of the way in.
 * Seen on two Mapillary photos of 11 October 2025 (843959908196819, 1880564456203475, CC BY-SA 4.0, looked at only) from 32 to 42 m: a wall of dark slate with an upright slot, a deep grey beam from it over the way in
 * with the name in Telugu, which turns back beside the way out, a guard room of green glass under a thick white slab, a shelter with a hipped sheet roof and a white cabin before the wall. Measures and guesses: docs/research/landmarks/tulasi-vanam-gate.json
 */
const AT: [number, number] = [2738, -7021.6], TURN = 66.4, { world, align } = frame(AT, TURN)
const plain = (col: number, rough = 0.7) => ({ tex: TEX.plaster_clean, col, rough, age: 0.3 }), SLATE = { tex: TEX.granite_clad, col: 0x1f2226, rough: 0.7, age: 0.3 }, GREY = { tex: TEX.acp_panel, col: 0x33363c, rough: 0.55, age: 0.25 }, WHITE = 0xdcdbd6
const UNDER = 6.1, TOP = 8, L = -9.2, R = -2.6, END = 7.4, F = 0.7, B = -0.7, ROOF = [3.9, 4.65] as const
function frameOf(m: Mesher, fine: boolean) {
  const SL = -4.5, SR = -3.7; m.look(SLATE); if (!fine) m.box((L + R) / 2, -0.8, 0, R - L, TOP + 0.8, F - B, 'b')
  else { m.box((L + SL) / 2, -0.8, 0, SL - L, TOP + 0.8, F - B, 'b'); m.box((SR + R) / 2, -0.8, 0, R - SR, UNDER + 0.8, F - B, 'bt'); m.box((SL + R) / 2, UNDER, 0, R - SL, TOP - UNDER, F - B, 'w') }
  m.look(GREY); m.box((R + END) / 2, UNDER, F - 0.55, END - R, TOP - UNDER, 1.2, 'w'); m.box(END - 0.55, UNDER, -1.35, 1.1, TOP - UNDER, 2.6, 's')
  m.look(SLATE); m.box(END - 0.5, -0.8, -4.6, 0.9, TOP + 0.8, 3.9, 'b')
}
function name(m: Mesher) {
  m.look({ col: 0xeceae4, rough: 0.45, age: 0.15 }); const z = F + 0.05
  word(m, W.small, -1.75, UNDER + 1.08, z, 0.62, 0.1, 'front'); word(m, W.big, 0.2, UNDER + 0.5, z, 1.24, 0.1, 'front')
  m.look({ col: 0xb9b8b3, rough: 0.6 }); word(m, W.small, -1.75, UNDER + 1.08, z, 0.62, 0.1, 'sides'); word(m, W.big, 0.2, UNDER + 0.5, z, 1.24, 0.1, 'sides')
  m.look({ col: 0xe4e4e0, rough: 0.5 }); words(m, 'IN', -3.4, 2, F + 0.02, 0.36, { d: 0.02, w: 0.16 })
  // the builder's house mark with its lines of dark letters
  m.look({ col: 0x17191b, rough: 0.4 }); m.box(-7.1, 4.3, F + 0.02, 0.5, 0.95, 0.04, 'n'); m.look({ col: 0x9b3d42, rough: 0.5 }); m.box(-6.9, 4.75, F + 0.05, 0.42, 0.3, 0.04, 'n'); m.look({ col: 0xb7bcbe, rough: 0.5 }); m.box(-6.95, 4.3, F + 0.05, 0.36, 0.42, 0.04, 'n')
  m.look({ col: 0x17191b, rough: 0.4 }); words(m, 'BHAVYA', -7, 3.72, F + 0.02, 0.3, { d: 0.03, mid: true, w: 0.16 }); words(m, 'CONSTRUCTIONS', -7, 3.25, F + 0.02, 0.3, { d: 0.03, mid: true, w: 0.16 })
}
/** Guard room: rendered plinth, green glass on two sides, white slab; a dark post on it carries the beam's corner. */
function room(m: Mesher, fine: boolean) {
  const a = 2.75, b = 7.25, x = (a + b) / 2, w = b - a, z0 = -1.6, z1 = 2.9, z = (z0 + z1) / 2, d = z1 - z0
  m.look(plain(0xb7a277)); m.box(x, -0.8, z, w - 0.3, 2.2, d - 0.3, 'bt'); m.look(plain(WHITE)); m.box(x, 1.4, z, w, 0.12, d, ''); m.box(x, ROOF[0], z + 0.1, w + 0.7, ROOF[1] - ROOF[0], d + 0.8, '')
  m.look({ col: 0x2f6a62, rough: 0.12, metal: 0.35, age: 0.15 }); m.box(x, 1.52, z, w - 0.16, ROOF[0] - 1.52, d - 0.16, 'bt'); m.look({ col: 0x2a2724, rough: 0.6 }); m.bar([END - 0.5, ROOF[1], F - 0.35], [END - 0.5, UNDER, F - 0.35], 0.09, 0.09, 6)
  if (!fine) return; m.look({ col: 0x9fc0b6, rough: 0.4, metal: 0.5 })
  for (const y of [2.1, 3.35]) m.box(x, y, z, w - 0.1, 0.05, d - 0.1, 'tb'); for (const t of [0, 0.2, 0.62, 1]) { m.box(a + 0.08 + t * (w - 0.16), 1.52, z1 - 0.06, 0.05, 2.38, 0.05, 'nbt'); m.box(b - 0.06, 1.52, z0 + 0.08 + t * (d - 0.16), 0.05, 2.38, 0.05, 'wbt') }
}
/** Shelter where riders wait, on eight white posts, and the cabin beside it. */
function shelter(m: Mesher, fine: boolean) {
  const a = -13.4, b = -6.6, z0 = 2.2, z1 = 6.4, y = 2.95, r = 3.95, i = 1.9, zm = (z0 + z1) / 2, sheet = { tex: TEX.corrugated, col: 0x7d8896, rough: 0.5, metal: 0.25, age: 0.35 }
  m.look(sheet); const P = (x: number, h: number, z: number): [number, number, number] => [x, h, z], A = P(a + i, r, zm), C = P(b - i, r, zm), q = [P(a, y, z0), P(b, y, z0), P(b, y, z1), P(a, y, z1)] as const
  m.quad(q[3], q[2], C, A); m.quad(q[1], q[0], A, C); m.quad(q[2], q[1], C, C); m.quad(q[0], q[3], A, A)
  m.look({ col: 0x5b6570, rough: 0.6, metal: 0.2 }); for (const z of [z0, z1]) m.box((a + b) / 2, y - 0.16, z, b - a, 0.2, 0.08, ''); for (const x of [a, b]) m.box(x, y - 0.16, zm, 0.08, 0.2, z1 - z0, '')
  if (fine) { m.look({ col: 0xc9ced1, rough: 0.5, metal: 0.2 }); for (const z of [z0 + 0.25, z1 - 0.25]) for (let k = 0; k < 4; k++) m.box(a + 0.3 + k * (b - a - 0.6) / 3, -0.5, z, 0.12, y + 0.4, 0.12, 'bt') }
  m.look({ tex: TEX.corrugated, col: 0xd9dcda, rough: 0.55, age: 0.35 }); m.box(-4.7, 0.05, 2.7, 2.5, 2.5, 1.9, 'b'); if (!fine) return
  m.look({ col: 0x2c3f7a, rough: 0.6 }); m.box(-4.7, 0.05, 2.7, 2.53, 0.62, 1.93, 'bt'); m.look({ col: 0x23282c, rough: 0.25, metal: 0.3 }); m.box(-4.4, 1.15, 3.66, 1.1, 0.85, 0.04, 'n'); m.box(-3.44, 1.15, 2.8, 0.04, 0.85, 0.9, 'w'); m.box(-5.96, 1.15, 2.8, 0.04, 0.85, 0.9, 'e')
}
/** Barred leaf that stands open, the booms, the bed before the guard room with its bush, the lamp pole with red bands. */
function dress(m: Mesher) {
  m.look({ col: 0xdfe0de, rough: 0.5, metal: 0.2 }); for (const y of [0.15, 2.05]) m.box(-2.35, y, 2.6, 0.06, 0.07, 3.4, ''); for (let i = 0; i <= 18; i++) m.box(-2.35, 0.15, 0.92 + i * 0.187, 0.035, 1.95, 0.05, 'bt')
  const boom = (x: number, z: number, up: number, turn: number, n: number) => { m.look({ col: 0xc8622e, rough: 0.5 }); m.box(x, -0.2, z, 0.32, 1.15, 0.32, 'b'); m.push().move(x, 0.95, z).turn(turn).roll(up); for (let i = 0; i < n; i++) { m.look({ col: i % 2 ? 0xe8e6e0 : 0xb8322b, rough: 0.5 }); m.box(0.25 + i * 0.4, 0, 0, 0.4, 0.09, 0.05, '') } m.pop() }
  boom(-2.55, 4.6, 78, 0, 10); boom(2.55, 0.4, 62, 180, 10)
  m.look({ tex: TEX.concrete, col: 0x8d8b85, rough: 0.8, age: 0.5 }); const bed: [number, number][] = [[2.7, 3], [7.2, 3], [7.2, 4.6], [6, 5.9], [3.6, 5.9], [2.7, 5]]; m.prism(bed, -0.4, 0.34); m.look({ tex: TEX.lawn, col: 0x5e6b3c, rough: 0.95 }); m.prism(bed.map(([x, z]): [number, number] => [4.95 + (x - 4.95) * 0.92, 4.4 + (z - 4.4) * 0.88]), 0.2, 0.42)
  const k = { m, tex: TEX, lv: 1 } as unknown as K, small = 0x5d7440; m.look({ col: 0x6a5a48, rough: 0.9 }); m.bar([3.9, 0.3, 4.6], [3.9, 1.2, 4.6], 0.06, 0.05, 6); bush(k, 3.9, 0.75, 4.6, 1.25, 1.75, 3, 0x4f6a3a, { n: 9, rows: 5 }); for (const [x, z, r, h] of [[5.2, 5.1, 0.42, 0.6], [6, 4.7, 0.5, 0.7], [6.6, 3.8, 0.45, 0.65], [5.4, 3.7, 0.4, 0.5]]) bush(k, x, 0.36, z, r, h, x * 3, small)
  const X = 3.05, Z = 5.2; m.look({ col: 0xdad9d4, rough: 0.6 }); m.bar([X, 0.2, Z], [X, 5.6, Z], 0.07, 0.055, 8); m.look({ col: 0x9c4a40, rough: 0.6 }); for (let i = 0; i < 14; i++) m.bar([X, 3 + i * 0.18, Z], [X, 3.07 + i * 0.18, Z], 0.075, 0.072, 8)
  m.look({ col: 0x6d6f70, rough: 0.5, metal: 0.3 }); m.box(X, 5.55, Z, 0.9, 0.06, 0.06, ''); for (const s of [-1, 1]) m.box(X + s * 0.42, 5.5, Z + 0.12, 0.34, 0.24, 0.12, '')
}
/** The compound wall that goes on along the road beside the shelter. */
function wall(m: Mesher) { m.look({ tex: TEX.plaster_old, col: 0xa89c86, rough: 0.85, age: 0.6 }); m.box(-16.6, -0.8, 0.2, 14.8, 2.8, 0.24, 'b'); m.look(plain(0x8d857a)); m.box(-16.6, 2, 0.2, 14.8, 0.1, 0.34, '') }
const landmark: Landmark = {
  id: 'tulasi-vanam-gate', name: 'Gate of Tulasi Vanam', at: AT, r: 25, reach: 240,
  far: align(m => { frameOf(m, false); room(m, false); shelter(m, false); wall(m) }), near: align(m => frameOf(m, true)), parts: [align(name), align(m => room(m, true)), align(m => shelter(m, true)), align(dress), align(wall)],
  solids(s, _, y) {
    const box = (a: number, b: number, z0: number, z1: number, h: number) => { const c: [number, number][] = [[a, z0], [b, z0], [b, z1], [a, z1]]; c.forEach((p, i) => s.addWall(...world(p), ...world(c[(i + 1) % 4]), y - 1, y + h)) }
    box(L, R, B, F, UNDER); box(2.75, 7.25, -1.6, 2.9, 4); box(END - 0.95, END - 0.05, -6.5, -2.7, UNDER); box(-5.95, -3.45, 1.75, 3.65, 2.5); box(-24, L, 0.1, 0.3, 2); s.addWall(...world([-2.35, 0.9]), ...world([-2.35, 4.3]), y - 1, y + 2)
    for (const z of [2.45, 6.15]) for (let k = 0; k < 4; k++) s.addCircle(...world([-13.1 + k * 6.2 / 3, z]), 0.1, y - 1, y + 2.8); s.addCircle(...world([3.05, 5.2]), 0.12, y - 1, y + 5)
  },
}
export default landmark
