import type { Look } from '../../core/mesh'
import { SITES } from './line'
import { OPEN, plain, SMALL } from './plain'
import { LOOK } from './shape'
/**
 * Madhura Nagar, between Yousufguda Main Road and Jayaprakash Nagar, on a plot behind walls: no open photo shows the box. What is seen from the crossing east of it (780490805989593 of July 2020, 2906682436270918 of November 2020):
 * the end of the roof, a stair under a white barrel of sheet along the southern side and its entrance B with steps at the road, the numbers on the piers. Outline: OpenStreetMap way 635428051; level: NASA's laser on the roof.
 * docs/research/landmarks/metro-madhura.json. guess: everything else, after the stations next to it.
 */
const WHITE: Look = { tex: LOOK.sheet.tex, col: 0xdfe3e2, rough: 0.6, metal: 0.05, age: 0.35 }
export const madhura = plain({
  site: SITES.madhura, words: 'MADHURA NAGAR METRO', names: ['madhura_te', 'madhura_hi', 'madhura_en', 'madhura_ur'], hall: [34, 106], first: 1478,
  stairs: [{ k: 1, top: 134, foot: 164, roof: 'barrel', sheet: WHITE }, { k: 1, top: 26, foot: 0 }, { k: -1, top: 113, foot: 138 }, { k: -1, top: 27, foot: 2 }], passages: [], lifts: [{ k: 1, s0: 100, s1: 103.6, door: 'z' }, { k: -1, s0: 38, s1: 41.6, door: 'a' }], beds: [],
  board: { v: 5.8, lines: [['madhura_te', 0.28, -1.45], ['madhura_en', 0.27, -1.95], ['madhura_hi', 0.28, -2.5], ['madhura_ur', 0.28, -3.15]], top: -0.68, badge: 0.32 }, left: OPEN, right: SMALL, gen: [3, 10], drains: [[16, 110], [18, 75]],
})
