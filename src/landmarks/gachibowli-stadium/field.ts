// Pitch, track and floodlights. Track: eight lanes of 400 m (published); it lies round the mapped pitch. Masts: places from the open height map and three lines of sight, height from the photo.
import { TEX } from '../../core/texindex.ts'
import type { Look, Mesher, V3 } from '../../core/mesh.ts'
import type { Ctx } from '../../core/types.ts'
import type { Part } from '../index.ts'
import { AT, type P2 } from './ring.ts'

const PITCH: P2 = [6, 1.4], HALF = 42.2, INNER = 36.5, LANE = 1.22, N = 30
/** Point of a line `r` metres round the two centres of the bends, u 0..1 once round; straights and bends cut into N pieces each. */
const LOOP: readonly (readonly [number, number, number, number])[] = (() => { const o: [number, number, number, number][] = []; for (let k = 0; k < N; k++) o.push([1, 0, 0, HALF - 2 * HALF * k / N]); for (let k = 0; k < N; k++) o.push([Math.cos(Math.PI * k / N), -Math.sin(Math.PI * k / N), 0, -HALF]); for (let k = 0; k < N; k++) o.push([-1, 0, 0, -HALF + 2 * HALF * k / N]); for (let k = 0; k < N; k++) o.push([-Math.cos(Math.PI * k / N), Math.sin(Math.PI * k / N), 0, HALF]); return o })()
const lie = (c: Ctx, y: number, x: number, z: number, up: number, at: P2 = AT): V3 => [x, c.ground.base(at[0] + x, at[1] + z) - y + up, z]
const round = (k: number, r: number, mid: P2): P2 => { const [a, b, x, z] = LOOP[(k + LOOP.length) % LOOP.length]; return [mid[0] + x + a * r, mid[1] + z + b * r] }
const strip = (m: Mesher, c: Ctx, y: number, r0: number, r1: number, up: number, mid: P2, at: P2) => { for (let k = 0; k < LOOP.length; k++) { const a = round(k, r1, mid), b = round(k + 1, r1, mid), d = round(k + 1, r0, mid), e = round(k, r0, mid); m.quad(lie(c, y, ...a, up, at), lie(c, y, ...b, up, at), lie(c, y, ...d, up, at), lie(c, y, ...e, up, at)) } }
const RED: Look = { col: 0xa84a3c, rough: 0.92, age: 0.55 }, GREEN: Look = { tex: TEX.lawn, rough: 0.95, age: 0.5 }, LINE: Look = { col: 0xe9e7e0, rough: 0.8, age: 0.4 }
const patch = (m: Mesher, c: Ctx, y: number, x0: number, z0: number, x1: number, z1: number, up: number, s = 6) => { const u = Math.max(1, Math.ceil((x1 - x0) / s)), v = Math.max(1, Math.ceil((z1 - z0) / s)), X = (i: number) => x0 + (x1 - x0) * i / u, Z = (j: number) => z0 + (z1 - z0) * j / v; for (let i = 0; i < u; i++) for (let j = 0; j < v; j++) m.quad(lie(c, y, X(i), Z(j + 1), up), lie(c, y, X(i + 1), Z(j + 1), up), lie(c, y, X(i + 1), Z(j), up), lie(c, y, X(i), Z(j), up)) }
const surface = (mid: P2, at: P2): Part => (m, c, y) => { m.look(RED); for (let k = 0; k < 4; k++) strip(m, c, y, INNER + LANE * 2 * k, INNER + LANE * 2 * (k + 1) + (k === 3 ? 0.4 : 0), 0.06, mid, at) }
const marks = (mid: P2, at: P2): Part => (m, c, y) => { m.look(LINE); for (let k = 0; k <= 8; k++) strip(m, c, y, INNER + LANE * k - 0.03, INNER + LANE * k + 0.03, 0.085, mid, at) }
export const track = surface(PITCH, AT), lanes = marks(PITCH, AT)
/** Practice ground south-west of the stadium: its track of the same size shows in the satellite picture round the mapped pitch (way/634841300), and in the front of the photo. */
export const FIELD: [number, number] = [-4300, -762], practice = [surface([0, 0], FIELD), marks([0, 0], FIELD)] as const
/** The grass inside the track with the pitch of 105 by 68 m, in the colours of the satellite picture. */
export const grass: Part = (m, c, y) => { m.look(GREEN); patch(m, c, y, PITCH[0] - 35, PITCH[1] - 56, PITCH[0] + 35, PITCH[1] + 56, 0.05); m.look(LINE); const w = 0.06, L = (x0: number, z0: number, x1: number, z1: number) => patch(m, c, y, PITCH[0] + Math.min(x0, x1) - w, PITCH[1] + Math.min(z0, z1) - w, PITCH[0] + Math.max(x0, x1) + w, PITCH[1] + Math.max(z0, z1) + w, 0.075)
  for (const s of [-1, 1]) { L(34 * s, -52.5, 34 * s, 52.5); L(-34, 52.5 * s, 34, 52.5 * s); L(-20.16, 36 * s, 20.16, 36 * s); for (const t of [-1, 1]) L(20.16 * t, 36 * s, 20.16 * t, 52.5 * s) } L(-34, 0, 34, 0)
  for (let k = 0; k < 24; k++) { const a = k * Math.PI / 12, b = (k + 1) * Math.PI / 12, p = (r: number, t: number) => lie(c, y, PITCH[0] + r * Math.cos(t), PITCH[1] + r * Math.sin(t), 0.075); m.quad(p(9.09, b), p(9.21, b), p(9.21, a), p(9.09, a)) }
  for (const s of [-1, 1]) { const g = c.ground.base(AT[0] + PITCH[0], AT[1] + PITCH[1] + 52.5 * s) - y, z = PITCH[1] + 52.5 * s; for (const t of [-1, 1]) m.bar([PITCH[0] + 3.72 * t, g, z], [PITCH[0] + 3.72 * t, g + 2.5, z], 0.06, 0.06, 6); m.bar([PITCH[0] - 3.72, g + 2.5, z], [PITCH[0] + 3.72, g + 2.5, z], 0.06, 0.06, 6) } }
