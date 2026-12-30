// Temporal upscaling: the scene is drawn with fewer pixels than the screen shows, two thirds of them each way, and one sample a pixel instead of four. The camera is shifted by a part of a pixel in every
// picture, so that each one sees other points of the city, and this pass puts the last pictures together to a full one: finer than the drawn picture and with smooth edges.
// On for computers (Quality.up); ?up=0 without, ?up=1 anywhere, ?up=0.5 with another share of the pixels. Phones, tablets and the lighter pictures of rescue.ts are drawn as before: there it was not tried, and it needs memory.
//
// Where the last picture has a point is what velocity.ts says. What it says there may be wrong or gone (something stood in front, a leg moved, a lamp went out), so the old colour counts only as far as it
// lies within what the nine drawn pixels round it show now, and not at all where another thing stood. The alpha of the kept picture holds how much has gone into each pixel, so a place just uncovered takes
// the new picture at once and a place long seen changes little.
// After: Karis, High Quality Temporal Supersampling (2014); AMD, FidelityFX Super Resolution 2 (the weights by Lanczos); Jimenez, Filmic SMAA (2016; reading the kept picture sharply in five reads).
import { HalfFloatType, LinearFilter, Matrix4, NoBlending, Node, NodeMaterial, NodeUpdateType, QuadMesh, RenderTarget, RendererUtils, Vector2, type PerspectiveCamera } from 'three/webgpu'
import * as TSL from 'three/tsl'
import { grain } from './dither.ts'
import { PASSING, SWAYS, WAVES } from './fleeting.ts'
import type { Velocity } from './velocity.ts'
type N = any
const { Fn, If, clamp, context, dot, exp, float, floor, ivec2, length, max, min, mix, passTexture, safeHalfFloat, screenCoordinate, select, smoothstep, sqrt, texture, uniform, vec2, vec3, vec4 } = TSL as N
const quad = new QuadMesh(undefined as any), size = new Vector2(), move = new Matrix4(); let state: any
/** Drawn pixels to one of the finished picture, each way: at full quality, and at least. guess: the first is what others call "quality"; below the second too little is known of each pixel. */
export const SHARE = 2 / 3, LEAST = 0.5
/** How much may be kept of the past, in weights of drawn pixels (a picture brings about 0.44 to each at two thirds): where nothing moves, and where the picture goes by. More is smoother, less is sharper in motion and forgets faster. SHARP: how sharply the past is read, 0.5 is Catmull and Rom. CRISP: how much of what `crisp` may do it does, in the same two cases. All fitted to recorded frames against a picture drawn with 72 samples a pixel, on 29 December. */
const KEEP = [24, 4], SHARP = 0.6, CRISP = [0, 0.5]
/**
 * Pixels of the canvas to a CSS pixel, and the share of them that is drawn. `ratio`: what the quality asks for now, `most`: what it would at its best, `screen`: what the screen has. The canvas keeps its size while
 * the quality gives way and only fewer pixels are drawn, until that is too few. It never has more than the screen, because smooth edges no longer need that.
 */
