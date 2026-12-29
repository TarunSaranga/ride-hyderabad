import type { Mesher, V3 } from '../../core/mesh.ts'
import { TEX } from '../../core/texindex.ts'
import { words } from '../../build/letters.ts'
import { beam, CORNER, eave, EAST, END, FOLD, FOOT, lean, LONG, MID, P, TIP, WEST, type Row } from './shape.ts'

const WHITE = { tex: TEX.plaster_clean, col: 0xc9d2d4, rough: 0.8, age: 0.5 }, RIB = { tex: TEX.plaster_clean, col: 0x7d8a88, rough: 0.6, metal: 0.1, age: 0.45 }
const EDGE = { tex: TEX.acp_panel, col: 0xb9c3c8, rough: 0.5, age: 0.4 }, DARK = { col: 0x23282b, rough: 0.35, age: 0.2 }
/** guess: colour of the roof and of the three sides that no photo shows; they carry the grey of the ribs. */
const SHEET = { tex: TEX.corrugated, col: 0x929b9c, rough: 0.6, metal: 0.2, age: 0.5 }, ROOF = { tex: TEX.corrugated, col: 0x9aa2a4, rough: 0.6, metal: 0.25, age: 0.55 }
const at = (r: Row): V3 => P(...r), foot = (r: Row, h = -2): V3 => P(r[0], r[1], h)
const tri = (m: Mesher, a: V3, b: V3, c: V3) => m.quad(a, b, c, c)

