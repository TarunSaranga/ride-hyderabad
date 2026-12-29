// The packed pictures of the plants (src/veg/squeeze.ts, tools/assets-veg/squeeze.c), unpacked again by a reader of its own, written from the formats' specifications. Run: node --test tests/veg-squeeze.test.ts
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { test } from 'node:test'
import sharp from 'sharp'
import { Squeezer, kindFor, levels, pileSize, type Kind } from '../src/veg/squeeze.ts'
const code = readFileSync(new URL('../src/veg/squeeze.wasm', import.meta.url)), A = 'public/assets/veg/'
type Px = (number[])[]
const bits = (b: Uint8Array) => { let v = 0n; for (let i = 15; i >= 0; i--) v = v << 8n | BigInt(b[i]); return (at: number, n: number) => Number(v >> BigInt(at) & (1n << BigInt(n)) - 1n) }
const blend = (a: number, b: number, w: number) => (a * (64 - w) + b * w + 32) >> 6
/** BC7, modes 5 and 6: 16 texels of red, green, blue, alpha. */
function bc7(b: Uint8Array): Px {
  const g = bits(b), W4 = [0, 4, 9, 13, 17, 21, 26, 30, 34, 38, 43, 47, 51, 55, 60, 64], W2 = [0, 21, 43, 64]
  if (g(0, 7) === 64) { const e = [0, 1].map(s => [0, 1, 2, 3].map(c => g(7 + c * 14 + s * 7, 7) << 1 | g(63 + s, 1))); return Array.from({ length: 16 }, (_, i) => { const w = W4[i ? g(64 + i * 4, 4) : g(65, 3)]; return e[0].map((v, c) => blend(v, e[1][c], w)) }) }
  assert.equal(g(0, 6), 32, 'a block of an unknown mode'); const turn = g(6, 2), e = [0, 1].map(s => [0, 1, 2].map(c => { const v = g(8 + c * 14 + s * 7, 7); return v << 1 | v >> 6 })), a = [g(50, 8), g(58, 8)]
  return Array.from({ length: 16 }, (_, i) => { const w = W2[i ? g(66 + i * 2 - 1, 2) : g(66, 1)], u = W2[i ? g(97 + i * 2 - 1, 2) : g(97, 1)], o = [...e[0].map((v, c) => blend(v, e[1][c], w)), blend(a[0], a[1], u)]; if (turn) [o[turn - 1], o[3]] = [o[3], o[turn - 1]]; return o })
}
/** ASTC 4x4, one part, ends of kind 12 (red, green, blue, alpha, direct), as the packer writes them. */
function astc(b: Uint8Array): Px {
  const g = bits(b), mode = g(0, 11), two = mode === 0x442, many = mode === 0x242; assert.ok(two || many || mode === 0x53, 'a block of an unknown mode'); assert.equal(g(11, 2), 0); assert.equal(g(13, 4), 12)
  const n = two || many ? 4 : 6, v: number[] = []; let at = 17
  for (const many of [5, 3]) { const m: number[] = []; let T = 0; [2, 2, 1, 2, 1].slice(0, many).forEach((k, i) => { m.push(g(at, n)); at += n; T |= g(at, k) << [0, 2, 4, 5, 7][i]; at += k })
    let C: number, t = [0, 0, 0, 0, 0]; if ((T >> 2 & 7) === 7) { C = (T >> 5 & 7) << 2 | T & 3; t[4] = t[3] = 2 } else { C = T & 31; if ((T >> 5 & 3) === 3) { t[4] = 2; t[3] = T >> 7 } else { t[4] = T >> 7; t[3] = T >> 5 & 3 } }
    if ((C & 3) === 3) { t[2] = 2; t[1] = C >> 4; t[0] = (C >> 3 & 1) << 1 | C >> 2 & 1 & ~(C >> 3) } else if ((C >> 2 & 3) === 3) { t[2] = 2; t[1] = 2; t[0] = C & 3 } else { t[2] = C >> 4; t[1] = C >> 2 & 3; t[0] = (C >> 1 & 1) << 1 | C & 1 & ~(C >> 1) }
    m.forEach((q, i) => { const all = q & 1 ? 511 : 0, h = q >> 1, u = t[i] * (n === 4 ? 22 : 5) + (n === 4 ? h << 6 | h : h << 4 | h >> 4) ^ all; v.push(all & 128 | u >> 2) }) }
  const lo = [v[0], v[2], v[4], v[6]], hi = [v[1], v[3], v[5], v[7]], sum = (e: number[]) => e[0] + e[1] + e[2]; assert.ok(sum(hi) >= sum(lo), 'the ends would be read the other way round')
  const back = (i: number, k: number) => { let o = 0; for (let j = 0; j < k; j++) o |= g(127 - i - j, 1) << j; return o }, wide = (q: number, k: number) => { const w = k === 2 ? q * 21 : k === 3 ? q << 3 | q : q << 2 | q >> 2; return w > 32 ? w + 1 : w }, k = two ? 2 : many ? 4 : 3, own = two ? g(62, 2) : -1
  return Array.from({ length: 16 }, (_, i) => { const w = wide(back(two ? i * 4 : i * k, k), k), u = two ? wide(back(i * 4 + 2, 2), 2) : w; return lo.map((a, c) => { const s = c === own ? u : w; return (a * 257 * (64 - s) + hi[c] * 257 * s + 32 >> 6) >> 8 }) })
}
const open = { bc7, astc }
/** Picture i of a pile, level l. */
const read = (pile: Uint8Array, kind: 'bc7' | 'astc', w: number, h: number, n: number, i: number, l = 0) => { const L = levels(w, h)[l], o = new Uint8Array(L.w * L.h * 4), W = Math.ceil(L.w / 4); for (let b = 0; b < L.bytes / 16; b++) { const p = L.at * n + i * L.bytes + b * 16, t = open[kind](pile.subarray(p, p + 16)), x0 = b % W * 4, y0 = Math.floor(b / W) * 4; t.forEach((c, k) => { const x = x0 + k % 4, y = y0 + (k >> 2); if (x < L.w && y < L.h) o.set(c, (y * L.w + x) * 4) }) } return o }
const far = (a: Uint8Array, b: Uint8Array, every = 1, from = 0) => { let s = 0, n = 0; for (let i = from; i < a.length; i += every) { s += (a[i] - b[i]) ** 2; n++ } return Math.sqrt(s / n) }
const pack = async (kind: Kind, list: Uint8Array[], w: number, h: number, srgb: boolean) => { const z = await Squeezer.open(code, kind), pile = new Uint8Array(pileSize(kind, w, h, list.length)); list.forEach((p, i) => z.into(pile, i, list.length, p, w, h, srgb)); return pile }

