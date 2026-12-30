// The rider and his machine are moved by one shader (Look.skin in src/bike/view.ts), but the third number of `look` means something else on each: on the machine the kind of part (KIND in kit.ts), on
// the rider how round he is there (people/bend.ts). From 30 km/h the spokes are sent far under the road, a haze takes their place; the rider's corners with the same number went with them, and he was
// drawn out into long stripes. Here the shaders are written as text, without a browser. Run: node --test tests/bike-rider.test.ts
import { registerHooks } from 'node:module'
import { test } from 'node:test'
import assert from 'node:assert/strict'
registerHooks({ resolve: (s, c, next) => next(/^\.\.?\//.test(s) && !/\.\w+$/.test(s) && c.parentURL?.includes('/src/') ? s + '.ts' : s, c) })
;(globalThis as any).self ??= globalThis
const T = await import('three/webgpu') as any, { Fn, uniform, uniformArray } = await import('three/tsl') as any, { Look } = await import('../src/bike/view.ts')
/** The vertex shader of something that `look.skin` moves. */
function shader(four: boolean): string {
  const canvas = { width: 64, height: 64, style: {}, addEventListener() {}, removeEventListener() {}, getContext: () => null }, r = new T.WebGPURenderer({ canvas }), scene = new T.Scene(), camera = new T.PerspectiveCamera(68, 1.6, 0.1, 7000)
  r._initialized = true; r.backend.renderer = r; r.backend.hasFeature = () => false; r.backend.compatibilityMode = false; r._bindings = { getSharedBindGroup: (g: any) => g }
  const look = Object.create(Look.prototype); Object.assign(look, { bones: uniformArray(Array.from({ length: 160 }, () => new T.Vector4()), 'vec4'), move: uniform(new T.Vector4()), air: uniform(new T.Vector4()) })
  const g = new T.BufferGeometry(); for (const [k, n] of [['position', 3], ['normal', 4], ['bone', 4], ['wgt', 4], ['look', 4]] as const) g.setAttribute(k, new T.BufferAttribute(new Float32Array(3 * n), n))
  const m = new T.MeshBasicNodeMaterial(); m.positionNode = Fn(() => look.skin(null, four))(); const b = r.backend.createNodeBuilder(new T.Mesh(g, m), r), lights = r.lighting.getNode(scene, camera)
  Object.assign(b, { scene, material: m, camera, lightsNode: lights, environmentNode: null, fogNode: null, clippingContext: null }); b.context.material = m; b.build(); return b.vertexShader
}
const sunk = /-\s*50\.0/
test('the spokes of the machine go under the road when they are a haze', () => assert.match(shader(false), sunk))
test('nothing of the rider does, however round he is there and however fast he rides', () => assert.doesNotMatch(shader(true), sunk))
