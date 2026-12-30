// Three houses of prayer on the main roads of Ameerpet and Punjagutta. What is known and what is a guess: docs/research/landmarks/ameerpet-shrines.json
import type { Landmark } from '../index.ts'
import { gurudwara } from './gurudwara.ts'
import { kanaka } from './kanaka.ts'
import { niches } from './niches.ts'

export const each: Landmark[] = [gurudwara, kanaka, niches]
export default gurudwara
