import type { Marks } from '../../people/marks.ts'
import { waiting } from '../rail-site.ts'
import { SITE } from './site.ts'
// People who wait for a suburban train. guess: how many and when.
export const PEOPLE: Marks = { wait: [waiting(SITE, 0, 205, 3.4, 6, 1.2, [5, 23], 'Under the north roof, by the station building'), waiting(SITE, 0, 250, 3.5, 5, 1.3, [5, 23], 'Under the north roof'), waiting(SITE, 0, 350, 3.4, 4, 1.4, [6, 22], 'East of the foot bridge'),
  waiting(SITE, 1, 200, 3.4, 5, 1.2, [5, 23], 'Under the south roof'), waiting(SITE, 1, 262, 3.4, 5, 1.3, [5, 23], 'Under the south roof'), waiting(SITE, 1, 375, 3.4, 3, 1.5, [7, 21], 'East of the foot bridge')] }
