// Figures for statues: bodies of flattened tubes with smooth shading, in the measures of a person 1.75 m high, scaled by `k`. A figure stands at the origin and looks along +z; +x is its LEFT hand side.
// What a statue wears, holds and does with its arms is put together from the words of `Pose`. guess, unless the place that uses it says otherwise: folds, faces and fingers.
import type { Look, Mesher, V3 } from '../core/mesh.ts'

/** A ring of a tube: its middle, half its width (across, along x where the tube stands upright) and half its depth. */
export type Ring = readonly [x: number, y: number, z: number, a: number, b: number]
const sub = (a: readonly number[], b: readonly number[]) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], cross = (a: readonly number[], b: readonly number[]) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = (a: readonly number[]) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l] }
/** Rings joined to a skin. `fold`: [how many folds, how deep as a share of the radius] for cloth. Both ends are closed. */
export function tube(m: Mesher, R: readonly Ring[], n: number, fold?: readonly [number, number]) {
  const N = R.length, rows: number[] = [], P: number[][][] = []; let S = [1, 0, 0]
  for (let i = 0; i < N; i++) {
    const d = unit(sub(R[Math.min(i + 1, N - 1)], R[Math.max(i - 1, 0)])); let s = Math.abs(d[0]) > .85 ? [0, 0, 1] : [1, 0, 0]; if (i && s[0] * S[0] + s[2] * S[2] < .5) s = S; const f = unit(cross(d, s)), e = unit(cross(f, d)); S = s; const row: number[][] = []
    for (let j = 0; j < n; j++) { const t = j / n * Math.PI * 2, w = fold ? 1 + fold[1] * Math.cos(t * fold[0] + i * .35) : 1, c = Math.cos(t) * R[i][3] * w, q = Math.sin(t) * R[i][4] * w; row.push([R[i][0] + e[0] * c + f[0] * q, R[i][1] + e[1] * c + f[1] * q, R[i][2] + e[2] * c + f[2] * q]) } P.push(row)
  }
  for (let i = 0; i < N; i++) for (let j = 0; j <= n; j++) {
    const J = j % n, a = P[i][(J + 1) % n], b = P[i][(J + n - 1) % n], u = P[Math.min(i + 1, N - 1)][J], v = P[Math.max(i - 1, 0)][J], q = P[i][J]; let k = cross(sub(u, v), sub(a, b)); if (Math.hypot(k[0], k[1], k[2]) < 1e-9) k = sub(q, R[i]); const o = sub(q, R[i]); if (k[0] * o[0] + k[1] * o[1] + k[2] * o[2] < 0) k = k.map(x => -x); k = unit(k)
    rows.push(m.v(q[0], q[1], q[2], k[0], k[1], k[2], j / n, i))
  }
  const at = (i: number, j: number) => rows[i * (n + 1) + j]
  for (let i = 0; i + 1 < N; i++) for (let j = 0; j < n; j++) { m.tri(at(i, j), at(i, j + 1), at(i + 1, j + 1)); m.tri(at(i, j), at(i + 1, j + 1), at(i + 1, j)) }
  for (const [i, s] of [[0, -1], [N - 1, 1]] as const) { if (R[i][3] < 1e-4) continue; const d = unit(sub(R[Math.min(i + 1, N - 1)], R[Math.max(i - 1, 0)])).map(v => v * s), c = m.v(R[i][0], R[i][1], R[i][2], d[0], d[1], d[2], 0, 0), id = P[i].map(q => m.v(q[0], q[1], q[2], d[0], d[1], d[2], 0, 0)); for (let j = 0; j < n; j++) s > 0 ? m.tri(c, id[(j + 1) % n], id[j]) : m.tri(c, id[j], id[(j + 1) % n]) }
}
/** Egg between two heights. */
export const egg = (m: Mesher, x: number, y: number, z: number, a: number, h: number, b: number, n: number) => { const R: Ring[] = [], K = n > 7 ? 6 : 4; for (let i = 0; i <= K; i++) { const t = (i / K - .5) * Math.PI, c = Math.max(Math.cos(t), .02); R.push([x, y + h * Math.sin(t), z, a * c, b * c]) } tube(m, R, n) }

