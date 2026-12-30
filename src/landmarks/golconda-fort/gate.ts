// The entrance to the citadel: the Balahisar gate with its great arch towards the courts (the clapping portico), the horseshoe wall before it, the bath where the dead were washed, the arcades and the three-storeyed armoury.
// Heights: gate 13 m, horseshoe 7 m, armoury 12.8 m, from point clouds of street photos (Mapillary, only measured) and from photos on Wikimedia Commons with people beside the walls.
import type { Landmark, Part } from '..'
import type { Mesher } from '../../core/mesh.ts'
import { TEX } from '../../core/texindex.ts'
import { arcade, lime, screen, spike } from '../qutb-tombs/kit.ts'
import { STYLE, ashlar, dropbox, merlon, wall as fort } from '../golconda-wall/wall.ts'
import { BLACK, CREAM, RUBBLE, STAIN, VOID, firm, house, rect, slab, walls, type Wall, type XZ } from './kit.ts'

const DARK = 0x7f7366
// ── Balahisar gate ───────────────────────────────────────────────────────────────────────────────────────────────────────────────
export const gate: Landmark = (() => {
  const AT: [number, number] = [2087.6, 5943.6], TURN = 119, Z = 13.2, X = 9.9, FLOOR = -27.6, H = 13.2, MID = 4.2, W = 3.7
  const inside = (f: Part): Part => (m, c, y) => { m.push().turn(TURN).move(0, FLOOR - y, 0); f(m, c, y); m.pop() }
  const q = (m: Mesher, x0: number, x1: number, y0: number, y1: number, z: number) => m.quad([x1, y0, z], [x0, y0, z], [x0, y1, z], [x1, y1, z])
  /** The outer face: door under a pointed arch in a square frame, two round medallions, a small window. */
  const outer: Part = m => {
    arcade(m, -3.6, 3.6, -2, 9.6, -Z, 1, { w: 5.4, spring: 4.4, rise: 3.1, deep: 0.8 }, { seg: 18, foot: 0, frame: true, col: CREAM, age: 0.75 }); lime(m, CREAM, 0.85); q(m, 3.6, X, -2, 9.6, -Z); q(m, -X, -3.6, -2, 9.6, -Z); q(m, -X, X, 9.6, H, -Z)
    ashlar(m, DARK, 0.8); for (const s of [-1, 1]) m.box(s * 4.7, -1, -Z - 0.5, 3.6, 2.7, 1, 's').box(s * 2.15, 0, -Z + 0.7, 0.95, 5.6, 0.3, 'bs'); m.box(0, 5.2, -Z + 0.7, 5.2, 0.75, 0.3, 's')
    lime(m, 0xd2c5a8, 0.8); q(m, -2.7, 2.7, 5.9, 7.5, -Z + 0.79); lime(m, 0xc9bb9c, 0.6); for (const s of [-1, 1]) m.push().move(s * 2.75, 8.5, -Z - 0.02).tilt(-90).lathe(0, 0, 0, [[0.62, 0], [0.6, 0.08], [0.46, 0.05], [0.2, 0.09], [0, 0.16]], 20).pop()
    m.look({ col: VOID, rough: 1 }); q(m, -0.42, 0.42, 10.1, 11.3, -Z - 0.02); lime(m, 0xcabd9f, 0.7).box(0, 9.9, -Z - 0.12, 1.3, 0.16, 0.24, 's'); for (const s of [-1, 1]) m.box(s * 0.55, 10.05, -Z - 0.05, 0.16, 1.4, 0.12, 's')
    // the two leaves of the door, folded back, with knobs against elephants
    for (const s of [-1, 1]) { m.look({ col: 0x5b3b2c, rough: 0.7, age: 0.6 }).box(s * 1.6, 0.05, -Z + 2.4, 0.16, 5.1, 1.6, 'b'); m.look({ col: 0x4a3a33, rough: 0.5, metal: 0.4 }); for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) m.box(s * 1.49, 0.6 + i, -Z + 1.85 + j * 0.55, 0.12, 0.12, 0.12, '') }
  }
  /** The way through and the wall it opens in towards the portico. */
  const passage: Part = m => {
    lime(m, 0xcfc6b2, 0.7); for (const s of [-1, 1]) { const x = s * W / 2, a = -Z + 0.9, b = MID; if (s > 0) m.quad([x, 0, a], [x, 0, b], [x, 4.6, b], [x, 4.6, a]); else m.quad([x, 0, b], [x, 0, a], [x, 4.6, a], [x, 4.6, b]) }
    for (let i = 0; i < 10; i++) { const a = -1 + i * 0.2, b = a + 0.2, h = (t: number) => 4.6 + 1.7 * (0.72 * Math.sqrt(Math.max(0, 1 - t * t)) + 0.28 * (1 - Math.abs(t))); m.quad([b * W / 2, h(b), -Z + 0.9], [a * W / 2, h(a), -Z + 0.9], [a * W / 2, h(a), MID], [b * W / 2, h(b), MID]) }
    for (const z of [-6.5, -1]) { lime(m, 0xbfb5a0, 0.7); for (const s of [-1, 1]) m.box(s * (W / 2 - 0.12), 0, z, 0.24, 5.2, 0.7, '') ; m.look({ col: 0x8a8072, rough: 0.95 }); for (const s of [-1, 1]) m.box(s * (W / 2 - 0.02), 0.6, z + 2.7, 0.06, 2.6, 1.7, '') }
    m.look({ tex: TEX.granite_rock, col: 0x8c8378, rough: 0.85, age: 0.7 }).box(0, -0.4, -4.5, W, 0.43, 17.5, 'b')
    m.push().turn(180); arcade(m, -2.6, 2.6, 0, 6.6, -MID, 1, { w: W, spring: 3.6, rise: 2.1, deep: 0.1 }, { seg: 14, frame: true, col: 0xcdbb95, age: 0.8 }); for (const s of [-1, 1]) arcade(m, s > 0 ? 2.6 : -7, s > 0 ? 7 : -2.6, 0, 6.6, -MID, 1, { w: 3.2, spring: 3, rise: 1.7, deep: 0.3 }, { seg: 12, foot: 0.9, back: 0xc2b08b, frame: true, col: 0xcdbb95, age: 0.8 })
    arcade(m, -7, 7, 6.6, 9, -MID, 11, { w: 0.85, spring: 0.95, rise: 0.5, deep: 0.35 }, { seg: 6, foot: 7.0, back: 0xb9a887, col: 0xcdbb95, age: 0.85 }); lime(m, 0xcdbb95, 0.85); q(m, -7, 7, 9, 11, -MID); lime(m, 0xbfb08e, 0.9).box(0, 6.45, -MID - 0.15, 12, 0.22, 0.3, 's'); m.pop()
  }
  /** The great arch towards the courts: whoever claps under it is heard on the hill. */
  const portico: Part = m => { m.push().turn(180); arcade(m, -X, X, -2, H, -Z, 1, { w: 10.6, spring: 5.4, rise: 5.2, deep: Z - MID }, { seg: 22, foot: 0, col: STAIN, age: 0.95 }); m.pop()
    for (const s of [-1, 1]) { m.push().move(s * 5.3, 0, 8.6).turn(s > 0 ? -90 : 90); arcade(m, -3.4, 3.4, 0, 5, -0.05, 1, { w: 3.4, spring: 2.6, rise: 1.5, deep: 1.2 }, { seg: 10, back: 0x4d463c, col: 0xcdbb95, frame: true, age: 0.8 }); m.pop() } }
  const sides: Part = m => { for (const t of [90, 270]) { m.push().turn(t); ashlar(m, RUBBLE, 0.9); q(m, -Z, Z, -2, 3, -X); arcade(m, -Z, Z, 3, 9.6, -X, 4, { w: 3, spring: 2.8, rise: 1.6, deep: 0.35 }, { seg: 10, foot: 3.8, back: 0xa79a82, col: STAIN, age: 0.95 }); lime(m, STAIN, 0.95); q(m, -Z, Z, 9.6, H, -X); m.pop() } lime(m, 0x9a8f7b, 0.95).box(0, H - 0.05, 0, 2 * X - 0.1, 0.06, 2 * Z - 0.1, 'bnsew') }
  const crown: Part = m => { for (let t = 0; t < 4; t++) { m.push().turn(t * 90); const L = t % 2 ? Z : X, d = t % 2 ? X : Z; if (t === 2) { lime(m, 0x9c917d, 0.95).box(0, H, -d + 0.3, 2 * L, 0.9, 0.6) } else { ashlar(m, 0x9d9480, 0.95).box(0, H, -d + 0.35, 2 * L, 0.9, 0.7); const n = Math.round(2 * L / 2.05); for (let i = 0; i < n; i++) { const x = -L + (i + 0.5) * 2 * L / n; merlon(m, x, H + 0.85, -d, 1.72, 1.7, 0.7, 0xa89a84, BLACK); if (i % 2 === 1 && t === 0) dropbox(m, x, H - 0.3, -d, 0xa89a84, BLACK) } } m.pop() } }
  const P = [outer, passage, portico, sides, crown].map(inside)
  return { id: 'balahisar-gate', name: 'Balahisar Darwaza', at: AT, r: 18, reach: 420, near: P[0], parts: P.slice(1),
    far: inside(m => { lime(m, STAIN, 0.95); q(m, -X, X, -2, H + 1.2, -Z); for (const t of [90, 270]) { m.push().turn(t); q(m, -Z, Z, -2, H + 1.2, -X); m.pop() } m.push().turn(180); q(m, 5.3, X, -2, H + 0.9, -Z); q(m, -X, -5.3, -2, H + 0.9, -Z); m.quad([5.3, 5.4, -Z], [0, 10.6, -Z], [0, H + 0.9, -Z], [5.3, H + 0.9, -Z]).quad([0, 10.6, -Z], [-5.3, 5.4, -Z], [-5.3, H + 0.9, -Z], [0, H + 0.9, -Z]); lime(m, 0x94876f, 0.95); q(m, -5.3, 5.3, 0, 10.6, -Z + 5); m.pop(); m.look({ col: VOID, rough: 1 }); q(m, -1.8, 1.8, 0, 5.2, -Z - 0.05); lime(m, 0x9a8f7b).box(0, H, 0, 2 * X, 0.1, 2 * Z, 'bnsew') }),
    solids(s) { const a = TURN * Math.PI / 180, c = Math.cos(a), d = Math.sin(a), w = (x0: number, z0: number, x1: number, z1: number, hi = H + 2) => s.addWall(AT[0] + x0 * c - z0 * d, AT[1] + x0 * d + z0 * c, AT[0] + x1 * c - z1 * d, AT[1] + x1 * d + z1 * c, FLOOR - 1, FLOOR + hi)
      for (const k of [-1, 1]) { w(k * 1.65, -Z, k * X, -Z); w(k * W / 2, -Z, k * W / 2, MID); w(k * W / 2, MID, k * 5.3, MID); w(k * 5.3, MID, k * 5.3, Z); w(k * 5.3, Z, k * X, Z); w(k * X, -Z, k * X, Z) } } }
})()

