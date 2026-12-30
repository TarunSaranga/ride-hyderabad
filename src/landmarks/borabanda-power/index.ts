// The power lines through Borabanda and Moti Nagar, 220 kV Erragadda Sub Station and the small one at Rajeev Nagar. Facts and guesses: docs/research/landmarks/borabanda-power.json
import { power, type Power } from '../power.ts'
import data from './lines.json' with { type: 'json' }

export const each = power(data as unknown as Power, 'borabanda-power')
export default each[0]
