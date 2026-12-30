import { SITES } from './line'
import { bend, down, red } from './red'
import { course } from './rooms'
import type { Station } from './station'
/** ESI Hospital, piers A996 to A1005: the type of S.R. Nagar with a frame of two floors on each side at both ends. Box, lifts and the feet of all stairs from OpenStreetMap (way 635386183, footways 1480581770 to 1480581784): in the
 *  north-west a stair that turns round on the hospital's side and a long level way before the stair on the other; stairs back under the box and escalators under barrels away from it in the south-east. Walls, sheets and the number of
 *  the first pier from street photos of July 2025 and August 2025 (Mapillary drives KNEp2Aq5RLajiw24QUwQtg, u3IXA6VDFQHhOY2xE8Jwbf, M6hVajC8). docs/research/landmarks/metro-esi.json.
 *  guess: the stairs stand 1.5 m further from the road than the map has them, so that they clear the carriageway; which stairs have an escalator beside those marked. */
const level = { ...down(1, 19.2, 22, -33.4, 3.8), way: [[-33.4, 0], ...course(-15.7, 3.8, 2, 5.4).slice(1)] as const }
export const esi: Station = red({ site: SITES.esi, key: 'esi', words: 'ESI HOSPITAL METRO STATION', pier: 996, median: true, at: [-6.6, 6.6],
  board: { left: [['esi_te', 0.36, -3.02], ['esi_hi', 0.36, -3.56]], right: [['esi_en', 0.42, -3.02], ['esi_ur', 0.36, -3.55]], bar: [-3.66, -2.62], badge: 0.5 },
  frames: [{ k: -1, s0: -38, s1: -33.4, v1: 19, cols: [15.9, 18.5], gaps: [['a', 16.2, 18.6]] }, { k: 1, s0: -38, s1: -33.4, v1: 22.6, cols: [16, 22.1], gaps: [['z', 19.2, 22.1]] }, { k: -1, s0: 37.2, s1: 41.8, v1: 21.4, cols: [15.9, 20.9], gaps: [['a', 16, 19.2], ['z', 16.8, 21]] }, { k: 1, s0: 37.2, s1: 41.8, v1: 22.2, cols: [16, 21.7], gaps: [['a', 18.6, 21.8], ['z', 16.8, 21.6]] }],
  bent: [bend(level), bend(down(1, 18.6, 21.8, 37.2, 10.8)), bend(down(-1, 16, 19.2, 37.2, 13.3))], barrel: [down(1, 16.8, 21.4, 41.8, 73.2, true), down(-1, 16.8, 21, 41.8, 72, true)],
  folds: [{ k: -1, up: [16.2, 18.6], low: [19.2, 21.6], from: -38, turn: -50, to: -32 }], drums: [[1, -36, 17.8], [-1, 39.4, 18.6]] })
