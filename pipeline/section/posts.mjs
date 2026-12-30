//     node pipeline/section/posts.mjs <folder with the tables of the area>
// Prints the bridge pillars of an area as the game puts them, [[x, z, radius], ...], so that nothing is planted or set into one.
// The game joins the metro viaducts of all areas into whole lines before it places their piers (joinMetro), so the pieces of the other areas are read too, and only the piers near this area's own decks are printed.
import { existsSync, readFileSync } from 'node:fs'
import { basename } from 'node:path'
import { gunzipSync } from 'node:zlib'
const at = p => p.startsWith('/') ? p : new URL('../../' + p, import.meta.url), src = p => import(at('src/' + p).href), json = p => JSON.parse(readFileSync(at(p), 'utf8')), W = process.argv[2] + '/'
const { buildDecks } = await src('ground/deck.ts'), E = json(W + 'roads.json').edges, m = json(W + 'height.json'), raw = readFileSync(at(W + 'height.bin')), b = raw[0] === 0x1f && raw[1] === 0x8b ? gunzipSync(raw) : raw, h = new Int16Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length))
const base = (x, z) => h[Math.max(0, Math.min(m.nz - 1, Math.round((z - m.z0) / m.step))) * m.nx + Math.max(0, Math.min(m.nx - 1, Math.round((x - m.x0) / m.step)))] / 100
const under = E.filter(e => !e.bridge && !e.tunnel && !(e.layer > 0) && e.cls !== 'foot').map(e => ({ pts: e.pts, w: e.w, cls: e.cls, surf: e.surf ?? 1, oneway: e.oneway, flat: true, a: e.a, b: e.b }))
const { joinMetro } = await src('core/join.ts'), own = json(W + 'decks.json'), me = basename(process.argv[2]), list = json('src/core/areas.json').areas, has = own.some(d => d.kind === 'metro') && list.some(a => a.id === me)
const world = has ? joinMetro(list.flatMap(({ id }) => { if (id === me) return own; const f = `public/world/${id === 'hitec' ? '' : `areas/${id}/`}decks.json`; return existsSync(at(f)) ? json(f).filter(d => d.kind === 'metro') : [] })) : own
const flat = own.flatMap(d => d.pts), near = (x, z) => !has || flat.some((p, k) => { const q = flat[k + 1] ?? p, ex = q[0] - p[0], ez = q[2] - p[2], L = ex * ex + ez * ez; if (L > 250000) return Math.hypot(p[0] - x, p[2] - z) < 20; const t = L ? Math.max(0, Math.min(1, ((x - p[0]) * ex + (z - p[2]) * ez) / L)) : 0; return Math.hypot(p[0] + ex * t - x, p[2] + ez * t - z) < 20 })
const { posts } = buildDecks(world, under, base), out = []
for (let i = 0; i < posts.length; i += 5) if (near(posts[i], posts[i + 1])) out.push([+posts[i].toFixed(2), +posts[i + 1].toFixed(2), +posts[i + 2].toFixed(2)])
console.log(JSON.stringify(out))
