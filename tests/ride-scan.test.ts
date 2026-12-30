// What stands in the way, over the whole map and without riding: closed roads, solids on the carriageway, deck edges without a parapet, steps at the ends of decks.
// Budgets are the state of 2026-12-24 with a little room. When the map gets better, lower them.
import test from 'node:test'
import assert from 'node:assert/strict'
import { run, skip } from './ride-run.ts'
const BUDGET = { closed: 26, openEdge: 60, stepped: 0 }
/** Solids on roads, section by section: the count of 30 December 2026 on main and three more. A section that is not listed yet may have NEW per km², about the mean of the finished ones, and at least five. When a section
 * gets better or is taken in, write its own count here. */
const ON_ROAD: Record<string, number> = { hitec: 133, miyapur: 8, kondapur: 15, manikonda: 23, gachibowli: 21, chandanagar: 10, yousufguda: 3, khanamet: 20, ameenpur: 4, narsingi: 12, 'masjid-banda': 38, shaikpet: 52, borabanda: 14, kphb: 16, nallagandla: 3, 'financial-district': 13, 'jubilee-hills': 17, golconda: 6, bachupally: 5, moosapet: 11, kokapet: 4, lingampally: 25, tolichowki: 5, neknampur: 4, balanagar: 1, ameerpet: 19, 'langar-houz': 6 }, NEW = 2.5
test('the way is free: closed roads, solids on roads, open deck edges, steps at flyover mouths within budget', { skip }, async t => {
  const [s, q, e] = await Promise.all([run('ride-scan.ts', 'bullet'), run('ride-solids.ts', 0.25), run('ride-edges.ts', 'cycle')]), stepped = e.mouths.filter((m: any) => m.step > 0.12).length, limit = (a: any) => ON_ROAD[a.id] ?? Math.max(5, Math.round(a.km2 * NEW)), over = q.areas.filter((a: any) => a.n > limit(a))
  t.diagnostic(`${s.closed} roads closed (${BUDGET.closed}), ${q.all} solids on roads (${q.areas.map((a: any) => `${a.id} ${a.n} of ${limit(a)}`).join(', ')}), ${e.open} m of deck edge open (${BUDGET.openEdge}), ${stepped} deck ends with a step in the lane (${BUDGET.stepped})`)
  assert.ok(s.closed <= BUDGET.closed, `${s.closed} roads closed`); assert.equal(q.areas.reduce((n: number, a: any) => n + a.n, 0), q.all, 'a solid on a road outside every section'); assert.equal(over.length, 0, over.map((a: any) => `${a.id}: ${a.n} solids on roads, ${limit(a)} allowed; the farthest in:\n  ${a.worst.join('\n  ')}`).join('\n')); assert.ok(e.open <= BUDGET.openEdge, `${e.open} m open`); assert.ok(stepped <= BUDGET.stepped, e.mouths.filter((m: any) => m.step > 0.12).map((m: any) => `${m.id}, its ${m.end}: a step of ${m.step} m in the lane at ${m.first?.join(', ')}`).join('\n'))
})
// With the deck edges of de57621: 5 joints leaked, a bike fell through at 20 foot bridge ends. With f79c89c: 0 and 2.
test('joints of decks: no bike slips between two parapets or falls through a hole beyond the budget', { skip }, async t => {
  const [l, g] = await Promise.all([run('ride-leaks.ts', 900), run('ride-gaps.ts')])
  t.diagnostic(`${l.leaking} of ${l.joints} joints leak in ${l.rides} rides, a bike falls through at ${g.through} of ${g.holes} holes`)
  assert.equal(l.leaking, 0, l.leaks.map((q: any) => `${q.name} (${q.x}, ${q.z}): ${q.off} of ${q.rides}, last at ${q.at.join('; ')}`).join('\n')); assert.ok(g.through <= 2, `${g.through} holes`)
})
