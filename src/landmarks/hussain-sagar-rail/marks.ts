import type { Marks } from '../../people/marks.ts'
import { waiting } from '../rail-site.ts'
import { JAMES as J, SANJEEVAIAH as S } from './site.ts'
// People who wait for a suburban train. guess: how many and when.
export const PEOPLE: Marks = { wait: [waiting(S, 0, 164, 1.5, 4, 1.3, [6, 22], 'Sanjeevaiah Park, north side'), waiting(S, 1, 168, 1.6, 4, 1.3, [6, 22], 'Sanjeevaiah Park, south side'), waiting(J, 0, 165, 1.7, 5, 1.2, [5, 23], 'James Street, north side'), waiting(J, 1, 200, 1.8, 5, 1.2, [5, 23], 'James Street, south side')] }
