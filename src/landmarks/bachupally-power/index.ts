// The 132 kV lines through Miyapur north and along Bachupally Road, and three substations. Facts and guesses: docs/research/landmarks/bachupally-power.json
import { power, type Power } from '../power.ts'
import data from './lines.json' with { type: 'json' }

export const each = power(data as unknown as Power, 'bachupally-power')
export default each[0]
