// The two 132 kV lines from the north and the west and the yard beside Peddamma Temple where both end. Facts and guesses: docs/research/landmarks/jubilee-hills-power.json
import { power, type Power } from '../power.ts'
import data from './lines.json' with { type: 'json' }

export const each = power(data as unknown as Power, 'jubilee-hills-power')
export default each[0]
