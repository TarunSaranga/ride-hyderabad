// Everybody is somebody: traits, a walk of their own, an errand, a memory (src/people/character.ts), and what the crowd makes of it (sim.ts).
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { AIM, TRAIT, TRAITS, WAY, aim, known, tardy, traits, way } from '../src/people/character.ts'
import { ACT, ANCHOR, CLIP, Crowd, SAY, SELLS, ST, anchor, type Rider } from '../src/people/sim.ts'
import { PLACE, ROLE } from '../src/people/day.ts'
import { rider, run, town } from './people-town.ts'
const ROLES = Object.values(ROLE), mean = (l: number[]) => l.reduce((a, b) => a + b, 0) / (l.length || 1)
const crowd = (seed: number, max = 160) => new Crowd(town(), { max, radius: 135, seed }), walkers = (c: Crowd) => Array.from({ length: c.max }, (_, i) => i).filter(i => c.st[i] === ST.WALK && c.lead[i] === i)
const nature = (seed: number, role: number) => { const t = new Float32Array(TRAITS); traits(seed, role, t); return t }

test('the same seed is always the same person, and a street full of people shows all kinds', () => {
  for (const role of ROLES) for (let s = 1; s < 60; s++) { const a = nature(s * 7919, role), b = nature(s * 7919, role); assert.deepEqual(a, b); assert.equal(way(s * 7919, role, s & 1, a, 9), way(s * 7919, role, s & 1, b, 9)); for (const v of a) assert.ok(v > 0 && v < 1) }
  for (let k = 0; k < TRAITS; k++) { const l = Array.from({ length: 800 }, (_, s) => nature(s * 104729 + 3, ROLE.OFFICE)[k]), m = mean(l), sd = Math.sqrt(mean(l.map(v => (v - m) ** 2))); assert.ok(sd > .1 && sd < .25, `trait ${k} varies by ${sd.toFixed(2)}`) }
  const walk = (role: number, w: number, hour = 9, fem = 0) => mean(Array.from({ length: 1500 }, (_, s) => way(s * 104729 + 3, role, fem, nature(s * 104729 + 3, role), hour) === w ? 1 : 0))
  assert.ok(walk(ROLE.ELDER, WAY.OLD) > .3, 'many of the old are bent'); assert.equal(walk(ROLE.CHILD, WAY.PLAIN), 1); assert.equal(walk(ROLE.OFFICE, WAY.OLD), 0); assert.ok(walk(ROLE.OFFICE, WAY.TIRED, 20) > walk(ROLE.OFFICE, WAY.TIRED, 9) * 2, 'the end of the day shows')
  for (const f of [0, 1]) { const plain = walk(ROLE.OFFICE, WAY.PLAIN, 9, f); assert.ok(plain > .25 && plain < .6, `${(plain * 100).toFixed(0)} % walk plainly`) }
})
test('what they are out for follows the hour, and only who has somewhere to be is late', () => {
  const share = (role: number, h: number, a: number) => mean(Array.from({ length: 1000 }, (_, k) => aim(role, h, (k + .5) / 1000) === a ? 1 : 0))
  assert.ok(share(ROLE.OFFICE, 9, AIM.WORK) > .4, 'in the morning to the office'); assert.ok(share(ROLE.OFFICE, 13, AIM.FOOD) > share(ROLE.OFFICE, 9, AIM.FOOD) * 3, 'at one to lunch'); assert.ok(share(ROLE.OFFICE, 18.5, AIM.TRAIN) > share(ROLE.OFFICE, 11, AIM.TRAIN) * 2, 'in the evening to the train')
  for (const role of ROLES) for (let h = 0; h < 24; h++) for (const u of [0, .3, .77, .999]) { const a = aim(role, h, u); assert.ok(a >= 0 && a <= AIM.HOME); const b = aim(role, h, u, a); if (a > 0) assert.notEqual(b, a, 'nobody wants at once what they have just had') }
  let late = 0; for (let k = 0; k < 500; k++) { if (tardy(AIM.WORK, 9, .65, k / 500)) late++; assert.ok(!tardy(AIM.STROLL, 9, .98, k / 500)) } assert.ok(late > 150 && late < 330, `${late} of 500 late for work at nine`)
  let pairs = 0; for (let a = 1; a < 80; a++) for (let b = a + 1; b < 80; b++) { assert.equal(known(a * 31337, b * 31337, 1), known(b * 31337, a * 31337, 1), 'both know each other'); if (known(a * 31337, b * 31337, 1)) pairs++ } assert.ok(pairs / 3081 > .1 && pairs / 3081 < .2, `${pairs} of 3081 pairs know each other`)
})
test('a street shows many walks at once, everybody keeps their own, and who is late is faster', () => {
  const c = crowd(5), r = rider(200, 215); run(c, r, 8, 9); const own = new Map<number, number>(), clips = new Set<number>(), late: number[] = [], other: number[] = []; let swaps = 0
  run(c, r, 30, 9, 0, () => { for (const i of walkers(c)) { const k = i * 1e6 + c.serial[i]; if (own.has(k) && own.get(k) !== c.way[i]) swaps++; own.set(k, c.way[i]); const v = Math.hypot(c.vx[i], c.vz[i]); if (v < .6) continue; clips.add(c.ca[i]); if (c.role[i] === ROLE.OFFICE && c.size[i] < 2) (c.tardy[i] ? late : other).push(v) } })
  assert.equal(swaps, 0, 'nobody changes who they are'); assert.ok(new Set(own.values()).size >= 6, `${new Set(own.values()).size} ways to walk`); assert.ok(clips.size >= 10, `${clips.size} recordings of walks in 30 s`); assert.ok(late.length > 0 && mean(late) > mean(other) * 1.08, `late ${mean(late).toFixed(2)}, others ${mean(other).toFixed(2)} m/s`)
})
test('whoever wants tea goes to the tea stall, others mostly pass it', () => {
  let tea = 0, teaAll = 0, rest = 0, restAll = 0
  for (const seed of [1, 2, 3]) { const c = crowd(seed), r = rider(200, 215); c.anchors.push({ ...anchor(ANCHOR.TEA, 208.6, 0, 150, -Math.PI / 2, PLACE.FOOD, () => c.rnd(), 'tea', 7), sells: SELLS.TEA, manned: true }); const A = c.anchors[0], saw = new Map<number, number>(), went = new Set<number>()
    run(c, r, 70, 16, 0, () => { for (const i of walkers(c)) if (!c.child[i] && c.role[i] !== ROLE.FAMILY && Math.abs(c.x[i] - 208) < 4 && Math.abs(c.z[i] - 150) < 35) { const k = i * 1e6 + c.serial[i]; if (!saw.has(k)) saw.set(k, c.aim[i]) } for (const i of A.who) if (i >= 0 && c.st[i] === ST.PATH) went.add(i * 1e6 + c.serial[i]) })
    for (const [k, a] of saw) if (a === AIM.TEA) { teaAll++; if (went.has(k)) tea++ } else { restAll++; if (went.has(k)) rest++ } }
  assert.ok(teaAll > 5 && restAll > 20, `${teaAll} and ${restAll} people came by`); assert.ok(tea / teaAll > 2 * rest / restAll, `${tea} of ${teaAll} who want tea went, ${rest} of ${restAll} others`)
})
test('the seller is the same person when one comes back, and still knows who ran into the stall', () => {
  const c = crowd(9), r = rider(200, 160), stall = () => { c.anchors.push({ ...anchor(ANCHOR.TEA, 208.6, 0, 150, -Math.PI / 2, PLACE.FOOD, () => c.rnd(), 'tea', 5), sells: SELLS.TEA, manned: true }); return c.anchors[c.anchors.length - 1] }
  let A = stall(); run(c, r, 5, 16); const i = A.who[0], seed = c.seed[i], look = [c.role[i], c.way[i], ...c.nature.subarray(i * TRAITS, i * TRAITS + TRAITS)]; assert.ok(i >= 0 && c.act[i] === ACT.VENDOR); c.minds(i, .7); assert.ok(c.grudge[i] > .4)
  c.close('tea'); c.clear(); c.anchors.length = 0; run(c, rider(0, 0), 4, 16); A = stall(); c.refill(); let said = false; run(c, r, 40, 16, 0, () => { for (let k = 0; k < c.nSaid; k++) if (c.said[k * 2] === A.who[0] && (c.said[k * 2 + 1] === SAY.AGAIN || c.said[k * 2 + 1] === SAY.KNOWN)) said = true; c.nSaid = 0 })
  const j = A.who[0]; assert.ok(j >= 0); assert.equal(c.seed[j], seed); assert.deepEqual([c.role[j], c.way[j], ...c.nature.subarray(j * TRAITS, j * TRAITS + TRAITS)], look); assert.ok(c.grudge[j] > .3 && c.grudge[j] < .8, `still ${c.grudge[j].toFixed(2)}`); void said
})
test('people who know each other stop, face each other and walk on; nobody chats on the road', () => {
  let chats = 0, open = 0, all = 0, road = 0; const gaps: number[] = []; for (const seed of [2, 3, 4, 5]) { const c = crowd(seed), r = rider(200, 215), since = new Map<number, number>()
    run(c, r, 60, 18, 0, () => { for (let i = 0; i < c.max; i++) { const k = i * 1e6 + c.serial[i]; if (!(c.st[i] === ST.AT && c.act[i] === ACT.GREET)) { since.delete(k); continue } const j = c.mate[i]; since.set(k, (since.get(k) ?? 0) + 1 / 60); assert.ok(since.get(k)! < 32, 'a chat ends'); all++; if (c.w.surf(c.x[i], c.z[i]) === 1) road++
      if (since.get(k)! > 2.5 && j >= 0 && c.mate[j] === i) { const d = Math.hypot(c.x[j] - c.x[i], c.z[j] - c.z[i]), to = Math.atan2(c.x[j] - c.x[i], -(c.z[j] - c.z[i])); gaps.push(d); if (Math.cos(c.h[i] - to) < .5) open++ } } }); chats += c.chats }
  assert.ok(road < all * .01, `on the carriageway in ${road} of ${all} pictures`); assert.ok(chats >= 4, `${chats} greetings in four minutes`); gaps.sort((a, b) => a - b); assert.ok(gaps[gaps.length >> 1] < 1.6 && gaps[gaps.length - 1] < 3.6, `they stand ${gaps[gaps.length >> 1].toFixed(2)} m apart, at most ${gaps[gaps.length - 1].toFixed(2)}`); assert.ok(open < all * .03, `${open} pictures with somebody turned away`)
})
test('after a fall the curious come and look from the footpath, helpers help, and all go on afterwards', () => {
  let came = 0, all = 0, road = 0; for (const seed of [2, 3, 4]) { const c = crowd(seed), r = rider(205.5, 215); run(c, r, 6, 18); r.heading = .4; r.crash = true; r.bx = r.x + 1; r.bz = r.z + .5; let near = 99
    run(c, r, 14, 18, 0, () => { for (let i = 0; i < c.max; i++) if (c.st[i] === ST.AT && c.act[i] === ACT.GAWK) { near = Math.min(near, Math.hypot(c.x[i] - r.x, c.z[i] - r.z)); all++; if (c.w.surf(c.x[i], c.z[i]) === 1) road++ } }); came += c.onlookers; if (c.onlookers) assert.ok(near > 1.5, `nobody stands on top of the rider: ${near.toFixed(1)} m`)
    r.crash = false; r.bx = r.bz = undefined; run(c, r, 40, 18); let left = 0; for (let i = 0; i < c.max; i++) if (c.st[i] && c.act[i] === ACT.GAWK && c.st[i] === ST.AT) left++; assert.equal(left, 0, 'they went on') }
  assert.ok(road < all * .02, `on the carriageway in ${road} of ${all} pictures`); assert.ok(came >= 3, `${came} onlookers at three falls`)
})
test('a rider who stops for somebody on the road is thanked, and one who keeps going is not', () => {
  const go = (stop: boolean) => { const c = crowd(4), r: Rider = { ...rider(200, 160), heading: 0 }; let n = 0; run(c, r, 5, 18)
    for (let k = 0; k < 8; k++) { r.z = 175; r.vz = -8; r.speed = 8; const end = () => { for (let q = 0; q < c.nSaid; q++) if (c.said[q * 2 + 1] === SAY.THANKS) n++; c.nSaid = 0 }; const before = c.thanked.slice(); run(c, r, 2.4, 18, 0, end); if (stop) { r.vz = 0; r.speed = 0 } run(c, r, stop ? 7 : 2, 18, 0, end); for (let i = 0; i < c.max; i++) if (c.thanked[i] > before[i]) n++; r.x = 200 } return n }
  const kind = go(true), rude = go(false); assert.equal(rude, 0, `${rude} thanks for nothing`); assert.ok(kind > 0, 'nobody thanked')
})
test('small children hold the hand of a grown-up and keep up', () => {
  let held = 0, hand = 0, far = 0; for (const seed of [3, 4, 5]) { const c = crowd(seed), r = rider(200, 215), palms = () => { for (let i = 0; i < c.max; i++) { c.palm[i * 2] = c.child[i] ? .16 : -.32; c.palm[i * 2 + 1] = c.child[i] ? -.04 : -.05 } } /* the drawing sets them with the body */; run(c, r, 5, 18, 0, palms); run(c, r, 25, 18, 0, () => { palms(); for (let i = 0; i < c.max; i++) if (c.st[i] === ST.FOLLOW && c.held[i] >= 0 && Math.hypot(c.vx[c.held[i]], c.vz[c.held[i]]) > .6) { held++; if (c.ca[i] === CLIP.WALK_HAND || c.cb[i] === CLIP.WALK_HAND) hand++; if (Math.hypot(c.x[i] - c.x[c.held[i]], c.z[i] - c.z[c.held[i]]) > 1.9) far++ } }) }
  assert.ok(held > 500, `${held} looks`); assert.ok(hand > held * .5, `${hand} of ${held} at the hand`); assert.ok(far < held * .1, `${far} of ${held} too far off`)
})
