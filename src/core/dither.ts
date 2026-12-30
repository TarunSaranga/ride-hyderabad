// A number from 0 to 1 for each pixel, spread evenly among neighbours (interleaved gradient noise, Jimenez 2014). What fades from one level of detail to the next draws the pixels whose number lies under its share.
// The pattern is the same for everything in one picture, so that two levels never leave a hole between them. With upscaling (upscale.ts) it is another one in every picture, and the fade comes out smooth; else it stands still.
import { dot, float, floor, fract, renderGroup, screenCoordinate, uniform, vec2 } from 'three/tsl'
/** how far the pattern is moved in this picture, pixels */ export const grain: any = (uniform(0) as any).setGroup(renderGroup)
export const dither = (): any => fract(float(52.9829189).mul(fract(dot((floor as any)(screenCoordinate.xy).add(0.5).add(grain), vec2(0.06711056, 0.00583715)))))
