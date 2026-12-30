// What the weather carries past the rider: dust and dry leaves in a squall, hailstones, and the sheets of heavy rain farther off.
// Three instanced draws, hidden when there is nothing to show. All movement is in the vertex shader (sky/rain.ts does the drops near by).
import { BufferAttribute, DoubleSide, InstancedBufferAttribute, InstancedBufferGeometry, Mesh, MeshBasicNodeMaterial } from 'three/webgpu'
import { abs, attribute, cameraPosition, cos, cross, exp, float, floor, fract, max, min, mix, normalize, select, sin, smoothstep, time, uniform, uv, varying, vec2, vec3 } from 'three/tsl'
import { fleeting } from '../core/fleeting'
import { roof } from '../sky/rain'
import type { Ctx } from '../core/types'
type N = any
const T = (n: any): N => n
function quads(count: number, seed: number) {
  const g = new InstancedBufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); g.setAttribute('uv', new BufferAttribute(new Float32Array([0, 0, 1, 0, 1, 1, 0, 1]), 2)); g.setIndex([0, 1, 2, 0, 2, 3])
  const s = new Float32Array(count * 4); let q = seed; for (let i = 0; i < s.length; i++) s[i] = (q = q * 16807 % 2147483647) / 2147483647; g.setAttribute('seed', new InstancedBufferAttribute(s, 4)); g.instanceCount = 0; return g
}
export class Air {
  count = 0; private litter: Mesh; private stones: Mesh; private sheets: Mesh; private most: [number, number, number]
  private dust = uniform(0); private hail = uniform(0); private rain = uniform(0)
  constructor(ctx: Ctx) {
    const lv = ctx.quality.level, u = ctx.env.u as N, [a, b, c] = this.most = ([[70, 120, 0], [160, 350, 30], [300, 700, 56], [450, 1100, 80]] as [number, number, number][])[lv]!, under = (xz: N): N => roof.at ? roof.at(xz) : T(cameraPosition).y.sub(1.6)
    const seed = T(attribute<'vec4'>('seed', 'vec4')), at = T(attribute<'vec3'>('position', 'vec3')), cam = T(cameraPosition), sky = T(u.hazeAway).add(u.hazeSun).mul(0.5), add = (g: InstancedBufferGeometry, m: MeshBasicNodeMaterial, name: string) => { m.name = 'rain ' + name; m.transparent = true; m.depthWrite = false; m.fog = false; m.side = DoubleSide; const o = new Mesh(g, m); o.name = m.name; o.frustumCulled = false; o.matrixAutoUpdate = false; o.visible = false; o.renderOrder = 2001; ctx.scene.add(o); return o }
    { // Litter: every fourth a soft puff of dust, the others leaves and scraps that tumble. They fill a box round the camera and wrap in it.
      const B = vec3(34, 5, 34), puff = seed.w.lessThan(0.25), way = vec3(T(u.drift).x, 0, T(u.drift).y).mul(seed.w.mul(0.5).add(0.6)), hop = abs(sin(T(time).mul(seed.w.mul(2).add(1.3)).add(seed.x.mul(40)))).mul(seed.y.mul(1.4))
      const q = fract(vec3(seed.x, 0, seed.z).add(way.sub(cam).div(B))).mul(B).add(cam).sub(vec3(17, 0, 17)).toVar(), y = under(q.xz).add(select(puff, seed.y.mul(1.6).add(0.3), hop.add(0.05))), p = vec3(q.x, y, q.z), d = p.sub(cam).length()
      const right = normalize(cross(p.sub(cam), vec3(0, 1, 0))), spin = T(time).mul(seed.y.mul(7).add(3)).add(seed.x.mul(50)), size = select(puff, seed.y.mul(1.1).add(0.7), seed.y.mul(0.03).add(0.018)), flat = select(puff, float(1), cos(spin.mul(1.7)).mul(0.85).add(0.1)), cs = select(puff, float(1), cos(spin)), sn = select(puff, float(0), sin(spin)), x = at.x.mul(cs).sub(at.y.mul(sn)), h = at.x.mul(sn).add(at.y.mul(cs)).mul(flat)
      const m = new MeshBasicNodeMaterial(); m.positionNode = p.add(right.mul(x.mul(size))).add(vec3(0, 1, 0).mul(h.mul(size)))
      const light = T(u.ground).mul(0.42).add(sky.mul(0.25)), leaf = mix(vec3(0.24, 0.15, 0.06), vec3(0.30, 0.27, 0.10), fract(seed.x.mul(17))), scrap = select(fract(seed.z.mul(31)).lessThan(0.12), vec3(0.75, 0.74, 0.70), leaf), w = T(uv()).mul(2).sub(1), rr = w.dot(w), isPuff = varying(select(puff, float(1), float(0)))
      m.colorNode = mix(varying(light.mul(scrap)), varying(sky.mul(vec3(0.86, 0.74, 0.56))), isPuff); m.opacityNode = mix(smoothstep(1, 0.7, abs(w.x).add(w.y.mul(w.y).mul(0.6)).add(abs(w.y).mul(0.35))), exp(rr.mul(-3.2)).mul(smoothstep(1, 0.6, rr)).mul(0.2), isPuff).mul(varying(smoothstep(17, 11, d).mul(smoothstep(0.6, 2, d)).mul(T(this.dust)))); this.litter = add(quads(a, 11), m, 'litter')
    }
    { // Hail: a stone falls for a third of its time and then hops twice, each time lower. guess: 8 to 14 mm across, a common size here.
      const life = T(time).mul(1.15).add(seed.w.mul(23)), turn = floor(life), f = fract(life), h = (v: N, k: number) => fract(sin(v.mul(127.1).add(turn.mul(k))).mul(43758.5453)), B = 20, xz = fract(vec2(h(seed.x, 11.7), h(seed.y, 7.3)).sub(cam.xz.div(B))).mul(B).add(cam.xz).sub(B / 2).toVar(), go = vec2(h(seed.z, 5.1), h(seed.z, 3.7)).sub(0.5)
      const t = f.div(1.15), t0 = 0.3, after = t.sub(t0), hop1 = after.mul(2).sub(after.mul(after).mul(9.81 / 2)), a2 = after.sub(0.408), hop2 = a2.mul(1).sub(a2.mul(a2).mul(9.81 / 2)), up = select(t.lessThan(t0), float(t0).sub(t).mul(15), max(select(after.lessThan(0.408), hop1.mul(seed.x.mul(0.8).add(0.2)), hop2.mul(seed.x)), 0)), y = under(xz).add(up).add(0.008), p = vec3(xz.x, y, xz.y).add(vec3(go.x, 0, go.y).mul(max(after, 0).mul(0.9))), d = p.sub(cam).length()
      const right = normalize(cross(p.sub(cam), vec3(0, 1, 0))), size = max(seed.w.mul(0.003).add(0.004), d.mul(0.0007)), long = select(t.lessThan(t0), float(9), float(1)), m = new MeshBasicNodeMaterial(); m.positionNode = p.add(right.mul(at.x.mul(size))).add(vec3(0, 1, 0).mul(at.y.mul(size).mul(long)))
      const w = T(uv()).mul(2).sub(1); m.colorNode = T(varying)(sky.mul(1.15).add(vec3(0.10, 0.085, 0.065).mul(u.night))); m.opacityNode = smoothstep(1, 0.6, w.dot(w)).mul(varying(select(t.lessThan(t0), float(0.45), float(0.7)).mul(smoothstep(1, 0.85, f)).mul(smoothstep(11, 6, d)))); this.stones = add(quads(b, 23), fleeting(m), 'hail')
    }
    { // Sheets of rain between 12 and 60 m, where single drops can no longer be drawn: upright cards with fine falling lines, denser and paler in gusts.
      const ang = seed.x.mul(6.2832), R = seed.y.mul(seed.y).mul(44).add(13), c0 = floor(cam.xz.div(8)).mul(8), foot = c0.add(vec2(cos(ang), sin(ang)).mul(R)), p0 = vec3(foot.x, cam.y.sub(4), foot.y) /* their feet are in the ground, which hides them */, to = p0.sub(cam), d = to.xz.length(), right = normalize(cross(vec3(to.x, 0, to.z), vec3(0, 1, 0))), wide = R.mul(0.3).add(2), tall = R.mul(0.55).add(7), slant = vec3(T(u.wind).x, 0, T(u.wind).y).mul(-1.1 / 8.6)
      const hgt = at.y.mul(0.5).add(0.5).mul(tall), m = new MeshBasicNodeMaterial(); m.positionNode = p0.add(right.mul(at.x.mul(wide))).add(vec3(0, 1, 0).add(slant).mul(hgt))
      const w = T(uv()), n = varying(wide.mul(9)), col = w.x.mul(n), id = T(floor(col)), k = fract(T(sin)(id.mul(91.7).add(varying(seed.z.mul(70)))).mul(43758.5453)), y = w.y.mul(varying(tall)).div(k.mul(1.5).add(2)).add(T(time).mul(k.mul(1.2).add(3.4))).add(k.mul(19)), line = smoothstep(0, 0.35, fract(y)).mul(smoothstep(1, 0.75, fract(y))).mul(abs(fract(col).sub(0.5)).mul(2).oneMinus()), gust = varying(sin(T(time).mul(0.8).add(seed.w.mul(40))).mul(0.35).add(0.65))
      m.colorNode = T(varying)(sky.mul(0.78).add(vec3(0.10, 0.085, 0.065).mul(u.night)).add(vec3(0.5, 0.6, 0.9).mul(u.flash))); m.opacityNode = mix(line.mul(0.6).add(0.06), float(0.24), varying(smoothstep(14, 42, d)).mul(0.75)).mul(gust).mul(smoothstep(0, 0.12, w.y)).mul(smoothstep(1, 0.25, w.y)).mul(smoothstep(0, 0.45, w.x)).mul(smoothstep(1, 0.55, w.x)).mul(varying(smoothstep(8, 14, d))).mul(min(T(this.rain), 1)).mul(0.36); this.sheets = add(quads(Math.max(1, c), 37), m, 'sheets')
    }
  }
  update(_dt: number, ctx: Ctx) {
    const e = ctx.env, w = Math.hypot(e.wind.x, e.wind.y), blow = Math.max(e.dust, Math.min(1, Math.max(0, w - 3.2) / 5) * Math.max(0, 1 - 1.4 * e.wet)), open = 1 - e.cover, pour = Math.max(0, (e.rain - 0.35) / 0.65) * open, [a, b, c] = this.most
    roof.wanted = blow > 0.02 || e.hail > 0.02; const show = (m: Mesh, n: number) => { m.visible = n > 0; (m.geometry as InstancedBufferGeometry).instanceCount = n; return n }
    this.dust.value = Math.min(1, blow * 2); this.hail.value = e.hail; this.rain.value = pour
    this.count = show(this.litter, blow > 0.02 ? Math.round(a * Math.min(1, 0.2 + blow)) : 0) + show(this.stones, e.hail > 0.02 ? Math.round(b * e.hail * (0.4 + 0.6 * open)) : 0) + show(this.sheets, pour > 0.02 ? Math.round(c * (0.4 + 0.6 * pour)) : 0)
  }
}
