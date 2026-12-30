// The walls of Golconda Fort: about seven kilometres of outer wall with its bastions, the wall of Naya Qila (as far as this section goes), and the two rings of the citadel. The course is that of OpenStreetMap (line.ts).
// Facts, sources and what is guessed: docs/research/landmarks/golconda-wall.json
import type { Landmark } from '..'
import { LINE } from './line.ts'
import { STYLE, wall } from './wall.ts'
/** The two rings of the upper citadel, as high as a photo from Nagina Bagh shows them (pipeline/golconda, docs/research/landmarks/golconda-wall.json). */
const RING = { 766063231: { ...STYLE.upper, h: 10.4 }, 766064473: { ...STYLE.upper, h: 8.6 } } as Record<number, typeof STYLE.upper>
/** The Balahisar gate stands in the wall here (src/landmarks/golconda-fort). */
const GATE: [number, number, number][] = [[2101, 5956, 15.5]]
export const each: Landmark[] = LINE.map((p, i) => wall(`golconda-wall-${i + 1}`, p, RING[p.way] ?? STYLE[p.kind], p.way === 238304708 ? { skip: GATE } : {}))
export default each[0]
