// Places on the two platforms of Bharat Nagar station. Platform 0 lies north of the tracks, 1 south. Plain data, also for lamps.ts and marks.ts.
import line from './line.json' with { type: 'json' }
import { site } from '../rail-site.ts'
/** Where the foot bridge crosses the main track, and the height of its floor: 7 m over the rails (guess, the wires need 6.5 m). */
export const BRIDGE = { x: 4958.3, z: -2673, floor: -7.05 }
/** Roofs: outlines of Overture Maps and the open height map of mid 2023. Foot bridge with its stairs to the platforms and its long ramps to both sides: OpenStreetMap ways 130510833, 130510836, 130510837, 130510831 and 130510835. */
export const SITE = site([4900, -2670], line.platforms, [{ k: 0, from: 160, long: 74, w: 5 }, { k: 0, from: 258, long: 26, w: 4 }, { k: 1, from: 167, long: 64, w: 5 }, { k: 1, from: 255, long: 20, w: 4.4 }], [[12, 7], [12, 9]],
  { free: 250, bridge: { ends: [{ k: 0, s: 251, w: 3.5 }, { k: 1, s: 248.8, w: 3.9 }], y: BRIDGE.floor, wide: 2.4, run: 13.2, dir: -1, out: [{ w: 35.6, run: 56, dir: 1, drop: 7.75 }, { w: 15, run: 57, dir: 1, drop: 5.85 }] } })
