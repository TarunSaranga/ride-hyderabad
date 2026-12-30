// What is known of every landmark before any is loaded (tools/census.ts, made anew for each build): where it stands, and what it replaces.
import { AREAS } from '../core/geo.ts'
export interface Census { places: { folder: string; /** of the model for the whole folder */ name?: string; /** x, z, radius of each place in it, the one with that name first */ at: number[][] }[]; /** ids of the towers and of the plain houses that give way */ towers: string[]; houses: string[] }
/** Null: ask the landmarks themselves, which loads them all. So with ?census=0, and when only some of them or of the systems run: then others stay standing. */
export const census = async (q: URLSearchParams): Promise<Census | null> => {
  if (q.get('census') === '0' || ['lm', 'only', 'skip'].some(k => q.get(k))) return null
  try { return (await import('virtual:census')).default } catch (e) { console.warn('[landmarks] no census', e); return null }
}
/** Folders that are loaded together, so that their far views are drawn together. */
export interface Bundle { folders: string[]; /** x, z, radius of each place */ at: number[][]; /** nobody knows where: always loaded */ due: boolean }
const areaOf = (x: number, z: number) => { let best = 0, d = Infinity; AREAS.forEach(({ box: b }, k) => { const g = Math.hypot(Math.max(b[0] - x, 0, x - b[2]), Math.max(b[1] - z, 0, z - b[3])); if (g < d) { d = g; best = k } }); return best }
/** One bundle for each area. A folder with places in several areas, such as a metro line, goes for itself: else it would bring everything round its far end. */
export function lotsOf(folders: readonly string[], c: Census | null): Bundle[] {
  const by = new Map<string, Bundle>()
  for (const id of folders) { const at = c?.places.find(q => q.folder === id)?.at ?? [], in_ = new Set(at.map(q => areaOf(q[0], q[1]))), k = !at.length ? '' : in_.size > 1 ? id : String([...in_][0]), l = by.get(k); if (l) { l.folders.push(id); l.at.push(...at) } else by.set(k, { folders: [id], at: [...at], due: !at.length }) }
  return [...by.values()]
}
/** Is one of its places within `reach` metres? */
export const within = (b: Bundle, x: number, z: number, reach: number) => b.due || b.at.some(q => Math.hypot(q[0] - x, q[1] - z) - (q[2] || 0) < reach)
