// The pavilion of Taramati on its walled hill. Everything stands in the frame of the terrace: `u` metres east and `v` metres south of its middle, turned 4.3 degrees; heights are those of the map.
// Sizes were solved from four street photos together (docs/research/landmarks/taramati-baradari.json); what no photo shows is marked "guess".
import type { Mesher, V3 } from '../../core/mesh.ts'
import { TEX } from '../../core/texindex.ts'
import { arcade, type Arch } from '../qutb-tombs/kit.ts'

export const AT: [number, number] = [-513.4, 6848], TURN = 4.26, HALF = 22.3
/** Heights: the upper terrace, its lower eastern strip, the yard before the lower arcade, floor, sills, ledge, cornice and parapet of the pavilion. */
export const TOP = -29.4, LOW = -32.2, YARD = -34.1, LEDGE = -28, CORNICE = -25.25, CREST = -24.05
/** The pavilion: its middle and half its sides. */
export const PU = -5.3, PV = -6.8, A = 8.62, B = 7.62
export const NORTH = PV - B, STRIP = 13
export const PINK = 0xc68c7c, PALE = 0xd3a192, SHADE = 0xa06a5d, STONE = 0x86766a, GRANITE = 0xa98579

const plaster = (m: Mesher, col = PINK, age = .5) => m.look({ tex: TEX.plaster_stained, col, rough: .92, age })
const rubble = (m: Mesher, col = STONE) => m.look({ tex: TEX.stone_rubble, col, rough: .95, age: .8 })

/** Pierced parapet on the plane z = 0 looking north, `L` its half length: a row of small upright arches between two bands. */
export function parapet(m: Mesher, L: number, y: number, h: number, fine: boolean, col = PINK, deep = .3) {
  plaster(m, col, .45); if (!fine) { m.box(0, y, deep / 2, 2 * L, h, deep); return }
  const n = Math.max(1, Math.round(2 * L / .72)), S: Arch = { w: .38, spring: h * .3, rise: .17, deep }, o = { seg: 4, col, age: .45, foot: y + h * .28, tex: TEX.plaster_stained }
  arcade(m, -L, L, y, y + h - .1, 0, n, S, o); m.push().move(0, 0, deep).turn(180); arcade(m, -L, L, y, y + h - .1, 0, n, S, o); m.pop()
  m.box(0, y + h - .1, deep / 2, 2 * L, .12, deep + .1, '')
}
const side = (m: Mesher, h: number, out: number, f: () => void) => { m.push().move(PU, 0, PV).turn(h).move(0, 0, -out); f(); m.pop() }
/** Middle of the arches along a side, the wall that belongs to each, its opening. */
const EAST: readonly (readonly [number, number, number])[] = [[-7.62, -4, 2.3], [-4, -1.56, 1.45], [-1.56, 1.56, 2], [1.56, 4, 1.45], [4, 7.62, 2.3]]
const o = (seg: number, flat: boolean) => ({ seg, col: PINK, age: .5, tex: TEX.plaster_stained, flat })

