// The pavilion of Taramati on its walled hill. Everything stands in the frame of the terrace: `u` metres east and `v` metres south of its middle, turned 4.3 degrees; heights are those of the map.
// Sizes were solved from four street photos together, form and colours are those of near photos of 2017 and 2020 (docs/research/landmarks/taramati-baradari.json); what no photo shows is marked "guess".
import type { Mesher, V3 } from '../../core/mesh.ts'
import { TEX } from '../../core/texindex.ts'
import { arcade, type Arch } from '../qutb-tombs/kit.ts'

export const AT: [number, number] = [-513.4, 6848], TURN = 4.26, HALF = 22.3
/** Heights: the terrace, its lower north-eastern corner, the foot of the gallery, floor of the pavilion on its stone base, cornice, top of the parapet. */
export const TOP = -30.6, LOW = -32.4, YARD = -35.65, FLOOR = -29.4, CORNICE = -25.25, CREST = -24.05
/** The pavilion: its middle and half its sides. The lower corner of the terrace: east of STRIP, north of CUT. */
export const PU = -5.3, PV = -6.8, A = 8.62, B = 7.62, STRIP = 13, CUT = -2
const PEACH = 0xd8a896, PALE = 0xe4c1ae, SHADE = 0xb27f70, STONE = 0x86766a, GRANITE = 0xa98579, TAN = 0xb39a80, PAVE = 0xa89c8e

const plaster = (m: Mesher, col = PEACH, age = .5) => m.look({ tex: TEX.plaster_stained, col, rough: .92, age })
const rubble = (m: Mesher, col = STONE) => m.look({ tex: TEX.stone_rubble, col, rough: .95, age: .8 })
const ashlar = (m: Mesher, col = TAN) => m.look({ tex: TEX.granite_rock, col, rough: .9, age: .55 })
const o = (seg: number, flat: boolean, col = PEACH) => ({ seg, col, age: .5, tex: TEX.plaster_stained, flat })

/** Pierced parapet on the plane z = 0 looking north, `L` its half length: a row of small upright arches between two bands. */
export function parapet(m: Mesher, L: number, y: number, h: number, fine: boolean, col = PEACH, deep = .3, every = .78) {
  plaster(m, col, .45); if (!fine) { m.box(0, y, deep / 2, 2 * L, h, deep); return }
  const n = Math.max(1, Math.round(2 * L / every)), S: Arch = { w: every * .5, spring: h * .4, rise: .2, deep }, q = { seg: 4, col, age: .45, foot: y + h * .2, tex: TEX.plaster_stained }
  arcade(m, -L, L, y, y + h - .1, 0, n, S, q); m.push().move(0, 0, deep).turn(180); arcade(m, -L, L, y, y + h - .1, 0, n, S, q); m.pop()
  m.box(0, y + h - .1, deep / 2, 2 * L + .06, .12, deep + .1, ''); for (const s of [-1, 1]) m.box(s * (L - .05), y, deep / 2, .11, h - .1, deep + .02)
}
/** The five arches of a side, for a half length of 7.62: from, to, width, height over the floor. A wide one at each corner, a middling one between two narrow ones. */
const BAYS: readonly (readonly [number, number, number, number])[] = [[-7.62, -4, 2.3, 3.15], [-4, -1.56, 1.45, 2.65], [-1.56, 1.56, 2, 2.85], [1.56, 4, 1.45, 2.65], [4, 7.62, 2.3, 3.15]]

