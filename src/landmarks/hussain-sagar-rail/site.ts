// Places on the platforms of Sanjeevaiah Park (0 north, 1 south) and James Street (2 north, 3 south). Plain data, also for lamps.ts and marks.ts.
import line from './line.json' with { type: 'json' }
import { site } from '../rail-site.ts'
/** Where the foot bridges cross the main track (OpenStreetMap ways 339117814 and 338980264), and the height of their floors: guess: 7 m over the rails. */
export const BRIDGES = [{ x: 9918, z: 255, floor: -33.5 }, { x: 11024, z: 565, floor: -29.9 }]
const P = line.platforms
/** guess: roofs of the usual kind, 30 m long, near the foot bridge; at James Street their outlines are on the map (ways 1498102879 and 1321735642). */
export const SANJEEVAIAH = site([9850, 226], [P[0], P[1]], [{ k: 0, from: 150, long: 34, w: 4.4 }, { k: 1, from: 150, long: 34, w: 4.8 }], [[12, 10], [12, 10]],
  { free: 211, bridge: { ends: [{ k: 0, s: 211, w: 3.4 }, { k: 1, s: 213, w: 4 }], y: BRIDGES[0].floor, wide: 2.4, run: 14.5, dir: -1 } })
export const JAMES = site([11005, 558], [P[2], P[3]], [{ k: 0, from: 146, long: 46, w: 5.5 }, { k: 1, from: 183, long: 46, w: 6 }], [[10, 10], [10, 10]],
  { free: 124, bridge: { ends: [{ k: 0, s: 124.5, w: 4 }, { k: 1, s: 161.5, w: 4.4 }], y: BRIDGES[1].floor, wide: 2.4, run: 14.5, dir: 1 } })
