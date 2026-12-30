// The 132 kV lines along the Inner Ring Road and the switchyards west of Falaknuma. Facts and guesses: docs/research/landmarks/attapur-zoo-power.json
import { power, type Power } from '../power.ts'
import data from './lines.json' with { type: 'json' }

export const each = power(data as unknown as Power, 'attapur-zoo-power')
export default each[0]
