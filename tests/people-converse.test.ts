// What people say to each other (src/people/converse.ts), and what the crowd does with it (sim.ts).
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { MOVE, SIGN, begin, gaze, next, part, type Group, type Turn } from '../src/people/converse.ts'
import { ACT, ANCHOR, CLIP, CLIPS, Crowd, GEAR, ST, anchor } from '../src/people/sim.ts'
import { TRAIT } from '../src/people/character.ts'
import { PLACE } from '../src/people/day.ts'
import { rider, run, town } from './people-town.ts'
const dice = (seed: number) => () => { seed = seed * 1664525 + 1013904223 >>> 0; return seed / 4294967296 }
const group = (size: number, t: (r: number, k: number) => number = () => .5, seen = true): Group => ({ size, trait: t, marvel: at => { at[0] = 5; at[1] = 7; return seen } })
const talk = (g: Group, seed: number, n: number, f: (was: Turn, now: Turn) => void) => { const r = dice(seed); let t = begin(0, g, r); for (let k = 0; k < n; k++) { const was = { ...t }; t = next(t, t.until, g, r); f(was, t) } }

test('one speaks at a time, soon after the one before, and a question is answered by the one who was asked', () => {
  for (const size of [2, 3, 4]) { let asked = 0, laughs = 0, jokes = 0, gap = 0, n = 0; const spoke = new Array(size).fill(0)
    talk(group(size), size * 77, 3000, (a, b) => { n++; assert.ok(b.who < size && b.who >= -1 && b.to >= 0 && b.to < size && b.until > b.from && b.n === a.n + 1); if (b.who >= 0) { assert.notEqual(b.who, b.to, 'nobody talks to themselves'); spoke[b.who]++; gap += b.from - a.until; assert.ok(b.from - a.until < .72) }
      if (a.move === MOVE.ASK) { asked++; assert.equal(b.who, a.to); assert.equal(b.move === MOVE.TELL || b.to === a.who, true, 'the answer goes to who asked') } if (a.move === MOVE.JOKE) { jokes++; if (b.move === MOVE.LAUGH) laughs++ } if (b.move === MOVE.LAUGH) assert.equal(b.who, -1) })
    assert.ok(asked > 200 && laughs / jokes > .7 && laughs / jokes < .9, `${asked} questions, ${laughs} of ${jokes} jokes`); assert.ok(gap / n > .1 && gap / n < .35, `${(gap / n).toFixed(2)} s between two`); for (const s of spoke) assert.ok(s > n / size * .6, `${spoke}`) }
})
test('who likes to talk talks more, who has a temper complains more', () => {
  let a = 0, b = 0; talk(group(2, (r, k) => k === TRAIT.TALK ? r ? .15 : .85 : .5), 5, 3000, (_, t) => { if (t.who === 0) a += t.until - t.from; if (t.who === 1) b += t.until - t.from }); assert.ok(a > b * 1.4, `${a.toFixed(0)} s and ${b.toFixed(0)} s`)
  const moans = (v: number) => { let n = 0; talk(group(2, (_, k) => k === TRAIT.TEMPER ? v : .5), 6, 3000, (_, t) => { if (t.move === MOVE.MOAN) n++ }); return n }; assert.ok(moans(.9) > moans(.1) * 1.6)
  talk(group(3, () => .9, false), 7, 2000, (_, t) => assert.notEqual(t.move, MOVE.SHOW, 'nothing there to show'))
})
test('what one sees fits what is said', () => {
  const r = dice(3), g = group(3), t: Turn = { who: 1, to: 2, move: MOVE.DUNNO, from: 10, until: 12, n: 4, x: 5, z: 7 }, signs = (move: number, rank: number, again = false) => { const s = new Set<number>(); for (let k = 0; k < 400; k++) s.add(part({ ...t, move }, rank, g, r, again)); return s }
  assert.deepEqual([...signs(MOVE.DUNNO, 1)], [SIGN.SHRUG]); assert.deepEqual([...signs(MOVE.YES, 1)], [SIGN.NOD]); assert.deepEqual([...signs(MOVE.SHOW, 1)], [SIGN.SHOW]); assert.ok(signs(MOVE.TELL, 0).has(SIGN.NOD) && !signs(MOVE.TELL, 0).has(SIGN.TALK), 'listeners nod, they do not speak'); for (const s of signs(MOVE.LAUGH, 0)) assert.ok(s === SIGN.LAUGH || s === SIGN.CHUCKLE)
  const share = (move: number, rank: number, at: number, who: number) => { let n = 0; for (let k = 0; k < 1000; k++) if (gaze({ ...t, move }, at, rank, k / 1000) === who) n++; return n / 1000 }
  assert.ok(share(MOVE.TELL, 0, 11.5, 1) > .7, 'listeners look at who speaks'); assert.ok(share(MOVE.TELL, 1, 11.5, 2) < .6, 'who speaks looks away more'); assert.ok(share(MOVE.SHOW, 0, 11, -1) > .7, 'all look at what is shown'); assert.equal(share(MOVE.SHOW, 0, 10.2, -1), 0, 'though not before it is shown')
})

