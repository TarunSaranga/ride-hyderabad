// Motion blur: what goes by while the shutter is open is smeared along its way. On where Preset.blur says so and the player has not switched it off; ?blur=0 without, ?blur=1 at any quality.
// The scene is not drawn a second time and writes nothing extra: velocity.ts works out from the depth how far each point has moved in the picture. The city stands still and only the camera moves; the
// rider and the nearest vehicles, people and animals move as boxes, so the machine you ride stays sharp while the road goes by. The film pass then reads the picture a few times along that way. Where the
// camera and all else stand still it reads it once, as without this.
// Not covered: legs and wheels move within their box, and something fast is smeared inside its outline, not beyond it.
import { Vector2 } from 'three/webgpu'
import * as TSL from 'three/tsl'
import type { Ctx } from './types'
import { prefs } from '../ui/prefs.ts'
import type { Velocity } from './velocity.ts'
type N = any
const { Fn, If, clamp, dot, fract, ivec2, length, max, min, screenCoordinate, select, uniform, vec2 } = TSL as N
const size = new Vector2()
/** Longest smear, as a share of the picture's height, and how many reads it is made of by quality level. guess: chosen by eye, not timed on a real graphics chip. */
const LONGEST = 0.04, TAPS = [6, 6, 8, 12]
export class Blur {
  /** smeared in this picture? */ get active() { return this.on.value > 0 }
  /** ?blur=1: whatever the quality and the menu say */ private always: boolean; private r: any; private velocity: Velocity; private taps: number
  private on = uniform(0); /** size of the picture */ private lens = uniform(new Vector2(1, 1)); /** from `velocity` to pixels of the picture while the shutter is open, y down */ private open = uniform(new Vector2()); private most = uniform(1)
  constructor(r: any, velocity: Velocity, level: number, always = false) { this.r = r; this.velocity = velocity; this.taps = TAPS[level]; this.always = always }
  /** The picture `c`, smeared. Its alpha is left alone: the contact shading keeps a number there (ao.ts). `still`: the same for where nothing moves, if it shall look otherwise there (Upscale.crisp). */
  over(c: any, still: any = c): any {
    const V = this.velocity
    return Fn(() => {
      const here = still.toVar(), at = vec2(screenCoordinate.xy).toVar()
      If(this.on.greaterThan(0), () => {
        const top = ivec2(V.size).sub(1).toVar(), to = V.whole ? V.size.div(this.lens) : vec2(0.5), read = (q: N) => V.out.load(clamp(ivec2(q.mul(to)), ivec2(0), top)), far = (o: N) => min(length(o.xy.mul(this.open)), this.most)
        const m = read(at).xyz.toVar(), long = far(m).toVar()
        If(long.greaterThan(0.75), () => {
          // Each pixel starts at its own place between two reads (interleaved gradient noise, Jimenez 2014), else few reads show as ghosts side by side.
          const go = m.xy.mul(this.open).toVar(), jump = fract(fract(dot(at, vec2(0.06711056, 0.00583715))).mul(52.9829189)).toVar(), sum = here.rgb.mul(0.5).toVar(), n = TSL.float(0.5).toVar(); go.mulAssign(long.div(max(length(go), 1e-4)))
          for (let i = 0; i < this.taps; i++) {
            const q = clamp(at.add(go.mul(jump.add(i).div(this.taps).sub(0.5))), vec2(0.5), this.lens.sub(0.5)).toVar(), o = read(q).xyz.toVar()
            // What stands in front and moves less, above all the rider, must not be drawn out over the road behind him.
            const w = select(o.z.greaterThan(m.z.mul(1.05)), clamp(far(o).div(long), 0, 1), 1).toVar(); sum.addAssign(c.sample(q.div(this.lens)).level(0).rgb.mul(w)); (n as N).addAssign(w)
          }
          here.rgb.assign(sum.div(n))
        })
      })
      return here
    })()
  }
  /** Once a picture, after `velocity.look`. */
  look(ctx: Ctx) {
    const M = this.velocity.motion; this.on.value = M.on && (this.always || prefs.blur && ctx.quality.p.blur) ? 1 : 0; if (!this.on.value) return
    this.r.getDrawingBufferSize(size); this.lens.value.copy(size); this.open.value.set(size.x / 2 * M.share, -size.y / 2 * M.share); this.most.value = LONGEST * size.y
  }
}
