// Tank Bund, the dam of 1562 between Hussain Sagar and the lower town: the wall over the water with its black railing, the lamps, the 34 statues that N. T. Rama Rao had put up in 1987 and 1988 and two later ones at the north end, the pavilions of 2021
// and the blue railing at the back. Places: site.ts, from street photos of 22 August 2025 (pipeline/hussain-sagar/bund.py). Shapes and sizes: the same photos and those of 13 October 2025 (Mapillary, CC BY-SA 4.0, looked at only), against people
// and an auto rickshaw, +-10 %. guess: faces, folds, the small print on the plaques, the pavilions' backs, everything about Yerrapragada. Facts: docs/research/landmarks/tank-bund.json
import type { Landmark, Part } from '../index.ts'
import { BUCKET, PATTERN, type Look, type Mesher, type V3 } from '../../core/mesh.ts'
import { TEX } from '../../core/texindex.ts'
import { astride, figure, horse, type Pose } from '../figure.ts'
import { word } from '../metro-stations/boards.ts'
import { BACK, LAMPS, PAVILIONS, STATUES, WALL } from './site.ts'
import words from './words.json' with { type: 'json' }

const IRON: Look = { col: 0x1f1e1d, rough: .5, metal: .35, age: .2 }, PINK: Look = { tex: TEX.granite_clad, col: 0xb3a093, rough: .7, age: .35 }, RED: Look = { tex: TEX.granite_clad, col: 0x9a5546, rough: .45, age: .2 }, PALE: Look = { tex: TEX.granite_clad, col: 0xa98d83, rough: .6, age: .3 }
const WHITE: Look = { tex: TEX.granite_clad, col: 0xc9c5bd, rough: .5, age: .2 }, BRONZE: Look = { col: 0x2b2927, rough: .38, metal: .55, age: .15 }, SLAB: Look = { col: 0x15171a, rough: .22, age: .05 }, GOLD: Look = { col: 0xd8a63a, rough: .5, metal: .3, age: 0 }, STONES: Look = { tex: TEX.stone_rubble, col: 0x8d857a, rough: .9, age: .7 }
const WOOD: Look = { col: 0x6b4a2c, rough: .55, metal: .2, age: .2 }, TILES: Look = { col: 0x8c4a35, rough: .8, age: .4 }, BLUE: Look = { col: 0x2b7ba3, rough: .5, age: .4 }

