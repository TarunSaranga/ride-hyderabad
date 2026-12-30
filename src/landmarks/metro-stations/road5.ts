import { SITES } from './line'
import { OPEN, plain, SMALL } from './plain'
/**
 * Road No. 5 Jubilee Hills, between the villas' road and Yousufguda Main Road. Read on street photos of 23 July and 22 November 2020 and of 7 February 2026, places along the box counted by the numbers on the piers
 * (C1568 in the west to C1559 in the east), +-3 m. On the south side a passage runs on past the end of the box and over a side road. docs/research/landmarks/metro-road-no-5.json.
 * guess: how the passages meet the hall, the lift on the north side +-5 m.
 */
export const road5 = plain({
  site: SITES.road5, words: 'ROAD NO 5 JUBILEE HILLS METRO', names: ['road5_te', 'road5_hi', 'road5_en', 'road5_ur'], hall: [34, 106], first: 1568,
  stairs: [{ k: 1, top: 115, foot: 141 }, { k: 1, top: 99, foot: 71 }, { k: 1, top: -5, foot: -31, bare: true }, { k: -1, top: 111, foot: 135 }, { k: -1, top: 47, foot: 67 }, { k: -1, top: 20, foot: -7, bare: true }],
  passages: [{ k: 1, s0: 102.2, s1: 111.8 }, { k: 1, s0: -5, s1: 31, link: [27.4, 30.8], cols: [-3.5, 2.6, 14.6, 22, 29] }, { k: -1, s0: 20, s1: 43.8, link: [30, 33.4] }],
  lifts: [{ k: 1, s0: 31, s1: 35, door: 'z' }, { k: -1, s0: 104, s1: 107.6, door: 'a' }], fences: [[1, -28, 3], [1, 14, 69], [1, 73, 138], [-1, -4, 24], [-1, 30, 65], [-1, 70, 101], [-1, 111, 132]], gen: [141.5, 149.5], room: [-10, -2.5], beds: [0, 2, 4, 6, 8],
  board: { v: 5.8, lines: [['road5_te', 0.27, -1.45], ['road5_en', 0.26, -1.95], ['road5_hi', 0.27, -2.5], ['road5_ur', 0.28, -3.15]], top: -0.68, badge: 0.32 }, left: OPEN, right: SMALL, drains: [[16, 110], [18, 75]],
})