/** A skin over a grid: `f(u, v)` gives the point for u, v from 0 to 1, u running round (closed) against the clock seen from above, v upwards. */
export function skin(m: Mesher, f: (u: number, v: number) => V3, nu: number, nv: number) {
  const P: V3[][] = [], id: number[][] = []; for (let j = 0; j <= nv; j++) { const r: V3[] = []; for (let i = 0; i < nu; i++) r.push(f(i / nu, j / nv)); P.push(r) }
  for (let j = 0; j <= nv; j++) { const r: number[] = []; for (let i = 0; i <= nu; i++) { const q = P[j][i % nu], a = sub(P[j][(i + 1) % nu], P[j][(i + nu - 1) % nu]), b = sub(P[Math.min(j + 1, nv)][i % nu], P[Math.max(j - 1, 0)][i % nu]), n = unit(cross(a, b)); r.push(m.v(q[0], q[1], q[2], n[0], n[1], n[2], i, j)) } id.push(r) }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { m.tri(id[j][i], id[j][i + 1], id[j + 1][i + 1]); m.tri(id[j][i], id[j + 1][i + 1], id[j + 1][i]) }
}

export interface Pose {
  /** what it wears below: trousers, a dhoti with folds, a robe or sari to the feet, a long coat over trousers */ wear?: 'trousers' | 'dhoti' | 'robe' | 'coat'
  /** 'cross': legs crossed on the ground, 'seat': on a chair-high block, one foot down, 'dance': on one leg */ sit?: 'cross' | 'seat' | 'dance' | /** on a horse: no legs, see astride() */ 'ride'
  hat?: 'turban' | 'cap' | 'crown' | 'bun' | 'hair' | 'long' | 'bald' | 'hat' | 'curls'; beard?: boolean
  /** over the shoulders: a shawl with an end hanging in front, a cloak down the back */ over?: 'shawl' | 'cloak'
  /** where each hand is: words, or [x, y, z] of hand in the measures of the figure (x outwards) */ left?: Arm; right?: Arm
  /** in the hands */ holds?: ('book' | 'bow' | 'sword' | 'rifle' | 'flag' | 'tambura' | 'staff' | 'pen')[]
  /** orange flowers round the neck */ garland?: boolean
}
type Arm = 'down' | 'hip' | 'chest' | 'up' | 'point' | 'front' | 'lap' | 'back' | readonly [number, number, number]
const HAND: Record<string, readonly [number, number, number]> = { down: [.29, .78, .06], hip: [.2, 1.02, .1], chest: [.04, 1.22, .2], up: [.36, 1.98, .12], point: [.34, 1.62, .52], front: [.2, 1.1, .36], lap: [.1, .98, .24], back: [.08, 1., -.16] }

