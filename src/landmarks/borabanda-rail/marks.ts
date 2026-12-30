import type { Marks } from '../../people/marks.ts'
import { waiting } from '../rail-site.ts'
import { SITE } from './site.ts'
// People who wait for a suburban train. guess: how many and when.
export const PEOPLE: Marks = { wait: [waiting(SITE, 0, 140, 3.4, 5, 1.2, [5, 23], 'Under the south roof'), waiting(SITE, 0, 170, 3.4, 3, 1.5, [7, 21], 'In the open, east of the roof'), waiting(SITE, 1, 144, 3.5, 5, 1.2, [5, 23], 'Under the north roof'), waiting(SITE, 1, 96, 3.4, 4, 1.4, [6, 22], 'West of the foot bridge')] }
