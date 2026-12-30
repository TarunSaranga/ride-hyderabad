// A fortress wall of Golconda along a line of the map: big blocks of granite with a slight batter, a walk behind a parapet, round-headed merlons with loopholes, boxes on brackets from which stones were dropped, and a pointed arch
// wherever a road goes through. Measured on photos of Fateh Darwaza (an autorickshaw of 1.9 m beside it) and of the barbican: 9 to 10 m to the walk, merlons 1.4 m.
import type { Landmark, Part } from '..'
import type { Mesher, V3 } from '../../core/mesh.ts'
import type { Solids } from '../../core/solids.ts'
import type { Ctx } from '../../core/types.ts'
import { TEX } from '../../core/texindex.ts'
import { arcade } from '../qutb-tombs/kit.ts'
import type { Piece } from './line.ts'

export interface Style { /** ground to walk */ h: number; col: number; dark: number; /** share of merlons that have fallen */ gone: number; /** metres between the boxes */ box: number; /** metres from merlon to merlon, their height */ pitch?: number; tall?: number }
/** guess: the heights, but for the outer wall at Fateh Darwaza and the curtain at the Balahisar gate, which were measured. */
export const STYLE: Record<Piece['kind'], Style> = {
  outer: { h: 9.2, col: 0xa8906f, dark: 0x6f6353, gone: 0.1, box: 17 }, naya: { h: 9, col: 0xa38c6e, dark: 0x6f6353, gone: 0.18, box: 21 }, inner: { h: 7, col: 0xa08a70, dark: 0x6b6052, gone: 0.35, box: 40 },
  citadel: { h: 8.6, col: 0xa1917f, dark: 0x5f574d, gone: 0.06, box: 15 }, upper: { h: 6.4, col: 0x9d8d7b, dark: 0x625a50, gone: 0.2, box: 33 },
}
const rnd = (n: number) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s) }
/** Blocks of a metre and more: the texture of the masonry at twice its size. */
export const ashlar = (m: Mesher, col: number, age = 0.8) => m.look({ tex: TEX.stone_rubble, col, rough: 0.93, age })
/** One merlon in the plane z = 0 (outer face), standing on y = 0: straight sides, a round head, a loophole. */
export function merlon(m: Mesher, x: number, y: number, z: number, w: number, h: number, d: number, col: number, dark: number, hole = true) {
  const P: [number, number][] = [[-0.5, 0], [-0.5, 0.58], [-0.36, 0.86], [0, 1], [0.36, 0.86], [0.5, 0.58], [0.5, 0]], f = (i: number, k: number): V3 => [x + P[i][0] * w, y + P[i][1] * h, z + k * d]
  ashlar(m, col); m.quad(f(6, 0), f(0, 0), f(1, 0), f(5, 0)); ashlar(m, dark, 0.95); m.quad(f(5, 0), f(1, 0), f(2, 0), f(4, 0)); m.quad(f(4, 0), f(2, 0), f(3, 0), f(3, 0)); m.quad(f(0, 1), f(6, 1), f(5, 1), f(1, 1)).quad(f(1, 1), f(5, 1), f(4, 1), f(2, 1)).quad(f(2, 1), f(4, 1), f(3, 1), f(3, 1))
  for (let i = 0; i < 6; i++) m.quad(f(i, 0), f(i, 1), f(i + 1, 1), f(i + 1, 0)); if (hole) m.look({ col: 0x26221e, rough: 1 }).quad([x + 0.09, y + h * 0.36, z - 0.01], [x - 0.09, y + h * 0.36, z - 0.01], [x - 0.09, y + h * 0.58, z - 0.01], [x + 0.09, y + h * 0.58, z - 0.01])
}
/** A box that hangs over the wall on two brackets. */
export function dropbox(m: Mesher, x: number, y: number, z: number, col: number, dark: number) {
  ashlar(m, dark, 0.95); for (const s of [-1, 1]) { m.box(x + s * 0.46, y - 1.0, z - 0.28, 0.2, 0.42, 0.56, 's'); m.box(x + s * 0.46, y - 0.6, z - 0.42, 0.2, 0.34, 0.84, 's') }
  ashlar(m, col, 0.95); m.box(x, y - 0.28, z - 0.42, 1.3, 1.7, 0.84, 's'); merlon(m, x, y + 1.42, z - 0.84, 1.3, 0.75, 0.5, dark, dark, false); m.look({ col: 0x26221e, rough: 1 }).quad([x + 0.28, y + 0.35, z - 0.85], [x - 0.28, y + 0.35, z - 0.85], [x - 0.28, y + 0.95, z - 0.85], [x + 0.28, y + 0.95, z - 0.85])
}
interface V { x: number; z: number; /** outer normal */ nx: number; nz: number; th: number; s: number; g: number; gi: number; top: number }
export function wall(id: string, P: Piece, S: Style = STYLE[P.kind], more: { /** no wall in these circles: x, z, radius */ skip?: [number, number, number][]; /** passages: height of the spring line and of the point */ arch?: [number, number]; /** whitewash with red stripes up to this height, as at Banjara Darwaza, from .. to metres along */ paint?: [number, number, number] } = {}): Landmark {
  const p = P.p, n = p.length, xs = p.map(q => q[0]), zs = p.map(q => q[1]), at: [number, number] = [(Math.min(...xs) + Math.max(...xs)) / 2, (Math.min(...zs) + Math.max(...zs)) / 2], r = Math.max(...p.map(q => Math.hypot(q[0] - at[0], q[1] - at[1]))) + 4
  const [spring, rise] = more.arch ?? [2.9, 3.5], K = 0.55      // uv: blocks of a metre and more
  let kept: { y: number; v: V[] } | null = null
  const line = (c: Ctx, y: number): V[] => { if (kept && kept.y === y) return kept.v
    const v: V[] = []; let s = 0; for (let i = 0; i < n; i++) { const a = p[Math.max(0, i - 1)], b = p[Math.min(n - 1, i + 1)], q = p[i], u = (k: readonly number[], l: readonly number[]) => { const d = Math.hypot(l[0] - k[0], l[1] - k[1]) || 1; return [(l[0] - k[0]) / d, (l[1] - k[1]) / d] }, A = i ? u(a, q) : u(q, b), B = i < n - 1 ? u(q, b) : A
      let nx = -(A[1] + B[1]), nz = A[0] + B[0]; const l = Math.hypot(nx, nz) || 1, mi = Math.min(1.35, 2 / l); nx = nx / l * mi; nz = nz / l * mi; if (i) s += Math.hypot(q[0] - a[0], q[1] - a[1])
      v.push({ x: q[0] - at[0], z: q[1] - at[1], nx, nz, th: q[2], s, g: c.ground.base(q[0], q[1]) - y, gi: c.ground.base(q[0] - nx * q[2], q[1] - nz * q[2]) - y, top: 0 }) }
    for (let i = 0; i < n; i++) { let w = 0, t = 0; for (let k = 0; k < n; k++) { const d = Math.abs(v[k].s - v[i].s); if (d < 26) { const g = 1 - d / 26; w += g; t += g * Math.max(v[k].g, v[k].gi - 2) } } v[i].top = Math.max(t / w + S.h, v[i].g + S.h * 0.7) }
    kept = { y, v }; return v }
  const spotAt = (v: V[], w: number): [number, number] => { let k = 1; while (k < n - 1 && v[k].s < w) k++; const a = v[k - 1], b = v[k], t = (w - a.s) / (b.s - a.s || 1); return [a.x + (b.x - a.x) * t, a.z + (b.z - a.z) * t] }
  /** The line cut open where ways go through: runs of vertices. */
  const runs = (v: V[]): V[][] => { const L = v[n - 1].s, bare: [number, number][] = []; for (let s = 0; s <= L; s += 0.5) { const [x, z] = spotAt(v, s); if (more.skip?.some(q => Math.hypot(x + at[0] - q[0], z + at[1] - q[1]) < q[2])) { const l = bare[bare.length - 1]; if (l && s - l[1] < 0.6) l[1] = s; else bare.push([s, s]) } }
    const o = [...P.open, ...bare].map(([a, b]) => [Math.max(0, a), Math.min(L, b)]).sort((a, b) => a[0] - b[0]), cut = (s: number): V => { let i = 1; while (i < n - 1 && v[i].s < s) i++; const a = v[i - 1], b = v[i], t = (s - a.s) / (b.s - a.s || 1), f = (k: keyof V) => a[k] + (b[k] - a[k]) * t; return { x: f('x'), z: f('z'), nx: f('nx'), nz: f('nz'), th: f('th'), s, g: f('g'), gi: f('gi'), top: f('top') } }
    const R: V[][] = []; let from = 0; for (const [a, b] of [...o, [L, L]]) { if (a > from + 0.3) R.push([...(from > 0 ? [cut(from)] : []), ...v.filter(q => q.s > from + (from ? 0.05 : -1) && q.s < a - (a < L ? 0.05 : -1)), ...(a < L ? [cut(a)] : [])]); from = Math.max(from, b) } return R.filter(q => q.length > 1) }
  const pt = (q: V, off: number, y: number): V3 => [q.x + q.nx * off, y, q.z + q.nz * off]
  const shell = (m: Mesher, v: V[], fine: boolean) => { const B = 0.055 * S.h, par = fine ? 0.95 : 1.9
    for (let i = 0; i + 1 < v.length; i++) { const a = v[i + 1], b = v[i], u0 = a.s * K, u1 = b.s * K, h = (q: V, y: number) => (y - q.g + 1) * K
      ashlar(m, S.col); if (fine) { m.quad(pt(b, B, b.g - 1), pt(a, B, a.g - 1), pt(a, 0, a.top), pt(b, 0, b.top), -u1, 0, -u0, h(a, a.top)); ashlar(m, S.dark, 0.9); m.quad(pt(b, 0.14, b.top - 0.16), pt(a, 0.14, a.top - 0.16), pt(a, 0.14, a.top + 0.06), pt(b, 0.14, b.top + 0.06)).quad(pt(b, 0.14, b.top + 0.06), pt(a, 0.14, a.top + 0.06), pt(a, 0, a.top + 0.06), pt(b, 0, b.top + 0.06)); ashlar(m, S.col, 0.95); m.quad(pt(b, 0, b.top), pt(a, 0, a.top), pt(a, 0, a.top + par), pt(b, 0, b.top + par), -u1, 0, -u0, par * K)
        m.quad(pt(a, -0.7, a.top), pt(b, -0.7, b.top), pt(b, -0.7, b.top + par), pt(a, -0.7, a.top + par)); ashlar(m, S.dark, 0.95).quad(pt(b, 0, b.top + par), pt(a, 0, a.top + par), pt(a, -0.7, a.top + par), pt(b, -0.7, b.top + par)) } else m.quad(pt(b, B, b.g - 1), pt(a, B, a.g - 1), pt(a, 0, a.top + par), pt(b, 0, b.top + par))
      if (a.th > 1.2) m.look({ tex: TEX.dust_gravel, col: 0x9a8c74, rough: 0.95, age: 0.8 }).quad(pt(b, fine ? -0.7 : 0, b.top), pt(a, fine ? -0.7 : 0, a.top), pt(a, -a.th, a.top), pt(b, -b.th, b.top)); ashlar(m, S.col, 0.95); m.quad(pt(a, -a.th, a.gi - 1), pt(b, -b.th, b.gi - 1), pt(b, -b.th, b.top), pt(a, -a.th, a.top), u0, 0, u1, (a.top - a.gi + 1) * K) }
    for (const [q, k] of [[v[0], 1], [v[v.length - 1], -1]] as const) { ashlar(m, S.col, 0.95); const A = pt(q, B, q.g - 1), C = pt(q, -q.th, q.gi - 1), D = pt(q, -q.th, q.top), E = pt(q, 0, q.top + (fine ? par : 0.4)); if (k < 0) m.quad(A, C, D, E); else m.quad(C, A, E, D) } }
  /** Merlons and boxes along one run, each in its own frame. */
  const crown = (m: Mesher, v: V[]) => { const L0 = v[0].s, L1 = v[v.length - 1].s, k = Math.max(1, Math.round((L1 - L0) / (S.pitch ?? 1.72))), w = (L1 - L0) / k; let i = 1; const every = Math.round(S.box / w), off = Math.floor(rnd(L0 + at[0]) * every)
    for (let j = 0; j < k; j++) { const s = L0 + (j + 0.5) * w; while (i < v.length - 1 && v[i].s < s) i++; const a = v[i - 1], b = v[i], t = (s - a.s) / (b.s - a.s || 1), id = Math.round(s * 7 + at[0]), y = a.top + (b.top - a.top) * t; if (rnd(id) < S.gone * (rnd(Math.floor(s / 23) + at[1]) > 0.55 ? 2 : 0.25)) continue
      const h = Math.atan2(b.x - a.x, b.z - a.z) * 180 / Math.PI, D = Math.hypot(b.x - a.x, b.z - a.z) || 1, N = [-(b.z - a.z) / D, (b.x - a.x) / D]; void h; m.push().move(a.x + (b.x - a.x) * t, y + 0.95, a.z + (b.z - a.z) * t).turn(Math.atan2(N[0], -N[1]) * 180 / Math.PI)
      if ((j + off) % every === 0) dropbox(m, 0, -0.95, 0, S.col, S.dark); merlon(m, 0, 0, 0, w * (j % 2 ? 0.86 : 0.8), (S.tall ?? 1.4) + 0.16 * rnd(id + 3), 0.68, S.col, S.dark); m.pop() } }
  /** The pointed arch over a way. */
  const gate = (m: Mesher, v: V[], [a, b]: [number, number], fine: boolean) => { let i = 1; const s = (a + b) / 2; while (i < n - 1 && v[i].s < s) i++; const at_ = (w: number) => { let k = 1; while (k < n - 1 && v[k].s < w) k++; const p0 = v[k - 1], p1 = v[k], t = (w - p0.s) / (p1.s - p0.s || 1); return [p0.x + (p1.x - p0.x) * t, p0.z + (p1.z - p0.z) * t, p0.top + (p1.top - p0.top) * t, p0.th] }, A = at_(a), B = at_(b), X = (A[0] + B[0]) / 2, Z = (A[1] + B[1]) / 2, D = Math.hypot(B[0] - A[0], B[1] - A[1]), N = [-(B[1] - A[1]) / D, (B[0] - A[0]) / D], g = c0!.ground.base(X + at[0], Z + at[1]) - y0, top = (A[2] + B[2]) / 2, T = Math.max(1.6, A[3])
    const small = D < 5, sp = small ? 1.9 : spring, ri = small ? 0.95 : rise, w = D - (small ? 0.5 : 0.9), L = D / 2 + 0.15; if (more.skip?.some(q => Math.hypot(X + at[0] - q[0], Z + at[1] - q[1]) < q[2]) || top - g < sp + ri + 0.4) return
    for (const back of [0, 1]) { m.push().move(X - N[0] * T * back, 0, Z - N[1] * T * back).turn(Math.atan2(N[0], -N[1]) * 180 / Math.PI + 180 * back); if (fine) { arcade(m, -L, L, g - 0.3, top + 0.95, 0, 1, { w, spring: sp + 0.3, rise: ri, deep: T / 2 + 0.02 }, { seg: 12, col: S.col, age: 0.9 }); ashlar(m, 0x8b7d6c, 0.8); arch(m, w, g + sp, ri, 0.55, -0.1); if (!back) for (let k = -1; k <= 1; k++) if (D > 4) merlon(m, k * D / 3.2, top + 0.95, 0, 1.4, 1.5, 0.68, S.col, S.dark) } else { ashlar(m, S.col).quad([L, g + sp + ri * 0.6, 0], [-L, g + sp + ri * 0.6, 0], [-L, top + 1.9, 0], [L, top + 1.9, 0]) } m.pop() }
    ashlar(m, S.dark, 0.9); m.push().move(X - N[0] * T / 2, 0, Z - N[1] * T / 2).turn(Math.atan2(N[0], -N[1]) * 180 / Math.PI).box(0, top + 0.9, 0, 2 * L, 0.06, T, 'b'); m.pop() }
  let c0: Ctx | null = null, y0 = 0; const ready = (f: (m: Mesher, v: V[]) => void): Part => (m, c, y) => { c0 = c; y0 = y; f(m, line(c, y)) }
  const parts = [ready((m, v) => { for (const q of runs(v)) shell(m, q, true) }), ready((m, v) => { for (const o of P.open) gate(m, v, o, true) }), ready((m, v) => { for (const q of runs(v)) crown(m, q) }),
    ...(more.paint ? [ready((m, v) => { const [a, b, h] = more.paint!; for (let i = 0; i + 1 < n; i++) { const A = v[i], B = v[i + 1]; if (B.s <= a || A.s >= b) continue; const o = 0.055 * S.h + 0.03, tilt = 0.055 * S.h * h / S.h; m.look({ tex: TEX.plaster_old, col: 0xcfc9bd, rough: 0.9, age: 0.95 }).quad(pt(A, o, A.g), pt(B, o, B.g), pt(B, o - tilt, B.g + h), pt(A, o - tilt, A.g + h)); m.look({ tex: TEX.plaster_old, col: 0x9a4a30, rough: 0.9, age: 0.9 }); const k = Math.max(1, Math.round((B.s - A.s) / 1.3)); for (let j = 0; j < k; j++) { const t = (j + 0.5) / k, w = 0.06 / (B.s - A.s), q = (e: number, off: number, y: number): V3 => [A.x + (B.x - A.x) * e + (A.nx + (B.nx - A.nx) * e) * off, A.g + (B.g - A.g) * e + y, A.z + (B.z - A.z) * e + (A.nz + (B.nz - A.nz) * e) * off]; m.quad(q(t - w, o + 0.012, 0), q(t + w, o + 0.012, 0), q(t + w, o - tilt + 0.012, h), q(t - w, o - tilt + 0.012, h)) } } })] : [])]
  return { id, name: { outer: 'Outer wall of Golconda Fort', naya: 'Wall of Naya Qila, the new fort', inner: 'Old wall before Naya Qila', citadel: 'Wall of the citadel', upper: 'Wall of the upper citadel' }[P.kind], at, r, reach: 230, near: parts[0], parts: parts.slice(1),
    far: ready((m, v) => { for (const q of runs(v)) shell(m, q.filter((u, i) => i === 0 || i === q.length - 1 || i % 2 === 0), false); for (const o of P.open) gate(m, v, o, false) }),
    solids(s: Solids, c, y) { for (const q of runs(line(c, y))) for (let i = 0; i + 1 < q.length; i++) { const a = q[i], b = q[i + 1], w = (off: number) => { const A = pt(a, off, 0), B = pt(b, off, 0); s.addWall(A[0] + at[0], A[2] + at[1], B[0] + at[0], B[2] + at[1], y + Math.min(a.g, b.g, a.gi, b.gi) - 1, y + Math.max(a.top, b.top) + 1.5) }; w(0.3); if (a.th > 1.5) w(-a.th) }
      for (const q of runs(line(c, y))) for (const u of [q[0], q[q.length - 1]]) { const A = pt(u, 0.3, 0), B = pt(u, -u.th, 0); s.addWall(A[0] + at[0], A[2] + at[1], B[0] + at[0], B[2] + at[1], y + Math.min(u.g, u.gi) - 1, y + u.top) } } }
}
/** A ring of stones round an arch: `w` wide, spring line at `y`. */
export function arch(m: Mesher, w: number, y: number, rise: number, t: number, z: number, seg = 12) {
  const c = (u: number) => rise * (0.72 * Math.sqrt(Math.max(0, 1 - u * u)) + 0.28 * (1 - Math.abs(u))), P = (k: number, f: number): V3 => { const u = -Math.cos(k / seg * Math.PI); return [-(u * (w / 2 + f)), y + c(u) * (1 + f / (w / 2)) + f * 0.25, z] }
  for (let k = 0; k < seg; k++) m.quad(P(k, 0), P(k + 1, 0), P(k + 1, t), P(k, t)); for (const s of [-1, 1]) m.box(s * (w / 2 + t / 2), y - 3.2, z + 0.06, t, 3.2, 0.12, 'bs')
}
