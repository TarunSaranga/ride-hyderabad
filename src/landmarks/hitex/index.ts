import type { Landmark, Part } from '../index.ts'
import * as gate from './gate.ts'
import * as houses from './houses.ts'
import { ACADEMY, GATE, HALL4, HALLS, inWorld, level, middle, OFFICE, walls, type Point } from './site.ts'

type Draw = Parameters<typeof inWorld>[1]
const place = (id: string, name: string, p: readonly Point[], more: number, draw: (fine: boolean) => Draw, high: number): Landmark => { const at = middle(p), r = Math.max(...p.map(q => Math.hypot(q[0] - at[0], q[1] - at[1]))) + more; return { id, name, at, r, reach: 220, far: inWorld(at, draw(false)), near: inWorld(at, draw(true)), solids: (s, ctx) => { const l = level(ctx, p); walls(s, p, l.low, l.floor + high) } } }
const tusks: Landmark = { id: 'hitex-gate', name: 'HITEX entrance', at: GATE, r: 24, reach: 320, far: inWorld(GATE, (m, ctx) => { gate.tusks(m, ctx, 10, false); gate.island(m, ctx, false) }), near: inWorld(GATE, (m, ctx) => gate.tusks(m, ctx)), parts: ([(m, ctx) => gate.island(m, ctx), gate.poles] as Draw[]).map((f): Part => inWorld(GATE, f)), solids: gate.solids }
export const each: Landmark[] = [tusks, ...HALLS.map(h => place(h.id, h.name, h.p, 4.5, fine => (m, ctx) => houses.hall(m, ctx, h.p, fine), 10)), place('hitex-hall-4', 'HITEX hall 4', HALL4, 4, fine => (m, ctx) => houses.hall4(m, ctx, fine), 13), place('hitex-office', 'HITEX Trade Fair Office', OFFICE, 6, fine => (m, ctx) => houses.office(m, ctx, fine), 14), place('hitex-academy', 'Building beside the HITEX gate', ACADEMY, 5, fine => (m, ctx) => houses.academy(m, ctx, fine), 12)]
export default tusks
