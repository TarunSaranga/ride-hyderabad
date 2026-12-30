// How far each point of the picture has moved since the last one. The upscaling (upscale.ts) and the motion blur (blur.ts) read it.
// Nothing in the scene writes it: one pass works it out from the depth. The city stands still and only the camera moves; the rider and the nearest vehicles, people and animals move as boxes
// (motion.ts). Red and green: the way since the last picture, x to the right and y up, 2 = the whole picture, without the small shift of the camera that upscaling makes. Blue: one over the distance.
// Alpha: one over the distance it had from the last camera, below zero for what may move within itself (people, animals, vehicles): the upscaling keeps little of its past.
// Each of the boxes is drawn as one, so only the pixels it covers ask whether they lie in it, and there may be many.
// Not covered: legs and wheels move within their box, leaves and cloth in the wind stand still, and what is blended on top (glass, smoke) moves as what lies behind it.
import { BackSide, BoxGeometry, HalfFloatType, Mesh, NearestFilter, NoBlending, Node, NodeMaterial, NodeUpdateType, OrthographicCamera, QuadMesh, RenderTarget, RendererUtils, Scene, Vector2, Vector3, Vector4, Matrix3, type PerspectiveCamera } from 'three/webgpu'
import * as TSL from 'three/tsl'
import type { Ctx } from './types'
import { BOXES, Motion } from './motion.ts'
type N = any
const { Fn, If, abs, clamp, context, float, instanceIndex, int, ivec2, max, passTexture, positionGeometry, screenCoordinate, select, texture, uniform, uniformArray, varying, vec2, vec3, vec4 } = TSL as N
const quad = new QuadMesh(undefined as any); let state: any
interface Lens { matrixWorld: { elements: ArrayLike<number> }; projectionMatrix: { elements: ArrayLike<number> } }
/** 3 x 3 columns: turns (x, y, 1) of the picture, -1 to 1, into the way from the camera to what is one metre deep there, in the axes of the world. */
export function toWorld(c: Lens, out: number[] = []): number[] { const e = c.matrixWorld.elements, p = c.projectionMatrix.elements; for (let r = 0; r < 3; r++) { out[r] = e[r] / p[0]; out[3 + r] = e[4 + r] / p[5]; out[6 + r] = e[r] * p[8] / p[0] + e[4 + r] * p[9] / p[5] - e[8 + r] } return out }
/** The way back: x and y, divided by the third number, which is the depth. */
export function toPicture(c: Lens, out: number[] = []): number[] { const e = c.matrixWorld.elements, p = c.projectionMatrix.elements; for (let r = 0; r < 3; r++) { out[r * 3] = p[0] * e[r] + p[8] * e[8 + r]; out[r * 3 + 1] = p[5] * e[4 + r] + p[9] * e[8 + r]; out[r * 3 + 2] = -e[8 + r] } return out }
export class Velocity extends (Node as any) {
  static get type() { return 'Velocity' }
  readonly motion = new Motion(); /** false: nobody reads it in this picture, so it is not drawn */ wanted = true; /** the last picture says nothing about this one: another view, another place, or there was none */ cut = true; passes = 0
  /** what is read, and the one before it (only with `whole`) */ out: any; was: any; /** size of both in pixels */ readonly size = uniform(new Vector2(1, 1)); readonly wasSize = uniform(new Vector2(1, 1)); /** how far the camera is shifted in this picture, in pixels of the scene, y down */ readonly shift = uniform(new Vector2())
  /** drawn for every pixel of the scene, each with the way of the nearest of its neighbours, and the last one is kept; else for every second pixel */ readonly whole: boolean
  private r: any; private camera: PerspectiveCamera; private pass: any; private rt: RenderTarget[]; private mat: NodeMaterial | null = null; private shared: any = null; private lens = uniform(new Vector2(1, 1)); private near = uniform(new Vector2())
  private world = uniform(new Matrix3()); private back = uniform(new Matrix3()); private step = uniform(new Vector3()); private turn = uniform(new Matrix3()); private from = uniform(new Vector3()); /** toPicture of this camera */ private lie = uniform(new Matrix3()); private moving = uniform(0)
  private rider = [0, 1, 2].map(() => new Vector4()); private riderU = uniformArray(this.rider, 'vec4'); private box = Array.from({ length: BOXES * 3 }, () => new Vector4()); private boxU = uniformArray(this.box, 'vec4'); private boxes = new Mesh(new BoxGeometry(2, 1, 2).translate(0, 0.5, 0)) as Mesh & { count: number }; private stage = new Scene(); private eye = new OrthographicCamera()
  /** the camera of the last picture */ private old: { at: Vector3; m: number[] } | null = null; private sums: number[] = []
  constructor(r: any, camera: PerspectiveCamera, pass: any, whole: boolean) {
    super('vec4' as any); (this as any).updateBeforeType = NodeUpdateType.FRAME; this.r = r; this.camera = camera; this.pass = pass; this.whole = whole
    this.rt = (whole ? ['a', 'b'] : ['a']).map(n => { const t = new RenderTarget(1, 1, { depthBuffer: false, type: HalfFloatType, minFilter: NearestFilter, magFilter: NearestFilter, generateMipmaps: false }); t.texture.name = 'velocity ' + n; return t })
    this.out = passTexture(this, this.rt[0].texture); this.was = whole ? texture(this.rt[1].texture) : null; this.boxes.frustumCulled = false; this.stage.add(this.boxes)
  }
  /** One over the distance along the view, as in ao.ts. */
  private inverse(d: N): N { const near = this.near.x, far = this.near.y; return (this.r.reversedDepthBuffer ? d : float(1).sub(d)).mul(far.sub(near)).div(near.mul(far)).add(float(1).div(far)) }
  /** The motion of a pixel: of all that stands still and of the rider, or, with the number of a `box`, of what lies in it and nothing else. */
  private ways(box = false): N {
    const depth = this.pass.getTextureNode('depth'), i = int(instanceIndex).mul(3), [A, B, C] = box ? [0, 1, 2].map(k => varying(this.boxU.element(i.add(k)))) : []
    return Fn(() => {
      // The nearest of some pixels, so that thin things in front stay whole and an edge moves with what it belongs to: the four corners round the pixel, or the other one on the diagonal.
      const p = ivec2(screenCoordinate.xy).mul(this.whole ? 1 : 2).toVar(), top = ivec2(this.lens).sub(1).toVar(), at = (x: number, y: number) => this.inverse(depth.load(clamp(p.add(ivec2(x, y)), ivec2(0), top)).r).toVar(), own = at(0, 0), best = own.toVar(), off = vec2(0).toVar()
      // Not the next piece of the same road, though: one over the distance grows evenly along a plane, so what stands in front shows as a step. Taking the neighbour's way there made the upscaled road soft.
      const ring = this.whole ? [[-1, -1], [1, -1], [-1, 1], [1, 1]] : [[1, 1]], round = ring.map(([x, y]) => at(x, y)); ring.forEach(([x, y], i) => { const step = this.whole ? max(own.sub(round[3 - i]), 0).mul(2).add(own.mul(0.02)) : 0; If(round[i].greaterThan(best).and(round[i].sub(own).greaterThan(step)), () => { best.assign(round[i]); off.assign(vec2(x, y)) }) })
      const iz = max(best, 1e-5).toVar(), now = vec2(p).add(off).add(0.5).sub(this.shift).div(this.lens).mul(vec2(2, -2)).add(vec2(-1, 1)).toVar(), P = this.world.mul(vec3(now, 1)).div(iz).toVar()
      /** the same point at the time of the last picture, from the camera of now */ const old = P.toVar(), alive = float(1).toVar()
      /** inside the box? `lift` keeps the road under it out */ const inside = (A: N, B: N, h: N, d: N, lift: number) => abs(d.x.mul(B.x).add(d.z.mul(B.y))).lessThan(A.w).and(abs(d.z.mul(B.x).sub(d.x.mul(B.y))).lessThan(B.z)).and(h.greaterThan(lift)).and(h.lessThan(B.w))
      const RA = this.riderU.element(int(0)), RB = this.riderU.element(int(1)), RC = this.riderU.element(int(2)), r = P.sub(RA.xyz).toVar(), high = r.y.sub(r.x.mul(RC.x)).sub(r.z.mul(RC.y)).toVar(), rider = this.moving.greaterThan(0).and(inside(RA, RB, high, r, 0.05))
      if (box) { const d = P.sub(A.xyz).toVar(); inside(A, B, d.y, d, 0.12).not().or(rider).discard(); old.assign(P.sub(C.xyz)); alive.assign(-1) }
      else If(rider, () => { old.assign(this.turn.mul(r).add(this.from)); alive.assign(select(RC.z.greaterThan(0.5).or(high.lessThan(0.6)), -1, 1)) }) // on foot all of him, else his legs and the wheels
      const q = this.back.mul(old.add(this.step)).toVar(), z = max(q.z, 0.05).toVar(); return vec4(now.sub(q.xy.div(z)), iz, select(q.z.greaterThan(0.05), float(1).div(z), 1e-5).mul(alive))
    })()
  }
  /** A corner of a box in the picture, the box three pixels larger all round, because pixels beside it take its motion. The depth is only there to cut off what lies behind the camera. */
  private corner(): N {
    const i = int(instanceIndex).mul(3), A = this.boxU.element(i), B = this.boxU.element(i.add(1)), g = positionGeometry as N, more = max(this.lie.mul(A.xyz).z, 0).mul(float(6).div(this.lens.y)).add(0.05), l = g.z.mul(A.w.add(more)), w = g.x.mul(B.z.add(more))
    const q = this.lie.mul(A.xyz.add(vec3(l.mul(B.x).sub(w.mul(B.y)), g.y.mul(B.w.add(more)), l.mul(B.y).add(w.mul(B.x))))); return vec4(q.xy, q.z.mul(0.5), q.z)
  }
  setup(b: any) { this.shared ??= context(b.getSharedContext()); return this.out }
  /** Once a picture, before it is drawn and before the camera is shifted. */
  look(ctx: Ctx) {
    const M = this.motion, c = this.camera, p = ctx.player, S = this.sums; c.updateMatrixWorld(); const h = p.mode === 'free' ? null : ctx.ground.at(p.x, p.z, p.y + 0.8); M.update(c, p, ctx.movers, ctx.time, h && { gx: -h.nx / h.ny, gz: -h.nz / h.ny })
    const e = c.matrixWorld.elements, o = this.old, v = this.step.value as Vector3, m = toPicture(c, []); this.near.value.set(c.near, c.far); this.lie.value.fromArray(m); this.world.value.fromArray(toWorld(c, S))
    if (o) v.set(e[12] - o.at.x, e[13] - o.at.y, e[14] - o.at.z); else v.set(0, 0, 0); this.back.value.fromArray(o?.m ?? m)
    // Motion says it while time runs. While it stands still, as in the photo mode, only a leap counts: over 30 m, or turned by more than 25 degrees (third column of `m`: where the camera looks).
    this.cut = !o || M.cut || v.length() > 30 || m[2] * o.m[2] + m[5] * o.m[5] + m[8] * o.m[8] < 0.906; if (o) { o.at.set(e[12], e[13], e[14]); o.m = m } else this.old = { at: new Vector3(e[12], e[13], e[14]), m }
    this.moving.value = M.on ? 1 : 0; this.boxes.count = M.n; if (!M.on) return; this.turn.value.fromArray(M.turn); this.from.value.fromArray(M.from); this.rider.forEach((v, i) => v.fromArray(M.rider, i * 4)); for (let i = 0; i < M.n * 3; i++) this.box[i].fromArray(M.boxes, i * 4)
  }
  updateBefore(frame: any) {
    if (!this.shared || !this.wanted && this.mat) return // the first time it is drawn in any case, so that its shader is made behind the loading screen
    if (this.whole) { this.rt.reverse(); this.was.value = this.rt[1].texture; this.wasSize.value.set(this.rt[1].width, this.rt[1].height) }
    const r = frame.renderer, U = RendererUtils as any, s = this.pass.renderTarget, t = this.rt[0], w = this.whole ? s.width : (s.width + 1) >> 1, h = this.whole ? s.height : (s.height + 1) >> 1; if (t.width !== w || t.height !== h) t.setSize(w, h)
    this.out.value = t.texture; this.lens.value.set(s.width, s.height); this.size.value.set(w, h)
    const first = !this.mat, make = (box: boolean) => { const m = new NodeMaterial(); m.name = box ? 'velocity boxes' : 'velocity'; m.blending = NoBlending; m.depthTest = m.depthWrite = false; m.contextNode = this.shared; m.fragmentNode = this.ways(box); return m }
    if (first) { this.mat = make(false); const b = make(true); b.side = BackSide; b.vertexNode = this.corner(); this.boxes.material = b; this.boxes.count = Math.max(1, this.boxes.count) }
    state = U.resetRendererState(r, state); r.setRenderTarget(t); quad.material = this.mat!; quad.name = 'velocity'; quad.render(r); this.passes++; if (this.boxes.count) { r.autoClear = false; r.render(this.stage, this.eye); this.passes++ } U.restoreRendererState(r, state)
  }
  dispose() { for (const t of this.rt) t.dispose(); this.mat?.dispose(); (this.boxes.material as NodeMaterial).dispose(); this.boxes.geometry.dispose(); super.dispose() }
}
