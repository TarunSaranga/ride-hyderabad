import type { Marks } from '../../people/marks.ts'
import { waiting } from '../rail-site.ts'
import { SITE } from './site.ts'
// People who wait for a suburban train. guess: how many and when.
export const PEOPLE: Marks = { wait: [waiting(SITE, 0, 178, 3.4, 6, 1.2, [5, 23], 'Under the north roof'), waiting(SITE, 0, 212, 3.4, 5, 1.3, [6, 22], 'Under the north roof, nearer to the foot bridge'), waiting(SITE, 1, 184, 3.4, 6, 1.2, [5, 23], 'Under the south roof'), waiting(SITE, 1, 214, 3.4, 4, 1.4, [6, 22], 'Under the south roof, nearer to the foot bridge'), waiting(SITE, 1, 130, 3.5, 3, 1.5, [7, 21], 'In the open, west of the roof')] }
