// The baked light of the city on disk: public/world/light/b_<i>_<j>.bin, one file for each block of BLOCK metres, so that the game fetches only those round the rider and an area can be added without touching the
// others. Written by tools/bake-lightmap.mjs, read by lightmap.ts. Pure code.
import { AREAS } from './geo.ts'
/** Metres a block is wide: the blocks of citymap.ts. */ export const BLOCK = 512
/** The share of the sky that level ground sees: metres a texel, texels across a block. */ export const FINE = 4, GROUND = BLOCK / FINE
/** The same for walls: it changes more slowly from place to place. */ export const COARSE = 8, WALLS = BLOCK / COARSE
/** Metres above the street at which walls were asked. */ export const HEIGHTS = [2, 12, 36] as const
/** One layer for each height, its four bytes the share of the sky seen by a wall that faces +x, +z, -x, -z (1 = a wall in the open), and one with the colour of the walls round about (square root, as the looks of citymap.ts). */
export const LAYERS = HEIGHTS.length + 1
export interface Baked { /** GROUND x GROUND bytes */ ground: Uint8Array; /** WALLS x WALLS x 4 bytes a layer */ walls: Uint8Array }
export const fileOf = (i: number, j: number) => `world/light/b_${i}_${j}.bin`
/** Is there a file for this block? Only where the map is. */
export const hasBlock = (i: number, j: number) => AREAS.some(({ box: b }) => (i + 1) * BLOCK > b[0] && i * BLOCK < b[2] && (j + 1) * BLOCK > b[1] && j * BLOCK < b[3])

const MAGIC = 0x3154474c /* 'LGT1' */, G = GROUND * GROUND, W = WALLS * WALLS, SIZE = 4 + G + W * 4 * LAYERS
/** Bits kept: 7 for the ground, 6 for walls. The rest is smaller than what one can see, and takes half the download. */
const steps = (plane: number) => plane ? 63 : 127
/** Each plane as differences to the texel left and above, which gzip then makes small. */
export function pack(b: Baked): Uint8Array {
  const out = new Uint8Array(SIZE); new DataView(out.buffer).setUint32(0, MAGIC, true); let o = 4
  for (let p = 0; p <= 4 * LAYERS; p++) {
    const n = p ? WALLS : GROUND, q = steps(p), at = (a: number, c: number) => a < 0 || c < 0 ? 0 : Math.round((p ? b.walls[(((p - 1) >> 2) * W + c * n + a) * 4 + (p - 1 & 3)] : b.ground[c * n + a]) / 255 * q)
    for (let c = 0; c < n; c++) for (let a = 0; a < n; a++) out[o++] = at(a, c) - at(a - 1, c) - at(a, c - 1) + at(a - 1, c - 1)
  }
  return out
}
export function unpack(buf: ArrayBuffer): Baked {
  if (buf.byteLength !== SIZE || new DataView(buf).getUint32(0, true) !== MAGIC) throw new Error('not a file of baked light')
  const d = new Uint8Array(buf), ground = new Uint8Array(G), walls = new Uint8Array(W * 4 * LAYERS), row = new Uint8Array(GROUND), full = [127, 63].map(q => Uint8Array.from({ length: 256 }, (_, v) => Math.min(255, Math.round(v * 255 / q)))); let o = 4
  for (let p = 0; p <= 4 * LAYERS; p++) {
    const n = p ? WALLS : GROUND, of = full[p ? 1 : 0]; row.fill(0, 0, n); let to = p ? ((p - 1) >> 2) * W * 4 + (p - 1 & 3) : 0; const by = p ? 4 : 1, px = p ? walls : ground
    // `sum` is what this row adds to the one above, up to here; bytes run over on purpose.
    for (let c = 0; c < n; c++) { let sum = 0; for (let a = 0; a < n; a++, to += by) { sum = sum + d[o++] & 255; row[a] += sum; px[to] = of[row[a]] } }
  }
  return { ground, walls }
}