/** One figure. `fine`: with folds, face and fingers' shape, some 1,600 triangles, or with rings of so many corners for a very large one; else some 500. `dy`: what the pelvis is lower than in a standing person. */
export function figure(m: Mesher, body: Look, k: number, p: Pose, fine: boolean | number) {
  const n = typeof fine === 'number' ? fine : fine ? 12 : 6, s4 = n > 12 ? n >> 1 : fine ? 8 : 4, low = p.sit === 'cross' ? .78 : p.sit === 'seat' || p.sit === 'ride' ? .36 : p.sit === 'dance' ? .1 : 0, r = (x: number, y: number, z: number, a: number, b: number): Ring => [x * k, (y - low) * k, z * k, a * k, b * k], wear = p.wear ?? 'trousers'
  const T = (R: Ring[], c = n, fold?: readonly [number, number]) => tube(m, R, c, fine ? fold : undefined); m.look(body)
  // ---- legs
  const foot = (x: number, y: number, z: number, turn = .04) => T([r(x, y + .05, z - .07, .045, .045), r(x + turn * .3, y + .045, z + .04, .05, .04), r(x + turn, y + .025, z + .17, .042, .022)], s4)
  if (!p.sit) {
    for (const s of [-1, 1]) { foot(s * .11, 0, .02, s * .04); if (wear === 'trousers' || wear === 'coat') T([r(s * .11, .06, 0, .075, .085), r(s * .108, .3, 0, .082, .09), r(s * .105, .5, .015, .088, .092), r(s * .1, .75, 0, .1, .11), r(s * .085, .95, 0, .11, .125)]) }
    if (wear === 'dhoti') T([r(0, .1, .01, .2, .13), r(0, .35, .02, .2, .14), r(0, .6, .02, .19, .145), r(0, .85, .01, .182, .133), r(0, 1.0, .0, .168, .122), r(0, 1.09, .004, .15, .108)], fine ? 24 : 6, [9, .07])
    if (wear === 'robe') T([r(0, .02, 0, .24, .19), r(0, .3, .01, .22, .17), r(0, .7, .01, .2, .15), r(0, .92, 0, .188, .135), r(0, 1.02, 0, .165, .12), r(0, 1.11, .004, .15, .108)], fine ? 24 : 6, [11, .06])
    if (wear === 'coat') T([r(0, .42, -.005, .22, .165), r(0, .62, 0, .205, .155), r(0, .86, 0, .188, .138), r(0, 1.02, 0, .164, .12), r(0, 1.1, .004, .15, .108)], n, [4, .03])
  } else if (p.sit === 'cross') {
    for (const s of [-1, 1]) { T([r(s * .08, .9, .0, .12, .11), r(s * .3, .88, .18, .1, .095), r(s * .44, .86, .3, .075, .075)]); T([r(s * .44, .85, .3, .075, .07), r(s * .16, .84, .42, .07, .062), r(-s * .1, .84, .4, .05, .045), r(-s * .2, .85, .34, .04, .03)]) }
    T([r(0, .78, .12, .36, .3), r(0, .86, .1, .3, .24), r(0, .95, .02, .2, .15)], fine ? 20 : 6, [7, .05])
  } else if (p.sit === 'seat') {
    T([r(-.1, .9, .02, .13, .11), r(-.13, .92, .28, .1, .1), r(-.13, .9, .46, .08, .085)]); T([r(-.13, .9, .47, .078, .08), r(-.13, .62, .5, .07, .075), r(-.13, .42, .48, .055, .06)]); foot(-.13, .36, .52)
    T([r(.1, .9, .02, .13, .11), r(.2, .95, .26, .1, .1), r(.24, .94, .42, .085, .085)]); T([r(.24, .94, .42, .08, .08), r(.04, .93, .5, .068, .065), r(-.14, .95, .48, .05, .045)]); foot(-.2, .93, .46, -.06)
    if (wear !== 'trousers') T([r(0, .56, .44, .2, .1), r(0, .8, .42, .24, .13), r(0, .97, .2, .23, .16), r(0, 1., .02, .19, .14)], fine ? 20 : 6, [8, .06])
  } else if (p.sit === 'dance') {      // on the bent right leg, the left one lifted across
    foot(-.06, .1, .02); T([r(-.06, .16, 0, .06, .065), r(-.13, .55, .1, .075, .08), r(-.08, .95, 0, .11, .12)]); T([r(.08, .95, 0, .12, .12), r(.3, .85, .24, .085, .09), r(.2, .55, .34, .06, .065), r(.08, .46, .36, .045, .045)]); foot(.05, .4, .38)
    T([r(0, .72, .02, .24, .17), r(0, .9, .01, .2, .15), r(0, 1.05, 0, .165, .12)], fine ? 20 : 6, [8, .06])
  }
  // ---- trunk, neck, head
  T([r(0, .93, 0, .163, .119), r(0, 1.06, .005, .157, .115), r(0, 1.2, .01, .175, .125), r(0, 1.33, .01, .2, .13), r(0, 1.42, 0, .2, .11), r(0, 1.475, -.01, .125, .08), r(0, 1.5, -.01, .062, .062), r(0, 1.58, 0, .056, .06)])
  egg(m, 0, (1.645 - low) * k, .015 * k, .077 * k, .122 * k, .098 * k, n)
  if (fine) { T([r(0, 1.675, .1, .012, .008), r(0, 1.63, .125, .017, .016), r(0, 1.62, .1, .016, .01)], 5); for (const s of [-1, 1]) T([r(s * .078, 1.68, 0, .012, .022), r(s * .08, 1.63, .005, .01, .016)], 5) }
  if (p.beard) T([r(0, 1.63, .06, .066, .062), r(0, 1.56, .08, .058, .05), r(0, 1.47, .1, .035, .028), r(0, 1.42, .105, .012, .01)], s4)
  const hat = p.hat ?? 'hair'
  if (hat === 'hair' || hat === 'curls' || hat === 'long' || hat === 'bun') { egg(m, 0, (1.7 - low) * k, -.012 * k, .086 * k, .085 * k, .102 * k, n); if (hat === 'long' || hat === 'curls') T([r(0, 1.7, -.05, .085, .06), r(0, 1.55, -.07, .1, .055), r(0, 1.42, -.09, .1, .04)], n); if (hat === 'bun') egg(m, 0, (1.81 - low) * k, -.03 * k, .045 * k, .045 * k, .045 * k, s4 + 2) }
  if (hat === 'turban') { T([r(0, 1.67, 0, .098, .115), r(0, 1.71, -.005, .118, .135), r(0, 1.77, -.01, .115, .13), r(0, 1.82, -.01, .07, .08), r(0, 1.84, -.01, .01, .01)], n, [6, .05]); if (fine) T([r(.05, 1.68, -.1, .04, .02), r(.07, 1.52, -.14, .05, .015), r(.07, 1.36, -.15, .05, .012)], 6) }
  if (hat === 'cap') T([r(0, 1.7, 0, .09, .108), r(0, 1.8, -.005, .084, .1), r(0, 1.815, -.005, .02, .02)])
  if (hat === 'hat') { T([r(0, 1.7, 0, .15, .17), r(0, 1.715, 0, .15, .17)]); T([r(0, 1.71, 0, .09, .105), r(0, 1.84, 0, .075, .09)]) }
  if (hat === 'crown') T([r(0, 1.69, 0, .092, .108), r(0, 1.75, 0, .1, .114), r(0, 1.83, 0, .075, .082), r(0, 1.92, 0, .04, .042), r(0, 1.97, 0, .004, .004)], n)
  // ---- arms: the shoulder, an elbow that bends down and out, the hand
  const hands: V3[] = []
  for (const [s, a] of [[1, p.left ?? 'down'], [-1, p.right ?? 'down']] as const) {
    const h = typeof a === 'string' ? HAND[a] : a, A = [s * .205, 1.415, 0], H = [s * h[0], h[1], h[2]], d = sub(H, A), D = Math.min(Math.hypot(d[0], d[1], d[2]), .58), u = unit(d), bend = Math.sqrt(Math.max(.305 * .305 - D * D / 4, 0)), way = unit([s * (a === 'hip' ? 1.6 : .7), h[1] > 1.5 ? .1 : -.8, a === 'hip' ? -.2 : -.45]), t = way[0] * u[0] + way[1] * u[1] + way[2] * u[2], o = unit([way[0] - u[0] * t, way[1] - u[1] * t, way[2] - u[2] * t]), E = [A[0] + u[0] * D / 2 + o[0] * bend, A[1] + u[1] * D / 2 + o[1] * bend, A[2] + u[2] * D / 2 + o[2] * bend], W = [A[0] + u[0] * D, A[1] + u[1] * D, A[2] + u[2] * D], g = unit(sub(W, E))
    const w = wear === 'robe' || wear === 'coat' ? 1.18 : 1; egg(m, A[0] * k, (A[1] - .03 - low) * k, 0, .062 * k, .062 * k, .068 * k, s4 + 2); T([r(A[0], A[1] - .01, A[2], .05, .055), r(A[0] + (E[0] - A[0]) * .3, A[1] + (E[1] - A[1]) * .3, A[2] + (E[2] - A[2]) * .3, .058 * w, .062 * w), r(E[0], E[1], E[2], .046 * w, .048 * w), r(E[0] + (W[0] - E[0]) * .35, E[1] + (W[1] - E[1]) * .35, E[2] + (W[2] - E[2]) * .35, .046 * w, .046 * w), r(W[0], W[1], W[2], .029, .031)], s4 + (fine ? 2 : 0))
    T([r(W[0], W[1], W[2], .03, .026), r(W[0] + g[0] * .06, W[1] + g[1] * .06, W[2] + g[2] * .06, .042, .02), r(W[0] + g[0] * .13, W[1] + g[1] * .13, W[2] + g[2] * .13, .034, .014)], s4); if (n > 12) { const c = [W[0] + g[0] * .11, W[1] + g[1] * .11, W[2] + g[2] * .11]; egg(m, c[0] * k, (c[1] - low) * k, c[2] * k, .036 * k, .04 * k, .03 * k, 12) } if (fine && (a === 'up' || a === 'point' || h[1] > 1.6)) m.bar([(W[0] + g[0] * .1) * k, (W[1] + g[1] * .1 - low) * k, (W[2] + g[2] * .1) * k], [(W[0] + g[0] * .21) * k, (W[1] + g[1] * .21 - low) * k, (W[2] + g[2] * .21) * k], .011 * k, .009 * k, n > 12 ? 10 : 5, true)
    hands.push([(W[0] + g[0] * .07) * k, (W[1] + g[1] * .07 - low) * k, (W[2] + g[2] * .07) * k])
  }
  // ---- cloth over the shoulders
  if (p.over === 'shawl') { T([r(.17, .72, .15, .055, .018), r(.16, 1.05, .15, .06, .02), r(.14, 1.34, .14, .07, .02), r(.14, 1.49, .02, .075, .03), r(.12, 1.38, -.12, .08, .02), r(0, 1.2, -.15, .09, .02)], s4); T([r(-.13, .8, -.14, .1, .02), r(-.05, 1.1, -.15, .12, .02), r(.08, 1.4, -.12, .1, .02)], s4) }
  if (p.over === 'cloak') T([r(0, .1, -.2, .25, .08), r(0, .6, -.17, .24, .065), r(0, 1.1, -.13, .235, .05), r(0, 1.4, -.07, .225, .06), r(0, 1.47, -.04, .15, .05)], fine ? 20 : 6, [8, .1])
  // ---- what the hands hold
  const [L, R] = hands, q = (x: number, y: number, z: number): V3 => [x * k, (y - low) * k, z * k]
  for (const h of p.holds ?? []) {
    if (h === 'book') { m.push().move(L[0], L[1], L[2] + .03 * k).tilt(-50).box(0, -.02 * k, 0, .17 * k, .04 * k, .24 * k, '').pop() }
    if (h === 'staff') m.bar([R[0], -low * k * 0, R[2]], [R[0], R[1] + .45 * k, R[2]], .014 * k, .014 * k, 6, true)
    if (h === 'sword') { const e: V3 = [R[0] + .1 * k, R[1] + .2 * k, R[2] + .85 * k]; m.bar(R, e, .016 * k, .006 * k, 5, true); m.box(R[0], R[1] - .05 * k, R[2] + .05 * k, .14 * k, .1 * k, .015 * k, '') }
    if (h === 'rifle') { m.bar([R[0], R[1] - .35 * k, R[2]], [R[0], R[1] + .12 * k, R[2]], .032 * k, .022 * k, 6, true); m.bar([R[0], R[1] + .1 * k, R[2]], [R[0], R[1] + .75 * k, R[2]], .012 * k, .01 * k, 6, true) }
    if (h === 'pen') m.bar(R, [R[0], R[1] + .16 * k, R[2] - .06 * k], .008 * k, .004 * k, 4, true)
    if (h === 'bow') { const c = L; let a: V3 | null = null; for (let i = -6; i <= 6; i++) { const t = i / 6, b: V3 = [c[0], c[1] + t * .78 * k, c[2] + (.2 - .28 * t * t) * k - .16 * k]; if (a) m.bar(a, b, .017 * k, .017 * k, 5); a = b } m.bar([c[0], c[1] - .78 * k, c[2] - .24 * k], [c[0], c[1] + .78 * k, c[2] - .24 * k], .004 * k, .004 * k, 3) }
    if (h === 'tambura') { const top: V3 = [R[0] - .08 * k, R[1] + .75 * k, R[2] - .1 * k]; egg(m, R[0] + .03 * k, R[1] - .2 * k, R[2] - .02 * k, .13 * k, .16 * k, .1 * k, n); m.bar([R[0] + .02 * k, R[1] - .1 * k, R[2] - .02 * k], top, .024 * k, .018 * k, 6, true) }
    if (h === 'flag') { const y1 = R[1] + 1.1 * k; m.bar([R[0], R[1] - .5 * k, R[2]], [R[0], y1, R[2]], .013 * k, .013 * k, 6, true); for (const [i, c] of [0xe8842a, 0xe9e6dc, 0x2f7d3c].entries()) for (const f of [0, 1]) { m.look({ col: c, rough: .9 }); const a: V3 = [R[0], y1 - (i + 1) * .13 * k, R[2]], b: V3 = [R[0] - .56 * k, y1 - (i + 1) * .13 * k - .04 * k, R[2] - .1 * k], t = .13 * k; f ? m.quad(a, b, [b[0], b[1] + t, b[2]], [a[0], a[1] + t, a[2]]) : m.quad(b, a, [a[0], a[1] + t, a[2]], [b[0], b[1] + t, b[2]]) } m.look(body) }
  }
  if (p.garland) { m.look({ col: 0xd9771f, rough: .95 }); const c = fine ? 14 : 6; let a: V3 | null = null; for (let i = 0; i <= c; i++) { const t = i / c * 2 - 1, b = q(t * .13, 1.47 - (1 - t * t) * .42, .075 + (1 - t * t) * .1); if (a) m.bar(a, b, .035 * k, .035 * k, fine ? 6 : 4); a = b } m.look(body) }
}