/** Who stands where; the rest of the figure is plain. */
const WHO: Record<string, Pose & { on?: 'horse' | 'rearing' }> = {
  bheem: { wear: 'dhoti', hat: 'turban', right: 'up', left: 'hip', holds: ['rifle'], garland: true }, rudrama: { on: 'horse', hat: 'crown', right: 'up', left: 'front', holds: ['sword'], over: 'cloak' }, mahbub: { wear: 'coat', hat: 'turban', over: 'cloak', left: 'hip' },
  radhakrishnan: { wear: 'coat', hat: 'turban' }, reddy: { wear: 'coat' }, gurajada: { wear: 'dhoti', over: 'shawl' }, raghava: { wear: 'coat', garland: true }, alluri: { wear: 'trousers', hat: 'bun', beard: true, left: [.32, 1.12, .2], holds: ['bow'] }, cotton: { wear: 'trousers', right: [.27, .95, .22], holds: ['staff'] },
  tripuraneni: { wear: 'dhoti', over: 'shawl', left: 'chest' }, venkayya: { wear: 'dhoti', hat: 'turban', right: [.27, 1.2, .16], left: 'chest', holds: ['flag'], garland: true }, veeresalingam: { wear: 'dhoti', left: 'front', right: 'chest', holds: ['book'] }, makhdoom: { wear: 'coat', right: 'front', left: 'back' },
  suravaram: { wear: 'dhoti', left: 'front', holds: ['book'] }, jashuva: { wear: 'dhoti', right: 'chest' }, mutnuri: { wear: 'robe', left: [.02, 1.12, .27], right: [.02, 1.1, .29], hat: 'curls' }, srisri: { wear: 'trousers', left: [.12, 1.45, .3] }, raghupathi: { wear: 'robe', beard: true, hat: 'turban', left: 'front' },
  tyagayya: { sit: 'cross', wear: 'dhoti', hat: 'turban', right: [.2, 1.3, .2], left: 'lap', holds: ['tambura'] }, ramadasu: { wear: 'dhoti', right: 'up', left: 'chest', hat: 'turban', beard: true }, krishnadevaraya: { wear: 'dhoti', hat: 'crown', over: 'cloak', right: 'hip', left: [.27, .95, .22] },
  kshetrayya: { sit: 'cross', wear: 'dhoti', hat: 'bun', right: [.2, 1.3, .2], left: 'front', holds: ['tambura'] }, veerabrahmendra: { sit: 'cross', wear: 'dhoti', hat: 'long', beard: true, right: [.26, 1.25, .3], left: 'lap' }, brahmanaidu: { wear: 'robe', hat: 'turban', beard: true, over: 'cloak', right: 'chest' },
  molla: { sit: 'cross', wear: 'robe', hat: 'bun', over: 'shawl', right: [.1, 1.05, .38], left: 'lap', holds: ['pen'] }, tanisha: { wear: 'coat', hat: 'crown', right: 'up', left: 'hip', over: 'cloak' }, siddhendra: { sit: 'dance', wear: 'dhoti', hat: 'bun', right: 'up', left: [.42, 1.3, .3] }, vemana: { sit: 'seat', wear: 'trousers', hat: 'bald', right: 'chest', left: 'lap' },
  potana: { sit: 'cross', wear: 'dhoti', hat: 'bun', over: 'shawl', right: [.1, 1.05, .38], left: 'lap', holds: ['pen'] }, annamayya: { wear: 'dhoti', hat: 'bun', right: [.16, 1.32, .16], left: [.5, 1.25, .25], holds: ['tambura'] }, yerrapragada: { sit: 'cross', wear: 'dhoti', over: 'shawl', right: [.1, 1.05, .38], left: 'lap', holds: ['pen'] },
  tikkana: { sit: 'cross', wear: 'dhoti', hat: 'turban', right: [.1, 1.05, .38], left: 'lap', holds: ['pen'] }, nannayya: { sit: 'cross', wear: 'dhoti', hat: 'bald', over: 'shawl', right: [.1, 1.05, .38], left: 'lap', holds: ['pen'] }, shalivahana: { on: 'rearing', hat: 'crown', right: 'up', left: 'front', holds: ['sword'], over: 'cloak' } }

