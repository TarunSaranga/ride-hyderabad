// The railway along the north shore of Hussain Sagar, from Begumpet to James Street on a bank, with the stations Sanjeevaiah Park and James Street: two platforms each, roofs of sheet, a foot bridge.
// What is known and what is a guess: docs/research/landmarks/hussain-sagar-rail.json
import type { Landmark } from '../index.ts'
import { railway, type Line } from '../rail.ts'
import { railStation } from '../rail-station.ts'
import line from './line.json' with { type: 'json' }
import names from './words.json' with { type: 'json' }
import { BRIDGES, JAMES, SANJEEVAIAH } from './site.ts'

export const each: Landmark[] = [railStation('sanjeevaiah-park-station', 'Sanjeevaiah Park railway station', SANJEEVAIAH, names.sanjeevaiah, 150), railStation('james-street-station', 'James Street railway station', JAMES, names.james, 145), ...railway({ ...line, over: [...BRIDGES, ...line.over] } as unknown as Line, 'hussain-sagar-tracks', 'Railway north of Hussain Sagar').each]
export default each[0]
