// Builds the shaders of the people as text (WGSL) on the CPU alone, no browser, no device: finds mistakes in the node graph before a picture is taken, and shows what a flag costs.
//   node tests/people-wgsl.mjs [flags of ?cut= to compare with, e.g. wind,faces] [folder to write the shaders to]
import { registerHooks } from 'node:module'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import { fileURLToPath } from 'node:url'
const [cut = 'wind,faces', out = ''] = process.argv.slice(2)
registerHooks({ resolve: (s, c, next) => { if (/^\.\.?\//.test(s) && !/\.\w+$/.test(s) && c.parentURL) { const u = new URL(s + '.ts', c.parentURL); if (existsSync(fileURLToPath(u))) return next(u.href, c) } return next(s, c) } })
globalThis.self ??= globalThis
const pen = new Proxy({ measureText: () => ({ width: 20 }) }, { get: (o, k) => o[k] ?? (() => {}), set: () => true }); globalThis.document = { createElement: () => ({ width: 0, height: 0, getContext: () => pen }) }
const T = await import('three/webgpu'), { Env } = await import('../src/core/env.ts'), { read } = await import('../src/people/pack.ts'), { extra } = await import('../src/people/extra.ts'), { gear } = await import('../src/people/gear.ts'), { enliven } = await import('../src/people/life.ts'), { bend } = await import('../src/people/bend.ts'), { CrowdDraw } = await import('../src/people/render-next.ts')
const canvas = { width: 64, height: 64, style: {}, addEventListener() {}, removeEventListener() {}, getContext: () => null }, errs = []; for (const k of ['error', 'warn']) console[k] = (...a) => { errs.push(a.map(String).join(' ').slice(0, 300)) }
const get = { json: async p => JSON.parse(readFileSync('public/' + p, 'utf8')), bin: async p => { const b = gunzipSync(readFileSync('public/' + p)); return b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) }, image: async () => null }, { pack } = gear(enliven(bend(extra(await read(get, 'people')))))
function build(flags) {
  const r = new T.WebGPURenderer({ canvas, antialias: true }); r._initialized = true; r.backend.renderer = r; r.backend.hasFeature = () => false; r.backend.compatibilityMode = false; r._bindings = { getSharedBindGroup: g => g }
  const scene = new T.Scene(), sun = new T.DirectionalLight(0xffffff, 3), camera = new T.PerspectiveCamera(68, 1.6, 0.1, 7000), env = new Env(scene, sun); scene.add(sun, new T.HemisphereLight(0xffffff, 0x444444, 1))
  const d = new CrowdDraw({ scene, env, renderer: r, params: new URLSearchParams(flags ? 'cut=' + flags : ''), quality: {} }, pack, 'people', { wounds: true }), res = {}
  for (const [name, mesh] of [['near', d.kinds[0].draw], ['hurt', scene.getObjectByName('people-hurt')], ['far', d.far]]) { const b = r.backend.createNodeBuilder(mesh, r), lights = r.lighting.getNode(scene, camera); lights.setLights(scene.children.filter(o => o.isLight)); Object.assign(b, { scene, material: mesh.material, camera, lightsNode: lights, environmentNode: null, fogNode: null, clippingContext: null }); b.context.material = mesh.material; b.build(); res[name] = { v: b.vertexShader, f: b.fragmentShader } }
  return res
}
const a = build(''), b = build(cut), reads = s => (s.match(/textureLoad/g) ?? []).length, inter = s => Math.max(-1, ...[...s.slice(s.indexOf('fn main('), s.indexOf('->', s.indexOf('fn main('))).matchAll(/@location\( ?(\d+) ?\)/g)].map(m => +m[1])) + 1
for (const k in a) { console.log(`${k.padEnd(5)} vertex ${a[k].v.length} (${b[k].v.length} with cut=${cut}) letters, ${reads(a[k].v)} (${reads(b[k].v)}) reads; fragment ${a[k].f.length} (${b[k].f.length}), varyings ${inter(a[k].f)} (${inter(b[k].f)})`); if (out) for (const [n, r] of [['', a], ['cut-', b]]) { writeFileSync(`${out}/${n}${k}.vert.wgsl`, r[k].v); writeFileSync(`${out}/${n}${k}.frag.wgsl`, r[k].f) } }
console.log(errs.length ? [...new Set(errs)].slice(0, 12).join('\n') : 'no warnings')
