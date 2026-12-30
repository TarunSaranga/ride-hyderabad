// The power lines over High Tension Road and Allwyn Colony, and the substation at Vivekananda Nagar. Facts and guesses: docs/research/landmarks/kukatpally-power.json
import { power, type Power } from '../power.ts'
import data from './lines.json' with { type: 'json' }

export const each = power(data as unknown as Power, 'kukatpally-power')
export default each[0]