test('squeeze: computers get BC7, phones ASTC, others plain pictures', () => {
  const has = (...l: string[]) => kindFor(f => l.includes(f)); assert.equal(has('texture-compression-bc', 'texture-compression-astc'), 'bc7'); assert.equal(has('texture-compression-astc', 'texture-compression-etc2'), 'astc'); assert.equal(has('texture-compression-etc2'), '')
})
test('squeeze: a quarter of the memory, with every smaller size down to one texel', () => {
  const L = levels(1024, 256); assert.equal(L.length, 11); assert.deepEqual([L[10].w, L[10].h], [1, 1]); assert.equal(pileSize('', 1024, 256, 3), 1024 * 256 * 12); assert.ok(pileSize('bc7', 1024, 256, 3) < 1024 * 256 * 12 / 4 * 1.34)
})
for (const kind of ['bc7', 'astc'] as const) {
  test(`squeeze: ${kind}, even colours come back, and pictures do not mix`, async () => {
    const c = [[0, 0, 0, 0], [255, 255, 255, 255], [90, 90, 90, 0], [37, 82, 21, 255], [200, 30, 90, 128]], list = c.map(v => { const p = new Uint8Array(16 * 8 * 4); for (let i = 0; i < p.length; i++) p[i] = v[i % 4]; return p }), pile = await pack(kind, list, 16, 8, true)
    for (let i = 0; i < c.length; i++) for (let l = 0; l < 5; l++) read(pile, kind, 16, 8, c.length, i, l).forEach((v, k) => assert.ok(Math.abs(v - c[i][k % 4]) <= 2, `colour ${i}, level ${l}: ${v} for ${c[i][k % 4]}`))
  })
  test(`squeeze: ${kind}, smaller sizes are the mean of the light, not of the numbers`, async () => {
    const p = new Uint8Array(8 * 8 * 4); for (let i = 0; i < 64; i++) p.fill((i + (i >> 3)) & 1 ? 255 : 0, i * 4, i * 4 + 3), p[i * 4 + 3] = (i + (i >> 3)) & 1 ? 255 : 0
    for (const [srgb, want] of [[true, 188], [false, 128]] as const) { const o = read(await pack(kind, [p], 8, 8, srgb), kind, 8, 8, 1, 0, 1); for (let i = 0; i < o.length; i += 4) { assert.ok(Math.abs(o[i] - want) <= 2, `${o[i]} for ${want}`); assert.ok(Math.abs(o[i + 3] - 128) <= 2) } }
  })
  test(`squeeze: ${kind}, leaves, far trees and flowers stay as they are`, { skip: !existsSync(A + 'veg.json') && 'plants are not baked' }, async () => {
    const meta = JSON.parse(readFileSync(A + 'veg.json', 'utf8'))
    // two leaves and the bush whose white flowers, dark leaves and gaps meet in one block; limits: a little above what was measured on 29 December 2026
    for (const [name, i, w, h, cols, limit] of [['leaf', 0, 512, 512, meta.cols, 4], ['leaf', meta.layers.indexOf('copperpod'), 512, 512, meta.cols, 7.5], ['imp', meta.plants.findIndex((p: { key: string }) => p.key === 'bougwhite'), 1024, 256, meta.imp.cols, 7.5]] as const) {
      const cell = async (k: string) => sharp(`${A}${name}-${k}.webp`, { limitInputPixels: false }).extract({ left: i % cols * w, top: Math.floor(i / cols) * h, width: w, height: h }).removeAlpha().toColourspace('srgb').raw().toBuffer(), a = await cell('col'), b = await cell('cut'), px = new Uint8Array(w * h * 4); for (let k = 0; k < w * h; k++) { px[k * 4] = a[k * 3]; px[k * 4 + 1] = a[k * 3 + 1]; px[k * 4 + 2] = a[k * 3 + 2]; px[k * 4 + 3] = b[k * 3] }
      const o = read(await pack(kind, [px], w, h, true), kind, w, h, 1, 0), e = [0, 1, 2, 3].map(c => far(px, o, 4, c)); assert.ok(Math.max(...e) < limit, `${name} ${i}: ${e.map(v => v.toFixed(1))}`)
    }
  })
}
