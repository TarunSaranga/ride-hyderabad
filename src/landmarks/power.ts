// Power lines on lattice towers and the yards they end in, for any section. Places come from pipeline/section/power.py (OpenStreetMap); the form of a tower from street photos in Borabanda, December 2019
// (Mapillary 961990721285320, 946962346135665, 1980299565468364): bright steel lattice, two circuits, three pairs of arms one over the other, about 28 m high, wide at the waist.
// guess: all other sizes; how far the wires hang through; everything inside a yard but its outline.
import { Group } from 'three/webgpu'
import { inside as within } from '../core/geo.ts'
import type { Look, Mesher, V3 } from '../core/mesh.ts'
import { TEX } from '../core/texindex.ts'
import type { Ctx } from '../core/types.ts'
import type { Landmark } from './index.ts'
import { sharpen, wires } from './metro-line/wires.ts'
import type { Wire } from './metro-line/way.ts'
import { world } from './rail.ts'

type P2 = readonly [number, number]
export interface PowerLine { way: number; kv: number; /** number of the first point of `p` along the way; `towers` and `spans` count along the way too */ from: number; p: number[][]; towers: number[]; spans: number[]; /** towers with a narrow foot that stand in the divider of a road */ slim?: number[] }
export interface Yard { way: number; name: string; kv: number; ring: number[][] }
export interface Power { lines: PowerLine[]; yards: Yard[] }

