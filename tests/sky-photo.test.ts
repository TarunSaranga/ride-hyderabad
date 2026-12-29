// The photographed clouds: what the packer makes of the shipped scans, and that they bring shapes, not light of their own.
import test from 'node:test'
import assert from 'node:assert/strict'
import sharp from 'sharp'
import { pack, TOP, type Pixels } from '../src/sky/photo-pack.ts'
const W = 2048, H = 512, open = async (n: string): Promise<Pixels> => ({ data: await sharp(`public/assets/sky/${n}.s.avif`).ensureAlpha().extract({ left: 0, top: 0, width: W, height: H }).raw().toBuffer(), width: W, height: H })
const got = pack(await open('cloudy'), await open('monsoon'), await open('night'))
const row = (deg: number) => Math.round((1 - deg / 90) * H), mean = (y: number, c: number, x0 = 0, x1 = W) => { let v = 0; for (let x = x0; x < x1; x++) v += got[(y * W + x) * 4 + c]!; return v / (x1 - x0) / 255 }
test('overcast and night leave the mean light at every height as it was', () => {
  for (const c of [2, 3]) for (const deg of [2, 5, 10, 20, 35, 50, 70, 85]) { const m = mean(row(deg), c) * TOP; assert.ok(m > 0.85 && m < 1.15, `channel ${c} at ${deg} degrees: ${m.toFixed(3)}`) }
})
test('the overcast has light and dark in it, and next to nothing is cut off at the top', () => {
  let cut = 0, lo = 9, hi = 0; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) cut += +(got[(y * W + x) * 4 + 2]! === 255); for (let x = 0; x < W; x += 64) { const v = mean(row(9), 2, x, x + 64) * TOP; lo = Math.min(lo, v); hi = Math.max(hi, v) }
  assert.ok(cut / (W * H) < 0.002, `${cut} cut off`); assert.ok(hi / lo > 1.4, `${lo} to ${hi}`)
})
test('heaps stand in clear sky: at ten degrees some of the sky is covered, most is not', () => {
  let full = 0, none = 0; for (let y = row(16); y < row(6); y++) for (let x = 0; x < W; x++) { const a = got[(y * W + x) * 4 + 1]!; full += +(a > 200); none += +(a < 20) } const n = (row(6) - row(16)) * W
  assert.ok(full / n > 0.1 && full / n < 0.5, `covered ${full / n}`); assert.ok(none / n > 0.4, `clear ${none / n}`)
})
test('skies of unlike size are refused', () => { const p = { data: new Uint8Array(16), width: 2, height: 2 }; assert.throws(() => pack(p, { ...p, width: 1 }, p)) })
