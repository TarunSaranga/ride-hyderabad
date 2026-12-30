import type { Marks } from '../../people/marks.ts'
import { waiting } from '../rail-site.ts'
import { SITE } from './site.ts'
// People who wait for a suburban train. guess: how many and when; the station is a halt of the MMTS trains, busy in the morning and in the evening.
const on = (k: number, s: number, w: number, n: number, gap: number, hours: [number, number], note: string) => waiting(SITE, k, s, w, n, gap, hours, note)
export const PEOPLE: Marks = { wait: [on(0, 48, 3.6, 5, 1.2, [5, 23], 'Under the south roof'), on(0, 66, 3.4, 4, 1.4, [6, 22], 'Under the same roof'), on(0, 130, 3.2, 3, 1.6, [7, 21], 'In the open, east of the foot bridge'), on(1, 50, 3.6, 5, 1.2, [5, 23], 'Under the north roof'), on(1, 78, 3.5, 5, 1.25, [6, 22], 'Beside the foot bridge'), on(1, 150, 3.2, 3, 1.7, [7, 21], 'In the open')] }
