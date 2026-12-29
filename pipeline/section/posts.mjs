//     node pipeline/section/posts.mjs <folder with the tables of the area>
// Prints the bridge pillars of an area as the game puts them, [[x, z, radius], ...], so that nothing is planted or set into one.
import { readFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
const at = p => p.startsWith('/') ? p : new URL('../../' + p, import.meta.url), src = p => import(at('src/' + p).href), json = p => JSON.parse(readFileSync(at(p), 'utf8')), W = process.argv[2] + '/'
const { buildDecks } = await src('ground/deck.ts'), E = json(W + 'roads.json').edges, m = json(W + 'height.json'), raw = readFileSync(at(W + 'height.bin')), b = raw[0] === 0x1f && raw[1] === 0x8b ? gunzipSync(raw) : raw, h = new Int16Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length))
const base = (x, z) => h[Math.max(0, Math.min(m.nz - 1, Math.round((z - m.z0) / m.step))) * m.nx + Math.max(0, Math.min(m.nx - 1, Math.round((x - m.x0) / m.step)))] / 100
const under = E.filter(e => !e.bridge && !e.tunnel && !(e.layer > 0) && e.cls !== 'foot').map(e => ({ pts: e.pts, w: e.w, cls: e.cls, surf: e.surf ?? 1, oneway: e.oneway, flat: true, a: e.a, b: e.b }))
const { posts } = buildDecks(json(W + 'decks.json'), under, base), out = []
for (let i = 0; i < posts.length; i += 5) out.push([+posts[i].toFixed(2), +posts[i + 1].toFixed(2), +posts[i + 2].toFixed(2)])
console.log(JSON.stringify(out))
