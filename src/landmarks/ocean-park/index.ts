// The entrance of Ocean Park on Shankarpalli Road: the big yellow sea shell on its island, the coloured letters on the fence, painted walls and turquoise waves.
// Modelled on two street photographs of 3 December 2026 (Mapillary, looked at only). What is known and what is a guess: docs/research/landmarks/ocean-park.json
import type { Landmark } from '../index.ts'
import type { Look, Mesher, V3 } from '../../core/mesh.ts'
import { TEX } from '../../core/texindex.ts'
import type { Ctx } from '../../core/types.ts'
import type { Solids } from '../../core/solids.ts'
import { letters } from '../../build/letters.ts'

// Own frame: x along the road towards Hyderabad, +z to the road, the shell in the middle.
const AT: [number, number] = [-5852.1, 5477.9], TURN = 45.9, FENCE = 3
const shell = (k: number): Look => ({ col: [0xd99a4c, 0xdfa35a, 0xdca66a, 0xd8a77c, 0xd5a688][k], rough: .55, age: .35 }), seam: Look = { col: 0xa8713c, rough: .7, age: .5 }
const pink: Look = { col: 0xc48aa0, rough: .5, age: .3 }, hollow: Look = { col: 0x3a2229, rough: .9 }, cream: Look = { col: 0xd9cf9f, rough: .6, age: .4 }
const sea: Look = { tex: TEX.plaster_clean, col: 0x5fb0a4, rough: .75, age: .45 }, deep: Look = { col: 0x3f8f8c, rough: .7, age: .45 }, foam: Look = { col: 0xc9dedb, rough: .75, age: .4 }, rock: Look = { tex: TEX.granite_rock, tri: true, col: 0x6b6a62, rough: .9, age: .5 }
const PAINT: [string, number][] = [['O', 0x35549f], ['C', 0xcf4636], ['E', 0xdba126], ['A', 0xc12f3a], ['N', 0x55a344], ['P', 0xcb3a35], ['A', 0x39569c], ['R', 0xdc9c2c], ['K', 0x8a6cbf]]
/** Whorls of the shell from below: foot, height, greatest radius, shift of its middle. */
const WHORLS: [number, number, number, number][] = [[1.35, 1.35, 1.78, 0], [2.6, .95, 1.42, -.12], [3.4, .78, 1.08, -.02], [4.06, .5, .56, .05], [4.5, .5, .34, .02]]

