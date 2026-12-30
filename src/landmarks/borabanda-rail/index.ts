// The railway through Borabanda and its station: two tracks level with the land, two platforms with short roofs, a foot bridge between them, a lane under the rails east of it.
// What is known and what is a guess: docs/research/landmarks/borabanda-rail.json
import type { Landmark } from '../index.ts'
import { railway, type Line } from '../rail.ts'
import { railStation } from '../rail-station.ts'
import line from './line.json' with { type: 'json' }
import names from './words.json' with { type: 'json' }
import { BRIDGE, SITE } from './site.ts'

export const each: Landmark[] = [railStation('borabanda-station', 'Borabanda railway station', SITE, names, 170), ...railway({ ...line, over: [BRIDGE] } as unknown as Line, 'borabanda-tracks', 'Railway at Borabanda').each]
export default each[0]
