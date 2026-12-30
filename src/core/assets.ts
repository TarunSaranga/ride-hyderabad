import type { Ahead, Early } from './ahead'
import { dated } from './dated.ts'
import { readIndex, type Town } from '../build/blocks.ts'
import { crowds, heights, JOINED, joined, sounds } from './join.ts'
import { open, openJson } from './pack.ts'
const base = import.meta.env.BASE_URL
/** Files by path under public/, each fetched once. */
export class Assets {
  bytes = 0; pending = 0; failed: string[] = []; private c = new Map<string, Promise<any>>()
  /** Files that are fetched before anybody asks (ahead.ts). */ ahead: Ahead | null = null
  url(p: string) { return base + dated(p) }
  /** False only once a request for this file has failed for good; it never asks the server. */
  has(p: string) { return !this.failed.includes(p) }
  private async get(p: string, tries = 3): Promise<Response> {
    this.pending++
    try { const e = await this.ahead?.take(p); if (e) return new Response(e.bytes, { headers: { 'content-type': e.type } }); for (let i = 0; ; i++) { try { const r = await fetch(this.url(p)); if (!r.ok || (r.headers.get('content-type') ?? '').startsWith('text/html')) throw new Error(`${p}: ${r.status}`); return r } catch (e) { if (i + 1 >= tries || /: 404|: 200/.test(String(e))) { this.failed.push(p); throw e } await new Promise(r => setTimeout(r, 300 * 2 ** i)) } } } finally { this.pending-- }
  }
  /** One file for `ahead`: a single try, for whoever needs it asks again in the usual way. */
  async early(p: string): Promise<Early> { const r = await fetch(this.url(p)), type = r.headers.get('content-type') ?? ''; if (!r.ok || type.startsWith('text/html')) throw new Error(`${p}: ${r.status}`); return { bytes: await r.arrayBuffer(), type } }
  /** For a worker that fetches by itself: those of these files that came ahead, by name, to be handed over with the message. */
  async handed(list: string[]): Promise<Record<string, ArrayBuffer>> { const out: Record<string, ArrayBuffer> = {}; await Promise.all(list.map(async p => { const e = await this.ahead?.take(p); if (e) out[p] = e.bytes })); return out }
  private once<T>(k: string, f: () => Promise<T>): Promise<T> { let v = this.c.get(k); if (!v) { v = f(); this.c.set(k, v); v.catch(() => this.c.delete(k)) } return v }
  /** Tables that lie in one piece per area come as one (join.ts). */
  json<T = any>(p: string): Promise<T> { return JOINED.has(p) ? this.once('J' + p, () => joined(p, this.piece)) : this.once('j' + p, async () => { const b = await (await this.get(p)).arrayBuffer(); this.bytes += b.byteLength; return openJson<T>(b) }) }
  /** Raw bytes, unpacked if they came packed (pack.ts). Not cached: the caller owns the buffer. */
  async bin(p: string, /** the first area's own file, not that of all areas joined */ own = false): Promise<ArrayBuffer> { if (!own && JOINED.has(p)) return joined(p, this.piece); const r = await this.get(p); const b = await r.arrayBuffer(); this.bytes += b.byteLength; return open(b) }
  /** One file by its real path, for join.ts. */
  private piece = <T = any>(p: string, kind: 'json' | 'bin'): Promise<T> => this.get(p).then(r => r.arrayBuffer()).then((b): Promise<any> => { this.bytes += b.byteLength; return kind === 'json' ? openJson<T>(b) : open(b) })
  heights() { return heights(this.piece) }
  /** Which blocks of buildings there are, and what must be known of all of them (build/blocks.ts). */
  town(): Promise<Town> { return this.once('town', () => readIndex(this.piece)) }
  crowds() { return crowds(this.piece) }
  sounds() { return sounds(this.piece) }
  image(p: string, flipY = false): Promise<ImageBitmap> { return this.once('i' + p, async () => { const b = await (await this.get(p)).blob(); this.bytes += b.size; return createImageBitmap(b, { imageOrientation: flipY ? 'flipY' : 'none', premultiplyAlpha: 'none', colorSpaceConversion: 'none' }) }) }
}
