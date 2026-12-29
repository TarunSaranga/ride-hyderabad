// Photographed skies, made ready for the shader. Only what a photo knows better than the game is kept: the shapes of clouds. How light and which colour the sky is stays with the
// air model, which is matched to photos of Hyderabad (docs/research/look.md); these scans were taken elsewhere, with the sun at one fixed height.
// Three upper halves become the four channels of one picture: r how brightly a far heap is lit (square root), g how much sky it hides, b the overcast and a the night sky, both as light over the mean at
// that height, divided by TOP. So they add no light of their own to the sky as a whole.
export const TOP = 2.5
export interface Pixels { data: Uint8Array | Uint8ClampedArray; width: number; height: number } // rgba, the upper half of an equirect picture, zenith first
const LIN = Float32Array.from({ length: 256 }, (_, i) => { const v = i / 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4 })
const grey = (d: Pixels['data'], i: number) => 0.2126 * LIN[d[i]!]! + 0.7152 * LIN[d[i + 1]!]! + 0.0722 * LIN[d[i + 2]!]!
const clamp = (v: number) => v < 0 ? 0 : v > 1 ? 1 : v, smooth = (a: number, b: number, v: number) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t) }
const BINS = 64
/** Mean light at each height, evened out over a few degrees; rows count by their share of the sky, so the few pixels round the zenith do not make a dot there. `wide` is how many of the 64 parts of the circle on either side count: 32 is the whole of it. */
function rings(p: Pixels, wide: number): Float32Array {
  const { data, width: W, height: H } = p, row = new Float32Array(BINS), m = new Float32Array(H * BINS), out = new Float32Array(H * BINS), s = 5 * H / 90, per = W / BINS
  for (let y = 0; y < H; y++) {
    row.fill(0); for (let x = 0; x < W; x++) row[x / per | 0]! += grey(data, (y * W + x) * 4) / per
    for (let b = 0; b < BINS; b++) { let v = 0, n = 0; for (let k = -wide; k < wide + +(wide < BINS / 2); k++) { v += row[(b + k + BINS) % BINS]!; n++ } m[y * BINS + b] = v / n }
  }
  for (let y = 0; y < H; y++) { const r = Math.min(s, 0.4 * (H - y) + 0.5), k = Math.ceil(r * 2.5); let n = 0; for (let j = Math.max(0, y - k); j <= Math.min(H - 1, y + k); j++) { const w = Math.exp(-0.5 * ((j - y) / r) ** 2) * Math.sin((j + 0.5) / H * Math.PI / 2); n += w; for (let b = 0; b < BINS; b++) out[y * BINS + b]! += m[j * BINS + b]! * w } for (let b = 0; b < BINS; b++) out[y * BINS + b]! /= n }
  return out
}
/** Light over the mean around it. `dots`: the scan has made-up stars in it, single bright pixels, which go; the game has its own. */
function ratios(p: Pixels, to: Uint8Array, c: number, wide: number, dots: boolean) {
  const { data, width: W, height: H } = p, m = rings(p, wide), g = (x: number, y: number) => grey(data, (y * W + (x + W) % W) * 4), gap = Math.max(2, W / 1024 | 0)
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    let v = g(x, y); if (dots) v = Math.min(v, Math.max(g(x - gap, y), g(x + gap, y), g(x, Math.max(0, y - gap)), g(x, Math.min(H - 1, y + gap)))); const f = (x + 0.5) / W * BINS - 0.5, b = Math.floor(f), t = f - b, a = m[y * BINS + (b + BINS) % BINS]!, e = m[y * BINS + (b + 1) % BINS]!
    to[(y * W + x) * 4 + c] = Math.round(clamp(v / Math.max(a + (e - a) * t, 1e-5) / TOP) * 255)
  }
}
/** Heaps are told from blue sky by their colour: red over blue is 0.3 to 0.45 in the scan's clear sky and 0.7 to 1 on cloud. Lower down haze greys the sky, so each height has its own zero. */
function heaps(p: Pixels, to: Uint8Array) {
  const { data, width: W, height: H } = p, q = new Float32Array(W)
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) { const i = (y * W + x) * 4; q[x] = LIN[data[i]!]! / Math.max(LIN[data[i + 2]!]!, 1e-4) }
    const clear = Float32Array.from(q).sort()[Math.floor(W * 0.3)]!, span = Math.max(0.12, 0.85 - clear)
    for (let x = 0; x < W; x++) { const i = (y * W + x) * 4; to[i] = Math.round(Math.sqrt(clamp(grey(data, i) / 0.6)) * 255); to[i + 1] = Math.round(smooth(0.14, 0.62, (q[x]! - clear) / span) * 255) }
  }
}
export function pack(cloudy: Pixels, monsoon: Pixels, night: Pixels): Uint8Array {
  for (const p of [monsoon, night]) if (p.width !== cloudy.width || p.height !== cloudy.height) throw new Error('skies of unlike size')
  const to = new Uint8Array(cloudy.width * cloudy.height * 4); heaps(cloudy, to); ratios(monsoon, to, 2, BINS / 2, false); ratios(night, to, 3, 4, true); return to
}
