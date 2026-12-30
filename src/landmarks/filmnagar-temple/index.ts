import type { Landmark, Part } from '..'
import type { Look, Mesher } from '../../core/mesh'
import { TEX } from '../../core/texindex'
import { letters } from '../../build/letters'
import { gopuram, gopuramFar, type Gopuram } from '../gopuram'
/**
 * The temple of Film Nagar (Filmnagar Daiva Sannidhanam) at the bend of Film Nagar Main Road: small white shrines and a pillared hall on a terrace 11 m over the lane, held by a retaining wall that is painted in orange, teal
 * and purple beside the road; behind the wall the pink front of the Film Nagar Cultural Center. Outline of the terrace: OpenStreetMap (way 357376752); heights: two open street photos of 2020 (+-1.5 m) and the open height
 * map of 2023 (roofs 14 to 17 m over the lane). guess: the side away from the road, pillars, ornament, what stands on the east half. Facts: docs/research/landmarks/filmnagar-temple.json.
 * Frame: x to the east, z to the south, 0 at AT; heights are the game's own (metres above sea less 560).
 */
const AT: [number, number] = [2890, 2494], WALL = 39.3, TERRACE = 44, HALL = 45.6, ROOF = 48.7
type P = [number, number]
const L = (p: P[]): P[] => p.map(([x, z]) => [x - AT[0], z - AT[1]])
/** Terrace, and the line of the retaining wall along the service lane from north-east to south-west. */
const TER = L([[2903.4, 2475.7], [2927.5, 2477], [2926.5, 2495.7], [2923.9, 2495.5], [2923.3, 2506], [2915.4, 2505.6], [2915.1, 2510.9], [2885.6, 2509.4], [2887.2, 2491], [2898.9, 2490.5], [2899.3, 2482], [2903.1, 2482.2]])
const LINE = L([[2902.4, 2471.5], [2899.6, 2477], [2895.1, 2484], [2892.2, 2487.1], [2884.8, 2491.4], [2871.7, 2499], [2858.8, 2506.6], [2845.9, 2514.2], [2839.4, 2518]]), BACK = L([[2837.5, 2530], [2850, 2533], [2872, 2519], [2885.6, 2509.4], [2887.2, 2491], [2898.9, 2490.5], [2899.3, 2482], [2903.1, 2482.2]])
const white = (col = 0xeee8da): Look => ({ tex: TEX.plaster_clean, col, rough: 0.7, age: 0.45 }), PINK: Look = { tex: TEX.plaster_clean, col: 0xe3c4b1, rough: 0.75, age: 0.4 }, TRIM: Look = { tex: TEX.plaster_clean, col: 0xf0dccb, rough: 0.7, age: 0.35 }, GOLD: Look = { col: 0xd2a13f, rough: 0.35, metal: 0.7, age: 0.15 }, PALE = [0xf2ecdf, 0xe6dfcf, 0xf5f0e6, 0xe9e0cd]
const SPIRE: Gopuram = { w: 4.4, d: 4.4, storeys: 4, base: 0.5, high: 5.4, dome: true, wall: 0xefe9dc, trim: 0xe4dbc8, stone: 0xe9e2d2, paint: PALE }, SMALL: Gopuram = { ...SPIRE, w: 2.7, d: 2.7, storeys: 2, base: 0.4, high: 3.4 }
const spires = (f: typeof gopuram): Part => m => { for (const [x, z, y, G] of [[2, 2.4, ROOF, SPIRE], [7.4, 6.8, ROOF, SMALL], [3.4, 11.6, ROOF, SMALL], [19.5, -4, 47.6, SMALL], [28, -8, 47.6, SMALL], [30, 6, 47.6, SMALL]] as const) { m.push().move(x, y, z); f(m, G); m.pop() } }
const PAINT = [0xef8a68, 0x2f9f93, 0x9a88c6]
const retain = (far: boolean): Part => m => {
  let s = 0; m.look({ tex: TEX.concrete, col: 0xb6b0a3, rough: 0.9, age: 0.7 }); m.wall(LINE, 27, WALL, false); m.look({ tex: TEX.dust_gravel, rough: 0.95 }); m.cap([...LINE, ...BACK], WALL - 0.1); m.look({ tex: TEX.concrete, col: 0xb6b0a3, rough: 0.9, age: 0.7 }); m.wall([LINE[LINE.length - 1], ...BACK.slice(0, 4)], 27, WALL, false); if (far) return
  for (let i = 0; i + 1 < LINE.length; i++) { // bands of paint as far as the photos show them, a coping, ribs on the bare part
    const [a, b] = [LINE[i], LINE[i + 1]], D = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(D / 2.6)), ux = (b[0] - a[0]) / D, uz = (b[1] - a[1]) / D, nx = uz, nz = -ux, at = (t: number, o: number): P => [a[0] + ux * D * t + nx * -o, a[1] + uz * D * t + nz * -o]
    for (let k = 0; k < n; k++) { const p = at(k / n, 0.04), q = at((k + 1) / n, 0.04); if (s < 34) { m.look({ tex: TEX.plaster_clean, col: PAINT[Math.round(s / 2.6) % 3], rough: 0.8, age: 0.5 }); const t = WALL - 0.4 - (Math.round(s / 2.6) % 3) * 0.12; m.quad([p[0], 27, p[1]], [q[0], 27, q[1]], [q[0], t, q[1]], [p[0], t, p[1]]) } else { m.look({ tex: TEX.concrete, col: 0x9d978b, rough: 0.9, age: 0.8 }); const c = at((k + 0.5) / n, 0.1); m.bar([c[0], 27, c[1]], [c[0], WALL, c[1]], 0.2, 0.2, 4) } s += D / n }
    m.look({ tex: TEX.concrete, col: 0xc2bdb1, rough: 0.9, age: 0.6 }); m.bar([a[0], WALL, a[1]], [b[0], WALL, b[1]], 0.22, 0.22, 4)
  }
}
const terrace = (far: boolean): Part => m => {
  m.look({ tex: TEX.plaster_old, col: 0xd9d0bd, rough: 0.85, age: 0.6 }); m.prism(TER, 27, TERRACE); const y = TERRACE, h = ROOF - HALL
  // pillared hall in the west, a lower roofed part in the east
  m.look(white()); m.box(3.6, y, 6.2, 13.6, HALL - y, 16.6, 'b'); m.box(4.4, HALL, 8.6, 9.4, h, 10, 'b'); m.box(3.6, ROOF - 0.35, 6.2, 14.8, 0.35, 17.8, ''); m.look(white(0xf4eee2)); m.box(24.5, y, -2, 17, 3.3, 15, 'b'); m.box(24.5, y + 3.3, -2, 17.8, 0.3, 15.8, ''); if (far) return
  m.look(white(0xe4dbc8)); m.box(3.6, ROOF, 6.2, 14.2, 0.35, 17.2, 'b'); for (let i = 0; i < 7; i++) for (const z of [-1.7, 14.1]) pillar(m, -2.8 + i * 2.13, z); for (let i = 1; i < 7; i++) for (const x of [-2.8, 10]) pillar(m, x, -1.7 + i * 2.26)
  m.look({ col: 0x2a2623, rough: 0.9 }); m.box(4.4, HALL + 0.1, 3.55, 2, 2.2, 0.08, 'bs'); m.look({ col: 0x3d6f8f, rough: 0.6 }); for (const x of [-1.7, 0.4, 2.6, 4.7, 6.8, 9]) { m.box(x, HALL + 0.9, -1.7, 1.8, 0.06, 0.05, ''); m.box(x, HALL + 0.45, -1.7, 1.8, 0.06, 0.05, '') }
  // balustrade round the terrace
  TER.forEach((a, i) => { const b = TER[(i + 1) % TER.length], D = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.round(D / 0.55); m.look(white(0xe9e1d0)); m.bar([a[0], y + 0.95, a[1]], [b[0], y + 0.95, b[1]], 0.11, 0.11, 4); m.bar([a[0], y + 0.1, a[1]], [b[0], y + 0.1, b[1]], 0.12, 0.12, 4); for (let k = 0; k < n; k++) { const t = (k + 0.5) / n; m.bar([a[0] + (b[0] - a[0]) * t, y + 0.1, a[1] + (b[1] - a[1]) * t], [a[0] + (b[0] - a[0]) * t, y + 0.95, a[1] + (b[1] - a[1]) * t], 0.075, 0.06, 5) } })
  // green shade net and pictures of the gods as plain coloured boards along the rail
  m.look({ tex: TEX.tarpaulin, col: 0x1f8f6a, rough: 0.9, age: 0.3 }); m.box(12.6, y + 0.2, -7.6, 3.4, 3.2, 2.8, 'b'); const C = [0xc23b34, 0x2f6fb0, 0xd9a13a, 0x3a5a9a, 0xb0563a]; for (let i = 0; i < 5; i++) { m.look({ col: C[i], rough: 0.6, age: 0.2 }); m.box(-1.2 + i * 1.7, y + 0.15, -3.2, 1.3, 1.5, 0.06, '') } m.look({ col: 0xdfe8ee, rough: 0.6, age: 0.3 }); m.box(4, 41, -3.55, 6.4, 2.2, 0.08, '')
}
const pillar = (m: Mesher, x: number, z: number) => { m.look(white(0xe4dbc8)); m.box(x, HALL, z, 0.5, 0.5, 0.5, 'b'); m.lathe(x, HALL + 0.5, z, [[0.17, 0], [0.15, 1.9], [0.27, 2.05], [0.27, 2.2]], 8); m.box(x, HALL + 2.65, z, 0.62, 0.2, 0.62, '') }
/** Golden flag mast, Vishnu's three signs on two posts, a trident on the hall. */
const signs: Part = m => {
  m.look(white()); m.box(5.4, TERRACE, -2.2, 1, 0.8, 1, 'b'); m.look(GOLD); m.bar([5.4, TERRACE + 0.8, -2.2], [5.4, 51.4, -2.2], 0.1, 0.07, 8); for (let i = 0; i < 9; i++) m.lathe(5.4, TERRACE + 1.1 + i * 0.7, -2.2, [[0.1, 0], [0.17, 0.08], [0.1, 0.16]], 8); for (const y of [50.6, 51, 51.35]) m.box(5.75, y, -2.2, 0.8, 0.06, 0.24, '')
  const y = 49.1, x = 12.4, z = -4.4; m.look(white(0xd8dde0)); for (const s of [-1.7, 1.7]) { m.box(x + s, TERRACE, z, 0.34, y - TERRACE - 0.3, 0.34, 'b'); m.box(x + s, y - 0.5, z, 0.6, 0.25, 0.5, '') } m.look({ col: 0x7fa8c4, rough: 0.6 }); m.box(x, y - 0.25, z, 4.4, 0.3, 0.3, '')
  const ring = (c: number, r: number, col: number) => { m.look({ col, rough: 0.5, glow: 0.15 }); for (let i = 0; i < 14; i++) { const a = i * Math.PI / 7, b = a + Math.PI / 7; m.bar([c + Math.cos(a) * r, y + 0.95 + Math.sin(a) * r, z], [c + Math.cos(b) * r, y + 0.95 + Math.sin(b) * r, z], 0.09, 0.09, 5) } }; ring(x - 1.6, 0.72, 0xb8683a); ring(x - 1.6, 0.4, 0xe0b870); m.look({ col: 0xeceff0, rough: 0.5, glow: 0.15 }); m.lathe(x + 1.6, y + 0.15, z, [[0.05, 0], [0.5, 0.5], [0.62, 0.9], [0.3, 1.3], [0.1, 1.65]], 10)
  for (const s of [-1, 1]) m.bar([x + s * 0.3, y + 0.15, z], [x + s * 0.5, y + 1.8, z], 0.1, 0.1, 5); m.look({ col: 0xc02f28, rough: 0.5, glow: 0.2 }); m.bar([x, y + 0.2, z], [x, y + 1.9, z], 0.09, 0.05, 6)
  m.look(white(0xf2f4f4)); const t = ROOF + 0.35, u = 5.6; m.lathe(u, t, 0.6, [[1, 0], [0.95, 0.4], [0.5, 0.9], [0.1, 1.1]], 12); m.bar([u, t + 1, 0.6], [u, t + 2.7, 0.6], 0.05, 0.04, 5); for (const s of [-1, 1]) { m.bar([u, t + 1.6, 0.6], [u + s * 0.4, t + 1.75, 0.6], 0.04, 0.04, 4); m.bar([u + s * 0.4, t + 1.75, 0.6], [u + s * 0.42, t + 2.5, 0.6], 0.04, 0.03, 4) }
}
/** Cultural Center: a storey on pillars over the wall, and the north end of the main house with the name. */
const club = (far: boolean): Part => m => {
  const win = (x: number, y: number, z: number, w: number, h: number) => { m.look({ col: 0x2c2b29, rough: 0.2, metal: 0.1 }); m.box(x, y, z + 0.02, w, h, 0.05, 'n'); m.look(TRIM); m.box(x, y - 0.18, z + 0.1, w + 0.3, 0.14, 0.24, 'n'); m.box(x, y + h, z + 0.1, w + 0.3, 0.14, 0.24, 'n') }
  // x of these two frames runs along the front seen from the road
  m.push().move(2868.6 - AT[0], 0, 2512 - AT[1]).turn(149.7); m.look(PINK); m.box(0, 40.6, 0, 33, 3.4, 12.6, ''); m.look(TRIM); m.box(0, 43.6, 0, 33.8, 0.45, 13.4, ''); m.box(0, 40.4, 0, 33.4, 0.35, 13, ''); m.look(PINK); for (let i = 0; i < 9; i++) m.box(-15.6 + i * 3.9, WALL - 0.2, 5.7, 0.7, 1.6, 0.7, 'tb'); m.look({ col: 0x2c2b29, rough: 0.9 }); m.box(0, WALL - 0.2, 0, 31, 1.4, 9, 'tb'); if (!far) { for (const x of [-13.6, -9.6, -4.2, -0.6, 3, 6.6, 10.4, 14]) win(x, 41.6, 6.3, x < -8 ? 3 : 2.3, 1.3); m.look({ col: 0x3b3a38, rough: 0.7, metal: 0.3 }); for (const y of [44.5, 45]) m.bar([-16.6, y, 6.4], [16.6, y, 6.4], 0.03, 0.03, 4); for (let i = 0; i < 18; i++) m.bar([-16.6 + i * 1.95, 44, 6.4], [-16.6 + i * 1.95, 45.05, 6.4], 0.03, 0.03, 4); for (let i = 0; i < 9; i++) { m.look({ tex: TEX.lawn, rough: 0.95 }); m.lathe(-15 + i * 3.7, 44, 5.2, [[0.3, 0], [0.5, 0.5], [0.3, 1], [0.05, 1.2]], 6) } } m.pop()
  m.push().move(2846 - AT[0], 0, 2526 - AT[1]).turn(171); m.look(PINK); m.box(0, 27, 0, 13.4, 22, 15, 'b'); m.look(TRIM); for (const y of [40.5, 44.4, 48.6]) m.box(0, y, 0, 14.2, 0.4, 15.8, ''); m.look({ tex: TEX.tarpaulin, col: 0x1c8a72, rough: 0.9 }); m.box(0, 49, 7.4, 13, 0.75, 0.1, ''); if (!far) { for (const y of [41.5, 45.6]) { for (const x of [-4.8, 4.8]) win(x, y, 7.5, 1.5, 1.7); win(0, y, 7.5, 3, 1.9); m.push().turn(90); for (const x of [-4.8, 0, 4.8]) win(x, y, 6.7, 1.7, 1.7); m.pop(); m.push().turn(-90); for (const x of [-4.8, 0, 4.8]) win(x, y, 6.7, 1.7, 1.7); m.pop() } m.look({ col: 0x26313a, rough: 0.5, age: 0.2 }); m.push().move(0, 47.75, 7.62); letters(m, 'FILM NAGAR CULTURAL CENTER', 0, 0, 0.04, 0.5, 0.08); m.pop() } m.pop()
}
const lift = (f: Part): Part => (m, c, y) => { m.push().move(0, -y, 0); f(m, c, y); m.pop() }
const temple: Landmark = {
  id: 'filmnagar-temple', name: 'Film Nagar Temple', at: AT, r: 62, reach: 430, near: lift(retain(false)), parts: [terrace(false), spires(gopuram), signs, club(false)].map(lift),
  far: lift((m, c, y) => { retain(true)(m, c, y); terrace(true)(m, c, y); spires(gopuramFar)(m, c, y); club(true)(m, c, y) }),
  solids(s) { const wall = (p: P[], closed: boolean) => { for (let i = 0; i + (closed ? 0 : 1) < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length]; s.addWall(AT[0] + a[0], AT[1] + a[1], AT[0] + b[0], AT[1] + b[1], 26, 50) } }; wall([...LINE, ...BACK], true); wall(TER, true); wall(L([[2838, 2520], [2851, 2518], [2853.5, 2532.7], [2840.4, 2534.8]]), true) }
}
export default temple
