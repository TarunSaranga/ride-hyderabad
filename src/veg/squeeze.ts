// The pictures of the plants as the graphics chip reads them best: in blocks of 4x4 texels, a quarter of the memory of plain ones (204 to 51 MB on computers, 51 to 13 on phones). They still travel as WebP, which is
// smaller by far than any such format, and are packed here while the game loads, in the plants' worker. The work is done by squeeze.wasm, made from tools/assets-veg/squeeze.c. No three.js, no DOM: tests/veg-squeeze.test.ts asks it.
/** '': plain RGBA, for chips that know neither. */
export type Kind = '' | 'bc7' | 'astc'
/** Computers read BC7, phones ASTC, Apple's computers both. BC7 comes first: on Linux some drivers claim ASTC and unpack it by themselves on the main thread. */
export const kindFor = (has: (feature: string) => boolean): Kind => has('texture-compression-bc') ? 'bc7' : has('texture-compression-astc') ? 'astc' : ''
export interface Level { w: number; h: number; /** first byte, for a pile of one picture */ at: number; bytes: number }
/** A picture of w x h and all its smaller ones, down to one texel. */
export const levels = (w: number, h: number): Level[] => { const o: Level[] = []; for (let at = 0; ; w = Math.max(1, w >> 1), h = Math.max(1, h >> 1)) { const bytes = Math.ceil(w / 4) * Math.ceil(h / 4) * 16; o.push({ w, h, at, bytes }); at += bytes; if (w === 1 && h === 1) return o } }
interface Code { memory: WebAssembly.Memory; lin(): number; heap(): number; start(): void; squeeze(from: number, w: number, h: number, to: number, kind: number, srgb: number): number }
export class Squeezer {
  private x: Code; private kind: number
  private constructor(x: Code, kind: Kind) { this.x = x; this.kind = kind === 'astc' ? 1 : 0; const l = new Uint16Array(x.memory.buffer, x.lin(), 256); for (let i = 0; i < 256; i++) { const v = i / 255; l[i] = Math.round((v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4) * 65535) } x.start() }
  static async open(code: BufferSource, kind: Kind) { return new Squeezer((await WebAssembly.instantiate(code)).instance.exports as unknown as Code, kind) }
  /** Packs one picture (RGBA) and its smaller ones into place i of a pile of n; the pile holds the largest size of all pictures first, as three.js wants it. Colours are averaged as light, not as numbers. */
  into(pile: Uint8Array, i: number, n: number, px: Uint8Array, w: number, h: number, srgb: boolean) {
    const L = levels(w, h), a = this.x.heap(), b = a + w * h * 4, M = this.x.memory, more = b + L[L.length - 1].at + 16 - M.buffer.byteLength; if (more > 0) M.grow(Math.ceil(more / 65536))
    const m = new Uint8Array(M.buffer); m.set(px, a); this.x.squeeze(a, w, h, b, this.kind, srgb ? 1 : 0); for (const l of L) pile.set(m.subarray(b + l.at, b + l.at + l.bytes), l.at * n + i * l.bytes)
  }
}
/** Bytes of a pile of n pictures. */
export const pileSize = (kind: Kind, w: number, h: number, n: number) => { const l = levels(w, h).at(-1)!; return kind ? (l.at + l.bytes) * n : w * h * 4 * n }
