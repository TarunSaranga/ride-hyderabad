// Darbar Maisamma Temple on Golconda Road in Karwan: a low hall behind wire grilles on a painted plinth, gods over its door, a gate tower on the roof, a blue awning over the tiled footpath.
// Read from three street photos of 30 October 2025 (docs/research/landmarks/maisamma-temple.json). A wall faces -z; the whole is turned so that this is the side of the road, south.
import type { Landmark, Part } from '..'
import { BUCKET, PATTERN, type Mesher, type V3 } from '../../core/mesh.ts'
import { TEX } from '../../core/texindex.ts'
import { gopuram, gopuramFar, type Gopuram } from '../gopuram.ts'

/** Middle of the hall; heading of its front, square to the road; half its length and depth; plinth, roof; depth of the footpath under the awning. */
const AT: [number, number] = [6442.2, 6995.4], TURN = 188.5, L = 7.6, D = 4.6, P = 1.2, H = 4.0, WALK = 2.3, DOOR = 1.7
const TOWER: Gopuram = { w: 4.9, d: 4.2, storeys: 4, base: 0.7, high: 8.6, wall: 0xd99a90, trim: 0x3f9a8c, stone: 0xc9807a, paint: [0x3f9a8c, 0xc4577a, 0x4b67a8, 0xd9a441, 0x5a9d55] }
const paint = (m: Mesher, col: number, age = 0.45) => m.look({ tex: TEX.plaster_clean, col, rough: 0.65, age }), BLUE = 0x2f7fc4
const inside = (f: Part): Part => (m, c, y) => { m.push().turn(TURN); f(m, c, y); m.pop() }
/** A small painted figure: skirt, body, head with a crown. */
const figure = (m: Mesher, x: number, y: number, z: number, h: number, c: number, skin = 0xc98d62) => { paint(m, c); m.lathe(x, y, z, [[h * 0.16, 0], [h * 0.2, h * 0.08], [h * 0.12, h * 0.42]], 7); paint(m, skin); m.lathe(x, y + h * 0.42, z, [[h * 0.12, 0], [h * 0.17, h * 0.2], [h * 0.06, h * 0.3], [h * 0.09, h * 0.36], [h * 0.08, h * 0.44]], 7); paint(m, 0xd9a93f); m.lathe(x, y + h * 0.84, z, [[h * 0.1, 0], [h * 0.07, h * 0.1], [0, h * 0.18]], 6) }
const C = [0x3f9a8c, 0xc4577a, 0x4b67a8, 0xd9a441, 0x5a9d55, 0xb5472f]