// ── the horseshoe wall before it ─────────────────────────────────────────────────────────────────────────────────────────────────
const HORSE: XZ[] = [[2097.2, 5966.1], [2102.7, 5969.3], [2108.3, 5972.6], [2110.8, 5968.6], [2112.8, 5969.9], [2116.8, 5969.9], [2120.6, 5967.6], [2122.6, 5965.2], [2123.6, 5963], [2123.7, 5959.6], [2123.1, 5956.6], [2121.6, 5954.6], [2119.3, 5953.3], [2121.8, 5949.1], [2116.4, 5946], [2110.9, 5942.8]]
export const horseshoe: Landmark = { ...fort('balahisar-horseshoe', { way: 357623164, kind: 'citadel', p: HORSE.map(([x, z]) => [x, z, 2.2] as [number, number, number]), open: [] }, { ...STYLE.citadel, h: 6.6, col: 0xa99a82, gone: 0, box: 3.9, pitch: 1.95, tall: 1.9 }), name: 'Curtain wall of the Balahisar gate' }

// ── lists of walls ───────────────────────────────────────────────────────────────────────────────────────────────────────────────
/** A place made of walls and flat roofs. */
export function place(id: string, name: string, at: [number, number], list: Wall[], o: { roofs?: [readonly XZ[], number, number?][]; more?: Part[]; far?: Part; reach?: number; cut?: number } = {}): Landmark {
  const r = Math.max(...list.flatMap(w => [w.a, w.b]).map(p => Math.hypot(p[0] - at[0], p[1] - at[1]))) + 2, n = o.cut ?? 6, P: Part[] = []; for (let i = 0; i < list.length; i += n) P.push(walls(list.slice(i, i + n), at)); if (o.roofs) P.push((m, _, y) => { for (const [p, h, c] of o.roofs!) slab(m, p, h, at, y, c) }); P.push(...o.more ?? [])
  return { id, name, at, r, reach: o.reach ?? 300, near: P[0], parts: P.slice(1), far(m, c, y) { walls(list, at, true)(m, c, y); for (const [p, h, q] of o.roofs ?? []) slab(m, p, h, at, y, q); o.far?.(m, c, y) }, solids(s) { for (const w of list) firm(s, w) } }
}
const local = (at: XZ, x: number, z: number, h: number, f: (m: Mesher) => void): Part => (m, _, y) => { m.push().move(x - at[0], h - y, z - at[1]); f(m); m.pop() }