/** Floodlight masts at the four corners, from AT. The south-eastern one follows from its line of sight and the other three. */
export const MASTS: readonly P2[] = [[-73.4, -110.6], [65.6, -118.6], [-73.4, 112.4], [70.6, 114.4]]
export const TALL = 53
export const masts = (far: boolean, which = MASTS): Part => (m, c, y) => { for (const [x, z] of which) { const g = c.ground.base(AT[0] + x, AT[1] + z) - y, L = Math.hypot(PITCH[0] - x, PITCH[1] - z), dx = (PITCH[0] - x) / L, dz = (PITCH[1] - z) / L
  m.look({ tex: TEX.galvanised, col: 0x9aa09f, rough: 0.55, metal: 0.4, age: 0.3 }).bar([x, g - 0.5, z], [x, 21, z], 0.62, 0.5, far ? 5 : 12).bar([x, 21, z], [x, 43.6, z], 0.46, 0.33, far ? 5 : 12); if (!far) m.box(x, 43.2, z, 2.6, 0.12, 2.6, '')
  // The bank of lamps leans over the field.
  const P = (u: number, v: number, o = 0): V3 => [x + dx * (0.9 + 2.4 * v + o) - dz * u * 2.6, 44 + (TALL - 44) * v - o * 0.25, z + dz * (0.9 + 2.4 * v + o) + dx * u * 2.6]
  if (far) { m.look({ col: 0x8d9290, rough: 0.6, metal: 0.3 }).quad(P(1, 0), P(-1, 0), P(-1, 1), P(1, 1)).quad(P(-1, 0), P(1, 0), P(1, 1), P(-1, 1)); continue }
  for (const u of [-1, 0, 1]) m.bar(P(u, 0), P(u, 1), 0.08, 0.08, 5); m.bar([x, 43.6, z], P(0, 0.55), 0.14, 0.1, 6).bar([x, 43.6, z], P(0, 0.02), 0.1, 0.1, 5)
  for (let r = 0; r < 7; r++) { const v = r / 6; m.look({ tex: TEX.galvanised, col: 0x9aa09f, rough: 0.55, metal: 0.4 }).bar(P(-1.05, v), P(1.05, v), 0.06, 0.06, 4); for (let k = 0; k < 6; k++) { const u = -0.88 + k * 0.352, a = P(u, v, 0.12), b = P(u, v, 0.62); m.look({ col: 0x5b605f, rough: 0.5, metal: 0.4 }).bar(a, b, 0.12, 0.25, 6); m.look({ col: 0xdfe6e8, rough: 0.2, glow: 0.12 }); const o = P(u, v, 0.63), n = 6, ring = Array.from({ length: n }, (_, i) => { const t = i / n * 2 * Math.PI; return [o[0] - dz * 0.25 * Math.cos(t), o[1] + 0.25 * Math.sin(t), o[2] + dx * 0.25 * Math.cos(t)] as V3 }); m.quad(ring[0], ring[1], ring[2], ring[3]).quad(ring[3], ring[4], ring[5], ring[0]).quad(ring[3], ring[2], ring[1], ring[0]).quad(ring[0], ring[5], ring[4], ring[3]) } } } }
