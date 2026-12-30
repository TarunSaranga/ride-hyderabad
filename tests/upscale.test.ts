// Upscaling: how many pixels are drawn, how the camera is shifted, and where a point was in the last picture. Run: node --test tests/upscale.test.ts
import test from 'node:test'
import assert from 'node:assert/strict'
import { PerspectiveCamera, Vector3 } from 'three'
import { CustomBlending, MeshBasicNodeMaterial, MinEquation, OneFactor, OneMinusSrcAlphaFactor, SrcAlphaFactor, ZeroFactor } from 'three/webgpu'
import { PASSING, SWAYS, WAVES, fleeting, shining } from '../src/core/fleeting.ts'
import { LEAST, SHARE, rounds, shake, sizes } from '../src/core/upscale.ts'
import { toPicture, toWorld } from '../src/core/velocity.ts'
import { Quality } from '../src/core/quality.ts'
const near = (a: number, b: number, what = '', e = 1e-6) => assert.ok(Math.abs(a - b) < e, `${what} ${a} is not ${b}`)
test('a fine screen shows as many pixels as before, of which two thirds each way are drawn', () => { const s = sizes(1.5, 1.5, 2); near(s.out, 1.5); near(s.share, SHARE) })
test('no more pixels than the screen has, and never fewer drawn than asked for', () => { const s = sizes(1.5, 1.5, 1); near(s.out, 1); near(s.share, 1); const t = sizes(1.15, 1.15, 1); near(t.out, 1); near(t.share, 1.15 * SHARE) })
test('while the quality gives way the canvas stays as it is and fewer pixels are drawn, until that is too few', () => {
  const s = sizes(1.2, 1.5, 2); near(s.out, 1.5); near(s.out * s.share, 1.2 * SHARE); const t = sizes(0.6, 1.5, 2); near(t.share, LEAST); near(t.out * t.share, 0.6 * SHARE)
  for (const screen of [1, 1.25, 1.5, 2, 3]) for (const most of [1, 1.15, 1.5, 2]) for (let r = most; r > 0.4; r -= 0.05) { const { out, share } = sizes(r, most, screen); assert.ok(share >= LEAST - 1e-9 && share <= 1 + 1e-9 && out <= Math.max(screen, 1) + 1e-9, `${screen} ${most} ${r}: ${out} ${share}`); near(out * share, Math.min(Math.max(screen, 1), r * SHARE), 'drawn') }
})
test('the shifts stay within a pixel, lie evenly round its middle and meet every pixel of the finished picture', () => {
  for (const share of [1, SHARE, LEAST]) {
    const n = rounds(share), all = Array.from({ length: n }, (_, i) => shake(i, n)); assert.deepEqual(shake(n, n), shake(0, n))
    for (const k of [0, 1]) { assert.ok(all.every(s => Math.abs(s[k]) <= 0.5)); near(all.reduce((a, s) => a + s[k], 0) / n, 0, 'middle', 0.07) }
    // Drawn pixel m shows the point m + 0.5 - shift. How far is the middle of each finished pixel from the nearest point it was shown by?
    for (let y = 0; y < 6; y++) for (let x = 0; x < 6; x++) { let d = 9; for (const [sx, sy] of all) { const f = (v: number, s: number) => { const q = (v + 0.5) * share + s, m = Math.floor(q); return (q - m - 0.5) / share }; d = Math.min(d, Math.hypot(f(x, sx), f(y, sy))) } assert.ok(d < 0.36, `${share}: ${d} at ${x} ${y}`) }
  }
})
test('a point that stands still is found where the last camera saw it, also after a change of the angle of view', () => {
  const old = new PerspectiveCamera(68, 1.6, 0.1, 7000), now = new PerspectiveCamera(75, 1.6, 0.1, 7000); old.position.set(3, 2, 9); old.rotation.set(-0.05, 0.4, 0.02, 'YXZ'); now.position.set(3.2, 2.1, 8.7); now.rotation.set(-0.06, 0.42, 0, 'YXZ'); for (const c of [old, now]) { c.updateMatrixWorld(); c.updateProjectionMatrix() }
  const mul = (m: number[], x: number, y: number, z: number) => [0, 1, 2].map(r => m[r] * x + m[3 + r] * y + m[6 + r] * z), P = new Vector3(-4, 1, -12), see = P.clone().project(now), z = -P.clone().applyMatrix4(now.matrixWorldInverse).z
  const w = mul(toWorld(now), see.x, see.y, 1).map(v => v * z); near(w[0], P.x - now.position.x, 'x'); near(w[1], P.y - now.position.y, 'y'); near(w[2], P.z - now.position.z, 'z')
  const q = mul(toPicture(old), w[0] + now.position.x - old.position.x, w[1] + now.position.y - old.position.y, w[2] + now.position.z - old.position.z), was = P.clone().project(old); near(q[0] / q[2], was.x, 'x'); near(q[1] / q[2], was.y, 'y'); near(q[2], -P.clone().applyMatrix4(old.matrixWorldInverse).z, 'depth')
})
test('with upscaling no quality asks for samples, without it nothing changes', () => {
  const q = new Quality(), was = [0, 1, 2, 3].map(l => { q.level = l as 0; return q.p }); q.upscale(); for (const l of [0, 1, 2, 3] as const) { q.level = l; assert.deepEqual(q.p, { ...was[l], samples: 0 }) }
  q.on(null); q.level = 2; assert.equal(q.p.samples, 0); const p = new Quality(); p.level = 2; assert.equal(p.p.samples, 4)
})
test('what falls or splashes leaves its opacity in the alpha of the picture, whatever is behind it, and light that is added never more than 1', () => {
  const m = fleeting(new MeshBasicNodeMaterial()); assert.equal(m.blendEquationAlpha, MinEquation); assert.ok(m.blendSrcAlpha === OneFactor && m.blendDstAlpha === OneFactor, 'WebGPU takes no other factors with "min"'); assert.ok(m.transparent && !m.depthWrite && m.alphaTest > 0)
  assert.ok(m.blendSrc === SrcAlphaFactor && m.blendDst === OneMinusSrcAlphaFactor && m.blending === CustomBlending, 'blended as before'); const l = shining(new MeshBasicNodeMaterial()); assert.ok(l.blendSrcAlpha === OneFactor && l.blendDstAlpha === ZeroFactor)
  assert.ok(PASSING < WAVES && WAVES < SWAYS && SWAYS < 1)
})
