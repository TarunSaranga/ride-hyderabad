// The railway from Begumpet along Raj Bhavan to Lakdi-ka-pul, with the stations Necklace Road and Khairatabad: two platforms each, roofs of sheet, a foot bridge.
// What is known and what is a guess: docs/research/landmarks/khairatabad-rail.json
import type { Landmark } from '../index.ts'
import { railway, type Line } from '../rail.ts'
import { railStation } from '../rail-station.ts'
import line from './line.json' with { type: 'json' }
import names from './words.json' with { type: 'json' }
import { BRIDGES, KHAIRATABAD, NECKLACE } from './site.ts'

export const each: Landmark[] = [railStation('khairatabad-station', 'Khairatabad railway station', KHAIRATABAD, names.khairatabad, 165), railStation('necklace-road-station', 'Necklace Road railway station', NECKLACE, names.necklace, 160), ...railway({ ...line, over: [...BRIDGES, ...line.over] } as unknown as Line, 'khairatabad-tracks', 'Railway at Khairatabad').each]
export default each[0]
