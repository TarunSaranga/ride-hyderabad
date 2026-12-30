// The heights of the areas come and go with the rider: at 4 m apart they are the largest table of the map, 1 to 3 MB an area. What stays for good are the rough heights of the whole map, 16 m apart
// (world/around.bin, filled by src/build/pack.mjs): distant towers and ground stand on them, half of it within 3 cm. No three.js, no DOM: tests/core-terrain.test.ts asks it.
import type { Ground, Known } from './ground.ts'
import { AREAS, type Area } from './geo.ts'
import { heights, inArea, type Get } from './join.ts'
/** Metres from the border of an area at which its heights are fetched, and let go again: farther than anything looks that needs them exactly. For phones and for others. */
export const IN = [1700, 2100] as const, OUT = 900
/** Seconds the rider is ahead of himself: a file has this long, and the way from IN. */ const LEAD = 10
const gap = (b: readonly number[], x: number, z: number) => Math.hypot(Math.max(b[0] - x, 0, x - b[2]), Math.max(b[1] - z, 0, z - b[3]))
export class Terrain {
  private coming = new Map<number, Promise<void>>(); private here = new Set<number>(); private rest = new Map<number, { at: number; tries: number }>(); private whole = false; private asked = new Map<number, number>()
  private ground: Ground; private get: Get; private reach: number; private areas: readonly Area[]; private now: () => number
  constructor(ground: Ground, get: Get, small: boolean, areas: readonly Area[] = AREAS, now = () => performance.now()) { this.ground = ground; this.get = get; this.reach = IN[small ? 0 : 1]; this.areas = areas; this.now = now }
  /** The rough heights, and all of what lies near the start. */
  async start(x: number, z: number) {
    try {
      const [meta, h] = await Promise.all([this.get<Known>('world/around.json', 'json'), this.get<ArrayBuffer>('world/around.bin', 'bin')]); this.ground.setCoarse({ ...meta, h: new Int16Array(h) }, 4, this.areas.map(a => a.box)); this.ground.need = k => { this.asked.set(k, this.now()); void this.fetch(k) }
    } catch (e) { console.warn('[map] no rough heights, so all of them are loaded', String(e)); this.whole = true; const { meta, h } = await heights(this.get); this.ground.setHeights(meta, h); return }
    await this.arrive(x, z)
  }
  /** Before somebody is put down somewhere: the ground there and round it. */
  async arrive(x: number, z: number) { if (!this.whole) await Promise.all(this.areas.map((a, k) => gap(a.box, x, z) < this.reach && this.ground.missing.has(k) ? this.fetch(k, true) : null)) }
  private fetch(k: number, urgent = false): Promise<void> {
    const on = this.coming.get(k); if (on) return on; const r = this.rest.get(k); if (!this.ground.missing.has(k) || r && !urgent && r.at > this.now()) return Promise.resolve()
    const a = this.areas[k], p = inArea('world/height.json', a.id), f = (async () => {
      try { const meta = await this.get<Known & { file?: string }>(p, 'json'), h = new Int16Array(await this.get<ArrayBuffer>(p.replace('height.json', meta.file ?? 'height.bin'), 'bin')); if (h.length !== meta.nx * meta.nz) throw new Error(`${h.length} heights for ${meta.nx} x ${meta.nz}`); this.ground.give(k, meta, h, a.box); this.here.add(k); this.rest.delete(k) }
      catch (e) { const tries = (r?.tries ?? 0) + 1; this.rest.set(k, { at: this.now() + Math.min(60e3, 1000 << tries), tries }); console.warn('[map] heights of', a.id, 'did not come:', String(e)); if (tries === 3) this.ground.without(k) /* nobody waits for them any longer */ }
      finally { this.coming.delete(k) }
    })(); this.coming.set(k, f); return f
  }
  /** Now and then during the ride. */
  update(x: number, z: number, vx = 0, vz = 0) {
    if (this.whole) return; const X = x + vx * LEAD, Z = z + vz * LEAD, t = this.now()
    this.areas.forEach((a, k) => { const d = Math.min(gap(a.box, x, z), gap(a.box, X, Z)); if (this.here.has(k)) { if (d > this.reach + OUT && t - (this.asked.get(k) ?? -1e9) > 60e3) { this.here.delete(k); this.ground.drop(k) } } else if (d < this.reach) void this.fetch(k) })
  }
  stats() { return { areas: [...this.here].map(k => this.areas[k].id), mb: +(this.ground.bytes / 1e6).toFixed(1) } }
}
