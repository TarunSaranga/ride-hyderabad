// The Minar ("Jewel of Nizam") at Golkonda Resorts, Gandipet: a restaurant on a square concrete shaft, 100 ft above the ground. Opened in December 2014.
// Place and outlines: OpenStreetMap. Heights and parts are measured on a photograph, scaled by the outlines. What is known and what is a guess: docs/research/landmarks/jewel-of-nizam.json
import type { Landmark } from '../index.ts'
import type { Look, Mesher } from '../../core/mesh.ts'
import { TEX } from '../../core/texindex.ts'

const AT: [number, number] = [-7094, 5461.8], TURN = 36.9
const cream: Look = { tex: TEX.plaster_clean, col: 0xcfc3b1, rough: .85, age: .35 }, red: Look = { tex: TEX.corrugated, col: 0x8f3f3a, rough: .6, metal: .2, age: .4 }, band: Look = { col: 0x7a3a34, rough: .6, age: .3 }
const rail: Look = { col: 0xb9b8b2, metal: .4, rough: .45, age: .3 }, frame: Look = { col: 0x5d625f, metal: .3, rough: .5, age: .3 }
// Metres above the ground: end of the shaft, underside, sill, head of the windows, eaves, foot and eaves of the lantern, top.
const SHAFT = 25.7, UNDER = 26.7, SILL = 27.9, HEAD = 30.1, EAVE = 30.7, FOOT = 33.7, LANTERN = 34.6, TOP = 36
const S = 4.15, D = 9.6, R = 10      // half widths of shaft, restaurant and roof

/** The same on all four sides; each draws the one that faces +z. */
const sides = (m: Mesher, f: (k: number) => void) => { for (let k = 0; k < 4; k++) { m.push().turn(k * 90); f(k); m.pop() } }
/** One side of a square frustum between half widths a (at y0) and b (at y1). */
const face = (m: Mesher, a: number, y0: number, b: number, y1: number) => m.quad([-a, y0, a], [a, y0, a], [b, y1, b], [-b, y1, b])
const ROOF: [number, number][] = [[R, EAVE], [8.7, 31.9], [6.4, 33], [4, 33.75]]

