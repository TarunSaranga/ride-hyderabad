// Shafts of sunlight: the dust and mist between the rider and what he sees glow where the sun gets to them, and stay dark behind a tower, a flyover or a tree.
// Every pixel of a picture a third the size walks along its line of sight and asks the sun's shadow maps (core/shadows.ts), which are drawn anyway, whether each point is lit.
// Two small passes (walk, smoothing) and one read in the film pass, four more at edges. Which quality has it: Preset.shafts. ?shafts=0 without, ?shafts=1 at any quality, ?shafts=debug shows them alone.
import { HalfFloatType, LinearFilter, NoBlending, Node, NodeMaterial, NodeUpdateType, QuadMesh, RenderTarget, RendererUtils, RGBAFormat, Vector2, Vector3, type PerspectiveCamera } from 'three/webgpu'
import * as TSL from 'three/tsl'
import type { Env } from '../core/env'
import type { Quality } from '../core/quality'
import type { CityShadow } from '../core/shadows'
import { smooth } from '../core/geo.ts'
import { dustPhase } from './phase.ts'
type N = any
// The typings of the shading language reject most vector maths, so the functions are taken untyped.
const { Fn, If, Loop, abs, clamp, context, dot, exp, float, floor, int, ivec2, length, max, min, passTexture, renderGroup, screenCoordinate, texture, uniform, vec2, vec3, vec4 } = TSL as N
/** How many screen pixels, across and down, one pixel of the small picture stands for; metres walked at most; metres after which a point counts a third. */
const SHRINK = 3, REACH = 420, FADE = 170, /** see `even` */ OPEN = 0.2
const quad = new QuadMesh(undefined as any), size = new Vector2(); let state: any
/**
 * How much the shafts show, 0..1.6: nothing without sun, at night or under full cloud; most when the sun is low, because then its light comes in between the houses and one looks towards it.
 * `alt` is the sun's height in degrees, `vis` how much of it gets past the clouds, `cloud` the cover, `mist` the haze of the day.
 */
