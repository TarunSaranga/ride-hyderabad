// Places on the platforms of Khairatabad (0 west, 1 east) and Necklace Road (0 west, 1 east); metres from their northern ends. Plain data, also for lamps.ts and marks.ts.
import line from './line.json' with { type: 'json' }
import { site } from '../rail-site.ts'
/** Where the foot bridges cross the main track (OpenStreetMap ways 209298791 and 339120566), and the height of their floors: guess: 7 m over the rails. */
export const BRIDGES = [{ x: 8291, z: 2731.5, floor: -33.8 }, { x: 8490, z: 1642, floor: -33.9 }]
const P = line.platforms
/** guess: roofs of the usual kind near the foot bridge. */
export const KHAIRATABAD = site([8298, 2660], [P[0], P[3]], [{ k: 0, from: 150, long: 48, w: 5 }, { k: 1, from: 168, long: 48, w: 6 }], [[12, 10], [14, 10]],
  { free: 217, dark: [[0, 0, 80]] /* Khairatabad Flyover comes down over this end */, bridge: { ends: [{ k: 0, s: 217.5, w: 3.6 }, { k: 1, s: 236.5, w: 4 }], y: BRIDGES[0].floor, wide: 2.4, run: 14.5, dir: -1 } })
export const NECKLACE = site([8456, 1505], [P[1], P[2]], [{ k: 0, from: 205, long: 48, w: 4.6 }, { k: 1, from: 200, long: 48, w: 5.5 }], [[40, 24], [10, 12]],
  { free: 288, bridge: { ends: [{ k: 0, s: 287, w: 3 }, { k: 1, s: 282, w: 4 }], y: BRIDGES[1].floor, wide: 2.4, run: 14.5, dir: -1 } })
