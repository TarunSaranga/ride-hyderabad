// A stroke of lightning one can see: a jagged channel with a few branches, drawn while the flash of sky/index.ts lasts. About every second
// stroke stays inside the cloud and only lights it. One draw, and only while it flashes.
import { BufferAttribute, BufferGeometry, DoubleSide, DynamicDrawUsage, Mesh, MeshBasicNodeMaterial } from 'three/webgpu'
import { float, smoothstep, uniform, uv, vec3 } from 'three/tsl'
import { shining } from '../core/fleeting'
import type { Ctx } from '../core/types'
const MAIN = 34, ARMS = 5, ARM = 9, SEG = MAIN + ARMS * ARM
export class Bolt {
  private mesh: Mesh; private pos = new Float32Array(SEG * 12); private seen = 0; private cloud = false; private lit = uniform(0); private turn = 1
  constructor(ctx: Ctx) {
    const g = new BufferGeometry(), p = new BufferAttribute(this.pos, 3), t = new Float32Array(SEG * 8), ix = new Uint16Array(SEG * 6); p.setUsage(DynamicDrawUsage)
    for (let i = 0; i < SEG; i++) { t.set([0, 0, 1, 0, 1, 1, 0, 1], i * 8); ix.set([0, 1, 2, 0, 2, 3].map(k => k + i * 4), i * 6) }
    g.setAttribute('position', p); g.setAttribute('uv', new BufferAttribute(t, 2)); g.setIndex(new BufferAttribute(ix, 1))
    const m = new MeshBasicNodeMaterial(), x = (uv() as any).x.mul(2).sub(1).abs(); m.name = 'rain bolt'; m.fog = false; m.side = DoubleSide; shining(m); m.opacityNode = float(0.5) /* a flash is gone in a moment: this marks it for the upscaling */
    m.colorNode = vec3(0.82, 0.86, 1).mul(smoothstep(0.4, 0.12, x).mul(5).add(smoothstep(1, 0, x).pow(3).mul(0.6))).mul((this.lit as any).mul(2)); this.mesh = new Mesh(g, m); this.mesh.name = m.name; this.mesh.frustumCulled = false; this.mesh.matrixAutoUpdate = false; this.mesh.visible = false; this.mesh.renderOrder = 1001; ctx.scene.add(this.mesh)
  }
  private r() { this.turn = this.turn * 48271 % 2147483647; return this.turn / 2147483647 }
  /** One piece from a to b, `w` wide, seen from the rider at bearing `az`. */
  private put(i: number, ax: number, ay: number, az: number, bx: number, by: number, bz: number, w: number, sx: number, sz: number) { const o = i * 12, P = this.pos; P[o] = ax - sx * w; P[o + 1] = ay; P[o + 2] = az - sz * w; P[o + 3] = ax + sx * w; P[o + 4] = ay; P[o + 5] = az + sz * w; P[o + 6] = bx + sx * w; P[o + 7] = by; P[o + 8] = bz + sz * w; P[o + 9] = bx - sx * w; P[o + 10] = by; P[o + 11] = bz - sz * w }
  private strike(ctx: Ctx) {
    const s = ctx.env.strike, c = ctx.camera.position, fx = Math.sin(s.az), fz = -Math.cos(s.az), sx = -fz, sz = fx, far = Math.min(s.far, 3200); this.turn = 1 + (s.n * 7919) % 2147483000; this.cloud = this.r() < 0.45
    // Cloud base some 900 m up. The channel wanders; its width is what a bright line looks like at that distance, not its real few centimetres.
    const top = c.y + 700 + 300 * this.r(), step = top / MAIN, w = far * 0.007; let x = (this.r() - 0.5) * 300, d = far, y = top, arm = 0; const at = (u: number, v: number) => [c.x + fx * v + sx * u, c.z + fz * v + sz * u] as const; this.pos.fill(0)
    for (let i = 0; i < MAIN; i++) {
      const [ax, az] = at(x, d), y0 = y, x0 = x, d0 = d; x += (this.r() - 0.5) * step * 1.7; d += (this.r() - 0.5) * step; y -= step; const [bx, bz] = at(x, d); this.put(i, ax, y0, az, bx, y, bz, w, sx, sz)
      if (arm < ARMS && i > 4 && i < 26 && this.r() < 0.28) { const side = this.r() < 0.5 ? -1 : 1; let u = x0, v = d0, h = y0; for (let k = 0; k < ARM; k++) { const [px, pz] = at(u, v), h0 = h; u += side * step * (0.4 + 0.8 * this.r()); h -= step * (0.3 + 0.7 * this.r()); const [qx, qz] = at(u, v); this.put(MAIN + arm * ARM + k, px, h0, pz, qx, h, qz, w * 0.45 * (1 - k / ARM), sx, sz) } arm++ }
    }
    this.mesh.geometry.attributes.position!.needsUpdate = true
  }
  update(ctx: Ctx) { const e = ctx.env; if (e.strike.n !== this.seen) { this.seen = e.strike.n; this.strike(ctx) } const on = e.flash > 0.03 && !this.cloud && e.strike.n > 0; this.mesh.visible = on; if (on) this.lit.value = Math.min(1.2, e.flash) * Math.exp(-e.strike.far * 0.00012) }
}
