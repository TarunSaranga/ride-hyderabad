#!/usr/bin/env node
// Bakes the light that houses leave to streets and walls into public/world/light, from the buildings, towers and heights in public/world: nothing has to be downloaded. Run it after every bake of ground or buildings.
//   node tools/bake-lightmap.mjs            every block (15 s)
//   node tools/bake-lightmap.mjs --check    writes nothing; fails if a file is missing or no longer fits the buildings
import { availableParallelism } from 'node:os'
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { isMainThread, parentPort, Worker, workerData } from 'node:worker_threads'
import { CityPlan } from '../src/core/citymap.ts'
import { heights, joined } from '../src/core/join.ts'
import { bake } from '../src/core/lightmap-bake.ts'
import { BLOCK, fileOf, hasBlock, pack } from '../src/core/lightmap-file.ts'
import { BOUNDS } from '../src/core/geo.ts'
const root = fileURLToPath(new URL('../public/', import.meta.url))
if (isMainThread) {
  const check = process.argv.includes('--check'), t0 = Date.now(), list = []; for (let j = Math.floor(BOUNDS.z0 / BLOCK); j * BLOCK < BOUNDS.z1; j++) for (let i = Math.floor(BOUNDS.x0 / BLOCK); i * BLOCK < BOUNDS.x1; i++) if (hasBlock(i, j)) list.push([i, j])
  const n = Math.min(availableParallelism(), 8), wrong = [], names = new Set(list.map(([i, j]) => fileOf(i, j).split('/').pop())), dir = root + 'world/light/'; mkdirSync(dir, { recursive: true })
  for (const f of readdirSync(dir)) if (!names.has(f)) { wrong.push(f); if (!check) rmSync(dir + f) }
  await Promise.all(Array.from({ length: n }, (_, k) => new Promise((done, fail) => { const w = new Worker(new URL(import.meta.url), { workerData: { list: list.filter((_, q) => q % n === k), check } }); w.on('message', f => wrong.push(f)); w.on('error', fail); w.on('exit', c => c ? fail(new Error('worker ended with ' + c)) : done()) })))
  console.log(`${list.length} blocks of baked light, ${((Date.now() - t0) / 1000).toFixed(0)} s`); if (check && wrong.length) { console.error(`${wrong.length} do not fit the buildings; run node tools/bake-lightmap.mjs:`, wrong.slice(0, 9).join(' ')); process.exit(1) }
} else {
  const get = async (p, kind) => { const b = readFileSync(root + p); return kind === 'json' ? JSON.parse(b.toString()) : b.buffer.slice(b.byteOffset, b.byteOffset + b.length) }
  const { meta, h } = await heights(get), plan = new CityPlan(await joined('world/buildings/all.json', get), (await joined('world/towers.json', get)).towers, null, { ...meta, h })
  for (const [i, j] of workerData.list) { const f = root + fileOf(i, j), b = pack(bake(plan, i, j)); if (!workerData.check) writeFileSync(f, b); else if (!existsSync(f) || !readFileSync(f).equals(b)) parentPort.postMessage(fileOf(i, j)) }
}
