// Places on the two platforms of Chandanagar station. Platform 0 lies south of the tracks, 1 north. Plain data, also for lamps.ts and marks.ts.
import line from './line.json' with { type: 'json' }
import { site } from '../rail-site.ts'
/** Roofs: from the open height map of mid 2023, +-5 m. guess: a post with two lamps every 24 m where there is no roof. */
export const SITE = site([-5258, -5478], line.platforms, [{ k: 0, from: 36, long: 42, w: 5.5 }, { k: 1, from: 38, long: 56, w: 5.5 }], [[9, 9], [14, 9]], { free: 91 })
