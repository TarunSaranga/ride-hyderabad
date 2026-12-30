// The power lines that cross Moosapet from the goods yard to Balanagar. Facts and guesses: docs/research/landmarks/moosapet-power.json
import { power, type Power } from '../power.ts'
import data from './lines.json' with { type: 'json' }

export const each = power(data as unknown as Power, 'moosapet-power')
export default each[0]
