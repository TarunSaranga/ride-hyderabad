import { LOOK } from './shape'
import { SITES } from './line'
import { OPEN, plain, SMALL } from './plain'
/**
 * Peddamma Gudi, over Road No. 36 where the lane to the temple leaves it. Read on street photos of 11 July 2020 and 7 February 2026 (Mapillary) whose cameras were solved on the numbered piers (C1649 in the north-west to
 * C1640 in the south-east): places along the box +-3 m. docs/research/landmarks/metro-peddamma-gudi.json. guess: how the passages meet the hall, the second half of each end wall.
 */
export const peddamma = plain({
  site: SITES.peddamma, words: 'PEDDAMMA GUDI METRO STATION', names: ['peddamma_te', 'peddamma_hi', 'peddamma_en', 'peddamma_ur'], hall: [37, 103], first: 1649, out: 11.75, kerb: 11.62,
  stairs: [{ k: -1, top: 22, foot: 0, bare: true }, { k: -1, top: 35, foot: 60 }, { k: -1, top: 121, foot: 148, bare: true }, { k: 1, top: 24, foot: 1.5, bare: true }, { k: 1, top: 104, foot: 84 }, { k: 1, top: 112, foot: 134, bare: true }],
  passages: [{ k: -1, s0: 22, s1: 31.8 }, { k: -1, s0: 88, s1: 121, link: [97, 100.4] }, { k: 1, s0: 24, s1: 33, link: [28.6, 32] }, { k: 1, s0: 107.2, s1: 112 }],
  lifts: [{ k: -1, s0: 84.4, s1: 88, door: 'a' }, { k: 1, s0: 33, s1: 36, door: 'z' }], fences: [[-1, 4, 33], [-1, 62, 119], [1, 5, 60], [1, 66, 84], [1, 106, 110]], gen: [141.5, 149.5], room: [152, 158],
  board: { left: [['peddamma_te', 0.4, -1.15], ['peddamma_hi', 0.42, -1.85]], right: [['peddamma_en', 0.36, -1.1], ['peddamma_ur', 0.4, -1.95]], bar: [-2.1, -0.72], badge: 0.34 }, left: OPEN, right: SMALL, drains: [[14, 112], [14, 78]], wall: { ...LOOK.wall, col: 0xddd2b2 },
})
