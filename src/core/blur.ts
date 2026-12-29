// Motion blur: what goes by while the shutter is open is smeared along its way. On where Preset.blur says so and the player has not switched it off; ?blur=0 without, ?blur=1 at any quality.
// The scene is not drawn a second time and writes nothing extra. One pass at half size works out from the depth how far each point has moved in the picture (motion.ts knows what moved): the city stands
// still and only the camera moves; the rider and the nearest vehicles, people and animals move as boxes, so the machine you ride stays sharp while the road goes by. The film pass then reads the
// picture a few times along that way. Where the camera and all else stand still it reads it once, as without this.
// Not covered: legs and wheels move within their box, and something fast is smeared inside its outline, not beyond it.
import { HalfFloatType, NearestFilter, NoBlending, Node, NodeMaterial, NodeUpdateType, QuadMesh, RenderTarget, RendererUtils, Vector2, Vector3, Vector4, Matrix3, type PerspectiveCamera } from 'three/webgpu'
import * as TSL from 'three/tsl'
import type { Ctx } from './types'
import { prefs } from '../ui/prefs.ts'
import { BOXES, Motion } from './motion.ts'
type N = any
const { Break, Fn, If, Loop, abs, clamp, context, dot, float, fract, int, ivec2, length, max, min, passTexture, screenCoordinate, select, texture, uniform, uniformArray, vec2, vec3, vec4 } = TSL as N
const quad = new QuadMesh(undefined as any), size = new Vector2(); let state: any
/** Longest smear, as a share of the picture's height, and how many reads it is made of by quality level. guess: chosen by eye, not timed on a real graphics chip. */
const LONGEST = 0.04, TAPS = [6, 6, 8, 12]
export class Blur extends (Node as any) {
  static get type() { return 'MotionBlur' }
  readonly motion = new Motion(); passes = 0; /** ?blur=1: whatever the quality and the menu say */ private always: boolean
  private r: any; private camera: PerspectiveCamera; private taps: number; private pass: any; private depth: any; private rt: RenderTarget; private mat: NodeMaterial | null = null; private shared: any = null; private out: any
  private on = uniform(0); private lens = uniform(new Vector2()); /** size of a pixel at one metre, near, far */ private view = uniform(new Vector3()); private most = uniform(1); private share = uniform(0); private count = uniform(0, 'int')
  private now = uniform(new Matrix3()); private was = uniform(new Matrix3()); private step = uniform(new Vector3()); private turn = uniform(new Matrix3()); private from = uniform(new Vector3())
  private rider = [0, 1, 2].map(() => new Vector4()); private riderU = uniformArray(this.rider, 'vec4'); private box = Array.from({ length: BOXES * 3 }, () => new Vector4()); private boxU = uniformArray(this.box, 'vec4')
  constructor(r: any, camera: PerspectiveCamera, level: number, always = false) {
    super('vec4' as any); (this as any).updateBeforeType = NodeUpdateType.FRAME; this.r = r; this.camera = camera; this.taps = TAPS[level]; this.always = always
    this.rt = new RenderTarget(1, 1, { depthBuffer: false, type: HalfFloatType, minFilter: NearestFilter, magFilter: NearestFilter, generateMipmaps: false }); this.rt.texture.name = 'motion'; this.out = passTexture(this, this.rt.texture)
  }
  /** The picture `c` of `pass`, smeared. Its alpha is left alone: the contact shading keeps a number there (ao.ts). */
  over(pass: any, c: any): any {
    this.pass = pass; this.depth = pass.getTextureNode('depth')
    return Fn(() => {
      const here = c.toVar(), p = ivec2(screenCoordinate.xy).toVar()
      If(this.on.greaterThan(0), () => {
        const top = ivec2(this.half()).sub(1).toVar(), read = (q: N) => this.out.load(clamp(ivec2(q).shiftRight(ivec2(1)), ivec2(0), top)), m = read(p).xyz.toVar(), long = length(m.xy).toVar()
        If(long.greaterThan(0.75), () => {
          // Each pixel starts at its own place between two reads (interleaved gradient noise, Jimenez 2014), else few reads show as ghosts side by side.
          const at = vec2(p).add(0.5).toVar(), jump = fract(fract(dot(at, vec2(0.06711056, 0.00583715))).mul(52.9829189)).toVar(), sum = here.rgb.mul(0.5).toVar(), n = float(0.5).toVar()
          for (let i = 0; i < this.taps; i++) {
            const q = clamp(at.add(m.xy.mul(jump.add(i).div(this.taps).sub(0.5))), vec2(0.5), this.lens.sub(0.5)).toVar(), o = read(q).xyz.toVar()
            // What stands in front and moves less, above all the rider, must not be drawn out over the road behind him.
            const w = select(o.z.greaterThan(m.z.mul(1.05)), clamp(length(o.xy).div(long), 0, 1), 1).toVar(); sum.addAssign(c.sample(q.div(this.lens)).level(0).rgb.mul(w)); n.addAssign(w)
          }
          here.rgb.assign(sum.div(n))
        })
      })
      return here
    })()
  }
  private half(): N { return this.lens.add(1).div(2).floor() }
  /** One over the distance along the view, as in ao.ts. */
  private inverse(d: N): N { const near = this.view.y, far = this.view.z; return (this.r.reversedDepthBuffer ? d : float(1).sub(d)).mul(far.sub(near)).div(near.mul(far)).add(float(1).div(far)) }
  /** For each second pixel its way in pixels while the shutter is open, and one over its distance. */
  private ways(): N {
    return Fn(() => {
      // The nearer of two pixels on the diagonal, so that thin parts of the machine stay whole.
      const p = ivec2(screenCoordinate.xy).mul(2).toVar(), top = ivec2(this.lens).sub(1), at = (o: number) => this.depth.load(min(p.add(ivec2(o)), top)).r, a = at(0).toVar(), b = at(1).toVar(), first = this.r.reversedDepthBuffer ? a.greaterThanEqual(b) : a.lessThanEqual(b)
      const iz = max(this.inverse(select(first, a, b)), 1e-5).toVar(), mid = this.lens.mul(0.5), xy = vec2(p).add(select(first, 0.5, 1.5)).sub(mid).mul(this.view.x).toVar(), P = this.now.mul(vec3(xy.x, xy.y.negate(), -1)).div(iz).toVar()
      /** the same point at the time of the last picture, from the camera of now */ const old = P.toVar(), hit = float(0).toVar()
      /** inside the box? `lift` keeps the road under it out */ const inside = (A: N, B: N, h: N, d: N, lift: number) => abs(d.x.mul(B.x).add(d.z.mul(B.y))).lessThan(A.w).and(abs(d.z.mul(B.x).sub(d.x.mul(B.y))).lessThan(B.z)).and(h.greaterThan(lift)).and(h.lessThan(B.w))
      If(iz.greaterThan(1 / 90), () => {
        const A = this.riderU.element(int(0)), B = this.riderU.element(int(1)), C = this.riderU.element(int(2)), d = P.sub(A.xyz).toVar()
        If(inside(A, B, d.y.sub(d.x.mul(C.x)).sub(d.z.mul(C.y)), d, 0.05), () => { old.assign(this.turn.mul(d).add(this.from)); hit.assign(1) })
        If(hit.lessThan(0.5), () => {
          Loop({ start: int(0), end: this.count, type: 'int', condition: '<' }, ({ i }: N) => {
            const k = i.mul(3).toVar(), A = this.boxU.element(k).toVar(), B = this.boxU.element(k.add(1)).toVar(), d = P.sub(A.xyz).toVar()
            If(inside(A, B, d.y, d, 0.12), () => { old.assign(P.sub(this.boxU.element(k.add(2)).xyz)); Break() })
          })
        })
      })
      // In the axes of the last camera; the lens of now for both, or a slow zoom would smear as well.
      const q = old.add(this.step).mul(this.was).toVar(), z = q.z.negate().toVar(), go = xy.sub(vec2(q.x, q.y.negate()).div(max(z, 0.05))).div(this.view.x).mul(this.share).toVar(), l = length(go).toVar()
      return vec4(go.mul(min(1, this.most.div(max(l, 1e-4)))), iz, 1)
    })()
  }
  setup(b: any) { this.shared ??= context(b.getSharedContext()); return this.out }
  /** Once a frame, before the picture is drawn. */
  look(ctx: Ctx) {
    const M = this.motion, c = this.camera, p = ctx.player; c.updateMatrixWorld(); const h = p.mode === 'free' ? null : ctx.ground.at(p.x, p.z, p.y + 0.8); M.update(c, p, ctx.movers, ctx.time, h && { gx: -h.nx / h.ny, gz: -h.nz / h.ny }); const on = M.on && (this.always || prefs.blur && ctx.quality.p.blur); this.on.value = on ? 1 : 0; if (!on) return
    this.r.getDrawingBufferSize(size); this.lens.value.copy(size); this.view.value.set(2 * Math.tan(c.fov * Math.PI / 360) / c.zoom / size.y, c.near, c.far); this.most.value = LONGEST * size.y; this.share.value = M.share; this.count.value = M.n
    this.now.value.setFromMatrix4(c.matrixWorld); this.was.value.fromArray(M.was); this.step.value.fromArray(M.step); this.turn.value.fromArray(M.turn); this.from.value.fromArray(M.from)
    this.rider.forEach((v, i) => v.fromArray(M.rider, i * 4)); for (let i = 0; i < M.n * 3; i++) this.box[i].fromArray(M.boxes, i * 4)
  }
  updateBefore(frame: any) {
    if (!this.shared || !this.on.value && this.mat) return // the first time it runs in any case, so that its shader is made behind the loading screen
    const r = frame.renderer, U = RendererUtils as any; r.getDrawingBufferSize(size); this.lens.value.copy(size); const w = (size.x + 1) >> 1, h = (size.y + 1) >> 1; if (this.rt.width !== w || this.rt.height !== h) this.rt.setSize(w, h)
    if (!this.mat) { const m = this.mat = new NodeMaterial(); m.name = 'motion'; m.blending = NoBlending; m.depthTest = m.depthWrite = false; m.contextNode = this.shared; m.fragmentNode = this.ways() }
    state = U.resetRendererState(r, state); r.setRenderTarget(this.rt); quad.material = this.mat; quad.name = 'motion'; quad.render(r); this.passes++; U.restoreRendererState(r, state)
  }
  dispose() { this.rt.dispose(); this.mat?.dispose(); super.dispose() }
}
