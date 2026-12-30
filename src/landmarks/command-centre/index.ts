import type { Landmark, Part } from '..'
import type { Look, Mesher } from '../../core/mesh'
import { ROOMS } from '../../core/mesh'
import { TEX } from '../../core/texindex'
import { PANE } from '../../core/glass'
import { letters } from '../../build/letters'
/**
 * Telangana State Police Integrated Command and Control Centre on Road No. 12, opened on 4 August 2022: a frame like a cube of 100 by 56 m. Tower A in the south-west has 20 storeys and a helipad (83.5 m), tower B in the
 * north-east 16; two storeys with a museum and a gallery span the whole square between them at 54 to 64 m, solar cells on their roof and on the blue skin; a rounded block of four storeys hangs between the towers on
 * slanting columns; the auditorium stands beside it. Storeys and total height: newspapers of August 2022. Plan and levels: measured from an open street photo of 5 February 2021 and a photo of the building site (+-2 m),
 * and from the open height map. guess: the north and east sides, the colour of the glass behind, the inside. Facts: docs/research/landmarks/command-centre.json.
 * Frame: x to the east, z to the south, 0 in the middle; heights count from the plaza, which lies level with Road No. 12. The land falls 9 m to the north-east, so two basements show there.
 */
const AT: [number, number] = [4738, 2578], PLAZA = 30.6, W = -50, E = 49.5, N = -27.5, S = 28, STOREY = 3.92
const LOW = 53.6, TOP = 64.2, HANG: [number, number] = [STOREY * 4, STOREY * 8]
const WHITE: Look = { tex: TEX.acp_panel, col: 0xdfe1df, rough: 0.45, metal: 0.1, age: 0.25 }, STONE: Look = { tex: TEX.granite_clad, col: 0x9c958a, rough: 0.6, age: 0.4 }, STEEL: Look = { col: 0xc4c8c9, rough: 0.35, metal: 0.6, age: 0.2 }
type Skin = 'cells' | 'pane' | 'dark'
const skin = (m: Mesher, s: Skin, seed: number) => {
  if (s === 'cells') m.glass(0x35509a, 0.5, 0.03, seed, { rooms: ROOMS.dark, spandrel: 0, joints: 2 }); else if (s === 'pane') m.glass(0x4f8580, 0.55, 0.4, seed, { rooms: ROOMS.office, spandrel: 0.16, joints: 1 }); else m.glass(...PANE.darkGreen, 0.35, seed, { rooms: ROOMS.lobby, spandrel: 0.05, joints: 1 })
}
/** One face of a block, seen from outside: blue cells of 1.5 by 1.3 m, or panes of a storey. */
const face = (m: Mesher, side: 'n' | 's' | 'e' | 'w', a: number, b: number, at: number, y0: number, y1: number, s: Skin, seed = 1) => {
  skin(m, s, seed); const L = b - a, u = Math.max(1, Math.round(L / 1.52)), v = s === 'cells' ? Math.round((y1 - y0) / (STOREY / 3)) : Math.max(1, Math.round((y1 - y0) / STOREY))
  if (side === 's') m.quad([a, y0, at], [b, y0, at], [b, y1, at], [a, y1, at], 0, 0, u, v); else if (side === 'n') m.quad([b, y0, at], [a, y0, at], [a, y1, at], [b, y1, at], 0, 0, u, v)
  else if (side === 'e') m.quad([at, y0, b], [at, y0, a], [at, y1, a], [at, y1, b], 0, 0, u, v); else m.quad([at, y0, a], [at, y0, b], [at, y1, b], [at, y1, a], 0, 0, u, v)
}
const block = (m: Mesher, x0: number, x1: number, z0: number, z1: number, y0: number, y1: number, s: Partial<Record<'n' | 's' | 'e' | 'w', Skin>>, seed = 1) => { for (const k of ['n', 's', 'e', 'w'] as const) if (s[k]) face(m, k, ...(k === 'n' || k === 's' ? [x0, x1, k === 'n' ? z0 : z1] as const : [z0, z1, k === 'w' ? x0 : x1] as const), y0, y1, s[k]!, seed + 'nsew'.indexOf(k)) }
/** Tower A: cells round the south-west corner, a slot of glass beside them, a smaller top storey under the roof plate. */
const A = { x0: W, x1: -18, z0: 4, z1: S, slotX: -30, slotZ: 9.8, skin: 71, roof: 77.6 }
const towerA = (far: boolean): Part => m => {
  face(m, 's', A.x0, A.slotX, A.z1, 4.6, A.skin, 'cells'); face(m, 'w', A.slotZ, A.z1, A.x0, 4.6, A.skin, 'cells', 2); const d = far ? 0 : 0.7
  face(m, 's', A.slotX, A.x1, A.z1 - d, 0, A.roof, 'pane', 3); face(m, 'w', A.z0, A.slotZ, A.x0 + d, 0, A.roof, 'pane', 4); face(m, 'e', A.z0, A.z1 - d, A.x1, 0, A.roof, 'pane', 5); face(m, 'n', A.x0 + d, A.x1, A.z0, 0, A.roof, 'pane', 6)
  block(m, A.x0 + 1.1, A.slotX, A.slotZ, A.z1 - 1.1, A.skin, A.roof, { s: 'dark', w: 'dark' }, 20); block(m, A.x0 + 1.4, A.slotX, A.slotZ, A.z1 - 1.4, 0, 4.6, { s: 'dark', w: 'dark' }, 24)
  m.look(WHITE); m.box((A.x0 + A.x1) / 2, A.roof, (A.z0 + A.z1) / 2, A.x1 - A.x0 + 0.9, 0.8, A.z1 - A.z0 + 0.9, '')
  // helipad on a steel frame
  const hx = -36, hz = 16, R = 10.5, h = 82.9; m.look({ col: 0x7e8a86, rough: 0.8, age: 0.4 }); m.lathe(hx, h, hz, [[0.01, 0], [R, 0], [R, 0.6], [0.01, 0.6]], far ? 12 : 28); if (far) return
  m.look({ ...WHITE, col: 0xf0f0ec }); m.lathe(hx, h + 0.61, hz, [[R - 0.9, 0], [R - 0.5, 0.01], [R - 0.5, 0]], 28); for (const s of [-1, 1]) m.box(hx + s * 1.7, h + 0.6, hz, 0.6, 0.02, 5, 'b'); m.box(hx, h + 0.6, hz, 2.8, 0.02, 0.6, 'b')
  m.look(STEEL); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, c = Math.cos(a), s = Math.sin(a); m.bar([hx + c * 6, A.roof + 0.8, hz + s * 6], [hx + c * 9, h, hz + s * 9], 0.18, 0.14, 6); m.bar([hx + c * 6, A.roof + 0.8, hz + s * 6], [hx + c * 3, h, hz + s * 3], 0.12, 0.12, 5) }
  for (let k = 0; k < 3; k++) for (let i = 0; i < 24; i++) { if (k) break; const a = i * Math.PI / 12, b = (i + 1) * Math.PI / 12, r = R + 1.3; m.bar([hx + Math.cos(a) * r, h + 0.2, hz + Math.sin(a) * r], [hx + Math.cos(b) * r, h + 0.2, hz + Math.sin(b) * r], 0.05, 0.05, 4) }
  m.look({ ...WHITE, col: 0xc9cbc8 }); m.box(-23.5, A.roof + 0.8, 9.5, 7, 3.2, 8, 'b'); m.look(WHITE); for (let f = 1; f < 19; f++) m.box((A.slotX + A.x1) / 2, f * STOREY - 0.12, A.z1 - 0.62, A.x1 - A.slotX, 0.24, 0.16, 'n')
  for (const x of [A.x0 + 2, A.x0 + 8, A.x0 + 14, A.slotX]) m.box(x, 0, A.z1 - 0.5, 0.9, 4.6, 0.9, 'tb'); for (const z of [A.slotZ + 0.6, 17, 23]) m.box(A.x0 + 0.5, 0, z, 0.9, 4.6, 0.9, 'tb')
}
/** Tower B in the north-east and the two piers that carry the plate at the other corners. */
const B = { x0: 22, z1: 12 }
const rest = (far: boolean): Part => m => {
  block(m, B.x0, E, N, B.z1, 0, LOW, { n: 'pane', e: 'pane', s: 'dark', w: 'dark' }, 30); block(m, W, -40, N, N + 9.6, 0, LOW, { n: 'cells', w: 'cells', s: 'pane', e: 'pane' }, 40); block(m, E - 9.8, E, S - 9.6, S, 0, LOW, { n: 'pane', w: 'pane', s: 'cells', e: 'cells' }, 44); if (far) return
  m.look(WHITE); for (let f = 1; f < 14; f++) { const y = f * STOREY - 0.12; m.box((B.x0 + E) / 2, y, B.z1 + 0.1, E - B.x0, 0.24, 0.3, 'n'); m.box(B.x0 - 0.1, y, (N + B.z1) / 2, 0.3, 0.24, B.z1 - N, 'e'); m.box(E + 0.08, y, (N + B.z1) / 2, 0.16, 0.24, B.z1 - N, 'w'); m.box((B.x0 + E) / 2, y, N - 0.08, E - B.x0, 0.24, 0.16, 's') }
}
/** The two storeys that span everything: truss behind blue cells, white below, rows of solar panels above. */
const plate = (far: boolean): Part => m => {
  block(m, W, E, N, S, LOW, TOP, { n: 'cells', e: 'cells', s: 'cells', w: 'cells' }, 50); m.look(WHITE); m.quad([W, LOW, N], [E, LOW, N], [E, LOW, S], [W, LOW, S]); m.look({ tex: TEX.concrete, col: 0xb9b6ad, rough: 0.9 }); m.quad([W, TOP, S], [E, TOP, S], [E, TOP, N], [W, TOP, N]); if (far) return
  m.look(WHITE); for (const [x, z, w, d] of [[(W + E) / 2, N, E - W, 0.5], [(W + E) / 2, S, E - W, 0.5], [W, (N + S) / 2, 0.5, S - N], [E, (N + S) / 2, 0.5, S - N]]) { m.box(x, TOP, z, w + 0.5, 0.35, d, 'b'); m.box(x, LOW - 0.35, z, w + 0.2, 0.7, d, '') }
  m.look(STEEL); for (let x = W + 8; x < E; x += 8.2) m.box(x, LOW - 0.5, (N + S) / 2, 0.4, 0.5, S - N - 1, 't'); for (let z = N + 7; z < S; z += 8) m.box((W + E) / 2, LOW - 0.35, z, E - W - 1, 0.35, 0.3, 't')
  m.glass(0x24376f, 0.5, 0, 9, { rooms: ROOMS.dark, spandrel: 0, joints: 2 }); for (let z = N + 3; z < S - 3; z += 3.1) { const x0 = z > A.z0 - 2.5 ? A.x1 + 2 : W + 3; m.quad([x0, TOP + 0.35, z + 2], [E - 3, TOP + 0.35, z + 2], [E - 3, TOP + 1, z], [x0, TOP + 1, z], 0, 0, Math.round((E - 3 - x0) / 1.1), 1) }
}
/** The rounded block between the towers, on slanting columns. */
const hang = (far: boolean): Part => m => {
  const r = 11, cz = 1, P: [number, number][] = [], n = far ? 4 : 12; for (let i = 0; i <= n; i++) { const a = -Math.PI / 2 - Math.PI * i / n; P.push([-7 + Math.cos(a) * r, cz + Math.sin(a) * r]) } P.push([B.x0, cz + r], [B.x0, cz - r]); const [y0, y1] = HANG
  skin(m, 'pane', 60); m.wall([...P].reverse(), y0, y1, true, 1 / 1.5, 1 / STOREY); m.look(WHITE); m.cap(P, y1); m.cap(P, y0, false); if (!far) for (let f = 0; f <= 4; f++) { const y = y0 + f * STOREY, Q = [...P].reverse().map(([x, z]): [number, number] => [x + (x < 0 ? -0.18 : 0), z + Math.sign(z - cz) * 0.18]); m.wall(Q, y - 0.22, y + 0.22, true); m.cap(Q, y + 0.22); m.cap(Q, y - 0.22, false) }
  m.look({ ...WHITE, tex: 0, col: 0xeeeeea }); for (const x of [-12, -1, 10, 19]) for (const z of [-7, 9]) for (const s of [-1, 1]) m.bar([x, 0, z], [x + s * 3.6, y0 - 0.2, z], 0.42, 0.42, far ? 4 : 10)
}
/** Plaza on its two basements, steps to the south-west, the auditorium and the name. */
const ground = (far: boolean): Part => m => {
  m.look(STONE); m.box((W + E) / 2, -13, (N + S) / 2, E - W, 13, S - N, 'b'); if (!far) { m.look({ tex: TEX.footpath_tile, col: undefined, rough: 0.8 }); m.quad([W, 0.02, S], [E, 0.02, S], [E, 0.02, N], [W, 0.02, N]); m.look({ col: 0x23282a, rough: 0.9 }); for (let i = 0; i < 9; i++) for (const y of [-3.4, -7]) m.box(-26 + i * 8.4, y, N - 0.03, 6.2, 1.9, 0.06, 's'); for (let i = 0; i < 4; i++) m.box(E + 0.03, -7, -20 + i * 9, 0.06, 1.9, 6.4, 'w')
    m.look(STEEL); for (const y of [0.55, 1.05]) { m.bar([W + 12, y, N + 0.2], [E - 0.2, y, N + 0.2], 0.04, 0.04, 5); m.bar([E - 0.2, y, N + 0.2], [E - 0.2, y, S - 0.2], 0.04, 0.04, 5) } }
  const x0 = 52, x1 = 67, z0 = -13, z1 = 12, y1 = 13.6; m.look({ tex: TEX.acp_panel, col: 0xc9c6bd, rough: 0.5, age: 0.3 }); m.box((x0 + x1) / 2, -13, (z0 + z1) / 2, x1 - x0, 13 + y1, z1 - z0, 'b'); face(m, 's', x0 + 1, x1 - 1, z1 + 0.06, 0.2, 5, 'dark', 70); if (far) return
  m.look(WHITE); m.box((x0 + x1) / 2, y1, (z0 + z1) / 2, x1 - x0 + 0.6, 0.6, z1 - z0 + 0.6, 'b'); m.box((x0 + x1) / 2, 5, z1 + 1.2, x1 - x0, 0.35, 2.6, ''); m.box(50.7, 4.2, 0, 2.8, 0.35, 5, '')
  m.look({ col: 0xf1f1ec, rough: 0.5, glow: 0.4 }); m.push().move(-24, 5.6, A.z1 - 0.2); letters(m, 'TELANGANA STATE POLICE', 0, 0, 0.1, 0.62, 0.1); m.pop()
}
const lift = (f: Part): Part => (m, c, y) => { m.push().move(0, PLAZA - y, 0); f(m, c, y); m.pop() }
const pieces = (far: boolean) => [ground, towerA, rest, plate, hang].map(f => lift(f(far))), near = pieces(false), massing = pieces(true)
const centre: Landmark = {
  id: 'command-centre', name: 'Telangana Police Command and Control Centre', at: AT, r: 76, reach: 560, near: near[0], parts: near.slice(1), far(m, c, y) { for (const f of massing) f(m, c, y) },
  solids(s) { const box = (x0: number, x1: number, z0: number, z1: number, h: number) => { const P = [[x0, z0], [x1, z0], [x1, z1], [x0, z1]]; P.forEach(([x, z], i) => { const [a, b] = P[(i + 1) % 4]; s.addWall(AT[0] + x, AT[1] + z, AT[0] + a, AT[1] + b, PLAZA - 14, PLAZA + h) }) }; box(W, E, N, S, 60); box(52, 67, -13, 12, 13) }
}
export default centre
