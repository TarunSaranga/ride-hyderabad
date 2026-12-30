import { SITES } from './line'
import { bend, down, red, ZINC } from './red'
import { slabOf } from './rooms'
import type { Station } from './station'
/** Dr. B.R. Ambedkar Balanagar, piers A853 to A862. Photos: 296894115242299 (September 2018), 477407513467869 (August 2018, the walkway over the northern carriageway), the drives u3IXA6VDFQHhOY2xE8Jwbf (July 2025) and
 *  RZ0WdwYgGX8qbzPM2TUt7s (November 2026: blue strips on the southern stairs). The bridge to Lakeshore Mall: 1265437945162489, 1718885685394363 and 698666733166019 (July 2025), its line and height +-4 m. docs/research/landmarks/metro-balanagar.json. */
const A = slabOf(22, -17.2, 35, -13.4, 'lr'), B = slabOf(-45, 13.6, -38.8, 17.4, 'lr'), W = slabOf(-73.4, -15.4, -69.1, 0.6, 'arz')
export const balanagar: Station = red({ site: SITES.balanagar, key: 'balanagar', words: 'DR. B.R. AMBEDKAR BALANAGAR METRO STATION', pier: 853, median: true, at: [-6.75, 6.75], band: 0x3b4a86,
  board: { left: [['balanagar_te', 0.2, -3.3], ['balanagar_hi', 0.2, -3.68]], right: [['balanagar_en', 0.2, -3.3], ['balanagar_ur', 0.2, -3.68]], bar: [-3.74, -3.08], badge: 0.52 }, gate: { dir: -1, k: -1 },
  frames: [{ k: 1, s0: 35, s1: 38.8, v1: 19.7, cols: [15.9, 19.2], gaps: [['z', 16, 19.2]] }, { k: 1, s0: -38.8, s1: -35, v1: 19.7, cols: [15.9, 19.2], gaps: [['a', 13.6, 17.4], ['z', 16, 19.4]] }, { k: -1, s0: 35, s1: 38.8, v1: 18.2, cols: [15, 17.7], gaps: [['z', 14.2, 17.4], ['a', 13.4, 17.2]] }, { k: -1, s0: -38.8, s1: -35, v1: 18.2, cols: [15, 17.7] }],
  bent: [bend(down(1, 14, 17.2, -45, -70)), bend(down(-1, 14.2, 17.4, 38.8, 78)), bend(down(-1, 15.6, 18.8, -73.4, -101), ZINC)], barrel: [down(1, 16, 19.2, 38.8, 74), down(1, 16, 19.4, -35, 2, true), down(-1, 13.8, 17.2, 22, -7, true)],
  walk: { parts: [A.part, B.part, W.part, [[-69.1, -19.2], [-69.1, -15.4], [-73.4, -15.4], [-73.4, -19.2]]], edges: [...A.edges, ...B.edges, ...W.edges.slice(0, 1), [[-69.1, -15.4], [-69.1, -9.8]], [[-73.4, -19.2], [-69.1, -19.2], [-69.1, -15.4]]], roof: ZINC }, posts: [[23, -15.3], [29, -15.3], [-44, 15.5], [-72.8, -14.6], [-69.9, -14.6], [-72.8, -18.7], [-69.9, -18.7]], gauges: [[99, 1, 16.4, 1, 9.2], [-112, -16.4, -1, -1, -9.2]], drums: [[1, 36.9, 18]],
  bridge: { line: [[36.9, -18], [54, -31.5], [73.2, -44.2]], tower: [54, -31.5] } })