/** A horse, 1.55 m high at the shoulders times `k`, looking along +z; `rear`: on its hind legs, turned back by so many degrees. The rider's seat lies at [0, 1.5, -.05]. */
export function horse(m: Mesher, body: Look, k: number, fine: boolean, rear = 0, stride = false) {
  const n = fine ? 12 : 6, r = (x: number, y: number, z: number, a: number, b: number): Ring => [x * k, y * k, z * k, a * k, b * k], T = (R: Ring[], c = n) => tube(m, R, c); m.look(body)
  const back = (y: number, z: number) => { const a = rear * Math.PI / 180, Y = y - 1.05, Z = z + .62; return [1.05 + Y * Math.cos(a) + Z * Math.sin(a), -.62 + Z * Math.cos(a) - Y * Math.sin(a)] }, B = (x: number, y: number, z: number, a: number, b: number): Ring => { const [Y, Z] = back(y, z); return r(x, Y, Z, a, b) }
  T([B(0, 1.2, -.86, .1, .12), B(0, 1.2, -.72, .24, .28), B(0, 1.18, -.35, .27, .3), B(0, 1.16, .05, .27, .31), B(0, 1.2, .4, .24, .31), B(0, 1.24, .6, .18, .25), B(0, 1.27, .74, .06, .1)])
  T([B(0, 1.05, .2, .16, .2), B(0, 1.22, .5, .175, .27), B(0, 1.5, .71, .125, .205), B(0, 1.78, .86, .09, .145), B(0, 1.95, .9, .075, .11)]); T([B(0, 1.98, .84, .07, .09), B(0, 1.92, 1.02, .085, .11), B(0, 1.76, 1.22, .06, .075), B(0, 1.68, 1.33, .05, .055)])
  for (const s of [-1, 1]) T([B(s * .05, 1.98, .86, .025, .02), B(s * .06, 2.13, .86, .004, .004)], 5)
  T([B(0, 2.06, .8, .03, .06), B(0, 1.85, .72, .035, .08), B(0, 1.55, .5, .035, .07)], 6); T([B(0, 1.25, -.88, .05, .05), B(0, 1.05, -1.08, .08, .08), B(0, .6, -1.12, .05, .05)], 6)      // mane and tail
  for (const s of [-1, 1]) {
    const w = stride ? s * .16 : 0; T([r(s * .15, 1.2, -.62, .13, .17), r(s * .16, .78, -.6 + w, .075, .1), r(s * .16, .5, -.74 + w, .05, .06), r(s * .16, .12, -.66 + w, .035, .04), r(s * .16, 0, -.62 + w, .055, .065)], fine ? 8 : 5)
    if (rear) T([B(s * .15, 1.15, .42, .1, .13), B(s * .16, .82, .66, .065, .075), B(s * .16, .62, .5, .045, .05), B(s * .16, .42, .42, .035, .04), B(s * .16, .33, .46, .05, .05)], fine ? 8 : 5)
    else { const u = stride && s > 0; T(u ? [r(s * .15, 1.15, .42, .1, .13), r(s * .16, .85, .66, .06, .07), r(s * .16, .55, .56, .045, .045), r(s * .16, .42, .5, .05, .05)] : [r(s * .15, 1.15, .42, .1, .13), r(s * .16, .62, .42, .055, .06), r(s * .16, .12, .42, .035, .04), r(s * .16, 0, .45, .055, .065)], fine ? 8 : 5) }
  }
  const [Y, Z] = back(1.47, -.05); return [Y * k, Z * k] as const
}
/** A rider's legs, hanging down both sides of a horse from the seat at the origin; the rest is `figure` with sit: 'seat' left out. */
export function astride(m: Mesher, body: Look, k: number, fine: boolean) {
  const n = fine ? 10 : 5; m.look(body); for (const s of [-1, 1]) tube(m, [[s * .08 * k, .04 * k, 0, .11 * k, .12 * k], [s * .3 * k, -.12 * k, .22 * k, .09 * k, .1 * k], [s * .34 * k, -.42 * k, .2 * k, .062 * k, .07 * k], [s * .33 * k, -.72 * k, .14 * k, .045 * k, .05 * k], [s * .33 * k, -.76 * k, .3 * k, .045 * k, .025 * k]], n)
}
