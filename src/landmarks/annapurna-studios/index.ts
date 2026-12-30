// The two gates of Annapurna Studios off Road No. 5. Their places are OpenStreetMap's (nodes 11221891210 and 11221891211); the studio floors behind them are in pipeline/jubilee-hills/towers.json.
// guess: everything about their shape, no open photo shows them. Facts: docs/research/landmarks/annapurna-studios.json
import type { Landmark } from '..'
import { letters, textWidth } from '../../build/letters'
import { BUCKET, PATTERN, type Look, type Mesher } from '../../core/mesh'
import { TEX } from '../../core/texindex'

interface Gate { id: string; name: string; at: [number, number]; /** compass heading in which one drives in */ h: number; /** clear width */ w: number; main: boolean }
const GATES: Gate[] = [{ id: 'annapurna-studios', name: 'Annapurna Studios', at: [4314.5, 954.6], h: 200, w: 7, main: true }, { id: 'annapurna-east-gate', name: 'Annapurna Studios, east gate', at: [4428.5, 997.2], h: 249, w: 6.4, main: false }]
const WALL: Look = { tex: TEX.plaster_stained, col: 0xe3dfd3, rough: 0.85, age: 0.45 }, CLAD: Look = { tex: TEX.granite_clad, col: 0x6b5a4c, rough: 0.5, age: 0.3 }, IRON: Look = { col: 0x33363a, rough: 0.55, metal: 0.4, age: 0.4 }, NAME: Look = { col: 0xe9e2cf, rough: 0.45, metal: 0.2, age: 0.1, glow: 0.25 }
const gate = (g: Gate, far: boolean) => (m: Mesher) => {
  const e = g.w / 2, H = g.main ? 5.1 : 4.2; m.push().turn(g.h); m.look(CLAD); for (const k of [-1, 1]) m.box(k * (e + 0.55), -0.6, 0, 1.1, H + 0.6, 1.1, 'b'); m.look(WALL); for (const k of [-1, 1]) m.box(k * (e + 1.1 + 3.2), -0.8, 0, 6.4, 3.2, 0.28, 'b')
  m.look(CLAD); m.box(0, H - 1.05, 0, g.w, 1.05, 0.5, ''); if (far) { m.pop(); return }
  // the name on both faces, coping, a leaf that slides behind the wall, lamps
  m.look(NAME); const t = 'Annapurna Studios', h = Math.min(0.5, 0.5 * (g.w - 0.7) / textWidth(t, 0.5)); for (const k of [0, 180]) { m.push().turn(k); letters(m, t, 0, H - 0.52 - h / 2, 0.26, h, 0.06); m.pop() }
  m.look({ ...WALL, col: 0xbdb6a6 }); for (const k of [-1, 1]) { m.box(k * (e + 4.3), 2.4, 0, 6.5, 0.12, 0.42, ''); m.box(k * (e + 0.55), H, 0, 1.3, 0.14, 1.3, '') } m.box(0, H, 0, g.w, 0.1, 0.7, '')
  const x0 = e * 0.35, x1 = e + 4.4; m.look(IRON); for (const y of [0.12, 1.1, 2.2]) m.box((x0 + x1) / 2, y, -0.42, x1 - x0, 0.08, 0.06, ''); m.look({ tex: PATTERN.bars, pitch: 0.13, fill: 0.3, col: 0x33363a, rough: 0.55, metal: 0.4 }, BUCKET.CUT); m.quad([x0, 0.14, -0.42], [x1, 0.14, -0.42], [x1, 2.2, -0.42], [x0, 2.2, -0.42]); m.quad([x1, 0.14, -0.42], [x0, 0.14, -0.42], [x0, 2.2, -0.42], [x1, 2.2, -0.42])
  m.look({ col: 0xfff1d2, glow: 0.9, age: 0 }); for (const k of [-1, 1]) m.box(k * (e + 0.55), H + 0.14, 0, 0.3, 0.32, 0.3, 'b')
  // cabin of the guards
  m.push().move(-e - 3, 0, -2.6); m.look(WALL); m.box(0, -0.6, 0, 2.6, 3.3, 2.4, 'b'); m.look({ ...WALL, col: 0x8f8676 }); m.box(0, 2.7, 0, 3.1, 0.16, 2.9, ''); m.look({ col: 0x222a2e, rough: 0.2, metal: 0.3 }); m.box(1.31, 1.0, 0, 0.03, 1.1, 1.3, 'w'); m.box(0, 1.0, 1.21, 1.4, 1.1, 0.03, 'n'); m.pop(); m.pop()
}
export const each: Landmark[] = GATES.map(g => ({
  id: g.id, name: g.name, at: g.at, r: 14, reach: 260, near: gate(g, false), far: gate(g, true),
  solids(s, c) { const a = g.h * Math.PI / 180, C = Math.cos(a), S = Math.sin(a), y = c.ground.base(...g.at), e = g.w / 2, p = (x: number, z: number): [number, number] => [g.at[0] + C * x - S * z, g.at[1] + S * x + C * z]
    for (const k of [-1, 1]) { const Q = [p(k * e, -0.55), p(k * (e + 1.1), -0.55), p(k * (e + 7.5), -0.2), p(k * (e + 7.5), 0.2), p(k * (e + 1.1), 0.55), p(k * e, 0.55)]; Q.forEach((q, i) => s.addWall(...q, ...Q[(i + 1) % Q.length], y - 1, y + 4)) } }
}))
