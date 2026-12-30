// Which solids stand on the carriageway? Every wall and post of the map against every road that is not a footway.
//   node tests/ride-solids.ts [least metres into the road, 0.25] [file]     one JSON line with counts; the file gets every one of them
import { writeFileSync } from 'node:fs'
import { AREAS } from '../src/core/geo.ts'
import { loadWorld, tags, TAG0, where } from './ride-world.ts'
const least = +(process.argv[2] ?? 0.25), W = await loadWorld(), { roads: R, solids: S } = W, d = S.data, n = d.length / 10, seen = new Map<string, any>(), p: any = {}
for (const e of R.edges) { if (e.cls === 'foot' || e.len < 4) continue
  for (let s = 0.5; s < e.len; s += 0.5) { R.point(e.id, s, 0, p); const x = p.x, z = p.z, y = p.y, h = p.heading, q = S.query(x, z, e.w / 2 + 0.5), nx = Math.cos(h), nz = Math.sin(h)
    for (let k = 0; k < q.n; k++) { const o = q.idx[k] * 10; if (d[o + 7] < y + 0.3 || d[o + 6] > y + 1.6) continue
      // where it crosses the line across the road at this place
      const ax = d[o + 1] - x, az = d[o + 2] - z, bx = d[o + 3] - x, bz = d[o + 4] - z, a = ax * Math.sin(h) - az * Math.cos(h), b = bx * Math.sin(h) - bz * Math.cos(h), r = d[o + 5]; if (Math.min(a, b) > 0.25 + r || Math.max(a, b) < -0.25 - r) continue
      const t = Math.abs(b - a) < 1e-6 ? 0 : Math.max(0, Math.min(1, -a / (b - a))), side = (ax + (bx - ax) * t) * nx + (az + (bz - az) * t) * nz, into = e.w / 2 - Math.max(0, Math.abs(side) - r); if (into < least) continue
      const tag = tags[d[o + 8] - TAG0] ?? '?', key = `${tag} ${e.id} ${d[o] === 1 ? q.idx[k] : ''}`, was = seen.get(key); if (was && was.into >= into) { continue } seen.set(key, { by: tag, into: +into.toFixed(2), centre: +Math.max(0, Math.abs(side) - r).toFixed(2), w: e.w, e: e.id, road: e.name ?? '', cls: e.cls, x: +(x + side * nx).toFixed(1), y: +y.toFixed(1), z: +(z + side * nz).toFixed(1), at: where(x + side * nx, z + side * nz, h) }) } } }
const all = [...seen.values()].sort((a, b) => a.by < b.by ? -1 : 1), by: Record<string, Record<string, number>> = {}; for (const q of all) { const k = q.by.replace(/ .*(?=)/, (m: string) => /^(prop|plant|landmark)/.test(q.by) ? m : ''); (by[k] ??= {})[q.cls] = ((by[k] ??= {})[q.cls] ?? 0) + 1 }
if (process.argv[3]) writeFileSync(process.argv[3], '[\n' + all.map(q => JSON.stringify(q)).join(',\n') + '\n]\n'); void n
// by section of the map (areas.json): size, how many, and those that reach farthest into a road
/** The section a thing counts for. A road ends on the border, and what stands across its end may be measured some centimetres past it: then it counts for the section that road comes from. */
const off = (q: { x: number; z: number }, b: readonly number[]) => Math.max(b[0] - q.x, q.x - b[2], b[1] - q.z, q.z - b[3], 0), home = (q: { x: number; z: number }) => (AREAS.find(({ box: b }) => q.x >= b[0] && q.x < b[2] && q.z >= b[1] && q.z < b[3]) ?? AREAS.find(a => off(q, a.box) < 1))?.id
const areas = AREAS.map(({ id, box: b }) => { const own = all.filter(q => home(q) === id); return { id, km2: +((b[2] - b[0]) * (b[3] - b[1]) / 1e6).toFixed(1), n: own.length, worst: own.sort((p, q) => q.into - p.into).slice(0, 12).map(q => `${q.by}, ${q.into} m into ${q.road || q.cls} at ${q.at}`) } })
console.log(JSON.stringify({ least, all: all.length, by, areas }))
