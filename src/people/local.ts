// Two gestures of the city that nobody has recorded under a free licence, so they are posed here, on top of the way people stand: a namaste, and the sway of the head
// that says yes, fine, I have heard you. Made while loading, for each skeleton. Pure: node can test it.
//
// Sources: palms together, fingers up, thumbs towards the chest, a slight bow; near the chest for equals (en.wikipedia.org/wiki/Namaste). The head tilts from side to
// side in arcs in the plane of the face, mostly for yes or understood, more so in the south of India (en.wikipedia.org/wiki/Head_bobble).
// guess: every angle, height and time in this file.
import type { PackData, SkelInfo } from './pack.ts'
import type { Made } from './gestures.ts'
import { N3, lerp, pose, reach, turnTo, unpack, type Frame } from './extra.ts'
import { ax, mul, type Q, type V } from './standin.ts'

export const LOCAL = ['namaste', 'wobble'] as const
const FPS = 30, ease = (a: number, b: number, t: number) => { t = Math.max(0, Math.min(1, (t - a) / (b - a))); return t * t * (3 - 2 * t) }, conj = (q: Q): Q => [-q[0], -q[1], -q[2], q[3]], cross = (a: V, b: V): V => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
/** The hand at rest is half closed. The line of its knuckles, on the left side; about it the fingers open. */ const KNUCKLES: V = [-.6529, -.3419, .6759]
const about = (v: V, deg: number): Q => { const h = deg * Math.PI / 360, s = Math.sin(h); return [v[0] * s, v[1] * s, v[2] * s, Math.cos(h)] }

/** Turns a hand so that its fingers point along `up` and its palm looks along `palm` (at right angles), and opens the fingers. `u`: upper arm, 7 left or 14 right. */
function hand(s: SkelInfo, f: Frame, u: 7 | 14, up: V, palm: V, open: number) {
  const J = (b: number): V => [s.rest[b * 3], s.rest[b * 3 + 1], s.rest[b * 3 + 2]], w = J(u + 4), k = J(u + 5), e = J(u + 2), side = u === 7 ? 1 : -1, d = N3([k[0] - w[0], k[1] - w[1], k[2] - w[2]]), line: V = [KNUCKLES[0] * side, KNUCKLES[1], KNUCKLES[2]], c = N3(cross(line, d)), flat: V = [c[0] * side, c[1] * side, c[2] * side]
  const q = mul(conj(pose(s, f).g[u + 2]), turnTo(d, flat, up, palm)), a = N3([w[0] - e[0], w[1] - e[1], w[2] - e[2]]), t = q[0] * a[0] + q[1] * a[1] + q[2] * a[2], l = Math.hypot(t, q[3]) || 1, twist: Q = [a[0] * t / l, a[1] * t / l, a[2] * t / l, q[3] / l]
  f.local[u + 4] = q; f.local[u + 3] = lerp([0, 0, 0, 1], twist, .5) // the forearm takes half of the turn, or the wrist looks wrung
  f.local[u + 5] = about(line, -open * side)
}
/** Both arms with the wrists `x` from the middle, `y` up and `z` in front of the hips, fingers up and a little forward, palms at each other. For 1.7 m. */
function palms(s: SkelInfo, from: Frame, x: number, y: number, z: number, lean: number, wide: number, open: number): Frame {
  const f: Frame = { ...from, local: from.local.slice() }, k = s.height / 1.7, r = lean * Math.PI / 180, o = wide * Math.PI / 180
  for (const [u, side] of [[7, -1], [14, 1]] as const) { reach(s, f, u, [f.hip[0] + side * x * k, y * k, f.hip[2] - z * k]); hand(s, f, u, [0, Math.cos(r), -Math.sin(r)], [-side * Math.cos(o), Math.sin(r) * Math.sin(o), Math.cos(r) * Math.sin(o)], open) } return f
}
export function local(p: PackData, s: SkelInfo): Made[] {
  const c = s.clips.find(q => q.name === 'idle'), out: Made[] = []; if (!c || s.parents) return out; const base = (k: number) => unpack(p, s, c.row0 + k % c.n), has = (n: string) => s.clips.some(q => q.name === n)
  const make = (name: string, dur: number, f: (f: Frame, t: number) => Frame) => { if (has(name)) return; const n = Math.round(dur * FPS) + 1, frames = Array.from({ length: n }, (_, k) => f(base(k), k / FPS)); out.push({ frames, info: { name, n, speed: 0, loop: false, dur } }) }
  // the hands come up in front of the body, then together; the head goes down last and comes up first
  make('namaste', 2.3, (f, t) => {
    const up = ease(.05, .5, t) - ease(1.6, 2.25, t), shut = ease(.3, .68, t) - ease(1.45, 1.85, t), bow = ease(.45, .95, t) - ease(1.2, 1.8, t), a = palms(s, f, .15, 1.08, .3, 35, 25, 45), b = palms(s, f, .019, 1.2, .24, 10, 4, 71), g: Frame = { ...f, local: f.local.slice() }
    for (let j = 6; j < 20; j++) g.local[j] = lerp(f.local[j], lerp(a.local[j], b.local[j], shut), up)
    for (const [j, deg] of [[1, 3], [2, 4], [4, 5], [5, 9]]) g.local[j] = mul(g.local[j], ax(0, -deg * bow)); return g
  })
  // three sways, each a little smaller; the chin swings along, so that the head draws a flat eight
  make('wobble', 1.9, (f, t) => {
    const on = ease(0, .3, t) * (1 - ease(1.25, 1.9, t)), a = 2 * Math.PI * 1.75 * t, roll = 12 * on * Math.sin(a), yaw = 3.5 * on * Math.cos(a), g: Frame = { ...f, local: f.local.slice() }
    g.local[4] = mul(g.local[4], ax(2, .35 * roll)); g.local[5] = mul(g.local[5], mul(ax(2, .65 * roll), mul(ax(1, yaw), ax(0, -3 * on)))); return g
  })
  return out
}