function tower(m: Mesher, fine: boolean) {
  m.push().turn(TURN)
  sides(m, k => {
    const g = .74, deep = .22
    m.look(cream)
    for (const s of [-1, 1]) { const a = s < 0 ? -S : g, b = s < 0 ? -g : S; m.quad([a, -1.5, S], [b, -1.5, S], [b, SHAFT, S], [a, SHAFT, S]); if (fine) { const x = s * g; if (s < 0) m.quad([x, 0, S], [x, 0, S - deep], [x, SHAFT, S - deep], [x, SHAFT, S]); else m.quad([x, 0, S - deep], [x, 0, S], [x, SHAFT, S], [x, SHAFT, S - deep]) } }
    m.quad([-S, SHAFT, S], [S, SHAFT, S], [6.2, UNDER - .02, 6.2], [-6.2, UNDER - .02, 6.2]); m.quad([-6.2, UNDER - .02, 6.2], [6.2, UNDER - .02, 6.2], [9.15, UNDER, 9.15], [-9.15, UNDER, 9.15])
    // The upright strip of glass over the stairs, in panes of different blues.
    const zg = fine ? S - deep : S
    if (fine) for (let i = 0; i < 20; i++) { const y0 = i * (SHAFT / 20), y1 = (i + 1) * (SHAFT / 20); m.glass([0x4c6a78, 0x3c5564, 0x6b8790, 0x30444f][(i * 7 + k * 3) % 4], .5, .3, i + k * 20, { rooms: 5, spandrel: 0 }); m.quad([-g, y0, zg], [g, y0, zg], [g, y1, zg], [-g, y1, zg], 0, 0, 1, 1); m.look(frame).box(0, y1 - .03, zg + .02, g * 2, .06, .05, 'nb') }
    else m.look({ col: 0x46606c, rough: .3 }).quad([-g, 0, zg], [g, 0, zg], [g, SHAFT, zg], [-g, SHAFT, zg])
    if (fine) m.look(frame).box(0, 0, zg + .03, .05, SHAFT, .05, 'nb')
    // Restaurant: red sill, windows that lean out, eaves.
    m.look(band); face(m, 9.15, UNDER, D, UNDER + .55); face(m, D, UNDER + .55, D, SILL)
    const w0 = 9.42, w1 = 9.7
    m.glass(0x55625f, .45, .75, 40 + k, { rooms: 2, spandrel: 0 }); m.quad([-w0, SILL, w0], [w0, SILL, w0], [w1, HEAD, w1], [-w1, HEAD, w1], 0, 0, 10, 1)
    m.look(band); m.quad([-D, SILL, D], [D, SILL, D], [w0, SILL, w0], [-w0, SILL, w0])
    if (fine) {
      m.look(frame); for (let i = 0; i <= 10; i++) { const a = (-1 + i / 5) * w0, b = (-1 + i / 5) * w1; m.bar([a, SILL, w0 + .02], [b, HEAD, w1 + .02], .05, .05, 4) }
      m.look(rail).bar([-D, SILL + .28, D + .05], [D, SILL + .28, D + .05], .03, .03, 5); for (let i = 0; i <= 12; i++) m.box((-1 + i / 6) * D, SILL, D + .02, .04, .28, .04, 'b')
    }
    m.look(band); face(m, R, HEAD + .1, R, EAVE); m.quad([-w1, HEAD, w1], [w1, HEAD, w1], [R, HEAD + .1, R], [-R, HEAD + .1, R])
    m.look(red); for (let i = 0; i + 1 < ROOF.length; i++) face(m, ROOF[i][0], ROOF[i][1], ROOF[i + 1][0], ROOF[i + 1][1])
    if (fine) for (let i = 0; i + 1 < ROOF.length; i++) m.look(band).bar([ROOF[i][0], ROOF[i][1] + .03, ROOF[i][0]], [ROOF[i + 1][0], ROOF[i + 1][1] + .03, ROOF[i + 1][0]], .09, .09, 5)
    // The low lantern with its own roof.
    m.look(cream); face(m, 4.05, FOOT - .1, 4.05, LANTERN)
    if (fine) { m.look({ col: 0x3a3d3c, rough: .7 }); for (let i = 0; i < 7; i++) m.box(-3 + i, FOOT + .4, 4.06, .6, .22, .03, 'nb') }
    m.look(band); m.quad([-4.05, LANTERN - .02, 4.05], [4.05, LANTERN - .02, 4.05], [4.7, LANTERN - .02, 4.7], [-4.7, LANTERN - .02, 4.7]); face(m, 4.7, LANTERN - .02, 4.7, LANTERN + .14)
    m.look(red); face(m, 4.7, LANTERN + .14, 2.6, 35.55); m.quad([-2.6, 35.55, 2.6], [2.6, 35.55, 2.6], [.02, TOP, .02], [-.02, TOP, .02])
  })
  if (fine) { m.look(rail).bar([0, TOP - .1, 0], [0, TOP + 2.4, 0], .05, .02, 6); m.bar([4.4, LANTERN, -4.4], [4.4, LANTERN + 1.4, -4.4], .03, .02, 5)
    // guess: a plain step round the foot, and the door in the strip that looks to the drive.
    m.look({ tex: TEX.concrete, col: 0x9c968b, rough: .9, age: .5 }); m.box(0, -.8, 0, S * 2 + 1.6, .95, S * 2 + 1.6); m.look(frame).box(0, .15, S - .1, 1.4, 2.2, .12, 'nb') }
  m.pop()
}
export default {
  id: 'jewel-of-nizam', name: 'Jewel of Nizam (The Minar), Gandipet', at: AT, r: 14.6, reach: 600,
  far: m => tower(m, false), near: m => tower(m, true),
  solids: (s, _, y) => { const a = TURN * Math.PI / 180, p = [[-S, -S], [S, -S], [S, S], [-S, S]].map(([x, z]) => [AT[0] + x * Math.cos(a) - z * Math.sin(a), AT[1] + x * Math.sin(a) + z * Math.cos(a)]); p.forEach((q, i) => { const r = p[(i + 1) % 4]; s.addWall(q[0], q[1], r[0], r[1], y - 1, y + SHAFT) }) },
} satisfies Landmark
