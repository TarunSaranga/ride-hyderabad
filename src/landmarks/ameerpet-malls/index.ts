// The big malls and stores of the section. What is known and what is a guess: docs/research/landmarks/ameerpet-malls.json
import type { Landmark } from '../index.ts'
import { begumpet } from './begumpet.ts'
import { brothers } from './brothers.ts'
import { klm } from './klm.ts'
import { snehalata } from './snehalata.ts'
import { central } from './central.ts'
import { galleria } from './galleria.ts'
import { platinum } from './platinum.ts'
import { satyam } from './satyam.ts'
import { tycoon } from './tycoon.ts'

export const each: Landmark[] = [galleria, satyam, central, platinum, tycoon, brothers, klm, ...begumpet, snehalata]
export default galleria