/** The bath where the dead were washed. guess: its outside; no free photo shows more than a corner. */
export const bath = (() => { const c: XZ = [2097.8, 5927.2], y = -28.4, h = 5.4, base = { y, h, t: 1, plaster: true, col: STAIN, crown: 'curb' as const, rows: [{ y0: 0.2, y1: 4.7, bay: 3.7, w: 2.5, foot: 0.6, spring: 1.9, rise: 1.2, back: 0xa99d86, frame: true }] }
  return place('mortuary-bath', 'Mortuary bath', [...c], house(c, 22.2, 13.9, 121, base), { roofs: [[rect(c, 22.2, 13.9, 121), y + h - 0.1]], reach: 220, more: [local(c, c[0], c[1], y + h, m => { m.turn(121); lime(m, 0xaca189, 0.95); for (const [x, z, r] of [[0, 0, 3.1], [0, -7, 2], [0, 7, 2], [-3.6, -7, 1.5], [3.6, 7, 1.5]]) m.lathe(x, -0.1, z, [[r, 0], [r * 0.97, r * 0.22], [r * 0.8, r * 0.48], [r * 0.45, r * 0.68], [0, r * 0.75]], 18) })] }) })()

/** The arcades along Nagina Bagh, two halls of vaults with rooms on top that have lost their roofs. */
export const arcades = (() => { const at: [number, number] = [2016, 5937], stain = { plaster: true, col: STAIN, t: 1.1, jag: 0.5, crown: undefined }, low = (y1: number, bay: number, w: number) => ({ y0: 0.2, y1, bay, w, foot: 0.3, spring: y1 * 0.42, rise: y1 * 0.24 }), dark = { back: 0x40392f, deep: 1.05 }
  const list: Wall[] = [
    ...house([2044.7, 5934.2], 49.8, 6.7, 94, { y: -25.6, h: 7.4, ...stain }, { l: { rows: [{ ...low(5.6, 4.5, 3.3), ...dark, frame: true }], crown: 'curb', jag: 0 }, r: { rows: [{ ...low(5.6, 4.5, 3), ...dark }] } }),
    ...house([2005.4, 5940.5], 27.4, 25.7, 95, { y: -23.6, h: 9, ...stain }, { l: { rows: [{ ...low(6, 4.5, 3.3), ...dark, frame: true }] }, r: { rows: [{ ...low(5, 4.6, 3.4), ...dark }, { y0: 5.4, y1: 8.6, bay: 3.1, w: 1.7, foot: 5.7, spring: 1.2, rise: 0.8, ...dark }] }, f: { none: true } }),
    ...house([1977.8, 5938.1], 27.6, 25.7, 95, { y: -20.8, h: 9.6, ...stain }, { l: { rows: [{ ...low(6, 4.6, 3.4), ...dark }] }, r: { rows: [{ ...low(6.6, 6.6, 4.6), ...dark }] }, b: { rows: [{ ...low(6.6, 8, 5), ...dark }] } }),
    // what is left of the storey above
    { a: [2018, 5945], b: [1996, 5943], y: -14.8, h: 3.6, t: 0.8, jag: 2, plaster: true, col: STAIN, down: 0.1, shut: true, rows: [{ y0: 0.3, y1: 3.2, bay: 3.4, w: 1.7, spring: 1.4, rise: 0.8 }], both: true }, { a: [1990, 5930], b: [1988, 5950], y: -11.4, h: 3, t: 0.8, jag: 1.8, down: 0.1, shut: true }, { a: [2064, 5933.5], b: [2050, 5932.4], y: -18.4, h: 2.6, t: 0.7, jag: 2, down: 0.1, shut: true },
    // the stone border of the garden on the other side of the path
    ...house([2035.4, 5919.6], 48.8, 5, 94, { y: -25.9, h: 1.7, t: 0.6, down: 1.5 }),
  ]
  return place('nagina-arcades', 'Arcades at Nagina Bagh', at, list, { roofs: [[rect([2044.7, 5934.2], 49.6, 6.5, 94), -18.3], [rect([2005.4, 5940.5], 27.4, 25.5, 95), -14.7], [rect([1977.8, 5938.1], 27.4, 25.5, 95), -11.3]] }) })()

