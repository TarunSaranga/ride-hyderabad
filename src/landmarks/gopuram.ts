// Gate tower (gopuram) and sanctum tower (vimana) of a South Indian temple, for any section: storeys that step in and get lower, each with a row of small pavilions, a niche in the middle, corner shrines and painted figures;
// on top a barrel roof with a row of pots, or a dome with one. The figures are simple shapes without faces. Pattern: the usual order of such towers; measures come from the caller.
import type { Mesher } from '../core/mesh'
import { TEX } from '../core/texindex'
export interface Gopuram { /** width across the way in, and depth, at the foot */ w: number; d: number; storeys: number; /** height of the stone base with its gate, and of everything */ base: number; high: number; /** passage: width and height; 0 = closed */ way?: [number, number]; dome?: boolean; /** walls, mouldings, and what the small things are painted with */ wall?: number; trim?: number; paint?: readonly number[]; stone?: number }
const paint = (col: number) => ({ tex: TEX.plaster_clean, col, rough: 0.65, age: 0.35 }), GOLD = { col: 0xd2a13f, rough: 0.35, metal: 0.7, age: 0.1 }
const PAINT = [0xb8503f, 0x4d7fb0, 0x4f9466, 0xd9a93f, 0xc98a94, 0x7f6aa6]
/** Levels of the storeys: [y, height, share of the width]. */
const levels = (G: Gopuram) => { const n = G.storeys, crown = Math.min(3.4, G.high * 0.14), H = G.high - G.base - crown, q = 0.9, f = (1 - q) / (1 - q ** n), o: [number, number, number][] = []; let y = G.base; for (let i = 0; i < n; i++) { const h = H * f * q ** i; o.push([y, h, 0.92 - 0.44 * i / Math.max(1, n - 1)]); y += h } return { o, y, crown } }
export function gopuram(m: Mesher, G: Gopuram) {
  const { w, d } = G, P = G.paint ?? PAINT, wall = G.wall ?? 0xe6d3a3, trim = G.trim ?? 0xc9a45a, { o, y: top, crown } = levels(G), way = G.way ?? [0, 0]
  // base of stone in two steps, with pilasters and a ledge
  m.look({ tex: TEX.granite_clad, col: G.stone ?? 0xa49a89, rough: 0.75, age: 0.45 }); if (way[0]) { const s = (w - way[0]) / 2; for (const k of [-1, 1]) m.box(k * (way[0] + s) / 2, -0.8, 0, s, G.base + 0.8, d, 'b'); m.box(0, way[1], 0, way[0], G.base - way[1], d, '') } else m.box(0, -0.8, 0, w, G.base + 0.8, d, 'b')
  for (const k of [-1, 1]) { const s = way[0] ? (w - way[0]) / 2 : w / 2, c = way[0] ? k * (way[0] + s) / 2 : k * w / 4; for (const [h, e] of [[0, 0.3], [G.base * 0.42, 0.18]] as const) m.box(c, h, 0, s + (h ? 0.18 : 0.3), 0.34, d + e, 'b'); for (const f of [-1, 1]) for (let i = 0; i < 4; i++) m.box(c - s / 2 + s * (i + 0.5) / 4, 0.3, f * (d / 2 + 0.09), 0.34, G.base - 0.7, 0.2, 'b') }
  m.look(paint(trim)); m.box(0, G.base - 0.45, 0, w + 0.7, 0.2, d + 0.7, ''); m.box(0, G.base - 0.25, 0, w + 0.35, 0.25, d + 0.35, '')
  if (way[0]) { m.look({ col: 0x4a3322, rough: 0.7, age: 0.4 }); for (const k of [-1, 1]) m.box(k * (way[0] / 2 - 0.1), 0, -d * 0.1, 0.14, way[1], way[0] * 0.48, 'b') }
  o.forEach(([y, h, f], i) => {
    const W = w * f, D = d * (0.35 + 0.65 * f), body = h * 0.62, n = Math.max(3, Math.round(W / 1.7)) | 1, r = D / 2
    m.look(paint(wall)); m.box(0, y, 0, W - 0.9, h, D - 0.9, 'b'); m.look(paint(trim)); m.box(0, y + body, 0, W - 0.25, h * 0.09, D - 0.25, ''); m.look(paint(P[i % P.length])); m.box(0, y + body + h * 0.09, 0, W - 0.5, h * 0.05, D - 0.5, '')
    for (const k of [-1, 1]) { const z = k * (r - 0.42)
      for (let j = 0; j < n; j++) { const x = -W / 2 + W * (j + 0.5) / n, mid = j === n >> 1, c = P[(i * 2 + j + (k > 0 ? 0 : 3)) % P.length], b = W / n
        if (mid) { m.look(paint(0x5b2f28)); m.box(x, y + h * 0.05, z + k * 0.05, b * 0.66, body * 0.8, 0.12, 'b'); m.look(paint(trim)); for (const e of [-1, 1]) m.box(x + e * b * 0.42, y, z + k * 0.12, 0.16, body * 0.95, 0.22, 'b') } else { // a figure in front of a pilaster
          m.look(paint(trim)); m.box(x + b * 0.42, y, z, 0.13, body, 0.2, 'b'); m.look(paint(c)); m.lathe(x, y, z + k * 0.2, [[0.1, 0], [b * 0.2, body * 0.06], [b * 0.13, body * 0.42], [b * 0.2, body * 0.62], [0.06, body * 0.7]], 6); m.look(paint(0xd9b58a)); m.lathe(x, y + body * 0.68, z + k * 0.2, [[0.05, 0], [0.12, 0.1], [0.1, 0.24], [0.02, 0.36]], 6) }
        // the row of small roofs over the ledge
        m.look(paint(mid ? P[3] : j % 2 ? P[(i + 1) % P.length] : trim)); const t = y + body + h * 0.13, s = h * (mid ? 0.42 : 0.3); m.lathe(x, t, k * (r - 0.62), [[b * 0.42, 0], [b * 0.45, s * 0.3], [b * 0.3, s * 0.72], [0.03, s]], 7) } }
    for (const k of [-1, 1]) { const x = k * (W / 2 - 0.42), nd = Math.max(1, Math.round(D / 2)); for (let j = 0; j < nd; j++) { const z = -D / 2 + D * (j + 0.5) / nd; m.look(paint(P[(i + j) % P.length])); m.lathe(x + k * 0.15, y, z, [[0.1, 0], [0.3, body * 0.06], [0.2, body * 0.42], [0.3, body * 0.62], [0.05, body * 0.9]], 6); m.look(paint(trim)); m.lathe(k * (W / 2 - 0.62), y + body + h * 0.13, z, [[0.6, 0], [0.62, h * 0.1], [0.4, h * 0.24], [0.03, h * 0.34]], 7) } }
  })
  const [, , f] = o[o.length - 1], W = w * f * 0.86, D = d * (0.35 + 0.65 * f) * 0.86
  if (G.dome) { m.look(paint(trim)); m.lathe(0, top, 0, [[W * 0.42, 0], [W * 0.4, crown * 0.12], [W * 0.56, crown * 0.2], [W * 0.58, crown * 0.36], [W * 0.44, crown * 0.62], [W * 0.16, crown * 0.8], [0.02, crown * 0.84]], 14); m.look(GOLD); m.lathe(0, top + crown * 0.8, 0, POT(crown * 0.34), 9); return }
  // barrel roof along the width, a horseshoe gable at each end
  const N = 10, R = D / 2 + 0.15, hr = crown * 0.72, q = (j: number): [number, number] => { const a = Math.PI * j / N; return [Math.cos(a) * R * (1 + 0.1 * Math.sin(a)), Math.sin(a) ** 0.8 * hr] }; m.look(paint(trim)); m.box(0, top, 0, W, crown * 0.12, D, 'b'); const y1 = top + crown * 0.12
  for (let j = 0; j < N; j++) { const [a, b] = q(j), [c, e] = q(j + 1); m.look(paint(j % 2 ? wall : P[3])); m.quad([-W / 2, y1 + b, a], [W / 2, y1 + b, a], [W / 2, y1 + e, c], [-W / 2, y1 + e, c]) }
  for (const k of [-1, 1]) { m.look(paint(P[0])); for (let j = 0; j < N; j++) { const [a, b] = q(j), [c, e] = q(j + 1), x = k * W / 2; if (k > 0) m.tri(m.v(x, y1, 0, 1, 0, 0, 0, 0), m.v(x, y1 + b, a, 1, 0, 0, a, b), m.v(x, y1 + e, c, 1, 0, 0, c, e)), m.tri(m.v(x, y1, 0, 1, 0, 0, 0, 0), m.v(x, y1 + e, c, 1, 0, 0, c, e), m.v(x, y1 + b, a, 1, 0, 0, a, b)); else m.tri(m.v(x, y1, 0, -1, 0, 0, 0, 0), m.v(x, y1 + e, c, -1, 0, 0, c, e), m.v(x, y1 + b, a, -1, 0, 0, a, b)), m.tri(m.v(x, y1, 0, -1, 0, 0, 0, 0), m.v(x, y1 + b, a, -1, 0, 0, a, b), m.v(x, y1 + e, c, -1, 0, 0, c, e)) } m.look(paint(P[3])); m.box(k * (W / 2 + 0.12), y1, 0, 0.24, hr * 0.5, D * 0.5, 'b') }
  m.look(GOLD); const n = Math.max(3, Math.round(W / 1.1)) | 1; for (let i = 0; i < n; i++) m.lathe(-W / 2 + W * (i + 0.5) / n, y1 + hr * 0.96, 0, POT(crown * 0.34), 8)
}
const POT = (h: number): [number, number][] => [[h * 0.12, 0], [h * 0.3, h * 0.18], [h * 0.3, h * 0.3], [h * 0.09, h * 0.46], [h * 0.16, h * 0.56], [h * 0.02, h]]
/** From afar: a box for each storey and the roof. */
export function gopuramFar(m: Mesher, G: Gopuram) { const { o, y, crown } = levels(G), wall = paint(G.trim ?? 0xc9a45a); m.look({ tex: TEX.granite_clad, col: G.stone ?? 0xa49a89, rough: 0.75, age: 0.45 }); m.box(0, -0.8, 0, G.w, G.base + 0.8, G.d, 'bt'); m.look(wall); for (const [t, h, f] of o) m.box(0, t, 0, G.w * f - 0.3, h, G.d * (0.35 + 0.65 * f) - 0.3, 'b'); const f = o[o.length - 1][2]; m.box(0, y, 0, G.w * f * 0.8, crown * 0.8, G.d * f * 0.8, 'b') }