/** One outer wall of the hall with its arches. North and south look alike but for the ledge. guess: the south side, which no open photo shows, is like the north. */
export function wall(m: Mesher, h: 0 | 90 | 180 | 270, fine: boolean) {
  const ew = h === 90 || h === 270, L = ew ? B : A, R = ew ? A : B, seg = fine ? 12 : 4
  side(m, h, R, () => {
    if (ew) for (const [a, b, w] of EAST) arcade(m, a, b, TOP, CORNICE, 0, 1, { w, spring: 1.95, rise: w * .28 + .5, deep: .85 }, { ...o(seg, !fine), foot: TOP + .3 })
    else if (h) arcade(m, -L, L, TOP, CORNICE, 0, 5, { w: 2.2, spring: 1.95, rise: 1.1, deep: .85 }, { ...o(seg, !fine), foot: TOP + .3 })
    else arcade(m, -L, L, LEDGE, CORNICE, 0, 5, { w: 2.1, spring: .12, rise: .98, deep: .85 }, { ...o(seg, !fine), foot: LEDGE + .4 })
    if (fine) {      // the inner face of the same wall
      m.push().move(0, 0, .85).turn(180); const q = { ...o(8, true), col: PALE, foot: TOP + .3 }
      if (ew) for (const [a, b, w] of EAST) arcade(m, a, b, TOP, CORNICE, 0, 1, { w, spring: 1.95, rise: w * .28 + .5, deep: .85 }, q); else if (h) arcade(m, -L, L, TOP, CORNICE, 0, 5, { w: 2.2, spring: 1.95, rise: 1.1, deep: .85 }, q); else arcade(m, -L, L, TOP, CORNICE, 0, 5, { w: 2.1, spring: .12, rise: .98, deep: .85 }, { ...q, foot: LEDGE + .4 }); m.pop()
    }
    plaster(m, PALE, .6); m.box(0, CORNICE - .02, -.22, 2 * L + .9, .2, .46, 's').box(0, CORNICE - .3, -.1, 2 * L + .4, .28, .22, 's')
    if (fine) { const n = Math.round(L / .42); for (let i = 0; i <= n; i++) m.box(-L + i * 2 * L / n, CORNICE - .24, -.3, .16, .22, .24, 's')
      if (!h) m.box(0, LEDGE - .16, -.24, 2 * L + .3, .2, .5, 's') }
    m.push().move(0, 0, .1); parapet(m, L, CORNICE + .16, CREST - CORNICE - .16, fine); m.pop()
  })
}
/** Floor, roof and the inner hall that shows through the arches. guess: a square hall behind three arches on each side, as in other pavilions of this kind. */
export function hall(m: Mesher, fine: boolean) {
  const x0 = PU - A, x1 = PU + A, z0 = PV - B, z1 = PV + B, R: [number, number][] = [[x0, z0], [x1, z0], [x1, z1], [x0, z1]]
  plaster(m, PALE, .7).cap(R, CORNICE + .1); if (!fine) { m.look({ col: 0x4a3a35, rough: 1 }).box(PU, TOP, PV, 2 * A - 2.4, CORNICE - TOP, 2 * B - 2.4, 'bt'); return }
  m.look({ tex: TEX.granite_clad, col: 0xb9a294, rough: .6, age: .5 }).cap(R, TOP + .06); plaster(m, SHADE, .6).cap(R, CORNICE - .05, false)
  for (const h of [0, 90, 180, 270]) { const L = h % 180 ? 3.6 : 4.5, D = h % 180 ? 4.5 : 3.6; m.push().move(PU, 0, PV).turn(h).move(0, 0, -D); arcade(m, -L, L, TOP, CORNICE, 0, 3, { w: 1.8, spring: 1.95, rise: 1, deep: .6 }, { seg: 8, col: PALE, age: .5, tex: TEX.plaster_stained }); m.move(0, 0, .6).turn(180); arcade(m, -L, L, TOP, CORNICE, 0, 3, { w: 1.8, spring: 1.95, rise: 1, deep: .6 }, { seg: 8, col: SHADE, age: .5, tex: TEX.plaster_stained, flat: true }); m.pop() }
}
/** The gallery of 2006 at the foot of the north side: broad arches under the pavilion and on to the terrace's western corner. */
export function gallery(m: Mesher, fine: boolean) {
  const n = 5, bay = 5.2, r = -.95 + bay / 2, l = r - n * bay, west = -HALF, seg = fine ? 14 : 5, S: Arch = { w: 3.4, spring: 1.9, rise: 1.6, deep: 1.1 }
  const row = (a: number, b: number, k: number, y1: number, z: number) => { if (b - a < .1) return; m.push().move(0, 0, z); arcade(m, -b, -a, YARD - .6, y1, 0, k, S, { seg, col: PINK, age: .55, tex: TEX.plaster_stained, foot: YARD, back: 0x5c4640, flat: !fine }); m.pop() }
  // arcade() counts to the right as one looks at the wall from the north, so west is positive there
  row(l + 2 * bay, r, 3, LEDGE - .1, NORTH); row(Math.max(west, l), l + 2 * bay, 2, TOP + .05, NORTH + .3); plaster(m); m.box((r + PU + A) / 2, YARD - .6, NORTH + .3, PU + A - r, LEDGE - YARD + .5, .6, 's')
  if (!fine) return
  plaster(m, PALE, .5); for (let i = 0; i < n; i++) { const c = r - (i + .5) * bay, z = NORTH + (i < 3 ? 0 : .3); if (c - 2.4 < west) continue; for (const s of [-1, 1]) m.box(c + s * 2.25, YARD, z - .05, .22, 4.3, .12, 'bs'); m.box(c, YARD + 4.3, z - .05, 4.72, .2, .12, 's') }
  m.push().move((l + 2 * bay + west) / 2, 0, NORTH + .25); parapet(m, (l + 2 * bay - west) / 2, TOP + .05, .95, true); m.pop()
}
const W = .55
/** The terrace: walls of rubble with a coping, the paved top, the lower strip in the east with its way up. */
export function terrace(m: Mesher, fine: boolean) {
  const foot = -39.6, box = (a: number, b: number, c: number, d: number, y: number, skip: string) => m.box((a + b) / 2, foot, (c + d) / 2, b - a, y - foot, d - c, 'bt' + skip)
  rubble(m); box(-HALF, STRIP, NORTH + .35, HALF, TOP, 'n'); box(STRIP, HALF, NORTH + .35, HALF, LOW, 'w'); m.box((PU + A + STRIP) / 2, foot, NORTH + .5, STRIP - PU - A, TOP - foot, .4, 's')
  m.box(0, foot, (-HALF + NORTH) / 2, 2 * HALF, YARD + .1 - foot, NORTH + HALF, 'bs')
  m.look({ tex: TEX.footpath_tile, col: 0xb49a8c, rough: .9, age: .7 }).cap([[-HALF, NORTH + .35], [STRIP, NORTH + .35], [STRIP, HALF], [-HALF, HALF]], TOP).cap([[STRIP, NORTH + .35], [HALF, NORTH + .35], [HALF, HALF], [STRIP, HALF]], LOW).cap([[-HALF, -HALF], [HALF, -HALF], [HALF, NORTH + .35], [-HALF, NORTH + .35]], YARD + .1)
  if (!fine) return
  // copings and the pink parapets on them
  const rim = (u: number, v: number, L: number, h: number, y: number, pierced: boolean) => { m.push().move(u, 0, v).turn(h); if (pierced) parapet(m, L, y, .95, true); else { rubble(m, 0x94857a); m.box(0, y, W / 2, 2 * L, .7, W); plaster(m, PALE, .7); m.box(0, y + .7, W / 2, 2 * L + .06, .08, W + .1, '') } m.pop() }
  rim((STRIP - HALF) / 2, HALF, (STRIP + HALF) / 2, 180, TOP, true); rim(-HALF, (NORTH + HALF) / 2, (HALF - NORTH) / 2, 270, TOP, false); rim((STRIP + HALF) / 2, HALF, (HALF - STRIP) / 2, 180, LOW, false)
  rim(0, -HALF, HALF, 0, YARD + .1, false); rim(HALF, -HALF / 2 + NORTH / 2, (HALF + NORTH) / 2, 90, YARD + .1, false); rim(-HALF, -HALF / 2 + NORTH / 2, (HALF + NORTH) / 2, 270, YARD + .1, false)
  const s0 = STAIR - WIDE / 2, s1 = STAIR + WIDE / 2; rim(HALF, (NORTH + s0) / 2, (s0 - NORTH) / 2, 90, LOW, false); rim(HALF, (s1 + HALF) / 2, (HALF - s1) / 2, 90, LOW, false)
  rim(STRIP, (NORTH + s0) / 2, (s0 - NORTH) / 2, 90, TOP, true); rim(STRIP, (s1 + HALF) / 2, (HALF - s1) / 2, 90, TOP, true)
}
/** The stairs on the east side: one long flight of broad granite steps between older ones, from the slope up to a pierced parapet that closes its top (one photo of June 2020). guess: how deep the steps are, .5 m, so that it meets the slope. */
export const STAIR = 7.5, WIDE = 7, FALL = .345
export const foot = (ground: (u: number, v: number) => number) => { let u = STRIP + 6; while (u < 50 && TOP - (u - STRIP) * FALL > ground(u, STAIR) + .1) u += .5; return u }
export function stairs(m: Mesher, ground: (u: number, v: number) => number, fine: boolean) {
  const u1 = foot(ground), y1 = TOP - (u1 - STRIP) * FALL, n = fine ? Math.round((TOP - y1) / .17) : 5, t = (u1 - STRIP) / n, r = (TOP - y1) / n
  for (let i = 0; i < n; i++) { const u = STRIP + i * t, y = TOP - i * r - (i ? 0 : .01)
    for (const [a, b, c, dy] of fine ? [[-WIDE / 2, -1.6, 0x8d6c62, -.05], [-1.6, 1.6, GRANITE, 0], [1.6, WIDE / 2, 0x8d6c62, -.05]] as const : [[-WIDE / 2, WIDE / 2, GRANITE, 0]] as const) { m.look({ tex: TEX.granite_rock, col: c, rough: .9, age: .5 }); m.box(u + t / 2, y + dy - r - .4, STAIR + (a + b) / 2, t, r + .4, b - a, 'bw') } }
  rubble(m); for (const s of [-1, 1]) { const v = STAIR + s * (WIDE / 2 + .3), f = (u: number, y: number, k: number): V3 => [u, y, v + k * .3], h = .5
    for (const k of [-1, 1]) { const a = f(STRIP, TOP - 7, k), b = f(u1, y1 - 3, k), c = f(u1, y1 + h, k), d = f(STRIP, TOP + h, k); if (k > 0) m.quad(a, b, c, d); else m.quad(b, a, d, c) } m.quad(f(STRIP, TOP + h, 1), f(u1, y1 + h, 1), f(u1, y1 + h, -1), f(STRIP, TOP + h, -1)).quad(f(u1, y1 - 3, 1), f(u1, y1 - 3, -1), f(u1, y1 + h, -1), f(u1, y1 + h, 1)) }
  if (fine) { m.push().move(STRIP - 1.8, 0, STAIR).turn(90); parapet(m, WIDE / 2 + .4, TOP, 1.05, true); m.pop() }
}
/** Lamp posts along the edge of the terrace. */
export function lamps(m: Mesher) {
  for (const [u, v, y] of [[-20.5, -12, TOP], [-20.5, 0, TOP], [-20.5, 12, TOP], [-20.5, 20.5, TOP], [-7, 20.5, TOP], [6, 20.5, TOP], [11, -10, TOP], [11, 16, TOP], [20.5, -12, LOW], [20.5, 1, LOW], [20.5, 19, LOW]] as const) {
    m.look({ col: 0x2f3230, rough: .5, metal: .4, age: .4 }).lathe(u, y, v, [[.12, 0], [.12, .25], [.05, .4], [.04, 2.5], [.1, 2.55]], 6); m.look({ col: 0xefe9d8, rough: .35, glow: .7 }).lathe(u, y + 2.55, v, [[.07, 0], [.16, .12], [.16, .28], [0, .42]], 8) }
}
