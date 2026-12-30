// The track that joins the two railways west of Hussain Sagar.
// What is known and what is a guess: docs/research/landmarks/hussain-sagar-link.json
import type { Landmark } from '../index.ts'
import { railway, type Line } from '../rail.ts'
import line from './line.json' with { type: 'json' }

export const each: Landmark[] = railway(line as unknown as Line, 'hussain-sagar-link', 'Railway link west of Hussain Sagar').each
export default each[0]
