// What is in one place for only a picture or two: falling drops, splashes, hail. The upscaling (upscale.ts) keeps what it saw in the last pictures, and would lose them: a drop that is seen once
// counts for a twentieth. So such things leave a mark in the alpha of the drawn picture: it is 1 or more everywhere else (ao.ts), and here how much of the drop covers the pixel. The upscaling leaves
// those pixels out of what it keeps, and shows them as they are drawn now, on top of the finished picture.
// Two more marks, 0.9 for leaves and grass and 0.8 for the waves of the lake: they move, and nobody can say how far each has. The upscaling trusts their past less the nearer they are, leaves also the harder the wind blows.
// Not for what is soft and slow (smoke, dust, sheets of rain far away): that comes through by itself, and smoother.
import { AddEquation, CustomBlending, Mesh, MeshBasicNodeMaterial, MinEquation, OneFactor, OneMinusSrcAlphaFactor, SrcAlphaFactor, ZeroFactor, type Material } from 'three/webgpu'
import { output, select, vec4 } from 'three/tsl'
/** alpha of a drawn pixel under which something passes in front of it, of leaves, and of waves */ export const PASSING = 0.75, SWAYS = 0.9, WAVES = 0.8
/** For `outputNode`: the pixels of a solid thing that sway. */
export const swaying = (where: any): any => vec4((output as any).rgb, select(where, SWAYS, (output as any).a))
/** Drawn once more over see-through water, this writes the mark and leaves the colour alone: the water's own alpha says how clear it is. */
export function wavy(water: Mesh): void {
  const m = new MeshBasicNodeMaterial(); m.name = 'waves mark'; m.fog = false; m.transparent = true; m.depthWrite = false; m.opacity = WAVES; m.blending = CustomBlending; m.blendEquation = AddEquation; m.blendSrc = ZeroFactor; m.blendDst = OneFactor; m.blendSrcAlpha = OneFactor; m.blendDstAlpha = ZeroFactor
  const o = new Mesh(water.geometry, m); o.name = m.name; o.matrixAutoUpdate = false; o.renderOrder = water.renderOrder + 0.1; water.add(o)
}
/** Blends as any other see-through thing, and marks its pixels. What covers less than `least` is not drawn, or the empty corners would be marked too. Not for what covers a pixel fully: keep the opacity under 0.7. */
export function fleeting<M extends Material>(m: M, least = 0.03): M {
  m.transparent = true; m.depthWrite = false; m.alphaTest = least; m.blending = CustomBlending; m.blendEquation = AddEquation; m.blendSrc = SrcAlphaFactor; m.blendDst = OneMinusSrcAlphaFactor
  m.blendEquationAlpha = MinEquation; m.blendSrcAlpha = m.blendDstAlpha = OneFactor; return m
}
/** Adds its light to what is behind it. three.js would add to the alpha too, and there more than 1 means something else (ao.ts); here it becomes the opacity of the light, so 1 for most. */
export function shining<M extends Material>(m: M): M {
  m.transparent = true; m.depthWrite = false; m.blending = CustomBlending; m.blendEquation = AddEquation; m.blendSrc = SrcAlphaFactor; m.blendDst = OneFactor; m.blendSrcAlpha = OneFactor; m.blendDstAlpha = ZeroFactor; return m
}
