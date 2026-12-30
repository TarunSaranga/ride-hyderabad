// Street name boards. The picture atlas has room for NAMES.max of them and the map has more with every section, so a name gets a place there when a board with it comes near the rider.
import { Box2, DataTexture, SRGBColorSpace, Vector2, type Texture } from 'three/webgpu'
import type { Ctx } from '../core/types.ts'
import { drawName, loadFonts, type Name } from './art.ts'
import { NAMES } from './atlas-layout.ts'
/** Who has which place. A name keeps its place after its last board is gone, until another one needs it: riding back costs nothing. */
export class Slots {
  /** the last place stays a board without a name, for the case that all others are taken */ readonly plain: number
  /** names that wanted a place when none was free */ short = 0
  private at = new Map<number, number>(); private users: number[]; protected held: number[]; private free: number[]; private due: number[] = []
  constructor(n: number) { this.plain = n - 1; this.users = Array(n).fill(0); this.held = Array(n).fill(-1); this.free = Array.from({ length: n - 1 }, (_, i) => i) }
  /** The place of a name, for one more board. */
  take(name: number) {
    let s = this.at.get(name)
    if (s === undefined) { s = this.free.shift(); if (s === undefined) { this.short++; return this.plain } if (this.held[s] >= 0) this.at.delete(this.held[s]); this.held[s] = name; this.at.set(name, s); if (!this.due.includes(s)) this.due.push(s) } else if (!this.users[s]) this.free.splice(this.free.indexOf(s), 1)
    this.users[s]++; return s
  }
  /** A board is gone. `s` is what take() gave. */
  give(s: number) { if (s !== this.plain && !--this.users[s]) this.free.push(s) }
  /** The next place whose name is not drawn yet, or -1. */
  next() { for (let s; (s = this.due.shift()) !== undefined;) { if (this.users[s]) return s; this.at.delete(this.held[s]); this.held[s] = -1 } return -1 }
}
/** Draws them into the atlas on the graphics chip, one a frame. The three sharpest levels get the name; from the fourth on a board is 31 pixels wide, nobody reads it, and the plain board of the atlas stays. */
export class Plates extends Slots {
  drawn = 0; ms = 0
  private names: Name[] | null = null; private atlas: Texture | null = null; private up = false; private k = 1; private level: { pen: CanvasRenderingContext2D; tex: DataTexture; w: number; h: number }[] = []
  constructor() { super(NAMES.max) }
  /** `half`: the atlas has half the size. */
  async open(ctx: Ctx, atlas: Texture, half: boolean) {
    const [{ names }] = await Promise.all([ctx.assets.json<{ names: Name[] }>('world/scatter/props_names.json'), loadFonts(p => ctx.assets.url(p), ['HydTe', 'HydEn'])]); this.k = half ? 0.5 : 1
    for (let l = half ? 1 : 0; l < 3; l++) { const c = document.createElement('canvas'), w = c.width = NAMES.dx >> l, h = c.height = NAMES.dy >> l, tex = new DataTexture(new Uint8Array(w * h * 4), w, h); tex.colorSpace = SRGBColorSpace; tex.name = 'street name'; this.level.push({ pen: c.getContext('2d', { willReadFrequently: true })!, tex, w, h }) }
    this.names = names; this.atlas = atlas
  }
  paint(ctx: Ctx) {
    if (!this.atlas) return; const s = this.next(); if (s < 0) return; const t = performance.now(), R = ctx.renderer as any, name = this.names![this.held[s]], x = (NAMES.x + (s % NAMES.cols) * NAMES.dx) * this.k, y = (NAMES.y + Math.floor(s / NAMES.cols) * NAMES.dy) * this.k
    if (!this.up) { this.up = true; R.initTexture(this.atlas); this.atlas.mipmapsAutoUpdate = false } // from here on the levels are made here
    this.level.forEach(({ pen, tex, w, h }, l) => {
      if (l) pen.drawImage(this.level[l - 1].pen.canvas, 0, 0, w, h); else { pen.setTransform(this.k, 0, 0, this.k, 0, 0); drawName(pen, 0, 0, name) }
      ;(tex.image as any).data = new Uint8Array(pen.getImageData(0, 0, w, h).data.buffer); tex.needsUpdate = true; R.copyTextureToTexture(tex, this.atlas, new Box2(new Vector2(0, 0), new Vector2(w, h)), new Vector2(x >> l, y >> l), 0, l)
    }); this.drawn++; this.ms = Math.max(this.ms, performance.now() - t)
  }
}