const GEST = [CLIP.SHRUG, CLIP.NO, CLIP.NOD, CLIP.ASK, CLIP.TELL, CLIP.SCOLD, CLIP.PLEAD, CLIP.VAST, CLIP.THERE, CLIP.THERE_R, CLIP.FLICK, CLIP.LAUGH, CLIP.TALK] as number[], FULL = GEAR.CUP | GEAR.PHONE | GEAR.CRATE | GEAR.BROOM | GEAR.UMBRELLA | GEAR.BAG
const crowd = (seed: number) => { const c = new Crowd(town(), { max: 160, radius: 135, seed }); for (let k = CLIP.SHRUG; k <= CLIP.PICK; k++) c.clipLoop[k] = 0; c.clipLoop[CLIP.LAUGH] = 0; return c }
test('in the street groups talk in turns, with many different gestures, and with empty hands only', () => {
  const seen = new Set<number>(); let mouths = 0, both = 0, talks = 0, full = 0, on = 0; for (const seed of [1, 2, 3]) { const c = crowd(seed), r = rider(200, 215); let k = 0; run(c, r, 8, 17)
    run(c, r, 45, 17, 0, () => { if (k++ % 15) return; const open = new Map<number, number>(); for (let i = 0; i < c.max; i++) { if (!c.st[i]) continue; const a = c.ca[i]; if (c.st[i] === ST.AT && c.act[i] < ACT.GREET && GEST.includes(a)) { seen.add(a); talks++; if (c.gear[i] & FULL && ![CLIP.NOD, CLIP.NO, CLIP.SHRUG, CLIP.LAUGH, CLIP.THERE, CLIP.THERE_R].includes(a as any)) full++ } if (a === CLIP.WALK_TELL || a === CLIP.WALK_ASK) on++; if (c.size[c.lead[i]] > 1 && c.voice(i) === 1) open.set(c.lead[i], (open.get(c.lead[i]) ?? 0) + 1) } for (const n of open.values()) { mouths++; if (n > 1) both++ } }) }
  assert.ok(seen.size >= 9, `${seen.size} kinds of gestures: ${[...seen]}`); assert.ok(talks > 100 && mouths > 100, `${talks}, ${mouths}`); assert.equal(full, 0, 'gestures with full hands'); assert.equal(both, 0, 'two of a group speak at once'); assert.ok(on > 0, 'nobody gestures on the way')
})
test('chest and eyes follow the head within what a body can do, and nothing jumps', () => {
  const c = crowd(4), r = rider(200, 215); r.vz = -4; let most = 0, eye = 0, jump = 0, turnedNow = 0, against = 0; run(c, r, 3, 17); const last = new Float32Array(c.max), who = new Float32Array(c.max).fill(-1)
  run(c, r, 40, 17, 0, () => { if (r.z < 60) r.vz = 4; else if (r.z > 340) r.vz = -4; for (let i = 0; i < c.max; i++) { if (!c.st[i]) continue; most = Math.max(most, Math.abs(c.twist[i])); eye = Math.max(eye, Math.abs(c.eye[i])); if (who[i] === c.serial[i]) jump = Math.max(jump, Math.abs(c.twist[i] - last[i])); if (Math.abs(c.twist[i]) > .15) { turnedNow++; if (c.twist[i] * c.yaw[i] < -.02) against++ } last[i] = c.twist[i]; who[i] = c.serial[i] } })
  assert.ok(most > .1 && most < .7, `the chest turns up to ${(most * 57.3).toFixed(0)} degrees`); assert.ok(eye > .3 && eye <= 1.001, `eyes ${eye.toFixed(2)}`); assert.ok(jump < .06, `${(jump * 57.3).toFixed(1)} degrees in one picture`); assert.ok(turnedNow > 50 && against < turnedNow * .15, `chest one way, head the other: ${against} of ${turnedNow}, more than while a look goes over`)
})
test('groups that are gone leave no talk behind', () => {
  const c = crowd(6), r = rider(200, 215); run(c, r, 20, 17); const n = c.turns.size; assert.ok(n > 0); c.clear(); assert.equal(c.turns.size, 0); run(c, r, 60, 17); for (const k of c.turns.keys()) assert.ok(c.st[k % c.st.length] || k >= c.st.length, `talk ${k} of nobody`); void CLIPS
})
test('who waits for the bus does small things meanwhile', () => {
  const seen: Record<number, number> = {}; let waiting = 0; for (const seed of [1, 2, 3]) { const c = crowd(seed), r = rider(200, 165); c.anchors.push(anchor(ANCHOR.BUS, 208.6, 0, 150, -Math.PI / 2, PLACE.METRO, () => c.rnd(), 'bus', 7)); run(c, r, 10, 18.5)
    let k = 0; run(c, r, 90, 18.5, 0, () => { if (k++ % 15) return; for (let i = 0; i < c.max; i++) if (c.st[i] === ST.AT && c.act[i] === ACT.BUS) { waiting++; seen[c.ca[i]] = (seen[c.ca[i]] ?? 0) + 1 } }) }
  assert.ok(waiting > 300, `${waiting}`); const small = [CLIP.WATCH, CLIP.HIPS, CLIP.YAWN, CLIP.STRETCH].map(c => seen[c] ?? 0); assert.ok(small[0] > 0 && small[1] > 0 && small.reduce((a, b) => a + b) < waiting * .5, `watch, hips, yawn, stretch: ${small} of ${waiting}`)
})
test('a phone that falls when somebody jumps aside is picked up again', () => {
  let fell = 0, back = 0, bent = 0; for (const seed of [1, 2, 3]) { const c = crowd(seed), r = rider(200, 215), down = new Map<number, number>(); run(c, r, 8, 17)
    for (let i = 0; i < c.max; i++) if (c.st[i] === ST.WALK && c.size[i] === 1 && !c.child[i] && c.pd[i] < 60 && !(c.gear[i] & FULL)) { c.gear[i] |= GEAR.PHONE; (c as any).dodge(i, { ...r, vz: -9 }, .4, .3, 0, .3); if (!(c.gear[i] & GEAR.PHONE)) { down.set(i, c.serial[i]); fell++ } }
    run(c, r, 7, 17, 0, () => { for (const [i, s] of down) if (c.serial[i] === s && c.gear[i] & GEAR.PHONE) { if (c.ca[i] === CLIP.PICK) bent++; down.delete(i); back++ } }) }
  assert.ok(fell >= 10, `${fell} fell`); assert.ok(back / fell > .75 && bent / back > .8, `${back} of ${fell} are back, ${bent} were picked up`)
})
