import { SITES } from './line'
import { bend, down, red, ZINC } from './red'
import { slabOf } from './rooms'
import type { Station } from './station'
/** Kukatpally, piers A799 to A808. Photos: 1842794615901749 (September 2018, camera solved on the end wall: frame at 38.8 m, halls at 57 to 70 m), 307758234339443 (December 2019), the drive bOIWtrTZMYfKgqlsNJEB4v along the northern side
 *  (July 2025). docs/research/landmarks/metro-kukatpally.json. guess: the columns under the two walkways in the north. */
const A = slabOf(22, -17.2, 35, -13.4, 'lr'), B = slabOf(-48.4, -17.2, -38.8, -13.4, 'lr')
export const kukatpally: Station = red({ site: SITES.kukatpally, key: 'kukatpally', words: 'KUKATPALLY METRO STATION', pier: 799, median: true, at: [-7.4, 7.4],
  board: { left: [['kukatpally_te', 0.33, -3.5], ['kukatpally_hi', 0.43, -4.05]], right: [['kukatpally_en', 0.385, -3.5], ['kukatpally_ur', 0.325, -4.05]], bar: [-4.1, -3.2], badge: 0.52 },
  frames: [{ k: 1, s0: 35, s1: 38.8, v1: 19.7, cols: [15.9, 19.2], gaps: [['z', 16, 19.2]] }, { k: 1, s0: -38.8, s1: -35, v1: 19.7, cols: [15.9, 19.2], gaps: [['a', 16, 19.2], ['z', 16, 19.2]] }, { k: -1, s0: 35, s1: 38.8, v1: 19.7, cols: [15.9, 19.2], gaps: [['z', 16, 19.2], ['a', 13.4, 17.2]] }, { k: -1, s0: -38.8, s1: -35, v1: 18.2, cols: [15.4, 17.7], gaps: [['a', 13.4, 17.2]] }],
  bent: [bend(down(1, 16, 19.2, -38.8, -70)), bend(down(-1, 13.8, 17, 22, -8.4), ZINC), bend(down(-1, 13.8, 17, -48.4, -74), ZINC)], barrel: [down(1, 16, 19.2, 38.8, 71.5), down(1, 16, 19.4, -35, -1, true), down(-1, 16, 19.4, 38.8, 72.5, true)],
  walk: { parts: [A.part, B.part], edges: [...A.edges, ...B.edges], roof: ZINC }, posts: [[23, -15.3], [29, -15.3], [-47.4, -15.3]], gauges: [[99, 1, 16.4, 1, 9.2], [-99, -16.4, -1, -1, -9.2]], drums: [[1, 36.9, 18]] })
