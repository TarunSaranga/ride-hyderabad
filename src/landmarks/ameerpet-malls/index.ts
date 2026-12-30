// The three big malls of the section. What is known and what is a guess: docs/research/landmarks/ameerpet-malls.json
import type { Landmark } from '../index.ts'
import { central } from './central.ts'
import { galleria } from './galleria.ts'
import { satyam } from './satyam.ts'

export const each: Landmark[] = [galleria, satyam, central]
export default galleria
