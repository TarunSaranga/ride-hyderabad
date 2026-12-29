// Skin lets light in and gives it back a few millimetres further on, red the furthest: the edge between light and shade on a face is soft and warm, and ears and fingers
// glow against the sun. Worked out for each pixel in the one draw, for walkers, riders and the player: no extra pass, no texture, no other program.
//   1. How round the skin is there (bend) is worked out once at the start, for each corner of the mesh.
//   2. Light that spreads by r over a body of radius R softens the cosine by r / R, for red, green and blue on their own.
//   3. Where the skin is as round as a finger, some of the light from behind comes through.
import { PhysicalLightingModel } from 'three/webgpu'
import { BRDF_Lambert, diffuseColor, dot, float, max, normalView, positionViewDirection, smoothstep, vec3 } from 'three/tsl'
import { ROUND } from './bend.ts'
type N = any
/** How far red, green and blue spread in skin, metres. The order after the widths measured for light skin (d'Eon and Luebke, GPU Gems 3, chapter 14: red about 2.7 mm, green 1.4, blue 0.7).
 * guess: taken about twice as wide, because the game shows people from some metres away. */
const SPREAD = [0.006, 0.003, 0.0014]
/** Light that has come through a finger or an ear: blood keeps the red. guess: the shares, by eye */
const THROUGH = [0.5, 0.1, 0.045]
/** `skin` 0..1: how much of this pixel is skin; `bend` 0..1: how round it is, as bend.ts writes it. */
class SkinLight extends (PhysicalLightingModel as N) {
  skin: N; bend: N
  constructor(skin: N, bend: N) { super(); this.skin = skin; this.bend = bend }
  direct(l: N, builder: N) {
    super.direct(l, builder); const { lightDirection, lightColor, reflectedLight } = l, k = (this.bend as N).mul(ROUND), nl = dot(normalView as N, lightDirection) as N
    // The clamped cosine, averaged over a window of nl - w to nl + w: the same as before in full light, a parabola across the edge.
    const w = max(k.mul(vec3(...SPREAD as [number, number, number])) as N, float(0.02)).toVar() as N, a = (vec3(nl) as N).add(w).clamp(0, w.mul(2)), soft = a.mul(a).div(w.mul(4)).add((vec3(nl) as N).sub(w).max(0)), more = soft.sub(nl.clamp())
    const thin = smoothstep(45, 120, k) as N, back = dot(positionViewDirection as N, lightDirection).negate().clamp() as N, glow = thin.mul(nl.negate().add(0.25).clamp()).mul(back.mul(back).mul(0.75).add(0.25)).mul(vec3(...THROUGH as [number, number, number]))
    reflectedLight.directDiffuse.addAssign(lightColor.mul((BRDF_Lambert as N)({ diffuseColor: diffuseColor.rgb })).mul(more.add(glow)).mul(this.skin))
  }
}
/** Gives a standard material skin where `skin` says so. */
export const scatter = (m: N, skin: N, bend: N) => { m.setupLightingModel = () => new SkinLight(skin, bend) }
