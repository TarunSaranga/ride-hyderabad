// The roads of the traffic come area by area (src/traffic/coming.ts): in any order, and slowly during the ride, they are the same as all of them at once.
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { joined } from '../src/core/join.ts'
import { AREAS } from '../src/core/geo.ts'
import { RoadGraph } from '../src/core/roads.ts'
import { Coming, gap, NEAR } from '../src/traffic/coming.ts'
import { mark, markNew } from '../src/traffic/mark.ts'
import { Net } from '../src/traffic/net.ts'
import { SIGNALS } from '../src/traffic/places.ts'
import { Signals } from '../src/traffic/signals.ts'
import { TrafficSim } from '../src/traffic/sim.ts'

const get = async (p: string, k: 'json' | 'bin'): Promise<any> => { const b = readFileSync('public/' + p); return k === 'json' ? JSON.parse(b.toString()) : b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) }
const g = new RoadGraph(); g.load(await joined('world/roads.json', get)); const places = await joined('world/scatter/props_places.json', get), bumps = await joined('world/bumps.json', get), decks = await joined('world/decks.json', get), boxes = AREAS.map(a => a.box)
const town = () => { const net = new Net(g, SIGNALS, false), s = new TrafficSim(net, new Signals(net), 80, 3); return { net, s, near: new Coming(net, boxes, function* (from, junction) { s.grown(from); s.sig.grown(junction); yield; yield* markNew(s, from, true, bumps, decks, places.stops, places.gates) }) } }
/** Each link by where it lies, with all that is known of it; the numbers depend on the order. */
const table = (s: TrafficSim) => { const { net } = s, q = s as any, out = new Map<string, string>(), at = (l?: number[]) => l?.map(v => v.toFixed(1)).join(); for (let l = 0; l < net.nLinks; l++) if (!net.con[l]) { const a = net.p0[l], b = a + net.pn[l] - 1, J = net.junctions[net.jn[l]]
  out.set([net.px[a], net.pz[a], net.px[b], net.pz[b], net.len[l]].map(v => v.toFixed(2)).join(), [net.rank[l], net.flag[l], net.vmax[l].toFixed(1), J.ins.length, J.outs.length, s.sig.ofLink[l] >= 0, at(s.stops.get(l)), at(s.bumps.get(l)), s.shelter.has(l), s.booms.get(l)?.filter((_, i) => i % 2).map(k => s.boomId[k]).sort().join(), q.busTo[l].toFixed(0), q.door[l].toFixed(1), q.inside[l], s.area[l]].join('|')) } return out }

test('areas in any order give the same roads as the whole map at once', () => {
  const net = new Net(g, SIGNALS), s = new TrafficSim(net, new Signals(net), 80, 3); mark(s, bumps, decks, places.stops, places.gates); const all = table(s)
  for (const turn of [(k: number) => k, (k: number) => k * 5 % 9 % AREAS.length]) {
    const t = town(), order = [...new Set(AREAS.map((_, k) => turn(k)).concat(AREAS.map((_, k) => k)))]; for (const k of order) { const b = boxes[k]; t.near.all((b[0] + b[2]) / 2, (b[1] + b[3]) / 2) }
    const T = table(t.s); assert.equal(T.size, all.size); let n = 0; for (const [k, v] of all) if (T.get(k) !== v && n++ < 3) assert.equal(T.get(k), v, k); assert.equal(n, 0)
  }
})
test('riding from HITEC City to Miyapur, every area is there long before the rider, and the traffic goes on', () => {
  const { net, s, near } = town(), step = 45 / 30; let x = 0, z = 0, late = 0, came = 0, seen = 0; s.world.hour = 18; near.all(x, z); const first = net.has.size; assert.ok(first < AREAS.length, 'not all of them at the start'); Object.assign(s.me, { x, y: 0, z }); s.populate(); let n = net.nLinks
  // over the roofs at 160 km/h; a frame works for 1.5 ms, so this also says that a slow computer has time
  for (let k = 0; k < 5200; k++) {
    if (z > -7400) z -= step; else x -= step; near.step(x, z); Object.assign(s.me, { x, y: 0, z }); s.step(1 / 30); for (let i = 0; i < 80; i++) if (s.on[i]) { seen++; assert.ok(Number.isFinite(s.x[i] + s.y[i] + s.z[i]), 'a vehicle is somewhere') }
    AREAS.forEach((a, i) => { if (!net.has.has(i) && gap(a.box, x, z) < 500) late++ }); if (net.nLinks !== n) { n = net.nLinks; came++ }
  }
  assert.ok(came >= 1, 'areas came on the way'); assert.equal(late, 0); assert.ok(seen > 5200 * 10, 'there was traffic: ' + seen / 5200); assert.ok(NEAR > 600)
})
