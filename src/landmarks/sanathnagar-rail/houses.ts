// The houses on the northern platform of Sanat Nagar station, from pictures taken out of a train (KartaView drive 2063582, frames 54 to 62, 2019; looked at only): the yellow station building with a red roof edge and an open passage behind low
// walls, the tea stall before the older pink one with its outer stair, a small yellow room and a store of blue sheet, the house of the toilets, the white wall with blue posts behind the platform, benches, a tree in a ring of stone.
// guess: everything behind the fronts, sizes +-15 %.
import type { Mesher } from '../../core/mesh.ts'
import type { Ctx } from '../../core/types.ts'
import type { Solids } from '../../core/solids.ts'
import { TEX } from '../../core/texindex.ts'
import { word } from '../metro-stations/boards.ts'
import { SANAT as S } from './site.ts'
import words from './words.json' with { type: 'json' }

const wall = (col: number) => ({ tex: TEX.plaster_clean, col, rough: .85, age: .45 }), yellow = wall(0xe8bb52), pink = wall(0xb98d80), white = wall(0xe6e2da), red = { col: 0xb5302c, rough: .7, age: .4 }, blue = { col: 0x3a8fc4, rough: .7, age: .35 }
const sheet = { tex: TEX.corrugated, col: 0x8fb0bf, rough: .6, metal: .2, age: .5 }, dark = { col: 0x25211e, rough: .7 }, door = { col: 0x5a2f22, rough: .7, age: .3 }, stone = { tex: TEX.concrete, col: 0xc9c4b8, rough: .9, age: .5 }
/** Middle of a house at the platform: x along the tracks, +z towards them. */
const at = (m: Mesher, s: number, w: number, f: () => void) => { const p = S.at(0, s); m.push().move(p.x + p.dx * w, p.y, p.z + p.dz * w).turn(p.turn); f(); m.pop() }
type Word = Parameters<typeof word>[1]
const text = (m: Mesher, w: unknown, y: number, em: number, col: number, x = 0, z = .03) => { const q = w as Word; m.look({ col, rough: .5, age: .1 }); word(m, q, x - q.w * em / 2000, y, z, em, 0, 'front') }
/** [middle along the platform, front and back behind the edge, length, height] */
const MAIN = { s: 194, a: 5.9, b: 16, long: 29, h: 4.9 }, PINK = { s: 166.5, a: 7.4, b: 16.4, long: 13.5, h: 4.4 }, ROOM = { s: 237, a: 8.6, b: 13, long: 8, h: 3.6 }, STORE = { s: 246.5, a: 8.4, b: 13.4, long: 9.4, h: 3 }, TOILET = { s: 91, a: 8.6, b: 13.2, long: 13, h: 3.7 }
const BOX = [MAIN, PINK, ROOM, STORE, TOILET], LOOKS = [yellow, pink, yellow, sheet, white]

