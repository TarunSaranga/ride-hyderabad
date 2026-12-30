// The street front of Deccan Park: a low plastered wall with stains, a green iron fence whose bars end in bows, and two gates, the northern one under an arch of sheet iron with the name.
// Seen on Mapillary photos 163249635724729 and 901948453990038 (January 2017, looked at only). guess: which of the two drives has the arch; the gates stand open.
import { BUCKET, PATTERN, type Mesher, type V3 } from '../../core/mesh.ts'
import { TEX } from '../../core/texindex.ts'
import { words } from '../../build/letters.ts'

export type P = [number, number]
/** 6.4 m west of the middle of the road, where the footpath ends. */
const LINE: P[] = [[1855.6, 4492.6], [1844.1, 4623.1], [1841.7, 4651.4], [1831.8, 4733.9], [1820.4, 4827.8], [1799.5, 4964.3]]
const S = LINE.reduce<number[]>((s, p, i) => [...s, i ? s[i - 1] + Math.hypot(p[0] - LINE[i - 1][0], p[1] - LINE[i - 1][1]) : 0], [])
/** A point of the front, `s` metres from its north end. */
export const at = (s: number): P => { let i = 1; while (i < S.length - 1 && S[i] < s) i++; const t = (s - S[i - 1]) / (S[i] - S[i - 1]), a = LINE[i - 1], b = LINE[i]; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t] }
/** Middles of the two gates, half their width, and the ends of the front. */
export const GATES = [163.1, 242] as const, HALF = 3.6, FIRST = 6, LAST = S[S.length - 1] - 8
export const WALL = 0.72, HIGH = 2.35, GREEN = 0x35564a
const iron = (m: Mesher, age = 0.5) => m.look({ col: GREEN, rough: 0.6, metal: 0.25, age })
/** Runs of the fence between s = a and b, without the gates. */
export const runs = (a: number, b: number): [number, number][] => { const c = [a, ...GATES.filter(g => g > a && g < b).flatMap(g => [g - HALF - 0.9, g + HALF + 0.9]), b]; return Array.from({ length: c.length / 2 }, (_, i) => [c[i * 2], c[i * 2 + 1]]) }

