// The railway from Balkampet to Begumpet and Begumpet's station: two tracks, two platforms under long roofs, the station building, a foot bridge with escalators and lifts, all beside and under the flyover.
// What is known and what is a guess: docs/research/landmarks/ameerpet-rail.json
import type { Landmark } from '../index.ts'
import { railway, world, type Line } from '../rail.ts'
import { railStation, type Names } from '../rail-station.ts'
import line from './line.json' with { type: 'json' }
import names from './words.json' with { type: 'json' }
import { far, near, solids } from './hall.ts'
import { BRIDGE, SITE } from './site.ts'

const S = railStation('begumpet-station', 'Begumpet railway station', SITE, names, 260), A = SITE.place
const station: Landmark = { ...S, far: (m, ctx, y) => { S.far(m, ctx, y); world(A, far)(m, ctx, y) }, parts: [...S.parts!, ...near(names as unknown as Names).map(f => world(A, f))], solids: (s, ctx, y) => { S.solids!(s, ctx, y); solids(s, ctx) } }
export const each: Landmark[] = [station, ...railway({ ...line, over: [BRIDGE] } as unknown as Line, 'ameerpet-tracks', 'Railway at Begumpet').each]
export default each[0]
