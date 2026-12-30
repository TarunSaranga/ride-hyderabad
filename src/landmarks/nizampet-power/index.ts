// Two small substations of Pragathi Nagar. Facts and guesses: docs/research/landmarks/nizampet-power.json
import { power, type Power } from '../power.ts'
import data from './lines.json' with { type: 'json' }

export const each = power(data as unknown as Power, 'nizampet-power')
export default each[0]