function conch(m: Mesher, fine: boolean) {
  const n = fine ? 24 : 6
  WHORLS.forEach(([y, h, r, dx], k) => {
    if (!fine && k > 2) return
    const P: [number, number][] = [], q = fine ? 7 : 2; for (let i = 0; i <= q; i++) { const t = i / q; P.push([r * (fine ? (.72 + .28 * Math.sin(Math.PI * (.12 + t * .82))) : [.86, 1, .7][i]), h * t]) }
    m.look(shell(k)).lathe(dx, y, 0, P, n)
    if (!fine) return
    // Ribs down each whorl and the dark joint under it.
    m.look(seam).lathe(dx, y - .03, 0, [[r * .84, 0], [r * .87, .05], [r * .84, .1]], n)
    if (k < 3) for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2, p = (t: number, o: number): V3 => { const R = r * (.72 + .28 * Math.sin(Math.PI * (.12 + t * .82))) + o; return [dx + Math.cos(a) * R, y + h * t, Math.sin(a) * R] }; m.look(shell(k)); for (const [a0, a1] of [[.06, .36], [.36, .66], [.66, .94]]) m.bar(p(a0, -.02), p(a1, -.02), .055, .055, 5) }
  })
  if (!fine) { m.look(shell(4)).lathe(0, 4.18, 0, [[.75, 0], [0, 1.1]], n); return }
  m.look(shell(4)).lathe(.02, 4.98, 0, [[.3, 0], [.2, .12], [0, .3]], 12); m.look(shell(1)).lathe(0, 1.05, 0, [[.5, 0], [1.2, .12], [1.5, .32]], n)
  // Mouths with pink lips, looking to the road left and right, and a small one higher up.
  for (const [a, y, r, l] of [[150, 2.72, .42, .42], [52, 2.72, .4, .5], [75, 4.02, .27, .55]] as const) { const t = a * Math.PI / 180, R = y > 3.5 ? .85 : 1.4, u = [Math.cos(t), Math.sin(t)], p = (d: number, up = 0): V3 => [u[0] * (R + d), y + up, u[1] * (R + d)]
    m.look(pink); m.bar(p(-.2), p(l), r * .7, r, 14, true); m.look(hollow); m.bar(p(l - .02, .03), p(l + .015, .03), r * .72, r * .72, 14, true) }
  for (const [a, y] of [[20, 2.75], [12, 2.3], [172, 2.35], [165, 3.3]] as const) { const t = a * Math.PI / 180; m.look(shell(1)).bar([Math.cos(t) * 1.45, y, Math.sin(t) * 1.45], [Math.cos(t) * 2.02, y + .3, Math.sin(t) * 2.02], .13, .01, 7) }
  // The island: a ring of stones round a green and yellow foot.
  m.look({ col: 0x9dbb4a, rough: .7, age: .4 }).lathe(0, .1, 0, [[.75, 0], [.45, .5], [.62, 1]], 14); m.look(rock).lathe(0, -.4, 0, [[2.3, 0], [2.35, .7], [2.1, .82], [0, .84]], 14)
}
/** A breaking wave: three crests side by side that rise and curl over towards +x. */
function wave(m: Mesher, x: number, z: number, h: number, fine: boolean) {
  const L: [number, number, number][] = [[-.5, 0, .85], [-.45, 1.3, .75], [-.05, 2.2, .6], [.65, 2.72, .45], [1.35, 2.6, .34], [1.7, 2.15, .25], [1.55, 1.8, .16]], f = h / 3
  m.push().move(x, 0, z); const s = fine ? 9 : 3
  for (const [d, k, l] of fine ? [[-.7, .82, sea], [0, 1, deep], [.7, .9, sea]] as const : [[0, 1, sea]] as const) for (let i = 0; i + 1 < (fine ? L.length : 4); i++) m.look(l).bar([L[i][0] * f * k, L[i][1] * f * k - (i ? 0 : .3), d * f], [L[i + 1][0] * f * k, L[i + 1][1] * f * k, d * f], L[i][2] * f * (fine ? .8 : 1.2), L[i + 1][2] * f * (fine ? .8 : 1.2), s)
  if (fine) for (const [a, y] of [[1.75, 1.95], [1.5, 1.7], [1.85, 2.3]]) m.look(foam).lathe(a * f, y * f - .1, 0, [[0, 0], [.16, .1], [.16, .2], [0, .3]], 8)
  m.pop()
}
function gate(m: Mesher, ctx: Ctx, y: number, fine: boolean) {
  const c = Math.cos(TURN * Math.PI / 180), s = Math.sin(TURN * Math.PI / 180), g = (x: number, z: number) => ctx.ground.base(AT[0] + x * c - z * s, AT[1] + x * s + z * c) - y
  m.push().turn(TURN); conch(m, fine)
  // Fence with the letters: a low painted wall under two cream rails.
  const X = fine ? [-5.4, -2.2, 1.1, 4.4, 7.7, 11] : [-5.4, 2.8, 11]
  for (let i = 0; i + 1 < X.length; i++) { const a = X[i], b = X[i + 1], ya = g(a, FENCE), yb = g(b, FENCE), run = (h: number, r: number) => m.bar([a, ya + h, FENCE], [b, yb + h, FENCE], r, r, 5)
    m.look(sea).quad([a, ya - .6, FENCE + .1], [b, yb - .6, FENCE + .1], [b, yb + .45, FENCE + .1], [a, ya + .45, FENCE + .1]); m.quad([b, yb - .6, FENCE - .1], [a, ya - .6, FENCE - .1], [a, ya + .45, FENCE - .1], [b, yb + .45, FENCE - .1]); m.look(foam).quad([a, ya + .45, FENCE + .1], [b, yb + .45, FENCE + .1], [b, yb + .45, FENCE - .1], [a, ya + .45, FENCE - .1])
    if (!fine) continue; m.look(cream); for (const h of [.68, 1.15, 1.55]) run(h, .035); m.box(b, yb + .4, FENCE, .09, 1.2, .09) }
  if (fine) { m.look(cream); const o = g(-5.4, FENCE); m.box(-5.5, o - .3, FENCE, .42, 3.2, .3); m.box(-5.05, o - .3, FENCE - .2, .2, 2.5, .2); m.bar([-4.9, o + 1.9, FENCE - .1], [-3.7, o + .5, FENCE - .1], .05, .05, 5); m.bar([9.2, g(9.2, 2.6), 2.6], [9.2, g(9.2, 2.6) + 4, 2.6], .06, .05, 8)
    let x = -2.45; const y0 = g(0, FENCE) + .85; PAINT.forEach(([t, col], i) => { m.look({ col, rough: .5, age: .25 }); letters(m, t, x, y0 + (i % 2 ? .03 : 0), FENCE + .08, .68, .1, .32); x += i === 4 ? .82 : .55 }) }
  wave(m, 13.2, .5, 2.9, fine); wave(m, -18.6, .9, 3.6, fine)
  // Painted wall before the gate, with white crests of waves and the board with the rules.
  const N = fine ? 6 : 2, W = 27.6 / N
  for (let i = 0; i < N; i++) { const a = -46 + i * W, b = a + W, ya = g(a, FENCE), yb = g(b, FENCE)
    m.look({ ...sea, col: 0x8fc4bb }); m.quad([a, ya - .6, FENCE + .1], [b, yb - .6, FENCE + .1], [b, yb + 2.1, FENCE + .1], [a, ya + 2.1, FENCE + .1]); m.quad([b, yb - .6, FENCE - .1], [a, ya - .6, FENCE - .1], [a, ya + 2.1, FENCE - .1], [b, yb + 2.1, FENCE - .1]); m.quad([a, ya + 2.1, FENCE + .1], [b, yb + 2.1, FENCE + .1], [b, yb + 2.1, FENCE - .1], [a, ya + 2.1, FENCE - .1]); if (i === N - 1) m.quad([b, yb - .6, FENCE + .1], [b, yb - .6, FENCE - .1], [b, yb + 2.1, FENCE - .1], [b, yb + 2.1, FENCE + .1])
    if (!fine) continue; const z = FENCE + .115, at = (t: number) => ya + (yb - ya) * t
    for (let k = 0; k < 8; k++) { const t0 = k / 8, t1 = (k + 1) / 8, h = (t: number) => .75 + .22 * Math.sin((i + t) * 9.1) + .1 * Math.sin((i + t) * 23), x0 = a + 4.6 * t0, x1 = a + 4.6 * t1; m.look(sea).quad([x0, at(t0) - .1, z], [x1, at(t1) - .1, z], [x1, at(t1) + h(t1), z], [x0, at(t0) + h(t0), z]); m.look(foam).quad([x0, at(t0) + h(t0), z], [x1, at(t1) + h(t1), z], [x1, at(t1) + h(t1) + .16, z], [x0, at(t0) + h(t0) + .16, z]) } }
  if (fine) { const o = g(-25, FENCE); m.look({ col: 0xc9c7bd, rough: .7, age: .4 }).box(-25, o + .45, FENCE + .15, 1.8, 1.6, .04, 'nb'); m.look({ col: 0x55524c, rough: .8 }); m.box(-25, o + 1.8, FENCE + .19, .5, .1, .01, 'nb'); for (let i = 0; i < 5; i++) m.box(-25, o + 1.58 - i * .2, FENCE + .19, 1.4 - (i % 2) * .25, .06, .01, 'nb') }
  m.pop()
}
export default {
  id: 'ocean-park', name: 'Ocean Park, Shankarpalli Road', at: AT, r: 47, reach: 260,
  far: (m, c, y) => gate(m, c, y, false), near: (m, c, y) => gate(m, c, y, true),
  solids: (s: Solids, _: Ctx, y: number) => {
    const c = Math.cos(TURN * Math.PI / 180), n = Math.sin(TURN * Math.PI / 180), w = (x: number, z: number) => [AT[0] + x * c - z * n, AT[1] + x * n + z * c] as const, wall = (a: number, b: number, h: number) => { const p = w(a, FENCE), q = w(b, FENCE); s.addWall(p[0], p[1], q[0], q[1], y - 2, y + h) }
    wall(-5.7, 11, 1.6); wall(-46, -18.4, 2.2); for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2, b = (i + 1) / 8 * Math.PI * 2, p = w(Math.cos(a) * 2.3, Math.sin(a) * 2.3), q = w(Math.cos(b) * 2.3, Math.sin(b) * 2.3); s.addWall(p[0], p[1], q[0], q[1], y - 1, y + 5) }
  },
} satisfies Landmark
