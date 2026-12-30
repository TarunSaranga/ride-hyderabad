import { SITES } from './line'
import { bend, down, red } from './red'
import type { Station } from './station'
/** S.R. Nagar, piers A1022 to A1031: the type between KPHB Colony and Erragadda, with a frame of two floors on each side at both ends. The frames and the feet of their stairs from OpenStreetMap (footways 1480581787 to 1480581802),
 *  walls and roofs from 177023974312956 and 506901183823588 (July 2020) and 3744058592561701 (August 2025). docs/research/landmarks/metro-srnagar.json. guess: which stairs have an escalator beside those marked on the map. */
export const srnagar: Station = red({ site: SITES.srnagar, key: 'srnagar', words: 'S.R. NAGAR METRO STATION', pier: 1022, median: true, at: [-6.6, 6.6],
  board: { left: [['srnagar_te', 0.36, -3.02], ['srnagar_hi', 0.5, -3.58]], right: [['srnagar_en', 0.42, -3.02], ['srnagar_ur', 0.32, -3.55]], bar: [-3.66, -2.62], badge: 0.5 },
  frames: [{ k: -1, s0: -38, s1: -33.4, v1: 21.2, cols: [16.2, 20.7], gaps: [['z', 16.8, 20.8]] }, { k: 1, s0: -38, s1: -33.4, v1: 22, cols: [16.2, 21.5], gaps: [['a', 16.6, 20.2], ['z', 16.6, 21.6]] }, { k: -1, s0: 37.2, s1: 41.8, v1: 21, cols: [16, 20.5], gaps: [['a', 16.8, 20.2], ['z', 16, 20.6]] }, { k: 1, s0: 37.2, s1: 41.8, v1: 22, cols: [16.6, 21.5], gaps: [['z', 16.8, 21.6]] }],
  bent: [bend(down(-1, 17.2, 20.4, -33.4, -4)), bend(down(-1, 17.2, 20.4, 37.2, 9))], barrel: [down(1, 16.8, 20, -38, -66), down(1, 16.8, 21.4, -33.4, 5, true), down(1, 17.2, 21.4, 41.8, 80), down(-1, 16.2, 20.4, 41.8, 73, true)],
  drums: [[-1, -35.6, 19], [1, 39.4, 19]] })
