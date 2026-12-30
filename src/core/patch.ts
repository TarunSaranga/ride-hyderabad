// Changes a piece of a large texture that is already on the graphics card, and nothing else: no new texture, no second upload of the whole, no new mipmaps for all of it.
// The caller brings the smaller levels of the piece (levels.ts, in a worker if it can). Works on WebGPU and WebGL2.
import { Box2, DataTexture, Vector2, type PixelFormat, type Texture } from 'three/webgpu'
import type { Levels } from './levels.ts'

const part = new Box2(), at = new Vector2()
/** Puts pieces of `p`, which lie one below the other and are `tall` high, at their places in `to`. Places and heights in pixels of the largest level; they must fall on whole pixels in every level.
 *  `to` keeps its own copy in main memory as it was: call this for it again if it is ever uploaded anew. */
export function patch(renderer: any, to: Texture, format: PixelFormat, p: Levels, tall: number, places: readonly { x: number; y: number }[]) {
  // The first upload makes all levels; after that three.js would make them anew with every piece.
  if (to.mipmapsAutoUpdate) { renderer.initTexture(to); to.mipmapsAutoUpdate = false }
  p.levels.forEach((data, i) => {
    const w = p.w >> i, h = tall >> i, t = new DataTexture(data as Uint8Array<ArrayBuffer>, w, p.h >> i, format); t.colorSpace = to.colorSpace; t.unpackAlignment = 1; t.needsUpdate = true
    places.forEach((q, j) => { if ((j + 1) * h > t.image.height) return; part.min.set(0, j * h); part.max.set(w, (j + 1) * h); at.set(q.x >> i, q.y >> i); renderer.copyTextureToTexture(t, to, part, at, 0, i) }); t.dispose()
  })
}
