#!/usr/bin/env node
// Cuts the building lists of all areas into the files the game loads round the rider (blocks.ts): b_<i>_<j>.json, one for each square of 1024 m, and index.json with what must be known of the whole map.
// Before that it joins public/world/buildings/t_*.json into all.json, the full list that the bake, the tools and the tests read; the other areas come with an all.json of their own.
// It also writes the areas' own ground, 16 m apart, into world/around.bin, on which everything stands that is far away (core/terrain.ts).
// Run it as the last step of a bake of buildings, towers or ground:   node src/build/pack.mjs [--check]     --check writes nothing and ends with 1 if a file is not what it would write
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { gunzipSync, gzipSync } from 'node:zlib'
import { AREAS } from '../core/geo.ts'
import { inArea, roughen } from '../core/join.ts'
import { OWN_LOOKS } from '../core/citymap.ts'
import { blockAt, blockKey, boxOf, RIM } from './blocks.ts'
import { clean } from './plan.ts'
const root = new URL('../../public/', import.meta.url).pathname, check = process.argv.includes('--check'), json = f => JSON.parse(readFileSync(root + f, 'utf8')), wrong = []
const put = (f, txt) => { if (existsSync(root + f) && readFileSync(root + f, 'utf8') === txt) return; if (check) wrong.push(f); else writeFileSync(root + f, txt) }
const first = 'world/buildings/', tiles = readdirSync(root + first).filter(f => /^t_-?\d+_-?\d+\.json$/.test(f)).sort(); if (tiles.length) put(first + 'all.json', JSON.stringify(tiles.flatMap(f => json(first + f))))
// Every building at home in the block that holds the mean of its corners, as in the game (plan.ts, worker.ts).
const all = AREAS.flatMap(a => { const f = inArea(first + 'all.json', a.id); return existsSync(root + f) ? json(f).map(r => ({ r, area: a.id })) : [] }).filter(q => { q.p = clean(q.r.p).p; return q.p.length > 2 })
const homes = new Map(), grid = new Map()
all.forEach((q, n) => {
  const X = q.p.map(c => c[0]), Z = q.p.map(c => c[1]), mean = l => { let s = 0; for (const v of l) s += v / l.length; return s }; q.n = n; q.box = [Math.min(...X), Math.min(...Z), Math.max(...X), Math.max(...Z)]; q.b = blockKey(...blockAt(mean(X), mean(Z)))
  const k = q.area + ' ' + q.b, l = homes.get(k); if (l) l.push(q); else homes.set(k, [q])
  const [x0, z0, x1, z1] = q.box; for (let i = Math.floor(x0 / 64); i <= Math.floor(x1 / 64); i++) for (let j = Math.floor(z0 / 64); j <= Math.floor(z1 / 64); j++) { const g = i + '_' + j, l = grid.get(g); if (l) l.push(q); else grid.set(g, [q]) }
})
let files = 0, bytes = 0
for (const a of AREAS) {
  const dir = inArea(first, a.id), mine = all.filter(q => q.area === a.id), blocks = [], keep = new Set(); if (!mine.length) continue; if (!check) mkdirSync(root + dir, { recursive: true })
  for (const [k, l] of [...homes].sort((p, q) => p[0] < q[0] ? -1 : 1)) {
    const [area, b] = k.split(' '); if (area !== a.id) continue; const rim = new Set()
    for (const { box: [x0, z0, x1, z1] } of l) for (let i = Math.floor((x0 - RIM) / 64); i <= Math.floor((x1 + RIM) / 64); i++) for (let j = Math.floor((z0 - RIM) / 64); j <= Math.floor((z1 + RIM) / 64); j++) for (const q of grid.get(i + '_' + j) ?? []) if ((q.b !== b || q.area !== a.id) && q.box[0] < x1 + RIM && q.box[2] > x0 - RIM && q.box[1] < z1 + RIM && q.box[3] > z0 - RIM) rim.add(q)
    // In the order of the full list: where outlines overlap, the first one counts.
    const name = `b_${b}.json`, txt = JSON.stringify([...l, ...rim].sort((p, q) => p.n - q.n).map(q => rim.has(q) ? { ...q.r, rim: 1 } : q.r)); put(dir + name, txt); keep.add(name); files++; bytes += gzipSync(txt).length; blocks.push([...b.split('_').map(Number), l.length])
  }
  for (const f of readdirSync(root + dir)) if (/^b_.*\.json$/.test(f) && !keep.has(f)) check ? wrong.push(dir + f) : rmSync(root + dir + f)
  const T = inArea('world/towers.json', a.id), towers = new Set(existsSync(root + T) ? json(T).towers.map(t => t.id) : []), seen = new Set(), few = (r, ...k) => Object.fromEntries(k.flatMap(n => r[n] === undefined ? [] : [[n, r[n]]]))
  const special = mine.filter(({ r }) => r.lm || r.name || r.shop || r.boards).map(({ r }) => few(r, 'id', 'p', 'holes', 'y', 'dy', 'h', 'name', 'lm', 'shop', 'boards'))
  const looks = mine.filter(({ r }) => { if (r.lm || towers.has(r.id) || OWN_LOOKS.has(r.id)) return true; const k = r.style + r.col; return !seen.has(k) && !!seen.add(k) }).map(({ r }) => few(r, 'id', 'p', 'y', 'h', 'lv', 'use', 'style', 'seed', 'col', 'lm')), txt = JSON.stringify({ blocks, special, looks }); put(dir + 'index.json', txt); bytes += gzipSync(txt).length
  // The list of files of the area: size and hash, in the form of pipeline/bake_ground.py.
  const M = inArea('world/manifest.json', a.id); if (existsSync(root + M)) { const m = json(M), files = Object.fromEntries(Object.entries(m.files).filter(([f]) => !/^buildings\/(b_.*|index)\.json$/.test(f))); if (!check || !wrong.length) for (const f of [...keep, 'index.json']) { const b = readFileSync(root + dir + f); files['buildings/' + f] = [b.length, createHash('sha1').update(b).digest('hex').slice(0, 12)] } put(M, JSON.stringify({ ...m, files: Object.fromEntries(Object.entries(files).sort(([p], [q]) => p < q ? -1 : 1)) })) }
  console.log(`${a.id}: ${mine.length} buildings in ${blocks.length} blocks, ${special.length} with a name, a shop or a landmark; index ${(gzipSync(txt).length / 1e6).toFixed(2)} MB gzipped`)
}
{ // the rough ground of the whole map
  const bin = f => { const b = readFileSync(root + f), u = b[0] === 0x1f && b[1] === 0x8b ? gunzipSync(b) : b; return new Int16Array(u.buffer.slice(u.byteOffset, u.byteOffset + u.byteLength)) }, f = 'world/around.bin', around = { meta: json('world/around.json'), h: bin(f) }, was = around.h.slice()
  roughen(around, AREAS.flatMap(a => { const p = inArea('world/height.json', a.id); if (!existsSync(root + p)) return []; const meta = json(p); return [{ meta, h: bin(p.replace('height.json', meta.file ?? 'height.bin')) }] }))
  if (around.h.some((v, i) => v !== was[i])) { if (check) wrong.push(f); else writeFileSync(root + f, new Uint8Array(around.h.buffer)) }
}
console.log(`${all.length} buildings, ${files} files, ${(bytes / 1e6).toFixed(2)} MB gzipped with the indexes`); if (wrong.length) { console.error('not packed anew after the last bake:', wrong.slice(0, 8).join(' ')); process.exit(1) }
