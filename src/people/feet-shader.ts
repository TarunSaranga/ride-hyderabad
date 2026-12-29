// The part of feet.ts that runs on the graphics chip: turns and shifts of the leg bones, added to a finished pose. One text for render.ts and render-next.ts.
import { DataTexture, FloatType, NearestFilter, RGBAFormat } from 'three/webgpu'
import { If, cross, float, floor, int, ivec2, textureLoad, vec3 } from 'three/tsl'
import { SLOTS, WIDE } from './feet.ts'
/** Table of corrections; a draw whose people never need one keeps it empty. */
export function legTable(data = new Float32Array(SLOTS * WIDE * 4)) { const t = new DataTexture(data, WIDE, SLOTS, RGBAFormat, FloatType); t.minFilter = t.magFilter = NearestFilter; t.generateMipmaps = false; t.needsUpdate = true; return t }
/** Moves p (metres, before the person is turned and placed) and turns n. mark: the free number of the row, 0 for nobody (pack() in feet.ts); J, W: bones and weights; four: whether bones 2 and 3 count as well. */
export function plant(table: DataTexture, mark: any, J: any[], W: any[], four: any, p: any, n: any) {
  If(mark.greaterThan(0.5), () => {
    const row = int(floor(mark)).sub(1).toVar(), move = vec3(0).toVar(), turn = vec3(0).toVar(), all = float(0).toVar()
    J.forEach((j, k) => { const add = () => { all.addAssign(W[k]); If(j.greaterThan(19.5), () => {
      const x = int(j.add(0.5)).sub(20).mul(2).toVar(), q: any = textureLoad(table, ivec2(x, row)).toVar(), t: any = textureLoad(table, ivec2(x.add(1), row)), by = (v: any): any => cross(q.xyz, cross(q.xyz, v).add(v.mul(q.w))).mul(2)
      move.addAssign(by(p).add(t.xyz).mul(W[k])); turn.addAssign(by(n).mul(W[k]))
    }) }; const on = W[k].greaterThan(0.004); If(k < 2 || four === true ? on : on.and(four), add) })
    p.addAssign(move.div(all)); n.addAssign(turn.div(all))
  })
}
/** How far the body was moved up or down for its feet: what lies on the ground takes that back. */
export const shift = (mark: any): any => mark.greaterThan(0.5).select(mark.fract().sub(0.5), 0)
