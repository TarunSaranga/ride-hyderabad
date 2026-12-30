// Smaller levels of a picture, made by hand for pieces of a large texture (patch.ts). No three.js here: workers use it.
/** A picture and its smaller levels: `levels[i]` is `w >> i` wide. */
export interface Levels { w: number; h: number; levels: Uint8Array[] }
/** A picture of `ch` channels and its halves, quarters and so on, each the mean of four, as long as `piece` can be halved: the height (and width) that single pieces of it have. */
export function halves(a: Uint8Array, w: number, h: number, piece: number, ch = 2): Uint8Array[] {
  const out = [a]; for (; piece % 2 === 0; piece /= 2, w /= 2, h /= 2) { const s = out[out.length - 1], o = new Uint8Array(w * h * ch / 4), r = w * ch; for (let y = 0, k = 0; y < h; y += 2) for (let i = y * r, e = i + r; i < e; i += 2 * ch) for (let c = 0; c < ch; c++) o[k++] = s[i + c] + s[i + c + ch] + s[i + c + r] + s[i + c + r + ch] + 2 >> 2; out.push(o) }
  return out
}