export function sizes(ratio: number, most: number, screen: number, share = SHARE): { out: number; share: number } {
  const full = Math.min(Math.max(ratio, most), Math.max(1, screen || 1)), drawn = Math.min(full, ratio * share), out = Math.min(full, drawn / Math.min(LEAST, share)); return { out, share: drawn / out }
}
/** Pictures until the shifts repeat: more of them the fewer pixels are drawn, so that every pixel of the screen is met. */
export const rounds = (share: number) => Math.max(8, Math.min(32, Math.ceil(8 / share ** 2 - 1e-6)))
const halton = (i: number, b: number) => { let f = 1, r = 0; for (; i > 0; i = Math.floor(i / b)) { f /= b; r += f * (i % b) } return r }
/** The shift of picture `i` in drawn pixels, -0.5 to 0.5: spread evenly over the pixel whatever the number of pictures. */
export const shake = (i: number, n: number): [number, number] => { const k = (i % n) + 1; return [halton(k, 2) - 0.5, halton(k, 3) - 0.5] }
export class Upscale extends (Node as any) {
  static get type() { return 'Upscale' }
  passes = 0; /** for looking at it: no past, so only what one picture knows */ alone = false; private n = 0; private r: any; private camera: PerspectiveCamera; private velocity: Velocity; private exposure: N; private wind: N; private rain: N; private shaken = false
  private pass: any; private light: { rt: RenderTarget; mat: NodeMaterial; node: N } | null = null; private input: any; private rt: RenderTarget[]; private past: any; private out: any; private mat: NodeMaterial | null = null; private shared: any = null
  /** sizes in pixels: finished picture, scene, kept picture */ private size = uniform(new Vector2(1, 1)); private lens = uniform(new Vector2(1, 1)); private pastSize = uniform(new Vector2(1, 1)); private known = uniform(0); /** way of a leaf and of a wave in one picture if they were one metre away, pixels */ private sway = uniform(0); private flow = uniform(0)
  constructor(r: any, camera: PerspectiveCamera, velocity: Velocity, exposure: N, wind: N, rain: N) {
    super('vec4' as any); (this as any).updateBeforeType = NodeUpdateType.FRAME; this.r = r; this.camera = camera; this.velocity = velocity; this.exposure = exposure; this.wind = wind; this.rain = rain
    this.rt = ['a', 'b'].map(n => this.target('upscale ' + n)); this.past = texture(this.rt[1].texture); this.out = passTexture(this, this.rt[0].texture)
  }
  private target(name: string) { const t = new RenderTarget(1, 1, { depthBuffer: false, type: HalfFloatType, minFilter: LinearFilter, magFilter: LinearFilter, generateMipmaps: false }); t.texture.name = name; return t }
  /** The finished picture of `pass` as a texture. `lit`: its colour with the contact shading over it, worked out once for every drawn pixel. */
  over(pass: any, lit: any = null): any {
    this.pass = pass; this.input = pass.getTextureNode('output')
    if (lit) { const rt = this.target('upscale lit'), mat = new NodeMaterial(); mat.name = 'upscale lit'; mat.blending = NoBlending; mat.depthTest = mat.depthWrite = false; mat.fragmentNode = vec4(lit, clamp(this.input.a, 0, 1)); this.light = { rt, mat, node: texture(rt.texture) } }
    return this.out
  }
  /** Bright light is pressed into 0..1 before it is mixed, or one glint would outweigh every other picture; and back. */
  private press(c: N): N { const v = c.mul(this.exposure).toVar(); return v.div(max(v.r, max(v.g, v.b)).add(1)) }
  private loose(c: N): N { return c.div(max(float(1).sub(max(c.r, max(c.g, c.b))), 1 / 4096)).div(this.exposure) }
  private mixed(): N {
    const V = this.velocity, src = this.light?.node ?? this.input, luma = (c: N): N => vec3(dot(c, vec3(0.25, 0.5, 0.25)), c.r.sub(c.b).mul(0.5), dot(c, vec3(-0.25, 0.5, -0.25))), rgb = (c: N): N => { const t = c.x.sub(c.z); return vec3(t.add(c.y), c.x.add(c.z), t.sub(c.y)) }
    return Fn(() => {
      // Pixel m of the scene shows what lies at m + 0.5 - shift. `mid` is the one nearest to this pixel of the finished picture.
      const at = vec2(screenCoordinate.xy).div(this.size).toVar(), q = at.mul(this.lens).toVar(), mid = floor(q.add(V.shift)).toVar(), top = this.lens.sub(1).toVar(), move = V.out.load(ivec2(clamp(mid, vec2(0), top))).toVar(), from = at.sub(move.xy.mul(vec2(0.5, -0.5))).toVar(), way = length(at.sub(from).mul(this.size)).toVar(), go = smoothstep(0.1, 1.5, way).toVar(), alive = move.w.lessThan(0)
      // Was it seen in the last picture? Not if all that stood there was nearer than this point was: then something has just moved away from in front of it. Not asked where nothing moves: behind the slats of a fence the answer would be another one in every picture, and they would flicker.
      const seat = floor(from.mul(V.wasSize)).toVar(), there = (x: number, y: number) => V.was.load(ivec2(clamp(seat.add(vec2(x, y)), vec2(0), V.wasSize.sub(1)))).z
      const least = min(min(there(-1, -1), there(1, -1)), min(there(-1, 1), there(1, 1))), slack = float(2).div(this.lens.y), seen = from.x.greaterThan(0).and(from.x.lessThan(1)).and(from.y.greaterThan(0)).and(from.y.lessThan(1)).and(way.lessThan(0.2).or(least.lessThan(move.w.abs().mul(1.06).add(slack)))).and(this.known.greaterThan(0)).toVar()
      // The nine drawn pixels round it, weighted by how near they lie; what they show is also the range in which the old colour is believed. A place not seen before is filled more softly, and so is one that goes by.
      // Those with a raindrop in them (fleeting.ts) do not count, and where there is nothing else the past stays as it is, but is trusted less in every picture.
      const k = select(seen, mix(min(this.size.x.div(this.lens.x), 1.99), 1, go), 1).toVar(), sum = vec3(0).toVar(), here = float(0).toVar(), one = vec3(0).toVar(), two = vec3(0).toVar(), low = vec3(9).toVar(), high = vec3(-9).toVar(), some = float(0).toVar(), raw = vec3(0).toVar(), stir = float(0).toVar()
      for (let y = -1; y <= 1; y++) for (let x = -1; x <= 1; x++) {
        const m = mid.add(vec2(x, y)).toVar(), v = safeHalfFloat(src.load(ivec2(clamp(m, vec2(0), top)))).toVar(), clean = v.a.greaterThan(PASSING).toVar(), c = luma(this.press(v.rgb)).toVar(), d = q.sub(m.add(0.5).sub(V.shift)).mul(k).toVar(), l = dot(d, d).toVar(), t = max(l.mul(-0.25).add(1), 0).toVar(), w = l.oneMinus().mul(t).mul(t).mul(t).toVar(); if (!x && !y) raw.assign(c)
        If(clean, () => { sum.addAssign(c.mul(w)); here.addAssign(w); one.addAssign(c); two.addAssign(c.mul(c)); low.assign(min(low, c)); high.assign(max(high, c)); some.addAssign(1); stir.assign(max(stir, select(v.a.lessThan((SWAYS + WAVES) / 2), this.flow, select(v.a.lessThan((SWAYS + 1) / 2), this.sway, 0)))) })
      }
      const got = some.greaterThan(0), mean = select(got, one.div(max(some, 1)), raw).toVar(), now = select(here.greaterThan(1e-3), clamp(sum.div(max(here, 1e-3)), low, high), mean).toVar()
      // The old colour, read with a filter that keeps it sharp (cubic, five reads instead of sixteen, a little sharper than Catmull and Rom's): a plain read would blur it more in every picture of a ride.
      const s = this.pastSize, a = from.mul(s).toVar(), b = floor(a.sub(0.5)).add(0.5).toVar(), f = a.sub(b).toVar(), K = SHARP, w0 = f.mul(f.mul(f.mul(-K).add(2 * K)).sub(K)).toVar(), w1 = f.mul(f).mul(f.mul(2 - K).add(K - 3)).add(1).toVar(), w2 = f.mul(f.mul(f.mul(K - 2).add(3 - 2 * K)).add(K)).toVar(), w3 = f.mul(f).mul(f.sub(1)).mul(K).toVar()
      const w12 = w1.add(w2).toVar(), t0 = b.sub(1).div(s).toVar(), t3 = b.add(2).div(s).toVar(), t12 = b.add(w2.div(w12)).div(s).toVar(), read = (x: N, y: N): N => this.past.sample(vec2(x, y)).level(0), centre = read(t12.x, t12.y).toVar(), wc = w12.x.mul(w12.y).toVar()
      const old = this.press(centre.rgb).mul(wc).toVar(), osum = wc.toVar(); for (const [x, y, w] of [[t12.x, t0.y, w12.x.mul(w0.y)], [t0.x, t12.y, w0.x.mul(w12.y)], [t3.x, t12.y, w3.x.mul(w12.y)], [t12.x, t3.y, w12.x.mul(w3.y)]]) { old.addAssign(this.press(read(x, y).rgb).mul(w)); osum.addAssign(w) }
      const was = luma(max(old.div(osum), 0)).toVar()
      // Pulled into that range along the line to its middle; the range is narrower where the picture goes by. Where nothing moves only a fifth of the way: a wire thinner than a drawn pixel is missing in most pictures, and would blink. Not for people and vehicles, and not where one has just been: little of the past is kept there, which tells the place.
      // Leaves near the camera sway, and waves run, by more than a pixel from one picture to the next. How far each has gone nobody says, so the past there is worth little.
      const swing = stir.mul(move.z).toVar(), calm = select(alive, 0, go.oneMinus()).mul(smoothstep(0.1, 0.6, swing).oneMinus()).toVar()
      const dev = sqrt(max(two.div(max(some, 1)).sub(mean.mul(mean)), 0)).toVar(), lo = mix(mean.sub(dev), low, calm).toVar(), hi = mix(mean.add(dev), high, calm).toVar(), middle = lo.add(hi).mul(0.5).toVar(), wide = hi.sub(lo).mul(0.5).add(1e-4).toVar(), away = was.sub(middle).toVar(), far = max(max(away.x.abs().div(wide.x), away.y.abs().div(wide.y)), away.z.abs().div(wide.z)).toVar()
      const kept = select(seen, centre.a, 0).toVar(); was.assign(select(seen, mix(middle.add(away.div(max(far, 1))), was, select(got, calm.mul(smoothstep(KEEP[1], KEEP[1] * 2, kept)).mul(0.8), 1)), now))
      // Old and new by their weights. Those of the new pixels may be negative, as in every sharp filter, so a sum of next to nothing says nothing, and none leaves the range of what it is made from.
      const all = select(got, kept.add(here), kept.mul(0.9)).toVar(), done = select(all.greaterThan(0.3), clamp(was.mul(kept).add(sum).div(max(all, 0.3)), min(low, was), max(high, was)), now)
      return vec4(max(this.loose(clamp(rgb(done), 0, 1)), 0), clamp(all, 0.02, mix(KEEP[1], KEEP[0], calm).mul(mix(1, 0.3, smoothstep(0.5, 3, swing)))))
    })()
  }
  /** The finished picture with its fine lines brought out again, which the mixing has softened: each pixel is moved away from its four neighbours, but never past the darkest or lightest of them (after AMD's RCAS). For where it is shown, not for keeping. */
  crisp(): any {
    return Fn(() => {
      const p = ivec2(screenCoordinate.xy).toVar(), top = ivec2(this.size).sub(1).toVar(), load = (x: number, y: number): N => this.out.load(clamp(p.add(ivec2(x, y)), ivec2(0), top)), read = (x: number, y: number): N => this.press(load(x, y).rgb).toVar(), own = load(0, 0).toVar(), c = this.press(own.rgb), n = [read(-1, 0), read(1, 0), read(0, -1), read(0, 1)]
      const low = min(min(n[0], n[1]), min(n[2], n[3])).toVar(), high = max(max(n[0], n[1]), max(n[2], n[3])).toVar(), room = max(min(low, c).div(high.mul(4).add(1e-4)).negate(), max(high, c).oneMinus().div(low.mul(4).sub(4.0001))).toVar()
      const w = clamp(max(room.x, max(room.y, room.z)), -0.1875, 0).mul(mix(CRISP[1], CRISP[0], smoothstep(KEEP[1], KEEP[1] * 3, own.a))).toVar(); return vec4(this.loose(clamp(n[0].add(n[1]).add(n[2]).add(n[3]).mul(w).add(c).div(w.mul(4).add(1)), 0, 1)), 1)
    })()
  }
  /** What only this picture shows (rain, splashes) laid over the finished one, `c`: fleeting.ts. */
  passing(c: any): any {
    const src = this.light?.node ?? this.input
    return Fn(() => { const v = src.sample(vec2(screenCoordinate.xy).div(this.size).add(this.velocity.shift.div(this.lens))).level(0).toVar(); return mix(c.rgb, v.rgb, smoothstep(0.74, 0.5, v.a)) })()
  }
  /** What the finished picture is made from is brought up to date before it. */
  setup(b: any) { this.shared ??= context(b.getSharedContext()); this.input.build(b); this.velocity.out.build(b); return this.out }
  /** The camera is shifted for the picture that is drawn next, and put back after it. Everything else asks the camera while it stands straight. */
  shift() {
    const s = this.pass.renderTarget, c = this.camera; this.r.getDrawingBufferSize(size); const [x, y] = shake(this.n, rounds(s.width / size.x)); this.velocity.shift.value.set(x, y); grain.value = 5.588238 * (this.n++ % 64)
    c.projectionMatrix.premultiply(move.makeTranslation(2 * x / s.width, -2 * y / s.height, 0)); c.projectionMatrixInverse.copy(c.projectionMatrix).invert(); this.shaken = true
  }
  /** Worked out anew and not copied back: three.js turns the depth of a camera round when it first draws with it, and a copy from before would undo that. */
  back() { if (this.shaken) { this.shaken = false; this.camera.updateProjectionMatrix() } }
  updateBefore(frame: any) {
    if (!this.shared) return; const r = frame.renderer, U = RendererUtils as any, s = this.pass.renderTarget; r.getDrawingBufferSize(size); this.rt.reverse(); const [t, old] = this.rt
    const one = this.camera.projectionMatrix.elements[5] * size.y / 2 / 60 /* 1 m/s */; this.flow.value = one * 8 /* guess: waves run at 0.5 to 2.4 m/s (water/index.ts), and what they mirror runs over them several times as fast */; this.sway.value = one * 0.1 * (this.wind.value as Vector2).length() * (1 + 0.9 * this.rain.value) // a branch and its leaves go about 0.1 m/s for each m/s of wind (`blow` in veg/material.ts)
    this.past.value = old.texture; this.pastSize.value.set(old.width, old.height); if (t.width !== size.x || t.height !== size.y) t.setSize(size.x, size.y); this.out.value = t.texture; this.size.value.copy(size); this.lens.value.set(s.width, s.height); this.known.value = this.velocity.cut || this.alone ? 0 : 1
    if (!this.mat) { const m = this.mat = new NodeMaterial(); m.name = 'upscale'; m.blending = NoBlending; m.depthTest = m.depthWrite = false; m.contextNode = this.shared; m.fragmentNode = this.mixed(); if (this.light) this.light.mat.contextNode = this.shared }
    state = U.resetRendererState(r, state)
    if (this.light) { const l = this.light; if (l.rt.width !== s.width || l.rt.height !== s.height) l.rt.setSize(s.width, s.height); r.setRenderTarget(l.rt); quad.material = l.mat; quad.name = l.mat.name; quad.render(r); this.passes++ }
    r.setRenderTarget(t); quad.material = this.mat; quad.name = 'upscale'; quad.render(r); this.passes++; U.restoreRendererState(r, state)
  }
  /**
   * Fewer drawn pixels would also take coarser copies of every texture (mip levels), and what is not in the drawn picture cannot be put together again. So the scene's shaders read them as finely as a full picture would.
   * For every read of the plain kind; those that name their level or slope themselves stay as they are.
   */
  fine(scene: object, share: number) {
    const bias = Math.log2(share) - 0.75, B = this.r.backend, make = B.createNodeBuilder.bind(B)
    B.createNodeBuilder = (...a: any[]) => {
      const b = make(...a), plain = b.generateTexture.bind(b), named = b.getMethod.bind(b), format = b.format.bind(b), less = share.toFixed(3), mips = (t: any) => !t.isDepthTexture && (t.generateMipmaps || t.mipmaps?.length > 1) && !b.isUnfilterable?.(t)
      // The next `format` after the name of a slope is the call itself (MathNode.generate).
      let slope = false; b.getMethod = (m: string, ...rest: any[]) => { slope = b.scene === scene && /^(dFdx|dFdy|fwidth)$/.test(m); return named(m, ...rest) }; b.format = (s: string, ...rest: any[]) => { const f = slope ? `( ${less} * ${s} )` : s; slope = false; return format(f, ...rest) }
      b.generateTexture = (t: any, name: string, uv: string, layer: any, offset: any, stage = b.shaderStage) => stage === 'fragment' && b.scene === scene && mips(t) ? b.generateTextureBias(t, name, uv, bias.toFixed(3), layer, offset) : plain(t, name, uv, layer, offset, stage)
      return b
    }
  }
  dispose() { for (const t of this.rt) t.dispose(); this.light?.rt.dispose(); this.light?.mat.dispose(); this.mat?.dispose(); super.dispose() }
}