/** A block whose sides lean inwards. */
function taper(m: Mesher, y0: number, y1: number, w0: number, d0: number, w1: number, d1: number) {
  const P = (w: number, d: number, y: number): V3[] => [[-w / 2, y, d / 2], [w / 2, y, d / 2], [w / 2, y, -d / 2], [-w / 2, y, -d / 2]], a = P(w0, d0, y0), b = P(w1, d1, y1); for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; m.quad(a[i], a[j], b[j], b[i]) } m.quad(b[0], b[1], b[2], b[3])
}
const wide = (p: Pose & { on?: string }) => p.on ? 1.5 : p.sit && p.sit !== 'dance' ? 1.3 : 1
/** Pedestal of red granite, 3.1 m: two steps, a base, a shaft that narrows upwards with its middle standing out on each side, a pale slab. `w`: how much wider than those of the standing ones. */
function pedestal(m: Mesher, name: string, w: number, near: boolean) {
  const stone = name === 'bheem' ? WHITE : RED, l = w > 1.4 ? 1.9 : w; m.look(name === 'bheem' ? WHITE : PALE).box(0, -.3, 0, 2.7 * w, .46, 2.7 * l); m.look(stone).box(0, .16, 0, 2.2 * w, .16, 2.2 * l).box(0, .32, 0, 1.62 * w, .5, 1.62 * l)
  if (near) { taper(m, .82, 2.86, 1.04 * w, 1.42 * l, .9 * w, 1.22 * l); taper(m, .82, 2.8, 1.42 * w, 1.04 * l, 1.22 * w, .9 * l) } else taper(m, .82, 2.86, 1.36 * w, 1.36 * l, 1.16 * w, 1.16 * l)
  m.look(name === 'bheem' ? WHITE : PALE).box(0, 2.86, 0, 1.0 * w, .24, 1.06 * l)
}
/** The black plate with the name; the smaller lines below are strokes, not words. */
function plate(m: Mesher, name: string, w: number) {
  const l = w > 1.4 ? 1.9 : w, W = (words as unknown as Record<string, Parameters<typeof word>[1][]>)[name], long = Math.max(...W.map(q => q.w)); m.push().move(0, 1.42, .71 * l - .03).tilt(-Math.atan(.1 * l / 2.04) * 180 / Math.PI); m.look(SLAB).box(0, 0, 0, .84 * w, .98, .05, 'bn'); m.look(GOLD)
  const em = Math.min(W.length > 1 ? .13 : .17, .76 * w * 1000 / long); W.forEach((q, i) => word(m, q, -q.w * em / 2000, W.length > 1 ? .76 - i * .16 : .68, .024, em, .004, 'front')); let x = 0; for (const [y, n] of [[.44, .3], [.32, .27], [.2, .2]]) for (x = -n * w; x < n * w - .02; x += .062) { const a = .03 + .022 * Math.abs(Math.sin(x * 91 + y * 37)); m.quad([x, y, .027], [x + a, y, .027], [x + a, y + .035, .027], [x, y + .035, .027]) } m.pop()
}
const TOP = 3.1
function statue(m: Mesher, name: string, fine: boolean) {
  const p = WHO[name] ?? {}, k = 1.49, w = wide(p); pedestal(m, name, w, fine); m.push().move(0, TOP, 0)
  if (p.on) {
    const a = p.on === 'rearing' ? 32 : 0; m.look(BRONZE); const [y, z] = horse(m, BRONZE, 1.3, fine, a, !a); m.push().move(0, y, z); astride(m, BRONZE, 1.32, fine); m.move(0, -.93 * 1.32 + .36 * 1.32, 0); figure(m, BRONZE, 1.32, { ...p, sit: 'ride' }, fine); m.pop(); if (a) m.look(BRONZE).box(0, 0, -.8, .8, .5, .9)
  } else {
    if (p.sit === 'cross') m.look(BRONZE).box(0, 0, .1 * k, .95 * k, .12, .8 * k); if (p.sit === 'seat') m.look(BRONZE).box(0, 0, -.05 * k, .6 * k, .5 * k, .5 * k); m.move(0, p.sit === 'cross' ? .12 : p.sit === 'dance' ? -.02 : 0, 0); figure(m, BRONZE, k, p, fine)
  }
  m.pop()
  if (name === 'tyagayya') { m.push().move(-3.4, 0, .3); pedestal(m, name, 1.3, fine); for (const [x, s, q] of [[-.42, .74, { wear: 'dhoti', hat: 'crown', right: 'chest' }], [0, .86, { wear: 'dhoti', hat: 'crown', right: [.3, 1.3, .1], holds: ['staff'] }], [.42, .72, { wear: 'robe', hat: 'crown' }]] as [number, number, Pose][]) { m.push().move(x * 1.1, TOP, 0); figure(m, BRONZE, s * 1.3, q, fine && x === 0); m.pop() } m.pop() }      // Rama with Sita and Lakshmana, whom he sang of
}

/** Lamp 8 m high: fluted foot, thin post with rings, an arm of two scrolls towards +z with a bell-shaped lantern. */
export function lamp(m: Mesher, detail: 0 | 1 | 2) {
  m.look(IRON); if (!detail) { m.bar([0, 0, 0], [0, 8, 0], .13, .05, 4); m.bar([0, 7.45, 0], [0, 7.5, 1.2], .03, .03, 3); m.look({ col: 0xf4e3bd, glow: 1, age: 0 }).box(0, 6.95, 1.2, .3, .2, .3, ''); return }
  if (detail === 1) { m.lathe(0, 0, 0, [[.24, 0], [.24, .12], [.2, .16], [.21, .35], [.13, .95], [.15, 1], [.15, 1.06], [.095, 1.12], [.075, 3.2], [.1, 3.22], [.1, 3.28], [.065, 3.3], [.045, 6.9], [.07, 6.92], [.07, 7], [.035, 7.05], [.03, 8], [.05, 8.03], [0, 8.2]], 8); const A: V3[] = [[0, 7.15, .02], [0, 7.5, .3], [0, 7.62, .7], [0, 7.5, 1.05], [0, 7.42, 1.2]]; for (let i = 0; i < 4; i++) m.bar(A[i], A[i + 1], .026, .022, 5)
    m.lathe(0, 6.98, 1.2, [[.3, .1], [.17, .2], [.09, .3], [.05, .42], [0, .45]], 8); m.look({ col: 0xffe9c4, glow: 1, rough: .4, age: 0 }).lathe(0, 6.98, 1.2, [[0, -.1], [.1, -.06], [.16, .04], [.16, .14]], 8); return }
  const curl = (y: number, z: number, r: number, turns: number, from: number, dir: number) => { let a: V3 | null = null; for (let i = 0; i <= 9; i++) { const t = i / 9, q = from + dir * t * turns * Math.PI * 2, R = r * (1 - .75 * t), b: V3 = [0, y + Math.sin(q) * R, z + Math.cos(q) * R]; if (a) m.bar(a, b, .016, .014, 4); a = b } }
  curl(7.62, 1.32, .16, 1.1, Math.PI, -1); curl(7.72, .16, .15, 1.1, -Math.PI / 2, 1); curl(7.3, .34, .13, 1, Math.PI, 1); curl(7.36, .78, .12, 1, Math.PI / 2, -1); for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2, c = Math.cos(a), s = Math.sin(a); m.bar([c * .225, .18, s * .225], [c * .145, .93, s * .145], .016, .01, 3) }
}