export function far(m: Mesher) { BOX.forEach((b, i) => at(m, b.s, (b.a + b.b) / 2, () => { m.look(LOOKS[i]).box(0, -2.4, 0, b.long, b.h + 2.4, b.b - b.a); if (i < 2) m.look(red).box(0, b.h, 0, b.long + .3, .18, b.b - b.a + .3) })) }
export function near(m: Mesher) {
  at(m, MAIN.s, MAIN.a, () => { const L = MAIN.long, D = MAIN.b - MAIN.a, H = MAIN.h
    // An open passage 2.2 m deep behind the front: pillars and low walls with a red line, rooms behind it.
    m.look(yellow).box(0, -2.4, -(D + 2.2) / 2, L, H + 2.4, D - 2.2); m.box(0, 3, -1.1, L, H - 3, 2.2, 'n'); m.box(0, -2.4, -1.1, L, 2.4, 2.2, 'n'); for (const x of [-L / 2 + .6, L / 2 - 4.6]) m.box(x + (x > 0 ? 2 : 0), 0, -1.1, x > 0 ? 5.2 : 1.2, 3, 2.2, 'ntb')
    for (let i = 0; i < 5; i++) { const x = -L / 2 + 5.2 + i * 4.1; m.box(x, 0, -.2, .55, 3, .4, 'tb'); if (i !== 2) { m.box(x + 2.05, 0, -.15, 3.55, .95, .2, 'b'); m.look(red).box(x + 2.05, .72, -.04, 3.55, .1, .04, 'b').look(yellow) } }
    m.look(dark); for (let i = 0; i < 4; i++) m.box(-L / 2 + 7.2 + i * 4.1, .05, -2.19, i % 2 ? 1.2 : 1.6, i % 2 ? 2.2 : 1.2 + .8, .06, 'b'); m.look(white).box(L / 2 - 3, 1.1, .02, 2.4, 1.5, .06, 'n'); m.look(dark).box(L / 2 - 3, 1.2, .05, 2.2, 1.3, .03, 'n')
    m.look(red).box(0, H, -D / 2, L + .3, .2, D + .3); m.look(blue).box(L / 2 - 8.2, 3.35, .06, 3.4, 1.5, .08, 'n'); text(m, words.crew.en, 4.02, .3, 0xf3f1ea, L / 2 - 8.2, .11); m.look(stone).box(-L / 2 + 9.6, 3.5, .05, 3.4, 1.2, .06, 'n') })
  at(m, PINK.s, PINK.a, () => { const L = PINK.long, D = PINK.b - PINK.a; m.look(pink).box(0, -2.4, -D / 2, L, PINK.h + 2.4, D); m.look(stone).box(0, PINK.h, -D / 2, L + .5, .16, D + .5); m.look(dark); for (const x of [-4.6, -1.8, 1.2]) m.box(x, x === -1.8 ? 0 : 1, .02, 1.2, x === -1.8 ? 2.1 : 1.1, .05, 'n')
    m.look(yellow); for (let i = 0; i < 14; i++) m.box(-L / 2 - 1.9 - i * .28, -2, -2.4, .28, 2 + (14 - i) * .31, 1.3, 'b'); m.box(-L / 2 - .9, -2, -2.4, 1.8, 6.4, 1.3) })
  at(m, 178, 5.6, () => { m.look({ tex: TEX.acp_panel, col: 0x5d564f, rough: .5, age: .3 }).box(0, 0, -1.1, 3.4, 1, 2.2, 'b'); m.box(0, 2.3, -1.1, 3.4, .7, 2.2); for (const x of [-1.55, 1.55]) m.box(x, 1, -.2, .3, 1.3, .3, 'tb'); m.look(dark).box(0, 1, -1.2, 3, 1.3, 1.8, 'tb'); m.look(blue).box(0, .1, .02, 3.1, .75, .05, 'n'); m.box(0, 2.42, .03, 3.2, .46, .05, 'n'); text(m, words.signs.en, 2.55, .34, 0xf6f4ee, 0, .06); m.look(stone).box(0, 3, -1, 4.6, .16, 3.6) })
  at(m, ROOM.s, ROOM.a, () => { const L = ROOM.long, D = ROOM.b - ROOM.a; m.look(yellow).box(0, -2.4, -D / 2, L, ROOM.h + 2.4, D); m.look(stone).box(0, ROOM.h, -D / 2, L + .5, .14, D + .5); m.look(blue).box(-1.4, 0, .02, 1.1, 2.1, .05, 'n'); m.box(1.6, 1, .02, 1, 1, .05, 'n') })
  at(m, STORE.s, STORE.a, () => { const L = STORE.long, D = STORE.b - STORE.a; m.look(sheet).box(0, -2.4, -D / 2, L, STORE.h + 2.4, D, 't'); const r = { ...sheet, col: 0x7d6d62 }; m.look(r).quad([-L / 2 - .4, STORE.h - .1, .5], [L / 2 + .4, STORE.h - .1, .5], [L / 2 + .4, STORE.h + 1.2, -D / 2], [-L / 2 - .4, STORE.h + 1.2, -D / 2]).quad([L / 2 + .4, STORE.h - .1, -D - .5], [-L / 2 - .4, STORE.h - .1, -D - .5], [-L / 2 - .4, STORE.h + 1.2, -D / 2], [L / 2 + .4, STORE.h + 1.2, -D / 2])
    m.look(sheet); for (const x of [-L / 2, L / 2]) { const a = [x, STORE.h, 0] as [number, number, number], b = [x, STORE.h, -D] as [number, number, number], c = [x, STORE.h + 1.1, -D / 2] as [number, number, number]; if (x > 0) m.quad(a, b, c, c); else m.quad(b, a, c, c) } m.look(blue).box(1.6, 1.7, .03, 1.1, .6, .04, 'n') })
  at(m, TOILET.s, TOILET.a, () => { const L = TOILET.long, D = TOILET.b - TOILET.a; m.look(white).box(0, -2.4, -D / 2, L, TOILET.h + 2.4, D); m.look(stone).box(0, TOILET.h, -D / 2, L + .5, .14, D + .5); m.look(door); for (const x of [-1.8, 4.4]) m.box(x, 0, .02, 1.05, 2.1, .05, 'n'); m.look(blue); for (const x of [-L / 2 + .3, L / 2 - .3]) m.box(x, 0, .02, .6, TOILET.h, .06, 'n'); m.box(-.6, 2.45, .04, 1.9, .8, .06, 'n'); text(m, words.toilets.en, 2.7, .36, 0xf6f4ee, -.6, .08) })
}
/** Benches, the ring of stone round the tree, the wall behind the platform with its blue posts. */
export function small(m: Mesher) {
  for (const [s, w, c] of [[134, 5.4, 0], [139, 5.6, 1], [144, 5.4, 0], [102, 5, 0], [108, 5.2, 1], [208.6, 4.6, 1], [218, 5.2, 0], [232, 5.4, 1], [252, 5.4, 0]] as const) at(m, s, w, () => { if (c) { m.look({ col: 0xb8432f, rough: .6, age: .3 }); for (let i = 0; i < 3; i++) m.box(0, .44, -.12 + i * .15, 1.7, .05, .12); for (let i = 0; i < 3; i++) m.box(0, .58 + i * .15, -.28, 1.7, .11, .05); m.look(stone); for (const x of [-.6, .6]) m.box(x, 0, 0, .14, .46, .5, 'b') } else { m.look(white).box(0, 0, 0, 1.9, .42, .55, 'b'); m.box(0, .42, -.24, 1.9, .42, .1, 'b'); m.look(red).box(0, .3, .28, 1.9, .07, .02, 'n') } })
  at(m, 150, 6.4, () => m.look(stone).lathe(0, 0, 0, [[1.5, 0], [1.5, .55], [0, .55]], 12))
  for (const [a, b] of [[22, 82], [100, 156]] as const) for (let s = a; s < b; s += 3) { const p = S.at(0, s), q = S.at(0, Math.min(b, s + 3)), w = 10.6, X = (r: typeof p) => [r.x + r.dx * w, r.z + r.dz * w], [ax, az] = X(p), [bx, bz] = X(q), L = Math.hypot(bx - ax, bz - az); m.push().move((ax + bx) / 2, p.y, (az + bz) / 2).turn(Math.atan2(bz - az, bx - ax) * 180 / Math.PI); m.look(white).box(0, -2.2, 0, L, 3.7, .14, 'bew'); m.look(blue).box(-L / 2, -2.2, 0, .3, 4, .24, 'b'); m.box(0, 1.5, 0, L, .07, .2, 'b'); m.pop() }
}
export function solids(s: Solids, _ctx: Ctx) {
  for (const b of BOX) { const p = S.at(0, b.s), c = Math.cos(p.turn * Math.PI / 180), n = Math.sin(p.turn * Math.PI / 180), Q = ([[-1, b.a], [1, b.a], [1, b.b], [-1, b.b]] as const).map(([u, w]) => [p.x + p.dx * w + c * u * b.long / 2, p.z + p.dz * w + n * u * b.long / 2] as const); for (let i = 0; i < 4; i++) s.addWall(...Q[i], ...Q[(i + 1) % 4], p.y - 2.4, p.y + b.h) }
  for (const [a, b] of [[22, 82], [100, 156]] as const) for (let k = a; k < b; k += 12) { const p = S.at(0, k), q = S.at(0, Math.min(b, k + 12)); s.addWall(p.x + p.dx * 10.6, p.z + p.dz * 10.6, q.x + q.dx * 10.6, q.z + q.dz * 10.6, p.y - 2.2, p.y + 1.6) }
}
