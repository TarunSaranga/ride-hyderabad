import { SITES } from './line'
import { bend, down, red, ZINC } from './red'
import { slabOf } from './rooms'
import type { Station } from './station'
/** Bharat Nagar, beside the Moosapet flyover and as high as its railing: the stairs stand between the box and the flyover, a long one leads from the last end on to the railway station. Photos: 310098857343068, 454356248994979,
 *  528335845006440 (August and September 2018), 2440862589390685 (December 2019): the hall lies level with the road on the flyover. docs/research/landmarks/metro-bharat.json. guess: the number of the first pier; everything on the western side. */
const W = slabOf(70, 0.6, 77.9, 9.6, 'lr')
export const bharat: Station = red({ site: SITES.bharat, key: 'bharat', words: 'BHARAT NAGAR METRO STATION', pier: 917, at: [-6.6, -6.6], gate: { dir: 1, k: 1 },
  board: { left: [['bharat_te', 0.27, -3.5], ['bharat_hi', 0.36, -3.98]], right: [['bharat_en', 0.32, -3.5], ['bharat_ur', 0.3, -3.98]], bar: [-4.05, -3.2], badge: 0.45 },
  frames: [{ k: -1, s0: -31, s1: -26.6, v1: 17.2, cols: [12.2, 16.7], gaps: [['z', 11.8, 16.6]] }, { k: -1, s0: 32.6, s1: 36.7, v1: 16.4, cols: [12.4, 15.9], gaps: [['z', 12.2, 15.6]] }, { k: 1, s0: -68, s1: -64.4, v1: 15.4, cols: [12, 14.9], gaps: [['z', 11.6, 14.8]] }],
  bent: [bend(down(1, 11.6, 14.8, -64.4, -40))], barrel: [down(-1, 11.8, 16.6, -26.6, 4.5, true), down(-1, 12.2, 15.6, 36.7, 63), down(1, 4.6, 9.6, 77.9, 118, true, 9)], doors: [[1, -68, -64.4]],
  walk: { parts: [W.part], edges: W.edges.concat([[[77.9, 0.6], [77.9, 4.6]]]), roof: ZINC }, posts: [[77.2, 1.6], [77.2, 8.8]], drums: [[-1, -29, 15]] })
