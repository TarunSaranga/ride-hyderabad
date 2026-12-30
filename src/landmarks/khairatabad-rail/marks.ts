import type { Marks } from '../../people/marks.ts'
import { waiting } from '../rail-site.ts'
import { KHAIRATABAD as K, NECKLACE as N } from './site.ts'
// People who wait for a suburban train. guess: how many and when.
export const PEOPLE: Marks = { wait: [waiting(K, 0, 160, 1.6, 5, 1.2, [5, 23], 'Khairatabad, west side, under the roof'), waiting(K, 0, 120, 1.6, 3, 1.5, [7, 21], 'Khairatabad, west side, in the open'), waiting(K, 1, 180, 1.8, 6, 1.2, [5, 23], 'Khairatabad, east side, under the roof'), waiting(N, 0, 215, 1.5, 4, 1.3, [6, 22], 'Necklace Road, west side'), waiting(N, 1, 212, 1.7, 4, 1.3, [6, 22], 'Necklace Road, east side')] }
