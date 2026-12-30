// The railway through Lingampally: eleven tracks, the terminus of the suburban trains with six platforms below gantries of steel, a train of containers on the through track, the wall along Station Road and the low bridge of Old Bombay Road.
// What is known and what is a guess: docs/research/landmarks/lingampally-rail.json
import type { Landmark } from '../index.ts'
import { railway, type Line } from '../rail.ts'
import { railStation } from '../rail-station.ts'
import line from './line.json' with { type: 'json' }
import names from './words.json' with { type: 'json' }
import { SITES } from './site.ts'
import { roadside } from './wall.ts'
import { lowBridge } from './bridge.ts'
import { containers } from './containers.ts'

const R = railway(line as unknown as Line, 'lingampally-tracks', 'Railway at Lingampally', { wide: 52 })
export const each: Landmark[] = [...SITES.map((s, i) => railStation(`lingampally-station-${i + 1}`, 'Lingampally railway station', s, names, 175)), ...R.each, ...containers(line.tracks.find(t => t.id === 'e')!.p), roadside, lowBridge(R)]
export default each[0]