const plinth: Part = m => {
  paint(m, 0x7c3a36, 0.6); m.box(0, -1.5, 0, 2 * L + 0.3, 1.5 + P, 2 * D + 0.3, 'b')
  for (const [t, z, half] of [[0, -D, L], [90, -L, D], [270, -L, D], [180, -D, L]] as const) { m.push().turn(t); const w = z - 0.15
    for (const [y, h, c, o] of [[0.05, 0.2, 0xb5472f, 0.1], [0.92, 0.14, 0x3f9a8c, 0.16], [1.06, 0.14, 0xc4577a, 0.08]] as const) { paint(m, c); m.box(0, y, w - o / 2, 2 * half + 2 * o, h, o, '') }
    const n = Math.round(2 * half / 0.62); for (let i = 0; i < n; i++) { const x = -half + (i + 0.5) * 2 * half / n; if (!t && Math.abs(x) < DOOR + 0.3) continue; paint(m, C[i % 6]); m.box(x, 0.27, w - 0.06, 0.36, 0.4, 0.12, 'bs').lathe(x, 0.67, w - 0.05, [[0.2, 0], [0.22, 0.06], [0.12, 0.16], [0, 0.24]], 6); paint(m, C[(i + 2) % 6]); m.box(x + 0.31, 0.27, w - 0.03, 0.12, 0.6, 0.07, 'bs') }
    m.pop() }
  // five dark steps to the door
  m.look({ tex: TEX.plaster_stained, col: 0x4a4744, rough: 0.6, age: 0.5 }); for (let i = 0; i < 5; i++) m.box(0, 0, -D - 0.15 - 0.26 * (i + 0.5), 2 * DOOR + 0.4, P * (1 - (i + 1) / 6), 0.27, 'bs')
}
const hall: Part = m => {
  const f = P, top = H - 0.35, xs = [-L + 0.15, -5.2, -3.3, -DOOR - 0.1, DOOR + 0.1, 3.3, 5.2, L - 0.15]
  // the shrine in the back half, dark inside
  paint(m, 0x6b2f33, 0.6); m.box(0, f, D * 0.45, 2 * L - 4, top - f, D * 0.9, 'b'); m.look({ col: 0x1d1512, rough: 0.9 }).box(0, f, 0.0, 2.6, 2.3, 0.3, 'bs'); paint(m, 0xd9a441); for (const s of [-1, 1]) m.box(s * 1.45, f, -0.12, 0.3, 2.4, 0.3, 'b'); m.box(0, f + 2.3, -0.12, 3.3, 0.25, 0.32, '')
  for (const [t, z, X] of [[0, -D + 0.15, xs], [90, -L + 0.15, [-D + 0.15, -1.5, 1.5, D - 0.15]], [270, -L + 0.15, [-D + 0.15, -1.5, 1.5, D - 0.15]]] as const) { m.push().turn(t)
    X.forEach((x, i) => { const gate = !t && (i === 3 || i === 4); paint(m, gate ? 0xd9a02c : 0x7a2748); m.box(x, f, z, gate ? 0.44 : 0.3, top - f, gate ? 0.44 : 0.3, 'bt'); if (!i) return; const a = X[i - 1], b = x; if (!t && i === 4) return
      m.look({ tex: PATTERN.chain, pitch: 0.13, fill: 0.24, col: 0x6b2f2b, rough: 0.7 }, BUCKET.CUT).quad([b, f, z], [a, f, z], [a, top, z], [b, top, z]); m.look({ col: 0x6b2f2b, rough: 0.6 }); m.box((a + b) / 2, f + 0.02, z, b - a, 0.06, 0.06, ''); m.box((a + b) / 2, f, z, 0.05, top - f, 0.05, 'bt') })
    m.pop() }
  // flat roof with its overhanging edge
  m.look({ tex: TEX.plaster_stained, col: 0x9a948a, rough: 0.9, age: 0.8 }); m.box(0, top, 0, 2 * L + 1.5, 0.12, 2 * D + 1.3, '').box(0, top + 0.12, 0, 2 * L + 0.3, 0.25, 2 * D + 0.3, 'b')
}
const roof: Part = m => {
  // a row of small shrines and gods along the edge of the roof
  for (const [t, z, half] of [[0, -D, L], [90, -L, D], [270, -L, D]] as const) { m.push().turn(t); const n = Math.round(2 * half / 0.8); for (let i = 0; i < n; i++) { const x = -half + (i + 0.5) * 2 * half / n; if (!t && Math.abs(x) < 2.7) continue; if (i % 3 === 1) figure(m, x, H, z + 0.15, 0.95, C[i % 6], i % 2 ? 0xc98d62 : 0x6d86b8); else { paint(m, C[(i + 1) % 6]); m.box(x, H, z + 0.15, 0.42, 0.45, 0.36, 'b'); paint(m, C[(i + 4) % 6]); m.lathe(x, H + 0.45, z + 0.15, [[0.26, 0], [0.28, 0.08], [0.16, 0.24], [0, 0.4]], 7) } } m.pop() }
  // over the door: three niches with gods between golden pillars, under small roofs
  const z = -D + 0.1; paint(m, 0xd98a94); m.box(0, H - 0.1, z - 0.35, 5.6, 0.3, 1.3, ''); paint(m, 0x2f6f80); m.box(0, H + 0.2, z + 0.15, 5, 2.1, 0.5, 'b')
  for (const x of [-2.45, -0.85, 0.85, 2.45]) { paint(m, 0xd9a02c); m.lathe(x, H + 0.2, z - 0.25, [[0.16, 0], [0.12, 0.15], [0.11, 1.5], [0.2, 1.65], [0.22, 1.8]], 8) }
  for (const [x, h, c, s] of [[0, 1.75, 0xb5472f, 0x5f7fb8], [-1.65, 1.5, 0xc4577a, 0xc98d62], [1.65, 1.5, 0x5a9d55, 0xc98d62], [-0.55, 1.0, 0xd9a441, 0xc98d62], [0.55, 1.0, 0x4b67a8, 0xc98d62]] as const) figure(m, x, H + 0.2, z - (h < 1.2 ? 0.45 : 0.25), h, c, s)
  paint(m, 0x3f9a8c); m.box(0, H + 2.0, z - 0.1, 5.4, 0.22, 0.95, ''); for (let i = 0; i < 7; i++) { paint(m, C[i % 6]); const k = i === 3 ? 1.6 : 1; m.lathe(-2.4 + i * 0.8, H + 2.22, z, [[0.34, 0], [0.37, 0.1 * k], [0.22, 0.36 * k], [0, 0.6 * k]], 8) }
  m.push().move(0, H, 1.7); gopuram(m, TOWER); m.pop()
}
/** Footpath with red and grey tiles, blue awning of sheet metal on a frame, blue railing, two columns with lions. */
const street: Part = m => {
  const z0 = -D - 0.15, z1 = z0 - WALK; m.look({ tex: TEX.footpath_tile, col: 0xb86a58, rough: 0.8, age: 0.5 }); m.box(0, -1, (z0 + z1) / 2, 2 * L + 2, 1.14, WALK, 'b'); m.look({ tex: TEX.concrete, rough: 0.9 }); m.box(0, -1, z1 - 0.1, 2 * L + 2, 1.15, 0.2, 'b')
  const q: [number, number][] = [[z0 - 0.1, 3.45], [z0 - 0.9, 3.4], [z0 - 1.7, 3.2], [z0 - 2.1, 2.95], [z0 - 2.25, 2.7]], a = -L - 0.6, b = L + 0.6
  for (let i = 0; i + 1 < q.length; i++) { const [z, y] = q[i], [w, v] = q[i + 1]; m.look({ tex: TEX.corrugated, col: 0x59acdb, rough: 0.5, metal: 0.2, age: 0.4 }).quad([b, v, w], [a, v, w], [a, y, z], [b, y, z]); m.look({ tex: TEX.corrugated, col: 0x7c8d99, rough: 0.6, age: 0.6 }).quad([a, v - 0.02, w], [b, v - 0.02, w], [b, y - 0.02, z], [a, y - 0.02, z]) }
  m.look({ col: BLUE, rough: 0.5 }); for (let i = 0; i <= 5; i++) { const x = a + 0.2 + i * (b - a - 0.4) / 5; m.bar([x, 3.36, z0], [x, 2.98, z0 - 2.0], 0.035, 0.035, 5).bar([x, 2.85, z0], [x, 3.12, z0 - 1.6], 0.03, 0.03, 5) }
  for (const s of [-1, 1]) { const e = s * (L + 0.8), g = s * 2.6, z = z1 + 0.12; m.look({ col: BLUE, rough: 0.5 }); for (const y of [0.45, 1.05]) m.box((e + g) / 2, y, z, Math.abs(e - g), 0.06, 0.05, '').box(e, y, (z + z0) / 2, 0.05, 0.06, z0 - z, ''); for (let i = 0; i < 4; i++) m.box(g + (e - g) * i / 3, 0.1, z, 0.07, 1.05, 0.07, 'b')
    const x = s * 2.15, y = z0 - 1.3; for (const [c, r0, h0, r1, h1] of [[0x3b6fc0, 0.3, 0.14, 0.34, 0.5], [0xe8e2d2, 0.36, 0.5, 0.36, 0.6], [0x4f9a63, 0.33, 0.6, 0.33, 0.82], [0xc4577a, 0.24, 0.82, 0.38, 1.25], [0x2b2724, 0.4, 1.25, 0.4, 1.5]] as const) { paint(m, c); m.lathe(x, h0, y, [[r0, 0], [r1, h1 - h0], [0, h1 - h0]], 12) }
    paint(m, 0xa85a35); for (const k of [0, 120, 240]) { const u = k * Math.PI / 180, px = x + Math.sin(u) * 0.14, pz = y - Math.cos(u) * 0.14; m.lathe(px, 1.5, pz, [[0.15, 0], [0.17, 0.25], [0.12, 0.45]], 7).lathe(px + Math.sin(u) * 0.05, 1.9, pz - Math.cos(u) * 0.05, [[0.08, 0], [0.21, 0.12], [0.2, 0.28], [0.06, 0.4]], 8) } }
}
const PIECES = [plinth, hall, roof, street].map(inside)
const temple: Landmark = {
  id: 'maisamma-temple', name: 'Darbar Maisamma Temple', at: AT, r: 12, reach: 300, near: PIECES[0], parts: PIECES.slice(1),
  far: inside(m => {
    paint(m, 0x7c3a36, 0.6); m.box(0, -1.5, 0, 2 * L, 1.5 + H, 2 * D, 'b'); paint(m, 0x8f6f8a); m.box(0, H, -D + 0.3, 2 * L, 0.5, 0.4, 'b').box(0, H, -D + 0.3, 5, 2.6, 0.7, 'b'); m.look({ col: 0x59acdb, rough: 0.6 }); const a: V3 = [L, 2.8, -D - 2.3], b: V3 = [-L, 2.8, -D - 2.3], c: V3 = [-L, 3.45, -D], d: V3 = [L, 3.45, -D]; m.quad(a, b, c, d).quad(b, a, d, c)
    m.push().move(0, H, 1.7); gopuramFar(m, TOWER); m.pop() }),
  solids(s, _, y) { const a = TURN * Math.PI / 180, c = Math.cos(a), d = Math.sin(a), at = (u: number, v: number) => [AT[0] + u * c - v * d, AT[1] + u * d + v * c] as const, wall = (u0: number, v0: number, u1: number, v1: number, h: number) => { const p = at(u0, v0), q = at(u1, v1); s.addWall(p[0], p[1], q[0], q[1], y - 1, y + h) }
    wall(-L, -D, L, -D, H); wall(L, -D, L, D, H); wall(L, D, -L, D, H); wall(-L, D, -L, -D, H); const z = -D - 0.15 - WALK + 0.12; for (const k of [-1, 1]) wall(k * 2.6, z, k * (L + 0.8), z, 1.1) },
}
export default temple
