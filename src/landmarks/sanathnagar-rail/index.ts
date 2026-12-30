// The railway from Bharat Nagar round Sanath Nagar to Balkampet: the yard of Sanat Nagar with its eleven tracks side by side, two sidings to the sheds of Erragadda, the line on its bank over the underpass of Balkampet, and three stations.
// What is known and what is a guess: docs/research/landmarks/sanathnagar-rail.json
import type { Landmark } from '../index.ts'
import { railway, world, type Line } from '../rail.ts'
import { railStation } from '../rail-station.ts'
import line from './line.json' with { type: 'json' }
import names from './words.json' with { type: 'json' }
import { far, near, small, solids } from './houses.ts'
import { FATEH, NATURE, OVER, SANAT } from './site.ts'

const S = railStation('sanat-nagar-station', 'Sanat Nagar railway station', SANAT, names.sanat, 260), A = SANAT.place
const station: Landmark = { ...S, far: (m, ctx, y) => { S.far(m, ctx, y); world(A, far)(m, ctx, y) }, parts: [...S.parts!, world(A, near), world(A, small)], solids: (s, ctx, y) => { S.solids!(s, ctx, y); solids(s, ctx) } }
/** The sidings to the sheds leave the yard; from `AWAY` metres beside the main track on they have a bed of their own and no wires. */
const AWAY = 16, main = line.tracks[0].p, off = (q: number[]) => { let d = 1e9; for (let i = 1; i < main.length; i++) { const [ax, az] = main[i - 1], [bx, bz] = main[i], dx = bx - ax, dz = bz - az, f = Math.max(0, Math.min(1, ((q[0] - ax) * dx + (q[1] - az) * dz) / (dx * dx + dz * dz))); d = Math.min(d, Math.hypot(ax + dx * f - q[0], az + dz * f - q[1])) } return d }
const SHEDS = ['l', 'm', 'p'], yard: typeof line.tracks = [], sheds: typeof line.tracks = []
for (const t of line.tracks) { if (!SHEDS.includes(t.id)) { yard.push(t); continue } const out = off(t.p[0]) > off(t.p[t.p.length - 1]) ? [...t.p].reverse() : t.p, i = out.findIndex(q => off(q) > AWAY); if (i > 1) yard.push({ id: t.id, p: out.slice(0, i + 1) }); sheds.push({ id: t.id, p: out.slice(Math.max(0, i)) }) }
const alone = (t: typeof line.tracks[number]) => railway({ tracks: [t], gaps: [], over: [], platforms: [] }, `sanathnagar-siding-${t.id}`, 'Siding at Erragadda', { bare: true, length: 260 }).each
export const each: Landmark[] = [station, railStation('fateh-nagar-station', 'Fateh Nagar railway station', FATEH, names.fateh, 165), railStation('nature-cure-station', 'Nature Cure Hospital railway station', NATURE, names.nature, 135),
  ...railway({ ...line, tracks: yard, over: [...OVER, ...line.over] } as unknown as Line, 'sanathnagar-tracks', 'Railway at Sanath Nagar', { wide: 80 }).each, ...sheds.flatMap(alone)]
export default each[0]
