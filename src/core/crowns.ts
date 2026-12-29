// Trees for the small reflection cube of the city (mats.ts): what car paint, windows and glass fronts show of them. Each is one lump of 320 triangles with a frayed edge, coloured like
// the crowns of the trial map (reflect.ts); a real one has thousands of leaves that nobody could tell apart in a picture of 384 points. One draw for each of the six faces of the cube.
import { DynamicDrawUsage, IcosahedronGeometry, InstancedBufferAttribute, InstancedBufferGeometry, Mesh, type Material } from 'three/webgpu'
import * as TSL from 'three/tsl'
type N = any
const { attribute, cameraPosition, clamp, dot, float, mix, normalize, positionGeometry, positionWorld, sin, smoothstep, varying, vec3, vec4 } = TSL as N
/** Trees at most, and numbers for each: foot x y z, height; half width, tone 0 to 1. */ export const MOST = 200, EACH = 6
/** guess: a crown begins at a quarter of the height and is widest a little above its middle */ const LOW = 0.25
/** Fills `out` with the trees round a point, the nearest first; returns how many. */ export type Trees = (x: number, z: number, out: Float32Array, most: number) => number
export interface CrownLight { /** light from the sky on a surface facing `n` */ sky: (n: N) => N; sun: N; sunDir: N; night: N }

export class Crowns {
  mesh: Mesh; private g = new InstancedBufferGeometry(); private d = new Float32Array(MOST * EACH); private a = new InstancedBufferAttribute(new Float32Array(MOST * 4), 4); private b = new InstancedBufferAttribute(new Float32Array(MOST * 2), 2)
  constructor(mat: Material) {
    const s = new IcosahedronGeometry(1, 2); this.g.setAttribute('position', s.getAttribute('position')); this.g.setAttribute('normal', s.getAttribute('normal')); for (const q of [this.a, this.b]) q.setUsage(DynamicDrawUsage); this.g.setAttribute('crownA', this.a); this.g.setAttribute('crownB', this.b); this.g.instanceCount = 0
    const m = this.mesh = new Mesh(this.g, mat); m.name = 'crowns'; m.frustumCulled = false; m.matrixAutoUpdate = false; m.visible = false
  }
  fill(x: number, z: number, trees: Trees) {
    const n = trees(x, z, this.d, MOST), d = this.d, A = this.a.array, B = this.b.array; for (let i = 0; i < n; i++) { const o = i * EACH; for (let k = 0; k < 4; k++) A[i * 4 + k] = d[o + k]; B[i * 2] = d[o + 4]; B[i * 2 + 1] = d[o + 5] }
    this.a.needsUpdate = this.b.needsUpdate = true; this.g.instanceCount = n; this.mesh.visible = n > 0
  }
}
/** Lumps about 3 / k metres wide, -1 to 1. */
const lumps = (p: N, k: number): N => sin(p.x.mul(k).add(sin(p.z.mul(k * 0.8).add(1.3)).mul(1.7))).mul(sin(p.y.mul(k * 1.2).add(sin(p.x.mul(k * 0.7)).mul(1.9)))).mul(sin(p.z.mul(k).add(sin(p.y.mul(k * 0.9)).mul(1.6))))
/** Place of a corner in the world: an egg on its trunk, with boughs that stand out. */
export const crownAt = (): N => {
  const a = attribute('crownA', 'vec4'), b = attribute('crownB', 'vec2'), p = positionGeometry, bough = lumps(p.add(a.xyz.mul(0.37)), 3.1).mul(0.34).add(0.94)
  return a.xyz.add(vec3(0, a.w.mul((1 + LOW) / 2), 0)).add(p.mul(vec3(b.x, a.w.mul((1 - LOW) / 2), b.x)).mul(bough))
}
/** Colour, and one over the distance; `cut` is given the condition under which there is only air. */
export function crown(l: CrownLight, cut: (air: N) => void): N {
  const b = varying(attribute('crownB', 'vec2')), n = normalize(varying(positionGeometry)).toVar(), v = positionWorld.sub(cameraPosition).toVar(), far = v.length().toVar(), big = lumps(positionWorld, 1.7).toVar(), small = lumps(positionWorld, 5.3).toVar(), fine = lumps(positionWorld, 13), rim = dot(n, v).negate().div(far).toVar()
  cut(rim.lessThan(big.mul(0.3).add(small.mul(0.36)).add(0.15)))
  // Gaps between the boughs are nearly black, tips catch the light.
  const deep = smoothstep(-0.5, 0.5, big.mul(0.5).add(small.mul(0.5)).add(fine.mul(0.35))), leaf = mix(vec3(0.034, 0.05, 0.016), vec3(0.1, 0.13, 0.042), clamp(b.y.mul(0.35).add(deep.mul(0.6)), 0, 1)).mul(deep.mul(0.75).add(0.35)), up = n.y.mul(0.5).add(0.5)
  const light = l.sky(vec3(0, 1, 0)).mul(up.mul(0.7).add(0.15)).add(l.sun.mul(smoothstep(-0.2, 1, dot(n, l.sunDir))).mul(0.22))
  return vec4(leaf.mul(light).add(vec3(1, 0.72, 0.42).mul(l.night).mul(0.004)), float(1).div(far))
}