/** Pavilion: a square of 4.4 m on a granite floor with three steps to the pavement (+z), four posts with lattice brackets, a brass railing on three sides, a hipped roof of tiles with a knob. */
function pavilion(m: Mesher, near: boolean) {
  const h = 2.05; m.look(PALE).box(0, -.4, 0, 4.8, .85, 4.8); if (near) for (const [d, y] of [[.3, .3], [.6, .15]]) m.box(0, -.4, 2.4 + d / 2 + .0, 2, .4 + y, d, 'bn'); m.look(WOOD); for (const x of [-h, h]) for (const z of [-h, h]) near ? m.lathe(x, .45, z, [[.13, 0], [.13, .3], [.075, .36], [.07, 2.3], [.12, 2.36], [.12, 2.5]], 8) : m.box(x, .45, z, .16, 2.5, .16)
  for (const [x, z, w, d] of [[0, -h, 4.3, .16], [0, h, 4.3, .16], [-h, 0, .16, 4.3], [h, 0, .16, 4.3]]) m.box(x, 2.9, z, w, .2, d, '')
  const e = 2.75, r = .5; m.look(TILES); const C: V3[] = [[-e, 3.0, e], [e, 3.0, e], [e, 3.0, -e], [-e, 3.0, -e]], T: V3[] = [[-r, 4.45, r], [r, 4.45, r], [r, 4.45, -r], [-r, 4.45, -r]]; for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; m.quad(C[i], C[j], T[j], T[i]) } m.quad([-e, 3, -e], [e, 3, -e], [e, 3, e], [-e, 3, e]); m.box(0, 4.45, 0, 1, .12, 1); m.look(GOLD).lathe(0, 4.55, 0, [[.16, 0], [.2, .12], [.08, .22], [.1, .34], [0, .62]], near ? 8 : 4)
  if (!near) return
  for (const [a, b, f] of [[[-h, -h], [h, -h], 0], [[-h, -h], [-h, h], 90], [[h, -h], [h, h], 270]] as const) { m.look({ col: 0xb08a42, rough: .4, metal: .5 }); for (const y of [.62, 1.3]) m.bar([a[0], y, a[1]], [b[0], y, b[1]], .025, .025, 5); m.look({ tex: PATTERN.bars, col: 0xb08a42, rough: .4, pitch: .14, fill: .14 }, BUCKET.CUT); m.quad([a[0], .62, a[1]], [b[0], .62, b[1]], [b[0], 1.3, b[1]], [a[0], 1.3, a[1]]); m.quad([b[0], .62, b[1]], [a[0], .62, a[1]], [a[0], 1.3, a[1]], [b[0], 1.3, b[1]]) }
}
function brackets(m: Mesher) {
  const h = 2.05; for (const [x, z, dx, dz] of [[-h, -h, 1, 0], [-h, -h, 0, 1], [h, -h, -1, 0], [h, -h, 0, 1], [-h, h, 1, 0], [-h, h, 0, -1], [h, h, -1, 0], [h, h, 0, -1]]) { m.look(WOOD); let a: V3 = [x, 2.3, z]; for (let i = 1; i <= 5; i++) { const t = i / 5 * Math.PI / 2, b: V3 = [x + dx * .62 * (1 - Math.cos(t)), 2.3 + .6 * Math.sin(t), z + dz * .62 * (1 - Math.cos(t))]; m.bar(a, b, .022, .022, 4); a = b } m.bar([x + dx * .1, 2.86, z + dz * .1], [x + dx * .34, 2.52, z + dz * .34], .014, .014, 3); m.bar([x + dx * .3, 2.88, z + dz * .3], [x + dx * .12, 2.6, z + dz * .12], .014, .014, 3) }
}