export const strength = (alt: number, vis: number, cloud: number, mist: number) => smooth(-0.5, 3, alt) * (1 - 0.6 * smooth(20, 55, alt)) * vis * (1 - smooth(0.6, 0.95, cloud)) * (0.5 + 0.5 * smooth(0.05, 0.5, mist) + 0.6 * smooth(0.5, 1, mist))
export class Shafts extends (Node as any) {
  static get type() { return 'SunShafts' }
  /** share of the light that a metre of air sends on. guess: some ten times what the haze of far things has, by eye; at the true amount no shaft shows in clear air */ thick = uniform(0.007); /** 0 while there is nothing to see: then no pass runs */ amount = uniform(0).setGroup(renderGroup); /** `ease` in the engine: the game lowered its own quality */ off = false; passes = 0
  private eye = uniform(new Vector3()); private ahead = uniform(new Vector3()); private right = uniform(new Vector3()); private up = uniform(new Vector3()); private range = uniform(new Vector2()); private full = uniform(new Vector2()); private lens = uniform(new Vector2())
  private camera: PerspectiveCamera; private env: Env; private q: Quality; private shadow: CityShadow; private r: any; private debug: boolean; private forced: boolean; private depth: any; private scene: any; private rt: RenderTarget[]; private mats: NodeMaterial[] = []; private shared: any = null; private out: any
  constructor(r: any, camera: PerspectiveCamera, env: Env, q: Quality, shadow: CityShadow, how = '') {
    super('vec4' as any); (this as any).updateBeforeType = NodeUpdateType.FRAME; this.r = r; this.camera = camera; this.env = env; this.q = q; this.shadow = shadow; this.debug = how === 'debug'; this.forced = !!how
    this.rt = ['walk', 'smooth'].map(n => { const t = new RenderTarget(1, 1, { depthBuffer: false, format: RGBAFormat, type: HalfFloatType, minFilter: LinearFilter, magFilter: LinearFilter, generateMipmaps: false }); t.texture.name = 'shafts ' + n; return t }); this.out = passTexture(this, this.rt[1].texture)
  }
  /** The picture `c` of `pass` with the shafts in front of it. */
  over(pass: any, c: any): any {
    this.scene = pass; this.depth = pass.getTextureNode('depth')
    return Fn(() => {
      const col = vec3(c).toVar(), glow = float(0).toVar()
      If(this.amount.greaterThan(0), () => {
        const p = ivec2(screenCoordinate.xy).toVar(), at = vec2(p).add(0.5).div(SHRINK).toVar(), one = this.out.sample(at.div(this.lens)).level(0).toVar(), z = min(float(1).div(this.inverse(this.depth.load(p).r)), REACH).toVar(); glow.assign(one.x)
        // At the edge of a house the small picture mixes near and far: there the four nearest pixels count by how well their distance fits.
        If(abs(one.y.sub(z)).greaterThan(z.mul(0.05).add(0.3)), () => {
          const h = at.sub(0.5).toVar(), b = floor(h).toVar(), f = h.sub(b).toVar(), top = ivec2(this.lens).sub(1), sum = float(0).toVar(), n = float(0).toVar()
          for (const [x, y] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { const q = this.out.load(clamp(ivec2(b).add(ivec2(x, y)), ivec2(0), top)).toVar(), w = (x ? f.x : f.x.oneMinus()).mul(y ? f.y : f.y.oneMinus()).add(0.01).mul(this.like(q.y, z)).toVar(); sum.addAssign(q.x.mul(w)); n.addAssign(w) }
          glow.assign(sum.div(n))
        })
      })
      const light = this.env.u.sunColor.mul(glow).mul(this.amount); return this.debug ? light : col.add(light)
    })()
  }
  /** 1 where two distances are alike, near 0 where they are not. */
  private like(a: N, z: N): N { const e = a.sub(z).div(z.mul(0.08).add(0.4)).toVar(); return float(1).div(e.mul(e).mul(e.mul(e)).add(1)).add(1e-4) }
  /** One over the distance along the view, from the depth buffer. */
  private inverse(d: N): N { const near = this.range.x, far = this.range.y; return (this.r.reversedDepthBuffer ? d : float(1).sub(d)).mul(far.sub(near)).div(near.mul(far)).add(float(1).div(far)) }
  private walk(steps: number): N {
    const lit = this.shadow.open()
    return Fn(() => {
      const cell = ivec2(screenCoordinate.xy).toVar(), p = min(cell.mul(SHRINK).add(SHRINK >> 1), ivec2(this.full).sub(1)).toVar(), z = min(float(1).div(this.inverse(this.depth.load(p).r)), REACH).toVar()
      const n = vec2(p).add(0.5).div(this.full).mul(2).sub(1).toVar(), ray = this.ahead.add(this.right.mul(n.x)).sub(this.up.mul(n.y)).toVar(), long = length(ray).toVar(), way = z.mul(long).toVar(), dir = ray.div(long).toVar()
      // Sixteen starts in the order of a Bayer matrix; the smoothing takes the mean over exactly such a block of 4 x 4, so no noise is left to crawl.
      const x = cell.x.bitAnd(3).toVar(), y = cell.y.bitAnd(3).toVar(), m = x.bitXor(y).toVar(), start = float(m.bitAnd(1).mul(8).add(y.bitAnd(1).mul(4)).add(m.bitAnd(2)).add(y.shiftRight(int(1)))).add(0.5).div(16).toVar(), sum = float(0).toVar(), all = float(0).toVar()
      // Steps grow with the distance: near ones are seen large. Dust lies low, so high up the air sends on less.
      Loop({ start: int(0), end: int(steps), type: 'int', condition: '<' }, ({ i }: N) => {
        const a = float(i).add(start).div(steps).toVar(), t = way.mul(a).mul(a).toVar(), pos = this.eye.add(dir.mul(t)).toVar(), rise = max(pos.y.sub(this.eye.y), 0), w = a.mul(exp(t.div(-FADE).sub(rise.div(70)))).toVar()
        sum.addAssign(lit(pos).mul(w)); all.addAssign(w)
      })
      const much = way.mul(2 / steps).mul(this.thick).mul(min(dustPhase(dot(dir, this.env.u.lightDir)), 1)).toVar(); return vec4(sum.mul(much), z, all.mul(much), 1)
    })()
  }
  /**
   * Four filtered blocks of 2 x 2 pixels, each counted by how well its distance fits: together the sixteen starts of `walk`.
   * The haze of the open air is in the picture already (`Air.fog`, fitted to photos). So a line of sight that is in the sun all the way gets only `OPEN` of the light, one that crosses a shaft or two in the shade nearly all.
   */
  private even(): N {
    const src: N = texture(this.rt[0].texture)
    return Fn(() => {
      const at = screenCoordinate.xy.toVar(), z = src.load(ivec2(at)).y.toVar(), sum = vec2(0).toVar(), n = float(0).toVar()
      for (const y of [-1.5, 0.5]) for (const x of [-1.5, 0.5]) { const q = src.sample(at.add(vec2(x, y)).div(this.lens)).level(0).toVar(), w = this.like(q.y, z).toVar(); sum.addAssign(q.xz.mul(w)); n.addAssign(w) }
      const part = sum.x.div(max(sum.y, 1e-6)); return vec4(sum.x.div(n).mul(float(1).sub(part.mul(1 - OPEN))), z, 0, 1)
    })()
  }
  setup(b: any) { this.shared ??= context(b.getSharedContext()); return this.out }
  updateBefore(frame: any) {
    const e = this.env, on = !this.off && (this.forced || this.q.p.shafts); this.amount.value = on ? strength(Math.asin(e.sunDir.y) * 180 / Math.PI, e.sunVis, e.cloudNow, e.u.mist.value) : 0; if (this.amount.value < 0.01) this.amount.value = 0
    // The two shaders are made behind the loading screen, even at night: at the first sunrise they would stop the picture.
    if (!this.shared || !this.shadow.drawn || !this.amount.value && this.mats.length) { if (!this.mats.length) this.amount.value = 0; return }
    if (!this.mats.length) this.mats = [this.walk(this.q.level > 2 ? 20 : 12), this.even()].map((f, i) => { const m = new NodeMaterial(); m.name = 'shafts ' + (i ? 'smooth' : 'walk'); m.blending = NoBlending; m.depthTest = m.depthWrite = false; m.contextNode = this.shared; m.fragmentNode = f; return m })
    const r = frame.renderer, U = RendererUtils as any, c = this.camera, w = c.matrixWorld.elements, h = Math.tan(c.fov * Math.PI / 360) / c.zoom; size.set(this.scene.renderTarget.width, this.scene.renderTarget.height); this.full.value.copy(size); this.range.value.set(c.near, c.far)
    this.eye.value.setFromMatrixPosition(c.matrixWorld); this.right.value.set(w[0], w[1], w[2]).multiplyScalar(h * size.x / size.y); this.up.value.set(w[4], w[5], w[6]).multiplyScalar(h); this.ahead.value.set(-w[8], -w[9], -w[10])
    const a = Math.max(1, Math.ceil(size.x / SHRINK)), b = Math.max(1, Math.ceil(size.y / SHRINK)); this.lens.value.set(a, b); state = U.resetRendererState(r, state)
    this.mats.forEach((m, i) => { const t = this.rt[i]; if (t.width !== a || t.height !== b) t.setSize(a, b); r.setRenderTarget(t); quad.material = m; quad.name = m.name; quad.render(r); this.passes++ }); U.restoreRendererState(r, state)
  }
  dispose() { for (const t of this.rt) t.dispose(); for (const m of this.mats) m.dispose(); super.dispose() }
}