/** One outer wall of the hall: each arch is set back twice in a tall flat panel, with a moulded band where it springs. All four sides are alike; guess: also the south side. */
export function wall(m: Mesher, h: 0 | 90 | 180 | 270, fine: boolean) {
  const ew = h === 90 || h === 270, L = ew ? B : A, R = ew ? A : B, k = L / 7.62, seg = fine ? 12 : 4
  m.push().move(PU, 0, PV).turn(h).move(0, 0, -R)
  for (const [a, b, w0, apex] of BAYS) { const w = w0 * k, rise = w * .34 + .28, spring = apex - rise, u0 = a * k, u1 = b * k, c = (u0 + u1) / 2, S = { w, spring, rise, deep: .3 }
    arcade(m, u0, u1, FLOOR, CORNICE, 0, 1, S, o(seg, !fine)); if (!fine) continue
    const n = w - .42, si = { w: n, spring: spring - .02, rise: rise - .16, deep: .55 }; m.push().move(0, 0, .3); arcade(m, c - w / 2 - .05, c + w / 2 + .05, FLOOR, FLOOR + apex + .05, 0, 1, si, o(seg, false, PALE)); m.move(0, 0, .55).turn(180); arcade(m, -u1, -u0, FLOOR, CORNICE, 0, 1, si, o(8, true, PALE)); m.pop()
    plaster(m, PALE, .6); for (const s of [-1, 1]) { m.box(-c + s * (w / 2 - .06), FLOOR + spring - .16, .12, .2, .2, .34, ''); m.box(-c + s * (n / 2 + .02), FLOOR + spring - .16, .5, .16, .18, .5, ''); m.box(-c + s * ((u1 - u0) / 2 - .14), FLOOR, -.03, .1, CORNICE - FLOOR - .42, .07, 'bs') }
    m.box(-c, CORNICE - .5, -.03, u1 - u0 - .18, .1, .07, 's')
  }
  plaster(m, PALE, .7); m.box(0, CORNICE - .02, -.2, 2 * L + .84, .14, .42, 's').box(0, CORNICE - .16, -.09, 2 * L + .36, .16, .2, 's'); m.push().move(0, 0, -.02); parapet(m, L + .02, CORNICE + .12, CREST - CORNICE - .12, fine); m.pop()
  // the stone base with five steps before the middle arch
  ashlar(m); m.box(0, TOP - .3, -.2, 2 * L + .8, FLOOR - TOP + .24, .4, 's'); ashlar(m, 0xc0a78c); m.box(0, FLOOR - .1, -.2, 2 * L + .92, .1, .52, 's')
  const n = fine ? 5 : 1; ashlar(m, 0xb8a087); for (let i = 0; i < n; i++) m.box(0, TOP - .1, -.4 - (n - i) * .16, 2.1, (FLOOR - TOP) * (i + 1) / (n + 1) + .1, (n - i) * .32, 's')
  if (fine) { ashlar(m, 0x9c876f); for (let i = 1; i < 3; i++) m.box(0, TOP + i * .4, -.402, 2 * L + .8, .025, .01, 'bs') }
  m.pop()
}
/** Floor, roof and the inner hall that shows through the arches. guess: a square hall behind three arches on each side, as in other pavilions of this kind. */
export function hall(m: Mesher, fine: boolean) {
  const x0 = PU - A, x1 = PU + A, z0 = PV - B, z1 = PV + B, R: [number, number][] = [[x0, z0], [x1, z0], [x1, z1], [x0, z1]]
  plaster(m, PALE, .7).cap(R, CORNICE + .1); if (!fine) { m.look({ col: 0x5a4640, rough: 1 }).box(PU, FLOOR, PV, 2 * A - 2.4, CORNICE - FLOOR, 2 * B - 2.4, 'bt'); return }
  m.look({ tex: TEX.granite_clad, col: 0xb9a294, rough: .6, age: .5 }).cap(R, FLOOR + .02); plaster(m, SHADE, .6).cap(R, CORNICE - .05, false)
  const S = { w: 1.8, spring: 1.95, rise: 1, deep: .6 }; for (const h of [0, 90, 180, 270]) { const L = h % 180 ? 3.6 : 4.5, D = h % 180 ? 4.5 : 3.6; m.push().move(PU, 0, PV).turn(h).move(0, 0, -D); arcade(m, -L, L, FLOOR, CORNICE, 0, 3, S, o(8, false, PALE)); m.move(0, 0, .6).turn(180); arcade(m, -L, L, FLOOR, CORNICE, 0, 3, S, o(8, true, SHADE)); m.pop() }
}
/** The gallery in the terrace's northern side: broad arches from below the pavilion to the western corner. It stood there in 1924 and was built anew in 2006. */
const EAST = 1.4
export function gallery(m: Mesher, fine: boolean) {
  const n = 5, W = -HALF + .3, S: Arch = { w: 2.95, spring: 1.65, rise: 1.4, deep: 1.1 }; m.push().move(0, 0, -HALF); arcade(m, -EAST, -W, YARD - 2, TOP, 0, n, S, { ...o(fine ? 14 : 5, !fine), foot: YARD, back: 0x5c4640 }); m.pop()
  plaster(m); m.box((EAST + PU + A + 1) / 2, YARD - 2, -HALF + .2, PU + A + 1 - EAST, TOP - YARD + 2, .4, 's'); if (!fine) return
  const bay = (EAST - W) / n; plaster(m, PALE, .5); for (let i = 0; i < n; i++) { const c = EAST - (i + .5) * bay; for (const s of [-1, 1]) m.box(c + s * 1.98, YARD, -HALF - .05, .2, 3.7, .12, 'bs'); m.box(c, YARD + 3.7, -HALF - .05, 4.16, .18, .12, 's') }
  m.box((W + PU + A + 1) / 2, TOP - .12, -HALF - .1, PU + A + 1 - W, .3, .8, '')
}
/** The terrace: walls of rubble, a paved top, its lower north-eastern corner. */
export function terrace(m: Mesher, fine: boolean) {
  const foot = -41, box = (a: number, b: number, c: number, d: number, y: number, skip: string) => m.box((a + b) / 2, foot, (c + d) / 2, b - a, y - foot, d - c, 'bt' + skip), N = -HALF + .4
  rubble(m); box(-HALF, STRIP, N, HALF, TOP, 'n'); box(STRIP, HALF, CUT, HALF, TOP, 'w'); box(STRIP, HALF, -HALF, CUT, LOW, 'ws'); m.box((PU + A + 1 + STRIP) / 2, foot, N, STRIP - PU - A - 1, TOP - foot, .4, 's')
  m.look({ tex: TEX.footpath_tile, col: PAVE, rough: .9, age: .7 }).cap([[-HALF, N], [STRIP, N], [STRIP, CUT], [HALF, CUT], [HALF, HALF], [-HALF, HALF]], TOP).cap([[STRIP, -HALF], [HALF, -HALF], [HALF, CUT], [STRIP, CUT]], LOW)
  if (!fine) return
  // a low parapet all round, pink above the rubble; `u`, `v` the middle of a side, `L` half its length
  const rim = (u: number, v: number, L: number, h: number, y: number) => { m.push().move(u, 0, v).turn(h); plaster(m, PALE, .7); m.box(0, y - .1, .18, 2 * L, .65, .36); m.box(0, y + .55, .18, 2 * L + .06, .08, .46, ''); m.pop() }
  rim(0, HALF, HALF, 180, TOP); rim(-HALF, 0, HALF, 270, TOP); rim((STRIP + PU + A + 1) / 2, -HALF, (STRIP - PU - A - 1) / 2, 0, TOP); rim((STRIP + HALF) / 2, -HALF, (HALF - STRIP) / 2, 0, LOW); rim(HALF, (CUT - HALF) / 2, (HALF + CUT) / 2, 90, LOW)
  rim(STRIP, (CUT - HALF) / 2, (HALF + CUT) / 2, 90, TOP); rim((STRIP + HALF) / 2, CUT, (HALF - STRIP) / 2, 0, TOP); const s0 = STAIR - WIDE / 2, s1 = STAIR + WIDE / 2; rim(HALF, (CUT + s0) / 2, (s0 - CUT) / 2, 90, TOP); rim(HALF, (s1 + HALF) / 2, (HALF - s1) / 2, 90, TOP)
  // white boxes with floodlights round the pavilion
  for (const h of [0, 90, 180, 270]) { const L = h % 180 ? B : A, D = h % 180 ? A : B; m.push().move(PU, 0, PV).turn(h); for (const k of [-.95, -.5, .5, .95]) { m.look({ col: 0xe9e8e2, rough: .6, age: .4 }).box(k * L, TOP, -D - 2.2, .55, .5, .45); m.look({ col: 0xfff0cf, rough: .3, glow: .8 }).box(k * L, TOP + .1, -D - 1.97, .4, .3, .03, '') } m.pop() }
}
/** The stairs on the east side: one long flight of broad granite steps between older ones, up to a pierced parapet that closes its top (one photo of June 2020). guess: how deep the steps are, .5 m, so that it meets the slope. */
export const STAIR = 7.5, WIDE = 7, FALL = .345
export const foot = (ground: (u: number, v: number) => number) => { let u = HALF + 3; while (u < 50 && TOP - (u - HALF) * FALL > ground(u, STAIR) + .1) u += .5; return u }
export function stairs(m: Mesher, ground: (u: number, v: number) => number, fine: boolean) {
  const u1 = foot(ground), y1 = TOP - (u1 - HALF) * FALL, n = fine ? Math.round((TOP - y1) / .17) : 5, t = (u1 - HALF) / n, r = (TOP - y1) / n
  for (let i = 0; i < n; i++) { const u = HALF + i * t, y = TOP - i * r - (i ? 0 : .01)
    for (const [a, b, c, dy] of fine ? [[-WIDE / 2, -1.6, 0x8d6c62, -.05], [-1.6, 1.6, GRANITE, 0], [1.6, WIDE / 2, 0x8d6c62, -.05]] as const : [[-WIDE / 2, WIDE / 2, GRANITE, 0]] as const) { ashlar(m, c); m.box(u + t / 2, y + dy - r - .4, STAIR + (a + b) / 2, t, r + .4, b - a, 'bw') } }
  rubble(m); for (const s of [-1, 1]) { const v = STAIR + s * (WIDE / 2 + .3), f = (u: number, y: number, k: number): V3 => [u, y, v + k * .3], h = .4
    for (const k of [-1, 1]) { const a = f(HALF, TOP - 7, k), b = f(u1, y1 - 3, k), c = f(u1, y1 + h, k), d = f(HALF, TOP + h, k); if (k > 0) m.quad(a, b, c, d); else m.quad(b, a, d, c) } m.quad(f(HALF, TOP + h, 1), f(u1, y1 + h, 1), f(u1, y1 + h, -1), f(HALF, TOP + h, -1)).quad(f(u1, y1 - 3, 1), f(u1, y1 - 3, -1), f(u1, y1 + h, -1), f(u1, y1 + h, 1)) }
  if (fine) { m.push().move(HALF - 1.9, 0, STAIR).turn(90); parapet(m, WIDE / 2 + .4, TOP, 1.05, true); m.pop() }
}
/** Lamp posts along the edge of the terrace. */
export function lamps(m: Mesher) {
  for (const [u, v, y] of [[-20.5, -12, TOP], [-20.5, 0, TOP], [-20.5, 12, TOP], [-20.5, 20.5, TOP], [-7, 20.5, TOP], [6, 20.5, TOP], [11, -18, TOP], [20.5, 1, TOP], [20.5, 19, TOP], [20.5, -18, LOW]] as const) {
    m.look({ col: 0x2f3230, rough: .5, metal: .4, age: .4 }).lathe(u, y, v, [[.12, 0], [.12, .25], [.05, .4], [.04, 2.5], [.1, 2.55]], 6); m.look({ col: 0xefe9d8, rough: .35, glow: .7 }).lathe(u, y + 2.55, v, [[.07, 0], [.16, .12], [.16, .28], [0, .42]], 8) }
}