/** `put(p)`: the model's place and ground height of a point of the map. */
export function fence(m: Mesher, put: (p: P) => V3, a: number, b: number, fine: boolean) {
  for (const [s0, s1] of runs(a, b)) {
    const n = Math.max(1, Math.round((s1 - s0) / (fine ? 2.6 : 24))); let q = put(at(s0))
    for (let i = 1; i <= n; i++) {
      const p = put(at(s0 + (s1 - s0) * i / n)), L = Math.hypot(p[0] - q[0], p[2] - q[2]), up = (v: V3, y: number): V3 => [v[0], v[1] + y, v[2]], nx = (p[2] - q[2]) / L * 0.13, nz = -(p[0] - q[0]) / L * 0.13
      const side = (v: V3, k: number, y: number): V3 => [v[0] + k * nx, v[1] + y, v[2] + k * nz]
      m.look({ tex: TEX.plaster_stained, col: 0xa9aba2, rough: 0.94, age: 1 }).quad(side(p, 1, -0.4), side(q, 1, -0.4), side(q, 1, WALL), side(p, 1, WALL), 0, 0, L, WALL + 0.4).quad(side(q, -1, -0.4), side(p, -1, -0.4), side(p, -1, WALL), side(q, -1, WALL), 0, 0, L, WALL + 0.4).quad(side(q, 1, WALL), side(q, -1, WALL), side(p, -1, WALL), side(p, 1, WALL), 0, 0, 0.26, L)
      m.look({ tex: PATTERN.bars, pitch: 0.12, fill: 0.2, col: GREEN, rough: 0.6 }, BUCKET.CUT); for (const [c, d] of [[q, p], [p, q]]) m.quad(up(c, WALL), up(d, WALL), up(d, HIGH), up(c, HIGH), 0, 0, L, HIGH - WALL)
      if (fine) {
        iron(m); m.box(q[0], q[1] + WALL - 0.05, q[2], 0.07, HIGH - WALL + 0.1, 0.07, 'b'); for (const y of [WALL + 0.18, HIGH - 0.22]) m.bar(up(q, y), up(p, y), 0.02, 0.02, 4)
        const k = Math.round(L / 0.24), at_ = (t: number, y: number): V3 => [q[0] + (p[0] - q[0]) * t, q[1] + (p[1] - q[1]) * t + y, q[2] + (p[2] - q[2]) * t]      // bows that join two bars each
        for (let j = 0; j < k; j += 2) { const t0 = (j + 0.25) / k, t1 = (j + 1.25) / k, c = (t0 + t1) / 2; m.bar(at_(t0, HIGH), at_(c, HIGH + 0.13), 0.011, 0.011, 3).bar(at_(c, HIGH + 0.13), at_(t1, HIGH), 0.011, 0.011, 3) }
      }
      q = p
    }
  }
}
/** One gate at the middle `s`; with `arch` the bow of sheet iron over it. Drawn round its own middle, looking down the road (x = south along the front, -z = the road). */
export function gate(m: Mesher, arch: boolean, fine: boolean) {
  iron(m, 0.4); for (const k of [-1, 1]) for (const e of [0, 0.75]) m.box(k * (HALF + e), -0.3, 0, 0.16, 3, 0.16, 'b'); if (!fine) { if (arch) bow(m, 10); return }
  for (const k of [-1, 1]) {      // the leaves stand open into the park
    m.push().move(k * (HALF - 0.1), 0.08, 0.1).turn(-k * 78); const w = -k * (HALF - 0.12); iron(m, 0.4)
    for (const y of [0.05, 1.05, 2.35]) m.bar([0, y, 0], [w, y, 0], 0.025, 0.025, 4); for (const x of [0, w]) m.bar([x, 0, 0], [x, 2.45, 0], 0.035, 0.035, 4)
    for (let i = 1; i < 26; i++) { const x = w * i / 26; m.bar([x, 0.05, 0], [x, 2.35, 0], 0.012, 0.012, 3) }
    for (let i = 0; i < 13; i++) { const a = w * (i * 2 + 0.2) / 26, b = w * (i * 2 + 1.8) / 26; m.bar([a, 2.35, 0], [(a + b) / 2, 2.56, 0], 0.012, 0.012, 3).bar([(a + b) / 2, 2.56, 0], [b, 2.35, 0], 0.012, 0.012, 3) } m.pop()
    m.look({ tex: PATTERN.bars, pitch: 0.12, fill: 0.2, col: GREEN, rough: 0.6 }, BUCKET.CUT); const x0 = k * HALF, x1 = k * (HALF + 0.75); for (const [a, b] of [[x0, x1], [x1, x0]]) m.quad([a, 0.1, 0], [b, 0.1, 0], [b, 2.4, 0], [a, 2.4, 0], 0, 0, 0.75, 2.3)
  }
  if (arch) { bow(m, 26); letters(m) }
}
const R1 = 4.1, R0 = 3.25, FOOT = 2.62      // from the photo: the bow stands on the posts and is a little wider than the gate
function bow(m: Mesher, n: number) {
  const p = (a: number, r: number, z: number): V3 => [-Math.cos(a) * r, FOOT + Math.sin(a) * r * 0.86, z]; m.look({ col: 0xdcd8cb, rough: 0.55, age: 0.55 })
  for (let i = 0; i < n; i++) { const a = Math.PI * i / n, b = Math.PI * (i + 1) / n, d = 0.09
    m.quad(p(b, R0, -d), p(a, R0, -d), p(a, R1, -d), p(b, R1, -d)).quad(p(a, R0, d), p(b, R0, d), p(b, R1, d), p(a, R1, d)).quad(p(a, R1, d), p(b, R1, d), p(b, R1, -d), p(a, R1, -d)).quad(p(b, R0, d), p(a, R0, d), p(a, R0, -d), p(b, R0, -d)) }
}
/** The name runs round the bow in green capitals, the authority in small red ones above. guess: on the side towards the park it says the same. The Urdu and Telugu name at the feet is left out. */
function letters(m: Mesher) {
  const line = (s: string, h: number, r: number, from: number, to: number, col: number) => { m.look({ col, rough: 0.5, age: 0.3 }); for (const side of [0, 180]) [...s].forEach((c, i) => { if (c === ' ') return; const a = (from + (to - from) * (i + 0.5) / s.length) * Math.PI / 180
    m.push().turn(side + 180).move(-Math.cos(a) * r, FOOT + Math.sin(a) * r * 0.86, 0.095).roll(90 - a * 180 / Math.PI); words(m, c, 0, -h / 2, 0, h, { mid: true, d: 0, w: 0.2 }); m.pop() }) }
  line('DECCAN PARK', 0.42, 3.58, 48, 132, 0x1f6b4a); line('QULI QUTUB SHAH URBAN DEVELOPMENT AUTHORITY', 0.13, 3.98, 40, 140, 0xa8443c)
}
