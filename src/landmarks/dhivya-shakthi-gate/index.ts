import type { Landmark } from '../index.ts'
import type { Mesher } from '../../core/mesh.ts'
import { TEX } from '../../core/texindex.ts'
import { words } from '../../build/letters.ts'
import { frame } from '../../areas/miyapur/geometry.ts'
/**
 * Gate of the flats Dhivya @ Shakthi in Mayuri Nagar. Frame: x along the road (north-east), y up, +z towards the road, 0 in the middle of the way in.
 * One photograph of 19 July 2026 (Mapillary 1643726766722690, CC BY-SA 4.0, looked at only), taken 9 to 27 m from it: a pergola of white beams with maroon slats on dark stone posts and blue slanted ones, letters DHIVYA @ SHAKTHI
 * standing on the front beam, a guard room of rough yellow stone with a white roof below it, a boom, grey wall. Sizes from the picture with the eye at 1.6 m and the road's edge from the map: +-0.7 m along, +-0.4 m in height.
 * guess: the depth from front to back, the back of the guard room.
 */
const { world, align } = frame([-1626.1, -8373.8], 322)
const plain = (col: number, rough = 0.7) => ({ tex: TEX.plaster_clean, col, rough, age: 0.3 }), WHITE = 0xe4e2dc, BLUE = 0x2f6db0, MAROON = 0x7d3a36, STONE = { tex: TEX.granite_clad, col: 0x4a4246, rough: 0.5, age: 0.2 }
const A = -12, B = 4.5, UNDER = 5.3, TOP = 5.75, D = 1.7, ROOM = [-11.6, -3.4] as const
const POSTS: readonly number[] = [-11.4, -8.6, -4.6, -3.6]
function roof(m: Mesher, fine: boolean) {
  m.look(plain(WHITE)); for (const z of [-D, D]) m.box((A + B) / 2, UNDER, z, B - A, TOP - UNDER, 0.3, ''); for (const x of [A + 0.15, B - 0.15]) m.box(x, UNDER, 0, 0.3, TOP - UNDER, 2 * D - 0.3, 'ns')
  m.look(plain(MAROON)); if (fine) for (let x = A + 0.7; x < B - 0.4; x += 0.62) m.box(x, UNDER + 0.1, 0, 0.1, 0.24, 2 * D - 0.3, 'ns'); else m.box((A + B) / 2, UNDER + 0.15, 0, B - A - 0.6, 0.12, 2 * D - 0.3, 'nsew')
}
function posts(m: Mesher) {
  m.look(STONE); for (const x of POSTS) for (const z of [-D, D]) m.box(x, -0.5, z, 0.55, UNDER + 0.5, 0.5, 'bt'); m.look(plain(BLUE, 0.5))
  for (const z of [-D, D]) for (const s of [-1, 1]) { const x = -6.6, q = (y: number): [number, number] => [x + s * (0.28 + (y - 3.2) * 0.42), y], [a, b] = [q(3.2), q(UNDER)], w = 0.24; for (const f of [1, -1]) { const k = z + f * 0.2; const p: [number, number, number][] = [[a[0] - w, a[1], k], [a[0] + w, a[1], k], [b[0] + w, b[1], k], [b[0] - w, b[1], k]]; m.quad(...(f > 0 ? p : [p[1], p[0], p[3], p[2]]) as [typeof p[0], typeof p[0], typeof p[0], typeof p[0]]) } for (const e of [-1, 1]) { const p: [number, number, number][] = [[a[0] + e * w, a[1], z + 0.2], [a[0] + e * w, a[1], z - 0.2], [b[0] + e * w, b[1], z - 0.2], [b[0] + e * w, b[1], z + 0.2]]; m.quad(...(e > 0 ? p : [p[1], p[0], p[3], p[2]]) as [typeof p[0], typeof p[0], typeof p[0], typeof p[0]]) } }
  m.look(plain(BLUE, 0.5)); for (const z of [-D, D]) m.box(B - 0.3, -0.5, z, 0.5, UNDER + 0.5, 0.45, 'bt')
}
function room(m: Mesher) {
  const [a, b] = ROOM, x = (a + b) / 2, w = b - a; m.look({ tex: TEX.stone_rubble, col: 0xcdb482, rough: 0.85, age: 0.3 }); m.box(x, -0.6, -0.1, w - 0.7, 3.3, 2.5, 'bt'); m.look(plain(0x3a3a3c)); m.box(x, -0.3, -0.1, w - 0.66, 0.5, 2.54, 'bt'); m.look(plain(WHITE)); m.box(x, 2.7, 0.15, w + 0.3, 0.32, 3.7, ''); for (let i = 0; i < 6; i++) m.box(a + 0.6 + i * (w - 1.2) / 5, 2.45, 1.5, 0.16, 0.26, 0.9, 't')
  m.look({ col: 0x2b3236, rough: 0.2, metal: 0.3 }); m.box(b - 2, 0.95, 1.16, 1.3, 1.15, 0.05, 'n'); m.look(plain(WHITE)); for (const [x0, y, w0, h] of [[b - 2, 0.87, 1.5, 0.09], [b - 2, 2.1, 1.5, 0.09], [b - 2.7, 0.9, 0.09, 1.25], [b - 1.3, 0.9, 0.09, 1.25]]) m.box(x0, y, 1.18, w0, h, 0.08, 'n')
  m.look(plain(0xb8b6b0)); m.box(17, -0.6, 0.2, 22, 2.5, 0.22, 'b'); for (let i = 0; i < 8; i++) m.box(6.6 + i * 2.9, -0.6, 0.2, 0.35, 2.75, 0.34, 'b') // the wall that goes on beside it
}
function dress(m: Mesher) {
  m.look({ col: 0xf4f3ee, rough: 0.35, metal: 0.2, age: 0.1 }); words(m, 'DHIVYA', -10.9, TOP + 0.02, D + 0.02, 0.62, { d: 0.1 }); words(m, 'SHAKTHI', -5.9, TOP + 0.02, D + 0.02, 0.62, { d: 0.1 }); m.look(plain(BLUE, 0.4)); m.bar([-6.75, TOP + 0.33, D - 0.03], [-6.75, TOP + 0.33, D + 0.09], 0.3, 0.3, 14, true)
  m.look({ col: 0xd9622b, rough: 0.5 }); m.box(-2.6, -0.1, 0.4, 0.3, 1.1, 0.3, 'b'); m.look({ col: 0xe9e7e0, rough: 0.5 }); m.push().move(-2.6, 0.9, 0.4).roll(68); m.box(1.9, 0, 0, 3.8, 0.09, 0.06, ''); m.look({ col: 0xc0392b, rough: 0.5 }); for (let i = 0; i < 4; i++) m.box(0.6 + i, 0, 0, 0.4, 0.1, 0.07, ''); m.pop()
  m.look({ col: 0x8d9294, rough: 0.5, metal: 0.4 }); m.push().move(3.2, 0, -0.6).turn(-80); for (const y of [0.12, 0.7, 1.75]) m.box(-1.6, y, 0, 3.2, 0.06, 0.05, ''); for (let i = 0; i <= 16; i++) m.box(-i * 0.2, 0.12, 0, 0.03, 1.65, 0.03, 'bt'); m.pop()
}
const landmark: Landmark = {
  id: 'dhivya-shakthi-gate', name: 'Gate of Dhivya @ Shakthi', at: [-1626.1, -8373.8], r: 17, reach: 240,
  far: align(m => { roof(m, false); posts(m); const [a, b] = ROOM; m.look(plain(0xcdb482)); m.box((a + b) / 2, -0.6, -0.1, b - a, 3.4, 2.6, 'b') }), near: align(m => roof(m, true)), parts: [align(posts), align(room), align(dress)],
  solids(s, _, y) {
    const w = (a: [number, number], b: [number, number], h: number) => s.addWall(...world(a), ...world(b), y - 1, y + h), [a, b] = ROOM; w([a, 1.8], [b, 1.8], 3); w([b, 1.8], [b, -1.8], 3); w([b, -1.8], [a, -1.8], 3); w([a, -1.8], [a, 1.8], 3); w([6, 0.2], [28, 0.2], 1.9)
    for (const z of [-D, D]) s.addCircle(...world([B - 0.3, z]), 0.4, y - 1, y + UNDER)
  },
}
export default landmark
