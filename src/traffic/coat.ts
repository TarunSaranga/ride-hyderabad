// Car paint in two layers, as it is sprayed: colour below, with or without metal flakes, and a clear lacquer on top that mirrors the street.
//   lacquer  4 % of the light straight on, everything at a flat angle; smooth, so it shows sky, houses and trees (Mats.gloss: the small cube that is drawn for the glass of the city anyway)
//   colour   lit through the lacquer. Flakes throw light back near the mirrored direction only: silver is bright towards the light and dark at a slant, plain white is not
// Window panes and chrome take the same mirrored picture. One look at that cube (two where a house or a tree stands) takes the place of the look at the blurred sky that was there before; only
// flakes make both. No pass of its own. Quality 0 and 1 and `?coat=0`: the plain material as before.
import { MeshStandardNodeMaterial, PhysicalLightingModel } from 'three/webgpu'
import * as TSL from 'three/tsl'
import type { Mats } from '../core/mats'
type N = any
const { If, cameraPosition, clamp, dFdx, dFdy, dot, exp2, float, isolate, length, max, metalness, min, mix, normalize, pmremTexture, positionWorld, pow, reflect, roughness, specularColor, specularColorBlended, specularF90, vec3 } = TSL as N
/** Share of the light the lacquer gives back straight on: index of refraction 1.5. */ const F0 = 0.04
/** Roughness of the flakes, and the share of the colour's light that comes from them when all of it is metallic. guess: by eye, after silver cars in the shade and in the sun */
export const FLAKE = { rough: 0.42, share: 0.7 }
export interface Coat { /** 1 where there is lacquer or a pane on top, 0 elsewhere */ on: N; /** roughness of the lacquer */ rough: N; /** normal in the world, length 1 */ nor: N }

class CoatLight extends (PhysicalLightingModel as any) {
  c: Coat; mats: Mats; sky: (dir: N, rough: N) => N; private sun: N; private env: N; private F: N; private eye: N; private toSun: N; private ray: N; private wide: N
  constructor(c: Coat, mats: Mats, sky: (dir: N, rough: N) => N, toSun: N) { super(); this.c = c; this.mats = mats; this.sky = sky; this.toSun = toSun }
  start(b: N) {
    const c = this.c; this.eye = normalize(cameraPosition.sub(positionWorld)).toVar(); this.ray = reflect(this.eye.negate(), c.nor).toVar()
    // How far the mirrored ray turns from pixel to pixel: a curved wing squeezes half the street into a few of them. Slopes have to be taken before any branch.
    this.wide = max(length(dFdx(this.ray)), length(dFdy(this.ray))).toVar(); this.sun = vec3(0).toVar(); this.env = vec3(0).toVar()
    const nv = clamp(dot(c.nor, this.eye), 0, 1); this.F = float(F0).add(max(c.rough.oneMinus(), F0).sub(F0).mul(pow(nv.oneMinus(), 5))).mul(c.on).toVar(); super.start(b)
  }
  direct(d: N, b: N) {
    super.direct(d, b); const c = this.c, L = this.toSun
    If(c.on.greaterThan(0.5), () => {
      const h = normalize(L.add(this.eye)), nl = clamp(dot(c.nor, L), 0, 1), nh = clamp(dot(c.nor, h), 0, 1), lh = clamp(dot(L, h), 0, 1), a = max(c.rough.mul(c.rough), 0.004).toVar(), a2 = a.mul(a), q = nh.mul(nh).mul(a2.sub(1)).add(1), V = float(0.25).div(lh.mul(lh).mul(a.add(0.5)).add(0.0001).max(0.05))
      this.sun.addAssign(vec3(d.lightColor).mul(nl).mul(min(a2.div(q.mul(q).mul(Math.PI)).mul(V).mul(pow(lh.oneMinus(), 5).mul(1 - F0).add(F0)), 24)))
    })
  }
  indirect(b: N) {
    const x = b.context, c = this.c, rad = vec3(0).toVar(); x.irradiance.addAssign(this.sky(c.nor, float(1)).mul(Math.PI))
    // Smooth things without lacquer (chrome, lamps) show the street too; rough ones and flakes gather the blurred sky; plain colour under lacquer has no gloss of its own.
    const chrome = c.on.lessThan(0.5).and(roughness.lessThan(0.3)).toVar(), look = vec3(0).toVar()
    If(c.on.greaterThan(0.5).or(chrome), () => { look.assign(this.mats.gloss(positionWorld, this.ray, c.rough, this.wide)) })
    If(chrome, () => { rad.assign(look) }).ElseIf(c.on.lessThan(0.5).or(metalness.greaterThan(0.01)), () => { const r = roughness, k = r.mul(r).mul(r).mul(r); rad.assign(this.sky(normalize(mix(this.ray, c.nor, k)), r)) })
    x.radiance.addAssign(rad); const nv = clamp(dot(c.nor, this.eye), 0, 1), ao = x.ambientOcclusion, so = clamp(pow(nv.add(ao), exp2(c.rough.mul(-16).sub(1))).sub(1).add(ao), 0, 1); this.env.assign(look.mul(so)); super.indirect(b)
  }
  finish(b: N) { super.finish(b); const o = b.context.outgoingLight; o.assign(o.mul(this.F.oneMinus()).add(this.sun.mul(this.c.on)).add(this.env.mul(this.F))) }
}

/** Standard material with that lacquer over it where `coat.on` says so. */
export class CoatMaterial extends MeshStandardNodeMaterial {
  coat: Coat; private mats: Mats; private toSun: N
  constructor(coat: Coat, mats: Mats, toSun: N) { super(); this.coat = coat; this.mats = mats; this.toSun = toSun }
  customProgramCacheKey() { return super.customProgramCacheKey() + 'coat' }
  /** The model above asks the sky itself, and only where it needs it. */ setupEnvironment() { return null as N }
  /** Paint and lacquer are of one density: between them nothing is mirrored. */
  setupSpecular() { const f = this.coat.on.oneMinus(); specularColor.assign(vec3(f.mul(F0))); specularColorBlended.assign(mix(specularColor, (TSL as N).diffuseColor.rgb, metalness)); specularF90.assign(mix(f, 1, metalness)) }
  setupLightingModel(b?: N) {
    let e = b?.environmentNode; if (e?.isTextureNode) e = pmremTexture(e.value)
    return new CoatLight(this.coat, this.mats, (dir, rough) => e ? isolate(e.context({ getUV: () => dir, getTextureLevel: () => rough })).rgb : vec3(0), this.toSun) as N
  }
}
