import type { Mesher } from '../../core/mesh.ts'
import type { Ctx } from '../../core/types.ts'
import type { Landmark } from '../index.ts'
import { inStation, world, type Point } from './site.ts'
import * as track from './track.ts'
import * as plat from './platforms.ts'
import * as bridge from './bridges.ts'
import * as house from './hall.ts'
import * as booking from './house.ts'
import * as road from './crossing.ts'

/** The line in pieces from Hafeezpet's border to the eastern one: middle, radius, from x to x. */
const LINE: [string, string, Point, number, number, number][] = [
  ['a', 'Railway at Vasantha City', [-1060, -4760], 288, -1282.6, -840], ['b', 'Railway at Mahindra Ashvita', [-625, -4400], 300, -840, -415], ['c', 'Railway at Indu Fortune Fields', [-205, -4085], 285, -415, 0],
  ['d', 'Railway at the HITEC City underpass', [92, -3775], 260, 0, 178], ['e', 'Railway at HITEC City station', [245, -3440], 260, 178, 318], ['f', 'Railway under the KPHB Road flyover', [440, -3065], 288, 318, 565],
  ['g', 'Railway at Kaithalapur', [800, -2860], 260, 565, 1040], ['h', 'Railway east of Kaithalapur', [1260, -2800], 245, 1040, 1480], ['i', 'Railway under the Kaithalapur Bridge', [1770, -2620], 352, 1480, 2060]]
const lines = LINE.map(([id, name, at, r, x0, x1]): Landmark => { const deep = track.far(at, x0, x1), posts = track.mastsFar(at, x0, x1), slabs = track.slabs(at, x0, x1), [first, second] = track.near(at, x0, x1)
  return { id: `hitec-tracks-${id}`, name, at, r, reach: 300, far: (m, ctx, y) => { deep(m, ctx, y); posts(m, ctx, y); slabs(m, ctx, y) }, near: first, parts: [second, slabs, track.masts(at, x0, x1), track.wires(at, x0, x1)], solids: s => track.solids(s, x0, x1) } })
const at: Point = world([0, 0]), east: Point = world([264, -10]), CUT = 131, parts = (p: Point, f: ((m: Mesher, ctx: Ctx) => void)[]) => f.map(g => inStation(p, g))
const station: Landmark = { id: 'hitec-station', name: 'HITEC City railway station', at, r: 140, reach: 300, closeReach: 60,
  far: inStation(at, (m, ctx) => { plat.slabs(m, -200, CUT, true); plat.roofs(m, -200, CUT, true); bridge.far(m); booking.house(m, ctx, false); house.body(m, ctx); house.porch(m, ctx, false) }),
  near: inStation(at, m => plat.slabs(m, -200, CUT)),
  parts: parts(at, [m => plat.roofs(m, -200, CUT), m => plat.furniture(m, -200, CUT), m => plat.boards(m, -200, CUT), m => bridge.old(m, true), bridge.hall, bridge.legs, m => bridge.ramps(m, 0), m => bridge.ramps(m, 1), house.body, house.porch, house.front, house.letters, house.pots, booking.house]),
  solids: (s, ctx) => { plat.solids(s); bridge.solids(s); house.solids(s, ctx); booking.solids(s) } }
/** The long eastern end of the platforms, on both sides of the KPHB Road flyover. */
const ends: Landmark = { id: 'hitec-station-east', name: 'HITEC City railway station, eastern platforms', at: east, r: 160, reach: 260, far: inStation(east, m => { plat.slabs(m, CUT, 999, true); plat.roofs(m, CUT, 999, true) }), near: inStation(east, m => plat.slabs(m, CUT, 999)), parts: parts(east, [m => plat.roofs(m, CUT, 999), m => plat.furniture(m, CUT, 999), m => plat.boards(m, CUT, 999)]) }
const over: Point = world([...road.MIDDLE])
const crossing: Landmark = { id: 'hitec-station-flyover', name: 'KPHB Road flyover over HITEC City station', at: over, r: 42, reach: 300, far: inStation(over, m => road.deck(m, false)), near: inStation(over, m => road.deck(m)), solids: road.solids }
export const each: Landmark[] = [station, ends, crossing, ...lines]
export default station