// ---- the dam in pieces of some 210 m
const CUT = 215, N = Math.ceil((WALL[WALL.length - 1][1] - WALL[0][1]) / CUT), Z0 = WALL[0][1]
/** The wall's line between two parallels, cut where it crosses them. */
function part(z0: number, z1: number, L: readonly (readonly [number, number, number])[]) {
  const o: [number, number, number][] = [], at = (a: readonly number[], b: readonly number[], z: number): [number, number, number] => { const t = (z - a[1]) / (b[1] - a[1]); return [a[0] + (b[0] - a[0]) * t, z, a[2] + (b[2] - a[2]) * t] }
  for (let i = 0; i < L.length; i++) { const p = L[i], q = L[i + 1]; if (p[1] >= z0 && p[1] <= z1) o.push([...p]); if (q) for (const z of [z0, z1]) if (p[1] < z && q[1] > z) o.push(at(p, q, z)) } return o
}
const SLOPE = 3.6, BED = -48.2, HIGH = .45, OUT = .34      // from the wall down to the bed; height and thickness of the granite parapet over the pavement
/** Everything between two parallels. */
function piece(i: number): Landmark {
  const z0 = Z0 + i * CUT, z1 = i === N - 1 ? 1e5 : z0 + CUT, line = part(z0, z1, WALL), mid = line[line.length >> 1], at: [number, number] = [Math.round(mid[0]), Math.round(mid[1])], own = <T extends readonly [...unknown[]]>(L: readonly T[], k: number) => L.filter(q => (q[k] as number) >= z0 && (q[k] as number) < z1), S = STATUES.filter(q => q[2] >= z0 && q[2] < z1), P = own(PAVILIONS, 1), Q = own(LAMPS, 1), B = BACK.map(l => part(z0, z1, l)).filter(l => l.length > 1)
  const X = (q: readonly number[]) => q[0] - at[0], Z = (q: readonly number[]) => q[1] - at[1], GR = .17
  // outward (to the lake) at every corner
  const out = line.map((q, k) => { const a = line[Math.max(k - 1, 0)], b = line[Math.min(k + 1, line.length - 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l] })
  const off = (k: number, d: number, h: number, y: number): V3 => [X(line[k]) + out[k][0] * d, h + line[k][2] - y, Z(line[k]) + out[k][1] * d], bed = (k: number, d: number, y: number): V3 => [X(line[k]) + out[k][0] * d, BED - y, Z(line[k]) + out[k][1] * d]
  const wall = (m: Mesher, y: number, far: boolean) => { let u = 0; for (let k = 0; k + 1 < line.length; k++) { const L = Math.hypot(line[k + 1][0] - line[k][0], line[k + 1][1] - line[k][1]), h = GR + HIGH, j = k + 1
      m.look(STONES).quad(bed(k, SLOPE, y), bed(j, SLOPE, y), off(j, OUT + .02, -.25, y), off(k, OUT + .02, -.25, y), u, 0, u + L, 6); m.look(PINK); m.quad(off(k, OUT, -.3, y), off(j, OUT, -.3, y), off(j, OUT, h, y), off(k, OUT, h, y), u, 0, u + L, h + .3); m.quad(off(j, -.02, -.3, y), off(k, -.02, -.3, y), off(k, -.02, h, y), off(j, -.02, h, y), u, 0, u + L, h + .3)
      if (!far) { m.look(PALE); m.quad(off(j, -.06, h - .07, y), off(k, -.06, h - .07, y), off(k, -.06, h, y), off(j, -.06, h, y), u, 0, u + L, .07); m.quad(off(k, OUT + .05, h - .07, y), off(j, OUT + .05, h - .07, y), off(j, OUT + .05, h, y), off(k, OUT + .05, h, y), u, 0, u + L, .07) } m.quad(off(k, OUT + (far ? 0 : .05), h, y), off(j, OUT + (far ? 0 : .05), h, y), off(j, far ? 0 : -.06, h, y), off(k, far ? 0 : -.06, h, y), u, 0, u + L, .4); u += L }
    // the first and the last piece close the wall against the bank
    if (!far) for (const [k, s] of [[0, 1], [line.length - 1, -1]]) if (i === 0 && k === 0 || i === N - 1 && k > 0) { m.look(STONES); const a = off(k, 0, .15, y), b = off(k, 12, .15, y), c = bed(k, 12, y), d = bed(k, 0, y); s < 0 ? m.quad(d, c, b, a) : m.quad(c, d, a, b) } }
  /** Along the parapet: posts every 2.35 m, each third time two of them close together. */
  const rail = (m: Mesher, y: number, f: (a: V3, b: V3, n: number) => void) => { let n = 0; for (let k = 0; k + 1 < line.length; k++) { const a = off(k, OUT / 2 - .01, GR + HIGH, y), b = off(k + 1, OUT / 2 - .01, GR + HIGH, y), L = Math.hypot(b[0] - a[0], b[2] - a[2]), c = Math.max(1, Math.round(L / 2.35)), P = (t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; for (let j = 0; j < c; j++) f(P(j / c), P((j + 1) / c), n++) } }
  const panels: Part = (m, _, y) => {
    rail(m, y, (a, b, n) => { m.look(IRON).box(a[0], a[1], a[2], .07, 1.0, .07); m.look({ tex: PATTERN.bars, col: 0x1f1e1d, rough: .5, pitch: .125, fill: .17 }, BUCKET.CUT); const A = (q: V3, h: number): V3 => [q[0], q[1] + h, q[2]]; m.quad(A(a, .12), A(b, .12), A(b, .86), A(a, .86)); m.quad(A(b, .12), A(a, .12), A(a, .86), A(b, .86)); m.look(IRON); m.bar(A(a, .12), A(b, .12), .02, .02, 4); m.bar(A(a, .86), A(b, .86), .02, .02, 4); if (n % 3 === 0) { const t = .32 / Math.hypot(b[0] - a[0], b[2] - a[2]); m.box(a[0] + (b[0] - a[0]) * t, a[1], a[2] + (b[2] - a[2]) * t, .07, 1, .07) } })
  }
  const beads: Part = (m, _, y) => {
    rail(m, y, (a, b, n) => { m.look(IRON); const D = Math.hypot(b[0] - a[0], b[2] - a[2]), two = n % 3 === 0, P = (t: number, h: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + h, a[2] + (b[2] - a[2]) * t], knob = (t: number) => { const q = P(t, 1); m.lathe(q[0], q[1], q[2], [[.03, .02], [.065, .1], [0, .19]], 5); for (const h of [.18, .7]) { const c = P(t, h); m.box(c[0], c[1], c[2], .12, .06, .12, 'tb') } }; knob(0)
      if (two) { knob(.32 / D); for (const [p, q] of [[.2, .5], [.5, .2], [.5, .8], [.8, .5]]) m.bar(P(.04 / D, p), P(.28 / D, q), .012, .012, 3) }
      const s = two ? .36 / D : .04 / D; for (let i = 1; i < 10; i++) { const t = i / 10, c = P(s + (1 - s) * t, .74 - .46 * (1 - (2 * t - 1) ** 2) * (n % 2 ? 1 : .96)); m.box(c[0], c[1] - .02, c[2], .036, .05, .036, 'tb') } })
  }
  const put = (m: Mesher, q: readonly number[], y: number, h: number, f: () => void) => { m.push().move(q[0] - at[0], q[2] - y + h, q[1] - at[1]).turn(q[3] - 180); f(); m.pop() }, who = (q: typeof STATUES[number]) => [q[1], q[2], q[3], q[4]] as const
  const back = (m: Mesher, y: number, close: boolean) => { for (const l of B) { m.look(BLUE); for (let k = 0; k + 1 < l.length; k++) { const a = l[k], b = l[k + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]), c = Math.max(1, Math.round(L / 2.4)), P = (t: number, h: number): V3 => [a[0] + (b[0] - a[0]) * t - at[0], a[2] + (b[2] - a[2]) * t + h - y, a[1] + (b[1] - a[1]) * t - at[1]]; for (const h of close ? [.35, .6] : [.85, 1.1]) m.bar(P(0, h), P(1, h), .025, .025, 4); if (!close) for (let j = 0; j < c; j++) m.bar(P(j / c, -.1), P(j / c, 1.12), .03, .03, 4) } } }
  return { id: `tank-bund-${i + 1}`, name: 'Tank Bund', at, r: 165, reach: 420, closeReach: 110,
    far(m, _, y) { wall(m, y, true); m.look({ col: 0x37373a, rough: .7 }); for (let k = 0; k + 1 < line.length; k++) m.bar(off(k, OUT / 2, GR + HIGH + .86, y), off(k + 1, OUT / 2, GR + HIGH + .86, y), .03, .03, 3); for (const q of Q) put(m, q, y, GR, () => lamp(m, 0)); for (const q of S) put(m, who(q), y, GR, () => { const w = wide(WHO[q[0]] ?? {}), sit = WHO[q[0]]?.sit === 'cross'; m.look(q[0] === 'bheem' ? WHITE : RED).box(0, -.2, 0, 1.9 * w, .9, 1.9 * w).box(0, .7, 0, 1.25 * w, 2.4, 1.25 * w); m.look(BRONZE); if (WHO[q[0]]?.on) m.bar([0, 4.6, -1.1], [0, 5, 1], .4, .3, 5); m.bar([0, TOP, 0], [0, TOP + (sit ? 1.2 : 2.3), 0], sit ? .6 : .32, .2, 5, true) }); for (const q of P) put(m, q, y, 0, () => pavilion(m, false)) },
    near(m, _, y) { wall(m, y, false); for (const q of Q) put(m, q, y, GR, () => lamp(m, 1)); back(m, y, false) },
    parts: [panels, ...S.map((q): Part => (m, _, y) => put(m, who(q), y, .1, () => statue(m, q[0], true))), ...P.map((q): Part => (m, _, y) => put(m, q, y, 0, () => pavilion(m, true)))],
    close(m, _, y) { for (const q of S) put(m, who(q), y, .1, () => plate(m, q[0], wide(WHO[q[0]] ?? {}))); for (const q of P) put(m, q, y, 0, () => brackets(m)) },
    closeParts: [beads, (m, _, y) => { for (const q of Q) put(m, q, y, GR, () => lamp(m, 2)); back(m, y, true) }],
    solids(s) {
      for (let k = 0; k + 1 < line.length; k++) { const n = Math.ceil(Math.hypot(line[k + 1][0] - line[k][0], line[k + 1][1] - line[k][1]) / 60); for (let j = 0; j < n; j++) { const p = (t: number, v: number) => line[k][v] + (line[k + 1][v] - line[k][v]) * t; s.addWall(p(j / n, 0), p(j / n, 1), p((j + 1) / n, 0), p((j + 1) / n, 1), line[k][2] - 1, line[k][2] + 1.7) } }
      const block = (q: readonly number[], a: number, b: number, lo: number, hi: number) => { const t = (180 - q[3]) * Math.PI / 180, c = Math.cos(t), n = Math.sin(t), C = [[-a, -b], [a, -b], [a, b], [-a, b]].map(([x, z]) => [q[0] + x * c + z * n, q[1] - x * n + z * c]); C.forEach((p, i) => { const r = C[(i + 1) % 4]; s.addWall(p[0], p[1], r[0], r[1], q[2] + lo, q[2] + hi) }) }
      for (const q of S) { const w = wide(WHO[q[0]] ?? {}); block(who(q), .81 * w, .81 * (w > 1.4 ? 1.9 : w), -.5, 5.5) } for (const q of P) block(q, 2.4, 2.4, -.5, 4.4); for (const q of Q) s.addCircle(q[0], q[1], .2, q[2] - .3, q[2] + 8)
      for (const l of B) for (let k = 0; k + 1 < l.length; k++) s.addWall(l[k][0], l[k][1], l[k + 1][0], l[k + 1][1], l[k][2] - 1, l[k][2] + 1.1)
    } }
}
export const each: Landmark[] = Array.from({ length: N }, (_, i) => piece(i))
export default each[0]
