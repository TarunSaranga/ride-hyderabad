// Places on the platforms of the three stations between Bharat Nagar and Begumpet, all from line.json (OpenStreetMap). Plain data, also for lamps.ts and marks.ts.
import line from './line.json' with { type: 'json' }
import { site } from '../rail-site.ts'
const P = line.platforms, BLUE = 0x5f93b3
/** Floors of the foot bridges, 7 m over the rails (guess, the wires need 6.5 m). */
export const OVER = [{ x: 7124.5, z: -2015.8, floor: -17.35 }, { x: 7376.3, z: -816.3, floor: -23.85 }, { x: 5703, z: -2614, floor: -10.4 }]
/** Sanat Nagar. Platform 0: the northern one with the station building; 1 and 2: the two edges of the island south of it. Roofs from the outlines of Overture Maps, houses and blue sheet from KartaView drive 2063582 of 2019.
 *  guess: where the foot bridge stands, seen from one side only. */
export const SANAT = site([5690, -2620], [P[4], P[5], P[6]], [{ k: 0, from: 110, long: 20, w: 5.6, col: BLUE }, { k: 0, from: 250, long: 20, w: 5.6, col: BLUE }, { k: 1, from: 116, long: 19, w: 4.2, col: BLUE }, { k: 1, from: 184, long: 20, w: 4.6, col: BLUE }], [[10, 12], [40, 60], [40, 60]],
  { free: 216, bridge: { ends: [{ k: 0, s: 222, w: 7.4 }, { k: 1, s: 232, w: 3.4 }], y: OVER[2].floor, wide: 2.6, run: 14, dir: 1 } })
/** Fateh Nagar, beside and partly under the flyover. Platform 0 lies east of the tracks, 1 west. Foot bridge and stairs: OpenStreetMap ways 351899742, 351899793 and 351899794. */
export const FATEH = site([7112, -2092], [P[2], P[3]], [{ k: 0, from: 168, long: 36, w: 4 }, { k: 1, from: 146, long: 24, w: 5.4 }], [[10, 8], [10, 8]],
  { free: 212, bridge: { ends: [{ k: 0, s: 213.3, w: 3.4 }, { k: 1, s: 209.8, w: 4.6 }], y: OVER[0].floor, wide: 2.2, run: 13.4, dir: 1 } })
/** Nature Cure Hospital. Platform 0 lies west of the tracks, 1 east. Roofs: outlines 387559529 and 387559528 of OpenStreetMap; foot bridge of steel with stairs: ways 233499589 to 233499591. */
export const NATURE = site([7362, -866], [P[0], P[1]], [{ k: 0, from: 101, long: 32, w: 7.4 }, { k: 1, from: 102, long: 32, w: 5 }], [[10, 10], [10, 10]],
  { free: 157, bridge: { ends: [{ k: 0, s: 157.6, w: 5.2 }, { k: 1, s: 156.6, w: 3.4 }], y: OVER[1].floor, wide: 2.2, run: 19, dir: -1 } })
