// Recorded gestures: a shrug, a nod, "what do you want?", a look at the watch. One actress played them one after the other, each from a quiet stand and back to it
// (ACCAD, credits/people.json), so any of them follows any other. The pack holds them once, on the bones of the men. While loading they are lent to the women,
// one is mirrored for the other arm, and two are laid over a walk, for people who talk as they go. Pure: node can test it.
import type { ClipInfo, PackData, SkelInfo } from './pack.ts'
import { lerp, pose, sole, unpack, type Frame } from './extra.ts'
import { hems } from './hem.ts'
import type { Q, V } from './standin.ts'

/** What the pack has once, for everybody. */
export const LENT = ['shrug', 'no', 'nod', 'ask', 'tell', 'scold', 'plead', 'vast', 'laugh', 'there', 'flick', 'watch', 'yawn', 'stretch', 'pick', 'hips'] as const
/** Seen in a mirror: `there` shows to the left. */ const MIRROR: Record<string, string> = { there_r: 'there' }
/** Told on the way: which gesture goes over how many times the walk of men and women. */
const TOLD: Record<string, string> = { walk_tell: 'plead', walk_ask: 'vast' }
/** left and right of each other; what is not here lies in the middle */
const PAIR = Array.from({ length: 32 }, (_, b) => b >= 6 && b < 13 ? b + 7 : b >= 13 && b < 20 ? b - 7 : b >= 20 && b < 24 ? b + 4 : b >= 24 && b < 28 ? b - 4 : b === 30 ? 31 : b === 31 ? 30 : b)
export interface Made { frames: Frame[]; info: Omit<ClipInfo, 'row0'> }
const ease = (a: number, b: number, t: number) => { t = Math.max(0, Math.min(1, (t - a) / (b - a))); return t * t * (3 - 2 * t) }
const clip = (s: SkelInfo, n: string) => s.clips.find(c => c.name === n)

/** The clips skeleton s is still missing, made from what skeleton `from` has. */
export function gestures(p: PackData, from: SkelInfo, s: SkelInfo): Made[] {
  const out: Made[] = [], k = s.rest[1] / from.rest[1], rows = (c: ClipInfo) => c.n + (c.loop ? 1 : 0)
  const take = (c: ClipInfo): Frame[] => Array.from({ length: rows(c) }, (_, r) => { const f = unpack(p, from, c.row0 + r); return s === from ? f : stand(s, { local: f.local, hip: [f.hip[0] * k, f.hip[1] * k, f.hip[2] * k] }) }), got = new Map<string, Made>()
  for (const n of LENT) { const c = clip(from, n); if (!c) continue; const m = { frames: take(c), info: { name: n, n: c.n, speed: 0, loop: c.loop, dur: c.dur } }; got.set(n, m); if (!clip(s, n)) { hems(s, m.frames, c.n / c.dur); out.push(m) } }
  for (const [n, of] of Object.entries(MIRROR)) { const m = got.get(of); if (m && !clip(s, n)) out.push({ frames: m.frames.map(mirrored), info: { ...m.info, name: n } }) }
  const walk = clip(s, s.name === 'f' ? 'walk_f' : 'walk') ?? clip(s, 'walk'); if (walk) for (const [n, of] of Object.entries(TOLD)) { const m = got.get(of); if (m && !clip(s, n)) out.push(told(p, s, walk, m, n)) }
  return out
}
/** On other legs the soles hang a little over the ground or under it. */
function stand(s: SkelInfo, f: Frame): Frame { const at = pose(s, f).at; f.hip[1] -= Math.min(sole(s, at, 0), sole(s, at, 1)); return f }
const mirrored = (f: Frame): Frame => ({ hip: [-f.hip[0], f.hip[1], f.hip[2]], hem: f.hem && [0, 1, 3, 2].map((k): V => [-f.hem![k][0], f.hem![k][1], f.hem![k][2]]), local: PAIR.map(b => { const q = f.local[b]; return [q[0], -q[1], -q[2], q[3]] as Q }) })
/** Legs and hips of the walk, arms of the gesture, trunk and head between the two. The first lap and the very end are the plain walk: there people begin to talk and leave off. */
function told(p: PackData, s: SkelInfo, walk: ClipInfo, m: Made, name: string): Made {
  const laps = 1 + Math.max(2, Math.round(m.info.dur / walk.dur)), n = walk.n * laps, frames: Frame[] = [], G = m.frames, last = G.length - 1
  for (let r = 0; r <= n; r++) {
    const f = unpack(p, s, walk.row0 + r % walk.n), t = (r / walk.n - 1) / (laps - 1) * 1.03, x = Math.max(0, Math.min(1, t)) * last, i = Math.min(last - 1, Math.floor(x)), w = ease(0, .14, t) * (1 - ease(.86, 1, t))
    if (w > 0) for (let b = 1; b < 20; b++) f.local[b] = lerp(f.local[b], lerp(G[i].local[b], G[i + 1].local[b], x - i), w * (b < 4 ? .3 : b < 6 ? .55 : 1)); frames.push(f)
  }
  return { frames, info: { name, n, speed: walk.speed, loop: true, dur: walk.dur * laps } }
}
