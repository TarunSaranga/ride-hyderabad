// The railway from Borabanda to Erragadda with the goods yard south of Moosapet, and Bharat Nagar station: two platforms with roofs of sheet, a foot bridge over the whole line with long ramps to the streets on both sides.
// What is known and what is a guess: docs/research/landmarks/moosapet-rail.json
import type { Landmark } from '../index.ts'
import { railway, type Line } from '../rail.ts'
import { railStation } from '../rail-station.ts'
import line from './line.json' with { type: 'json' }
import names from './words.json' with { type: 'json' }
import { BRIDGE, SITE } from './site.ts'

export const each: Landmark[] = [railStation('bharat-nagar-station', 'Bharat Nagar railway station', SITE, names, 170), ...railway({ ...line, over: [BRIDGE, ...line.over] } as unknown as Line, 'moosapet-tracks', 'Railway at Bharat Nagar').each]
export default each[0]
