// The railway through Chandanagar and its station: two tracks on a bank up to 4 m high, two platforms with short roofs, a foot bridge (its deck is baked with the roads).
// What is known and what is a guess: docs/research/landmarks/chandanagar-rail.json
import type { Landmark } from '../index.ts'
import { railway, type Line } from '../rail.ts'
import { railStation } from '../rail-station.ts'
import line from './line.json' with { type: 'json' }
import names from './words.json' with { type: 'json' }
import { SITE } from './site.ts'

export const each: Landmark[] = [railStation('chandanagar-station', 'Chandanagar railway station', SITE, names), ...railway(line as unknown as Line, 'chandanagar-tracks', 'Railway at Chandanagar').each]
export default each[0]
