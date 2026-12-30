// Places on the two platforms of Begumpet station. Platform 0 ("1" on the signs) lies north of the tracks, 1 ("2") south. Plain data, also for lamps.ts and marks.ts.
import line from './line.json' with { type: 'json' }
import { site } from '../rail-site.ts'
/** Where the foot bridge of 2025 crosses the main track, and the height of its floor: 7 m over the rails. guess: the height. */
export const BRIDGE = { x: 8108.5, z: -49.5, floor: -32.7 }
/** Roofs: from the open height map of mid 2023 (5 to 8 m over the land nearly all along both platforms). Foot bridge with two escalators down to each platform: OpenStreetMap ways 1545718014 to 1545718021.
 * guess: the roofs stop where the escalators come down. */
export const SITE = site([7985, -66], line.platforms, [{ k: 0, from: 168, long: 119, w: 6.5 }, { k: 0, from: 329, long: 77, w: 6 }, { k: 1, from: 150, long: 154, w: 5 }, { k: 1, from: 350, long: 70, w: 6 }], [[60, 9], [9, 9]],
  { free: 322, bridge: { ends: [{ k: 0, s: 322, w: 5.4 }, { k: 1, s: 341, w: 4.4 }], y: BRIDGE.floor, wide: 5.6, run: 28, dir: -1 } })
