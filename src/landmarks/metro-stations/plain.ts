import type { Look, Mesher } from '../../core/mesh'
import type { Solids } from '../../core/solids'
import { boxSolid, cover, even, stair, stairSolid, tower, wallTo, type Flight, type Tower } from './access'
import { across, lit, names, pierBoards, stacked, type Lines, type Name } from './boards'
import { end, generator, neck, room, type EndHole } from './ends'
import { farArm } from './far'
import type { Site } from './line'
import { bx, LOOK, p3, q4, railing, wa } from './shape'
import type { Draw, Station } from './station'
import { armSolid, door, entrance, planter, type Arm } from './street'
import { hungName } from './small'
import type { Spec } from './spec'
import { pierAt } from './under'
import { typical } from './walls'
/**
 * The plain station of the Blue Line east of Madhapur, from a few measures: the box in cream, stairs under dark sheet roofs along the footpaths, passages on square columns beside the box, lift towers, railings on the kerb.
 * All places are metres along the box from its first end (`a` of the site), as they are read on street photos with the numbers on the piers. Yusufguda, the pattern, has a file of its own.
 */
type Side = 1 | -1
export interface Stair { k: Side; top: number; foot: number; /** no neck to the box behind its head: it leaves the end of a passage */ bare?: boolean; roof?: Flight['roof']; sheet?: Look }
export interface Passage { k: Side; s0: number; s1: number; /** where it meets the hall, and where its inner railing is open */ link?: readonly [number, number]; /** columns, else one each 6.7 m */ cols?: readonly number[]; /** ends that are closed by a railing */ shut?: string }
export interface Plan {
  site: Site; words: string; /** the name in Telugu, Hindi, English and Urdu */ names: readonly [Name, Name, Name, Name]; hall: readonly [number, number]
  /** number on the first pier; they count down */ first: number; bays?: number; piers?: number; /** inner cheek of the stairs, metres from the line */ out?: number
  stairs: readonly Stair[]; passages: readonly Passage[]; lifts?: readonly { k: Side; s0: number; s1: number; door: 'a' | 'z'; v?: readonly [number, number]; top?: number; look?: Look; grey?: number }[]
  fences?: readonly (readonly [k: Side, from: number, to: number])[]; /** distance of the kerb railing from the line */ kerb?: number; gen?: readonly [number, number]; room?: readonly [number, number]; /** beds between the piers, by the number of the first */ beds?: readonly number[]
  /** name on the end walls: two columns round a bar, or lines one below the other in the middle of the left half */ board: Lines | { lines: readonly (readonly [Name, number, number])[]; top: number; badge: number; v: number }
  left: EndHole[]; right: EndHole[]; drains?: [number[], number[]]; wall?: Look; more?: Partial<Omit<Spec, 'f'>>
  near?: Draw[]; close?: Draw[]; far?: Draw[]; solids?(S: Spec, s: Solids): void; /** no advertising boards on the piers */ clean?: boolean
}
export const DARK: Look = { tex: LOOK.sheet.tex, col: 0x565b5e, rough: 0.65, metal: 0.15, age: 0.55 }, CREAM: Look = { ...LOOK.wall, col: 0xddd0a9 }
const FLOOR = -7.3
export function plain(P: Plan): Station {
  const { a, b } = P.site, H = Math.hypot(b[0] - a[0], b[1] - a[1]) / 2, at = (d: number) => d - H, two = (r: readonly [number, number]): [number, number] => [at(r[0]), at(r[1])], v0 = P.out ?? 11.25, v1 = v0 + 3.3, w0 = v0 + 0.2, w1 = v1 - 0.2, HALL = two(P.hall), wall = P.wall ?? CREAM, kerb = P.kerb ?? 9.55
  const flight = (t: Stair): Flight => { const d = Math.sign(t.foot - t.top); return { k: t.k, v0, v1, way: [...even(at(t.top), at(t.foot - d * 2.4), 2, 2).map(([s, q]) => [s, q * 0.94] as const), [at(t.foot), 1]], roof: t.roof ?? 'bent', sheet: t.sheet ?? DARK, flat: true } }
  const arms = P.stairs.map(t => ({ A: { board: P.words, F: flight(t) } as Arm, bare: t.bare })), necks = arms.filter(q => !q.bare).map(q => q.A)
  const pass = P.passages.map(p => ({ ...p, s0: at(p.s0), s1: at(p.s1), link: p.link && two(p.link), cols: p.cols?.map(at) ?? Array.from({ length: Math.round((p.s1 - p.s0) / 6.7) + 1 }, (_, i) => at(p.s0 + 0.6 + (p.s1 - p.s0 - 1.2) * i / Math.max(1, Math.round((p.s1 - p.s0) / 6.7)))) }))
  const lifts: Tower[] = (P.lifts ?? []).map(l => ({ k: l.k, s0: at(l.s0), s1: at(l.s1), v0: l.v?.[0] ?? w0, v1: l.v?.[1] ?? w1, top: l.top ?? -3.4, door: l.door, look: l.look, grey: l.grey })), gen = P.gen && two(P.gen), rm = P.room && two(P.room)
  const c = (w0 + w1) / 2, doors = (k: Side) => [...necks.filter(A => A.F.k === k).map(door), ...pass.filter(p => p.k === k && p.link).map(p => p.link!)]
  const arm = (A: Arm, bare?: boolean): Draw[] => { const F = A.F, [s0, s1] = door(A), d = F.way[F.way.length - 1][0] < F.way[0][0]; return [S => stair(S, F), S => cover(S, F), ...bare ? [] : [(S: Spec) => neck(S, { k: F.k, s0, s1, v1: F.v1, open: d ? 'a' : 'z', from: F.v0 })]] }
  /** Floor, parapets of railing, edge beams and square columns of a passage. */
  const passage = (p: (typeof pass)[number]) => (S: Spec) => (m: Mesher) => {
    const { k, s0, s1 } = p, h = FLOOR; m.look({ ...LOOK.floor, col: 0x8b8f8e }); q4(m, k, p3(s0, w1, h), p3(s1, w1, h), p3(s1, w0, h), p3(s0, w0, h)); m.look(LOOK.concrete); bx(m, k, s0, s1, w0, w0 + 0.35, h - 0.75, h + 0.12, ''); bx(m, k, s0, s1, w1 - 0.35, w1, h - 0.75, h + 0.12, ''); m.look(LOOK.under); q4(m, k, p3(s0, w0, h - 0.4), p3(s1, w0, h - 0.4), p3(s1, w1, h - 0.4), p3(s0, w1, h - 0.4))
    const rail = (v: number, x0: number, x1: number) => { if (x1 - x0 > 0.4) railing(m, [[x0, k * v, h + 0.1], [x1, k * v, h + 0.1]], 1.05, 2.2) }; rail(w1 - 0.1, s0, s1); if (p.link) { rail(w0 + 0.1, s0, p.link[0]); rail(w0 + 0.1, p.link[1], s1) } else rail(w0 + 0.1, s0, s1)
    for (const [e, s] of [['a', s0 + 0.08], ['z', s1 - 0.08]] as const) if (p.shut?.includes(e)) railing(m, [[s, k * w0, h + 0.1], [s, k * w1, h + 0.1]], 1.05, 1.5)
    m.look(LOOK.grey); for (const s of p.cols) { bx(m, k, s - 0.45, s + 0.45, c - 0.45, c + 0.45, S.f.low(s, k * c) - 0.5, h - 1.1, 'tb'); bx(m, k, s - 0.4, s + 0.4, w0, w1, h - 1.1, h - 0.4, 't') }
    m.look({ ...DARK, col: 0x6d7275 }); q4(m, k, p3(s0, w1 + 0.3, h + 2.75), p3(s1, w1 + 0.3, h + 2.75), p3(s1, w0 - 0.3, h + 3), p3(s0, w0 - 0.3, h + 3)); m.look(LOOK.lining); q4(m, k, p3(s0, w0 - 0.3, h + 2.96), p3(s1, w0 - 0.3, h + 2.96), p3(s1, w1 + 0.3, h + 2.71), p3(s0, w1 + 0.3, h + 2.71)); m.look(LOOK.steel); for (let s = s0 + 0.3; s < s1; s += 3.3) for (const v of [w0 + 0.1, w1 - 0.1]) bx(m, k, s - 0.05, s + 0.05, v - 0.05, v + 0.05, h, h + 2.75, 'tb')
  }
  const links = pass.filter(p => p.link).map(p => ({ k: p.k, s0: p.link![0], s1: p.link![1], v1: w0, col: false })), B = P.board
  const nameAt = (part: 'front' | 'sides') => (S: Spec) => (m: Mesher) => { for (const d of [-1, 1] as const) { if ('lines' in B) across(m, d * S.f.L / 2, d, d * B.v, 0, () => stacked(m, B.lines, B.top, B.badge, part)); else across(m, d * S.f.L / 2, d, d * 7.32, -0.3, () => names(m, B, part)); if (part === 'front') across(m, d * S.f.L / 2, d, d * 7.35, 0, () => lit(m, S)) } }
  const fences = (S: Spec) => (m: Mesher) => { for (const [k, x, y] of P.fences ?? []) { const n = Math.max(1, Math.round((y - x) / 6)), Q = Array.from({ length: n + 1 }, (_, i) => { const s = at(x + (y - x) * i / n); return [s, k * kerb, S.f.low(s, k * kerb)] as const }); railing(m, Q, 1.1, 2) } }
  const beds = P.beds ?? [1, 3, 5, 7], bed = (S: Spec, i: number) => { const p = pierAt(S); return [p[i] + 1.9, p[i + 1] - 1.9] as const }
  return {
    site: P.site, ways: arms.map(q => q.A.F), drains: P.drains && [P.drains[0].map(at), P.drains[1].map(at)],
    spec: f => ({ f, bays: P.bays ?? 24, piers: P.piers, hall: HALL, wall, sides: [typical(H, HALL, doors(-1)), typical(H, HALL, doors(1))], ...P.more }),
    near: [S => end(S, { dir: -1, left: P.left, right: P.right }), S => end(S, { dir: 1, left: P.left, right: P.right }), nameAt('front'), ...P.clean ? [] : [(S: Spec) => pierBoards(S, pierAt(S), P.first, -1, 'field')], ...arms.flatMap(q => arm(q.A, q.bare)), ...pass.map(passage), ...links.map(l => (S: Spec) => neck(S, l)), ...lifts.map(T => (S: Spec) => tower(S, T)), fences, ...gen ? [(S: Spec) => generator(S, gen[0], gen[1])] : [], ...rm ? [(S: Spec) => room(S, rm[0], rm[1], 1.3, 3.6, { ...LOOK.concrete, col: 0xd8d6cd })] : [], ...P.near ?? []],
    close: [nameAt('sides'), hungName(P.names), ...P.clean ? [] : [(S: Spec) => pierBoards(S, pierAt(S), P.first, -1, 'words')], ...arms.map(q => entrance(q.A)), S => m => { for (const i of beds) { const [x, y] = bed(S, i); planter(S, x, y, i)(m) } }, ...P.close ?? []],
    far: [S => m => { for (const { A, bare } of arms) { farArm(S, A.F)(m); if (bare) continue; const [x, y] = door(A); m.look(wall); bx(m, A.F.k, x, y, 9.9, A.F.v1, -8.2, -6.35, 'i') } m.look(LOOK.grey); for (const p of pass) { bx(m, p.k, p.s0, p.s1, w0, w1, -8.05, -6.3, ''); for (const s of p.cols) bx(m, p.k, s - 0.45, s + 0.45, c - 0.45, c + 0.45, S.f.low(s, p.k * c) - 0.5, -8.05, 'tb') }
      for (const T of lifts) { m.look(T.look ?? wall); bx(m, T.k, T.s0, T.s1, T.v0, T.v1, S.f.low(T.s0, T.k * T.v0) - 0.5, T.top!, 'b') } m.look(LOOK.black); for (const d of [-1, 1] as const) for (const [h, k] of [[P.left, 1], [P.right, -1]] as const) { const o = h.filter(q => q[4] === 'open'); if (o.length) wa(m, (d * k) as Side, d * (H + 0.04), d, o[0][0], o[o.length - 1][1], o[0][2], o[0][3]) } }, ...P.far ?? []],
    solids(S, s) {
      for (const { A, bare } of arms) if (bare) stairSolid(S, s, A.F); else armSolid(S, s, A)
      for (const T of lifts) boxSolid(S, s, T.k, T.s0, T.s1, T.v0, T.v1, S.f.y(T.s0, T.top!)); if (gen) boxSolid(S, s, 1, gen[0], gen[1], -1.2, 1.2, S.f.ground0(gen[0], 0) + 3); if (rm) boxSolid(S, s, 1, rm[0], rm[1], -1.3, 1.3, S.f.ground0(rm[0], 0) + 3.6)
      for (const i of beds) { const [x, y] = bed(S, i); boxSolid(S, s, 1, x, y, -0.8, 0.8, S.f.ground0(x, 0) + 0.72) } for (const p of pass) for (const q of p.cols) boxSolid(S, s, p.k, q - 0.45, q + 0.45, c - 0.45, c + 0.45, S.f.y(q, -8.4))
      for (const [k, x, y] of P.fences ?? []) for (let q = at(x); q < at(y) - 1; q += 8) { const e = Math.min(at(y), q + 8), v = k * kerb, g = Math.min(S.f.ground0(q, v), S.f.ground0(e, v)); wallTo(S, s, [q, v], [e, v], g - 0.5, g + 1.3) } P.solids?.(S, s)
    },
  }
}
/** Openings of the end walls as at most of these stations: two large ones with a railing in one half, three small louvres in the other. */
export const OPEN: EndHole[] = [[2.1, 5.1, -5.6, -3.85, 'open'], [5.5, 9.5, -5.6, -3.85, 'open']], SMALL: EndHole[] = [[2.65, 3.3, -5.25, -4.6, 'louvre'], [3.9, 4.55, -5.25, -4.6, 'louvre'], [5.15, 5.8, -5.25, -4.6, 'louvre']]