const steel: Look = { tex: TEX.galvanised, col: 0xc3c8ca, rough: .5, metal: .45, age: .3 }, glass: Look = { col: 0x3a2a26, rough: .35, age: .2 }, foot: Look = { tex: TEX.concrete, col: 0xa19c92, rough: .9, age: .7 }
/** Levels of the lattice and half the width of the body there; arms at 17.6, 21.8 and 26 m, their half length. */
const BODY: P2[] = [[0, 2.7], [4.2, 2.2], [8, 1.8], [11.4, 1.42], [14.6, 1.1], [17.6, .95], [19.7, .9], [21.8, .85], [23.9, .8], [26, .72], [28.6, .12]], ARMS: P2[] = [[17.6, 4.4], [21.8, 4.1], [26, 3.7]], HANG = 1.5
/** Half the distance of the feet: of the usual tower, and of one with a body as narrow below as above. */
const FEET = 2.7, SLIM = .95
const wide = (h: number) => { let i = 1; while (i < BODY.length - 1 && BODY[i][0] < h) i++; const [a, b] = [BODY[i - 1], BODY[i]]; return a[1] + (b[1] - a[1]) * (h - a[0]) / (b[0] - a[0]) }
/** One tower in its own frame: x across the line, z along it. `bent`: the wires pull at strings that lie in their direction, no string hangs down. */
function tower(m: Mesher, far: boolean, bent: boolean, slim = false) {
  const F = slim ? SLIM : FEET, half = (h: number) => Math.min(F, wide(h))
  // 20 triangles, for there are dozens of towers and all within 5 km are drawn: of each leg the outer face, up to the tip, and three arms.
  if (far) { m.look(steel); const d = .13, T = 28.6; for (const [x, z] of [[-1, -1], [1, -1], [1, 1], [-1, 1]] as P2[]) { const p = (h: number, w: number, t: number): V3 => [x * w - z * t, h, z * w + x * t]; m.quad(p(0, F, d), p(0, F, -d), p(T, .1, -d), p(T, .1, d)) }
    for (const [h, l] of ARMS) { const q = (k: number): V3[] => [[-l * k, h - .1, 0], [l * k, h - .1, 0], [l * k, h + .45, 0], [-l * k, h + .45, 0]]; m.quad(...q(1) as [V3, V3, V3, V3]); m.quad(...q(-1) as [V3, V3, V3, V3]) } return }
  const at = (h: number, [x, z]: P2): V3 => [x * half(h), h, z * half(h)], L = BODY.map(b => b[0]), C = [[-1, -1], [1, -1], [1, 1], [-1, 1]] as P2[]
  m.look(steel); for (let i = 1; i < L.length; i++) for (let k = 0; k < 4; k++) { const a = C[k], b = C[(k + 1) % 4], [p, q] = [L[i - 1], L[i]]; m.bar(at(p, a), at(q, a), .075, .07, 4)
    const r = .035; m.bar(at(p, a), at(q, b), r, r, 3); m.bar(at(p, b), at(q, a), r, r, 3); if (i < L.length - 1) m.bar(at(q, a), at(q, b), r, r, 3) }
  for (const [h, l] of ARMS) for (const d of [-1, 1]) { const w = half(h), u = half(h + 1.5), tip: V3 = [d * l, h, 0]; for (const z of [-1, 1]) { m.bar([d * w, h, z * w], tip, .05, .04, 3); m.bar([d * u, h + 1.5, z * u], tip, .04, .035, 3); const t = .5, A: V3 = [d * (w + (l - w) * t), h, z * w * (1 - t)], B: V3 = [d * (u + (l - u) * t), h + 1.5 * (1 - t), z * u * (1 - t)]; m.bar(A, B, .03, .03, 3); m.bar(B, [d * w, h, z * w], .03, .03, 3) } }
  if (!bent) { m.look(glass); for (const [h, l] of ARMS) for (const d of [-1, 1]) m.lathe(d * l, h - HANG, 0, Array.from({ length: 19 }, (_, i): P2 => [i % 2 ? .13 : .035, HANG - .1 - (HANG - .15) * i / 18]).reverse(), 7) }
  m.look(foot); for (const [x, z] of C) m.box(x * F, -.8, z * F, slim ? .5 : .8, 1.15, slim ? .5 : .8)
}
interface Tower { x: number; z: number; turn: number; bent: boolean; slim: boolean; line: PowerLine; i: number }
const turnAt = (l: PowerLine, k: number) => { const a = l.p[Math.max(0, k - 1)], b = l.p[k], c = l.p[Math.min(l.p.length - 1, k + 1)], u = (p: number[], q: number[]) => { const d = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; return [(q[0] - p[0]) / d, (q[1] - p[1]) / d] }, s = k ? u(a, b) : u(b, c), t = k < l.p.length - 1 ? u(b, c) : s, x = s[0] + t[0], z = s[1] + t[1]; return { turn: Math.atan2(x, -z) * 180 / Math.PI, bent: s[0] * t[0] + s[1] * t[1] < .985 || k === 0 || k === l.p.length - 1 } }
/** The wires of one stretch: three on each side and the thin one from top to top. At a bend they start behind a string of insulators. */
function span(l: PowerLine, i: number, ctx: Ctx, strings: { a: V3; b: V3 }[]): Wire[] {
  const E = [i, i + 1].map(n => { const k = n - l.from, [x, z] = l.p[k], t = turnAt(l, k), a = t.turn * Math.PI / 180; return { x, z, y: ctx.ground.base(x, z), c: Math.cos(a), s: Math.sin(a), bent: t.bent } }), out: Wire[] = [], L = Math.hypot(E[1].x - E[0].x, E[1].z - E[0].z), sag = L * L / 9000, u = [(E[1].x - E[0].x) / L, (E[1].z - E[0].z) / L]
  for (const [h, len] of [...ARMS, [28.6, 0] as P2]) for (const d of len ? [-1, 1] : [0]) { const [a, b] = E.map((e, j): V3 => { const p: V3 = [e.x + e.c * d * len, e.y + h, e.z + e.s * d * len]; if (!len) return p; if (!e.bent) return [p[0], p[1] - HANG, p[2]]; const o = j ? -1 : 1, q: V3 = [p[0] + u[0] * o * 1.5, p[1] - .15, p[2] + u[1] * o * 1.5]; strings.push({ a: p, b: q }); return q }); out.push({ s: 0, a, b, sag: len ? sag : sag * .8, r: len ? .014 : .007 }) }
  return out
}
/** Longest side of a yard's outline gives its direction; `pick` keeps what stands inside, 5 m from the wall. */
function yardFrame(y: Yard) {
  const R = y.ring as unknown as P2[], c = [0, 1].map(k => (Math.min(...R.map(p => p[k])) + Math.max(...R.map(p => p[k]))) / 2); let best = 0, turn = 0; R.forEach((p, i) => { const q = R[(i + 1) % R.length], d = Math.hypot(q[0] - p[0], q[1] - p[1]); if (d > best) { best = d; turn = Math.atan2(q[1] - p[1], q[0] - p[0]) } })
  const C = Math.cos(turn), S = Math.sin(turn), at = (u: number, v: number): P2 => [c[0] + C * u - S * v, c[1] + S * u + C * v], free = (u: number, v: number, r = 5) => [[0, 0], [r, 0], [-r, 0], [0, r], [0, -r]].every(d => inRing(R, at(u + d[0], v + d[1]))), r = Math.max(...R.map(p => Math.hypot(p[0] - c[0], p[1] - c[1])))
  return { R, c: [Math.round(c[0]), Math.round(c[1])] as [number, number], turn: turn * 180 / Math.PI, at, free, r }
}
/** guess: rows of gantries 13 m wide with insulators and switches on posts between them, a transformer behind every second bay, gravel, a wall 2.4 m high with a coping. */
function yard(m: Mesher, ctx: Ctx, y: Yard, far: boolean) {
  const F = yardFrame(y), big = y.kv > 100, bay = big ? 13 : 6.5, row = big ? 19 : 10, high = big ? 13.5 : 7.5, G = (p: P2) => ctx.ground.base(p[0], p[1]), put = (u: number, v: number, f: () => void) => { const p = F.at(u, v); m.push().move(p[0], G(p), p[1]).turn(F.turn); f(); m.pop() }
  if (!far) { m.look({ tex: TEX.stone_rubble, col: 0x8b8880, rough: .97, bump: .4, age: .5 }); const s = 5, n = Math.ceil(F.r / s), k = 5; for (let i = -n; i < n; i++) for (let j = -n; j < n; j++) { const q = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]].map(e => F.at(e[0] * s, e[1] * s)); if (!q.every(p => inRing(F.R, p))) continue; const v = q.map((p): V3 => [p[0], G(p) + .06, p[1]]); m.quad(v[3], v[2], v[1], v[0], i * s * k, j * s * k, (i + 1) * s * k, (j + 1) * s * k) } }
  m.look({ tex: TEX.plaster_stained, col: 0xb9b2a2, rough: .92, age: .7 }); for (let i = 0; i < F.R.length; i++) { const p = F.R[i], q = F.R[(i + 1) % F.R.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]), n = far ? 1 : Math.ceil(l / 8); m.sweep(Array.from({ length: n + 1 }, (_, k): V3 => { const e: P2 = [p[0] + (q[0] - p[0]) * k / n, p[1] + (q[1] - p[1]) * k / n]; return [e[0], G(e), e[1]] }), [[-.12, -.6], [-.12, 2.4], [.12, 2.4], [.12, -.6]], false) }
  const N = Math.ceil(F.r / row), K = Math.ceil(F.r / bay); for (let i = -N; i <= N; i++) for (let j = -K; j <= K; j++) { const u = i * row, v = j * bay, a = F.free(u, v, big ? 5 : 2.5), b = F.free(u, v + bay, big ? 5 : 2.5)
    if (a && (b || F.free(u, v - bay, big ? 5 : 2.5))) put(u, v, () => { m.look(steel); const w = big ? .45 : .2, top = high + (big ? 2.2 : .4); if (far) { if (i % 2 === 0 && (j % 2 === 0 || !b)) m.bar([0, 0, 0], [0, top, 0], .14, .1, 3); return } for (const [x, z] of [[-w, -w], [w, -w], [w, w], [-w, w]]) m.bar([x, -.2, z], [x * .3, top, z * .3], .06, .05, 3); const n = big ? 7 : 4; for (let k = 0; k < n; k++) for (const s of [-1, 1]) { const h0 = high * k / n, h1 = high * (k + 1) / n, f = (h: number) => w * (1 - .7 * h / top), e = k % 2 ? 1 : -1; m.bar([-e * f(h0), h0, s * f(h0)], [e * f(h1), h1, s * f(h1)], .03, .03, 3); m.bar([s * f(h0), h0, -e * f(h0)], [s * f(h1), h1, e * f(h1)], .03, .03, 3) } })
    if (a && b) put(u, v + bay / 2, () => { const l = bay / 2; if (far && i % 2) return; m.look(steel); for (const [x, h] of far ? [[0, 0]] : [[-.3, 0], [.3, 0], [0, .55]]) m.bar([x, high + h, -l], [x, high + h, l], .055, .055, 3); if (far) return; for (let k = 0; k < 8; k++) { const z0 = -l + bay * k / 8, z1 = z0 + bay / 16, z2 = z0 + bay / 8; for (const s of [-.3, .3]) { m.bar([s, high, z0], [0, high + .55, z1], .025, .025, 3); m.bar([0, high + .55, z1], [s, high, z2], .025, .025, 3) } }
      for (const z of [-l * .6, 0, l * .6]) { m.look(glass).bar([.35, high - .1, z], [big ? 1.9 : 1, high - .3, z], .1, .1, 6); m.look(steel).bar([big ? 1.9 : 1, high - .3, z], [row * .5, big ? 5.4 : 3.3, z], .018, .018, 3)
        const x = row * .5, h = big ? 3 : 1.8; if (F.free(u + x, v + bay / 2, 3)) { m.look(foot).box(x, -.2, z, .5, .5, .5); m.look(steel).box(x, .3, z, .18, h - .3, .18); m.look(glass).lathe(x, h, z, Array.from({ length: 13 }, (_, i): P2 => [i % 2 ? .16 : .09, (big ? 2.4 : 1.4) * i / 12]), 7) } }
      if ((i + j) % (big ? 4 : 2) === 0 && F.free(u - row * .32, v + bay / 2, big ? 5 : 3)) transformer(m, -row * .32, big ? 1 : .62) }) }
}
const inRing = (R: readonly P2[], p: P2) => { let o = false; for (let i = 0, j = R.length - 1; i < R.length; j = i++) if ((R[i][1] > p[1]) !== (R[j][1] > p[1]) && p[0] < (R[j][0] - R[i][0]) * (p[1] - R[i][1]) / (R[j][1] - R[i][1]) + R[i][0]) o = !o; return o }
/** Tank with cooling ribs, a drum of oil on top, three bushings. */
function transformer(m: Mesher, x: number, k: number) {
  m.look(foot).box(x, -.3, 0, 4.6 * k, .75, 6.6 * k); m.look({ col: 0x9aa39f, rough: .55, metal: .2, age: .5 }).box(x, .45, 0, 2.2 * k, 2.9 * k, 4.6 * k); for (const s of [-1, 1]) for (let i = 0; i < 7; i++) m.box(x + s * 1.55 * k, .7, (-1.95 + i * .65) * k, .8 * k, 2.4 * k, .1, '')
  m.bar([x, .45 + 3.9 * k, -1.7 * k], [x, .45 + 3.9 * k, 1.5 * k], .42 * k, .42 * k, 9, true); m.look(glass); for (const z of [-1.3, 0, 1.3]) m.bar([x + .5 * k, .4 + 2.9 * k, z * k], [x + 1.1 * k, .4 + 5 * k, z * k * 1.2], .16 * k, .08 * k, 7)
}
/** All towers, wires and yards of a section, each a landmark of its own. */
export function power(data: Power, id: string): Landmark[] {
  const T: Tower[] = data.lines.flatMap(l => l.towers.map(i => { const k = i - l.from; return { x: l.p[k][0], z: l.p[k][1], ...turnAt(l, k), slim: !!l.slim?.includes(i), line: l, i } })), mine = new Map<Tower, { line: PowerLine; i: number }[]>()
  // a stretch of wire hangs with one of the towers that hold it
  for (const line of data.lines) for (const i of line.spans) { const t = T.find(t => t.line === line && t.i === i) ?? T.find(t => t.line === line && t.i === i + 1) ?? T.find(t => [i, i + 1].some(n => { const p = line.p[n - line.from]; return Math.hypot(p[0] - t.x, p[1] - t.z) < 1 })); if (t) mine.set(t, [...mine.get(t) ?? [], { line, i }]) }
  const towers = T.map((t): Landmark => { const at: [number, number] = [t.x, t.z], own = mine.get(t) ?? []
    return { id: `${id}-${t.line.way}-${t.i}`, name: `Power line of ${t.line.kv} kV`, at, r: 6, reach: 420, closeReach: 30, far: m => { m.push().turn(t.turn); tower(m, true, t.bent, t.slim); m.pop() }, near: m => { m.push().turn(t.turn); tower(m, false, t.bent, t.slim); m.pop() },
      parts: own.length ? [world(at, (m, ctx) => { const S: { a: V3; b: V3 }[] = []; for (const o of own) span(o.line, o.i, ctx, S); m.look(glass); for (const s of S) m.bar(s.a, s.b, .1, .1, 6) })] : undefined,
      extra: (c, y) => { const g = new Group(), w = own.flatMap(o => span(o.line, o.i, c, [])); if (w.length) g.add(wires(c, w, at, y)); return g }, update: (_dt, c) => sharpen(c),
      solids: (s, ctx) => { const a = t.turn * Math.PI / 180, f = t.slim ? SLIM : FEET; for (const [x, z] of [[-f, -f], [f, -f], [f, f], [-f, f]]) { const X = t.x + x * Math.cos(a) - z * Math.sin(a), Z = t.z + x * Math.sin(a) + z * Math.cos(a), g = ctx.ground.base(X, Z); if (within(X, Z)) s.addCircle(X, Z, t.slim ? .3 : .45, g - 1, g + 12) } } } })
  const yards = data.yards.map((y): Landmark => { const F = yardFrame(y); return { id: `${id}-yard-${y.way}`, name: y.name || 'Substation', at: F.c, r: Math.ceil(F.r), reach: 220, far: world(F.c, (m, ctx) => yard(m, ctx, y, true)), near: world(F.c, (m, ctx) => yard(m, ctx, y, false)),
    solids: (s, ctx) => { F.R.forEach((p, i) => { const q = F.R[(i + 1) % F.R.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]), n = Math.ceil(l / 12); for (let k = 0; k < n; k++) { const e = (t: number): P2 => [p[0] + (q[0] - p[0]) * t / n, p[1] + (q[1] - p[1]) * t / n], a = e(k), b = e(k + 1), g = [ctx.ground.base(...a), ctx.ground.base(...b)]; s.addWall(a[0], a[1], b[0], b[1], Math.min(...g) - .5, Math.max(...g) + 2.4) } }) } } })
  return [...towers, ...yards]
}
