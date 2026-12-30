import type { Marks } from '../../people/marks.ts'
import { waiting } from '../rail-site.ts'
import { FATEH, NATURE, SANAT } from './site.ts'
// People who wait for a suburban train. guess: how many and when.
export const PEOPLE: Marks = { wait: [waiting(SANAT, 0, 122, 3.2, 5, 1.2, [5, 23], 'Sanat Nagar: under the blue roof'), waiting(SANAT, 0, 186, 3.4, 4, 1.4, [6, 22], 'Sanat Nagar: before the station building'), waiting(SANAT, 1, 194, 2.6, 4, 1.3, [5, 23], 'Sanat Nagar: on the island'),
  waiting(FATEH, 0, 186, 3, 5, 1.2, [5, 23], 'Fateh Nagar: under the east roof'), waiting(FATEH, 1, 158, 3.2, 5, 1.2, [5, 23], 'Fateh Nagar: under the west roof'), waiting(FATEH, 1, 100, 3.4, 3, 1.5, [7, 21], 'Fateh Nagar: in the open'),
  waiting(NATURE, 0, 116, 3.4, 6, 1.2, [5, 23], 'Nature Cure Hospital: under the west roof'), waiting(NATURE, 1, 120, 3, 5, 1.2, [5, 23], 'Nature Cure Hospital: under the east roof')] }
