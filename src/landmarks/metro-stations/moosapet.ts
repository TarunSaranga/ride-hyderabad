import { SITES } from './line'
import { bend, down, red, ZINC } from './red'
import { slabOf } from './rooms'
import type { Station } from './station'
/** Moosapet, piers A880 to A889: stairs with an escalator under one broad barrel on both sides in the south-east, the walkway over the southern carriageway in the north-west. Photos: 804131016900869, 501252087665737,
 *  2699947036967016 and 2560504010913081 (August and September 2018), 1451941385138843 (December 2019). docs/research/landmarks/metro-moosapet.json. */
const W = slabOf(-74.2, 0.6, -69.9, 15.4, 'al')
export const moosapet: Station = red({ site: SITES.moosapet, key: 'moosapet', words: 'MOOSAPET METRO STATION', pier: 880, median: true, at: [-7.6, 7.6], gate: { dir: -1, k: 1 },
  board: { left: [['moosapet_te', 0.35, -3.5], ['moosapet_hi', 0.47, -4.05]], right: [['moosapet_en', 0.42, -3.5], ['moosapet_ur', 0.32, -4.05]], bar: [-4.1, -3.2], badge: 0.52 },
  frames: [{ k: 1, s0: 36.4, s1: 41, v1: 22.6, cols: [16.4, 22.1], gaps: [['z', 16.6, 22.2]] }, { k: -1, s0: 36.4, s1: 41, v1: 20.6, cols: [15.4, 20.1], gaps: [['z', 14.6, 20.2]] }, { k: -1, s0: -41, s1: -37, v1: 19.7, cols: [15.4, 19.2], gaps: [['z', 15.8, 19]], ac: 'a' }],
  bent: [bend(down(-1, 15.8, 19, -37, -11)), bend(down(1, 15.8, 19, -74.2, -101), ZINC)], barrel: [down(1, 16.6, 22.2, 41, 73, true), down(-1, 14.6, 20.2, 41, 76.5, true)],
  walk: { parts: [W.part, [[-69.9, 15.4], [-69.9, 19.2], [-74.2, 19.2], [-74.2, 15.4]]], edges: [...W.edges, [[-69.9, 9.8], [-69.9, 19.2], [-74.2, 19.2]]], roof: ZINC }, posts: [[-73.6, 14.6], [-70.7, 14.6], [-73.6, 18.7], [-70.7, 18.7]], gauges: [[99, 1, 16.4, 1, 9.2], [-104, -16.4, -1, -1, -9.2]], drums: [[1, 38, 18]] })