/** Folded roof, and the walls on the three sides away from the road. */
export const shell = (m: Mesher) => {
  m.look(ROOF); for (const [A, B] of [[WEST, MID], [MID, EAST]] as const) for (let i = 1; i < A.length; i++) { const a = at(A[i]), b = at(B[i]), c = at(B[i - 1]), d = at(A[i - 1]); tri(m, a, b, c); tri(m, a, c, d) }
  m.look(SHEET); for (let i = 1; i < WEST.length; i++) m.quad(foot(WEST[i - 1]), foot(WEST[i]), at(WEST[i]), at(WEST[i - 1]))
  const S = WEST.length - 1, s = [WEST[S], MID[S], EAST[S]]; for (let i = 1; i < 3; i++) m.quad(foot(s[i - 1]), foot(s[i]), at(s[i]), at(s[i - 1]))
  m.quad(foot(MID[0]), foot(WEST[0]), at(WEST[0]), at(MID[0])); const low = P(0, 60.4, 9.4)
  m.quad(P(0, 60.4, -2), foot(MID[0]), at(MID[0]), low); tri(m, low, at(MID[0]), at(TIP))
}
/** Wall behind the ribs, the white wall that turns out towards the road, the beam between them. */
export const face = (m: Mesher) => {
  m.look({ ...RIB, col: 0x66716f }); const back = (u: number, h: number) => P(u, lean(h) - 0.36, h), u = [FOLD[0], FOOT[0], EAST[2][0], 41, 49, LONG]
  for (let i = 1; i < u.length; i++) { const a = u[i - 1], b = u[i], y0 = i === 1 ? FOLD[2] - 2.6 : beam(a) - 1.8, y1 = beam(b) - 1.8; m.quad(back(b, y1), back(a, y0), back(a, eave(a)), back(b, eave(b))) }
  m.look(WHITE); const F = at(FOOT), C = at(CORNER), E = at(END), K = at(FOLD), T = at(TIP), low = P(0, 60.4, 9.4); tri(m, F, C, K); tri(m, C, E, K); tri(m, E, T, K)
  m.quad(P(LONG, 58.6, -2), P(0, 60.4, -2), low, P(LONG, 58.6, 8.8)); tri(m, low, E, C); tri(m, low, C, F); tri(m, E, low, T)
  m.look({ ...EDGE, col: 0xd2d9da }); m.bar(P(FOOT[0] + 0.5, FOOT[1] + 0.1, FOOT[2] - 0.6), P(FOLD[0] + 0.2, FOLD[1] + 0.15, FOLD[2] - 0.2), 0.55, 0.55, 4, true)
}
/** White band with a thin shadow under it along the edge of the roof. */
export const band = (m: Mesher) => {
  const ring: Row[] = [...EAST, MID[5], ...[...WEST].reverse(), MID[0]]
  m.look(EDGE); ring.forEach((a, i) => { const b = ring[(i + 1) % ring.length], p = out(a), q = out(b); m.quad([q[0], q[1] - 0.75, q[2]], [p[0], p[1] - 0.75, p[2]], [p[0], p[1] + 0.2, p[2]], [q[0], q[1] + 0.2, q[2]]); m.quad([p[0], p[1] + 0.2, p[2]], at(a), at(b), [q[0], q[1] + 0.2, q[2]]) })
  m.look({ ...DARK, col: 0x4c5355 }); ring.forEach((a, i) => { const b = ring[(i + 1) % ring.length], p = out(a), q = out(b), A = under(a), B = under(b); m.quad([p[0], p[1] - 0.75, p[2]], [q[0], q[1] - 0.75, q[2]], B, A) })
}
/** Inner edge of the dark strip under the band, behind the walls that lean. */
const under = ([u, v, h]: Row): V3 => P(u, v > 60.5 && v < 61 ? v - 0.9 : v, h - 0.75)
const out = ([u, v, h]: Row): V3 => P(u + (u < 1 ? -0.6 : u > LONG - 1 ? 0.6 : 0), v + (v < 1 ? -0.6 : v > 59 ? 0.65 : 0), h)
/** Upright folds one metre apart: a broad dark side, a narrow light one. */
export const ribs = (from: number, to: number) => (m: Mesher) => {
  for (let u = Math.max(FOLD[0] + 0.6, from); u < to - 0.2; u += 1.05) {
    const a = u, b = Math.min(u + 0.8, to), c = Math.min(u + 1.05, to), y = (q: number) => beam(q) + (q < FOOT[0] ? 0.3 : 0), t = (q: number) => eave(q) - 0.4, d = 0.24; if (t(a) - y(a) < 0.4) continue
    m.look(RIB); m.quad(P(b, lean(y(b)), y(b)), P(a, lean(y(a)) - d, y(a)), P(a, lean(t(a)) - d, t(a)), P(b, lean(t(b)), t(b)))
    m.look({ ...RIB, col: 0xa9b4b1 }); m.quad(P(c, lean(y(c)) - d, y(c)), P(b, lean(y(b)), y(b)), P(b, lean(t(b)), t(b)), P(c, lean(t(c)) - d, t(c)))
  }
}
/** Seams of the sheets across the broad sides, 1.9 m apart. */
export const seams = (from: number, to: number) => (m: Mesher) => {
  m.look({ ...DARK, col: 0x4d5856 }); const d = 0.24
  for (let u = FOLD[0] + 0.6; u < to; u += 1.05) if (u >= from) for (let h = 8.6; h < eave(u) - 1; h += 1.9) if (h > beam(u) + 0.6) m.quad(P(u + 0.8, lean(h) + 0.012, h), P(u, lean(h) - d + 0.012, h), P(u, lean(h) - d + 0.012, h + 0.05), P(u + 0.8, lean(h) + 0.012, h + 0.05))
}
/** Low parts round the hall: north block with a slanting side, the way in with its board, the long south part. West side from the height map only. */
export const base = (far: boolean) => (m: Mesher) => {
  m.look(WHITE); const box = (u0: number, u1: number, v0: number, v1: number, h: number, top = h) => { // top: height on the road side
    m.quad(P(u1, v1, -2), P(u0, v1, -2), P(u0, v1, top), P(u1, v1, top)); m.quad(P(u0, v1, -2), P(u0, v0, -2), P(u0, v0, h), P(u0, v1, top)); m.quad(P(u1, v0, -2), P(u1, v1, -2), P(u1, v1, top), P(u1, v0, h)); m.quad(P(u0, v0, -2), P(u1, v0, -2), P(u1, v0, h), P(u0, v0, h)); m.quad(P(u1, v0, h), P(u1, v1, top), P(u0, v1, top), P(u0, v0, h)) }
  box(8, 16.5, 58, 69, 8.8); box(16.5, 23.5, 57, 66.5, 7.6); box(37.7, 82, 57, 64.5, 7.6); box(23.5, 37.7, 57, 62, 7.4)
  // north end of the front: the roof comes down to the north, a lower part stands before it
  m.quad(P(8, 69, -2), P(-8.6, 69, -2), P(-8.6, 69, 5.6), P(8, 69, 8.8)); m.quad(P(-8.6, 69, -2), P(-8.6, 58, -2), P(-8.6, 58, 5.6), P(-8.6, 69, 5.6)); m.quad(P(-8.6, 58, -2), P(8, 58, -2), P(8, 58, 8.8), P(-8.6, 58, 5.6)); m.quad(P(8, 58, 8.8), P(8, 69, 8.8), P(-8.6, 69, 5.6), P(-8.6, 58, 5.6)); box(-8.6, 13, 68, 72.6, 4.9)
  // guess: use of the parts on the west side; the height map shows them 5 to 11 m high
  box(33, 49, -4.4, 1, 11); box(56, LONG - 1, -7.5, 1, 6.4); box(2, 24, -5, 1, 5.4)
  // roof over the way in: white slab, dark red board on its front, columns
  const [n, s, o, lo, hi] = [23.5, 37.7, 69.8, 6.2, 7.5]; m.quad(P(s, o, lo), P(n, o - 0.9, lo), P(n, o - 0.9, hi), P(s, o, hi)); m.quad(P(s, 61, hi), P(s, o, hi), P(n, o - 0.9, hi), P(n, 61, hi)); m.quad(P(s, 61, lo), P(s, o, lo), P(s, o, hi), P(s, 61, hi)); m.quad(P(n, o - 0.9, lo), P(n, 61, lo), P(n, 61, hi), P(n, o - 0.9, hi)); m.quad(P(n, 61, lo), P(n, o - 0.9, lo), P(s, o, lo), P(s, 61, lo))
  if (!far) for (const u of COLUMNS) { const [x, , z] = P(u, 68.2, 0); m.box(x, -1, z, 0.6, 7.25, 0.6, 'bt') }
}
export const COLUMNS = [24.4, 30.6, 36.8]
/** Windows of the white wall, the glazed corner of the north block, the doors under the roof, and the board. */
export const small = (m: Mesher) => {
  // the white wall between the beam, the fold and the point: a place on it by u and h
  const F = at(FOOT), C = at(CORNER), E = at(END), K = at(FOLD), sub = (p: V3, q: V3): V3 => [p[0] - q[0], p[1] - q[1], p[2] - q[2]], cross = (p: V3, q: V3): V3 => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]]
  const on = (b: V3, c: V3) => { const n = cross(sub(c, b), sub(K, b)); return (u: number, h: number): V3 => { const z = u - LONG / 2; return [b[0] - (n[1] * (h - b[1]) + n[2] * (z - b[2])) / n[0] + 0.05, h, z] } }, south = on(F, C), east = on(C, E)
  const pane = (o: typeof east, u0: number, u1: number, h0: number, h1: number) => { m.look(DARK); m.quad(o(u1, h0), o(u0, h0), o(u0, h1), o(u1, h1)); m.look({ ...WHITE, col: 0x8d9698 }); for (let k = 0; k * 0.8 < u1 - u0 + 0.1; k++) { const u = Math.min(u1, u0 + k * 0.8), a = o(u, h0), b = o(u, h1); m.bar([a[0] + 0.03, a[1], a[2]], [b[0] + 0.03, b[1], b[2]], 0.035, 0.035, 4) } for (const h of [h0, h1]) m.bar(o(u0, h), o(u1, h), 0.05, 0.05, 4) }
  pane(south, 10.1, 11.9, 13.7, 15.5); pane(east, 9.1, 9.9, 13.7, 15.5); pane(south, 11.5, 12.3, 9.6, 11.5); pane(east, 6.4, 8.1, 11.2, 13.1); pane(east, 4.7, 5.8, 11, 14.4)
  // paintings on the wall: only patches of colour, what they show is not copied. guess: outlines
  const patch = (o: typeof east, col: number, q: [number, number][]) => { m.look({ ...WHITE, col, age: 0.6 }); const p = q.map(([u, h]) => o(u, h)); for (let i = 2; i < p.length; i++) tri(m, p[0], p[i - 1], p[i]) }
  patch(south, 0xb7a39a, [[17.4, 9.1], [12.7, 9.3], [12.7, 13.4], [13.6, 14.2]]); patch(east, 0x9db2bd, [[4.4, 10], [0.4, 10.1], [1, 13.2], [4.4, 15.2]])
  // corner window of the north block
  m.look(DARK); m.quad(P(15.6, 69.04, 6.4), P(9.4, 69.04, 6.4), P(9.4, 69.04, 8.4), P(15.6, 69.04, 8.4)); m.quad(P(16.54, 66.6, 7.7), P(16.54, 68.7, 7.7), P(16.54, 68.7, 8.4), P(16.54, 66.6, 8.4)); m.look({ ...WHITE, col: 0xdfe5e6 }); for (let u = 9.4; u < 15.8; u += 1.55) m.bar(P(u, 69.1, 6.4), P(u, 69.1, 8.4), 0.06, 0.06, 4); m.bar(P(9.4, 69.1, 7.4), P(15.6, 69.1, 7.4), 0.05, 0.05, 4)
  // doors and glass behind the columns, windows of the south part. guess: number and size, a hedge hides them in the photo
  const wall = (u0: number, u1: number, v: number, h0: number, h1: number) => m.quad(P(u1, v, h0), P(u0, v, h0), P(u0, v, h1), P(u1, v, h1))
  m.look(DARK); wall(24, 37, 62.03, 0.1, 3.4); for (let u = 40; u < 80; u += 4.4) wall(u, u + 2.6, 64.53, 3.6, 5.4); for (let u = -6; u < 11; u += 4.6) wall(u, u + 2.4, 72.63, 1.1, 2.8)
  m.look({ ...WHITE, col: 0x9da6a8 }); for (let u = 24; u < 37.1; u += 1.45) m.bar(P(u, 62.08, 0.1), P(u, 62.08, 3.4), 0.045, 0.045, 4)
  // the board: dark red, pale words. The photo shows its place and that the line ends in INDOOR STADIUM; the name is the building's own.
  m.push().move(...P(30.6, 69.42, 0)).turn(-90 - 4); m.look({ col: 0x53221f, rough: 0.6, age: 0.5 }); m.box(0, 6.6, 0, 14, 0.85, 0.16, ''); m.look({ col: 0xd9d2c4, rough: 0.6, age: 0.3 }); words(m, 'KOTLA VIJAYA BHASKARA REDDY INDOOR STADIUM', 0, 6.83, 0.1, 0.4, { mid: true, d: 0.03 }); m.pop()
}
