// Places on the two platforms of Borabanda station. Platform 0 lies south of the tracks, 1 north. Plain data, also for lamps.ts and marks.ts.
import line from './line.json' with { type: 'json' }
import { site } from '../rail-site.ts'
/** Where the foot bridge crosses the main track, and the height of its floor: 7 m over the rails. The wires hang lower there and no mast stands beside it. guess: the height; the open height map shows 9 m over the land. */
export const BRIDGE = { x: 2607.5, z: -2354, floor: 4.7 }
/** Roofs and foot bridge: from the open height map of mid 2023, +-5 m, and OpenStreetMap ways 130510749, 130510746 and 130510754. */
export const SITE = site([2642, -2348], line.platforms, [{ k: 0, from: 128, long: 32, w: 5.5 }, { k: 1, from: 132, long: 34, w: 5.5 }], [[9, 9], [12, 9]],
  { free: 116, bridge: { ends: [{ k: 0, s: 110.5, w: 4.2 }, { k: 1, s: 110.5, w: 4.6 }], y: BRIDGE.floor, wide: 2.4, run: 14.5, dir: 1 } })