/** Aslah Khana or Silah Khana, the armoury: three storeys of arches, the lowest of dark stone. */
export const armoury = (() => { const P: XZ[] = [[2075.5, 5978.4], [2032.4, 5973.6], [2031.2, 5983.6], [2020.2, 5982.4], [2019.1, 5991.9], [2021.8, 6003.3], [2079.2, 6006.9], [2080.2, 5999.3], [2073.2, 5998.9]], y = -26, h = 12.9, dark = { back: VOID, deep: 1 }, stone = { col: 0x8a7b69 }
  const list = P.map((a, i): Wall => { const b = P[(i + 1) % P.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]); return { a, b, y, h: i === 0 ? h : h - 1.4, t: 1.2, ...stone, jag: i === 0 ? 0 : 0.9, rows: i === 0 ? [{ y0: 0.2, y1: 4.5, bay: 4.4, w: 2.5, foot: 0.5, spring: 1.9, rise: 1.05, ...dark, from: 0.03, to: 0.97 }, { y0: 4.7, y1: 8.7, bay: 4.4, w: 2.45, foot: 5.6, spring: 1.45, rise: 1, ...dark, from: 0.03, to: 0.97, plaster: true }, { y0: 8.7, y1: 12.2, bay: 4.4, w: 2.3, foot: 9.4, spring: 1.25, rise: 0.95, ...dark, from: 0.03, to: 0.84, plaster: true }] : L > 9 ? [{ y0: 0.4, y1: 4.6, bay: 5.2, w: 2.2, foot: 1, spring: 1.6, rise: 0.9, ...dark }, { y0: 6, y1: 9.6, bay: 5.2, w: 1.7, foot: 6.6, spring: 1.2, rise: 0.8, ...dark }] : [] } })
  const front = list[0], u: XZ = [(front.b[0] - front.a[0]) / 43.4, (front.b[1] - front.a[1]) / 43.4], face: Wall[] = [{ a: [front.a[0] + u[1] * -0.03, front.a[1] + u[0] * 0.03], b: [front.b[0] + u[1] * -0.03, front.b[1] + u[0] * 0.03], y: y + 12.2, h: 0.7, t: 0.6, plaster: true, col: 0xb7ab94, down: 0, shut: true, thin: true }]
  return place('aslah-khana', 'Aslah Khana, the armoury', [2050, 5990], [...list, ...face, ...house([2014.1, 5996.6], 17.2, 11, 98, { y: -23.6, h: 8, t: 1, ...stone, jag: 1.2 }, { l: { rows: [{ y0: 0.3, y1: 6.6, bay: 7.4, w: 5, spring: 2.9, rise: 2, ...dark }] }, r: { rows: [{ y0: 0.3, y1: 6.6, bay: 7.4, w: 4, spring: 2.6, rise: 1.7, ...dark }] } })], { roofs: [[P, y + h - 1.5], [rect([2014.1, 5996.6], 17, 10.8, 98), -15.7]], reach: 340 }) })()
void screen; void spike
