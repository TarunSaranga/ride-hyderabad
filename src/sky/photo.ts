// Photographed clouds (the HDRI scans in public/assets/sky): far heaps along the horizon in fair weather, the grey deck in bad weather, the lit murk of a cloudy night.
// The game's own clouds stay: they drift, throw shadows and hide the sun, which a photo cannot. The photo stands behind them, where a heap is a few pixels high and shape is all one sees.
// Of the five scans, `haze` and `warm` are not used: they hold no cloud, only a smooth sky of another country, and the air model is fitted to 46 days of photos from here (docs/research/look.md).
import { DataTexture, LinearFilter, LinearMipmapLinearFilter, NoColorSpace, RGBAFormat, ClampToEdgeWrapping, RepeatWrapping, UnsignedByteType, type WebGPURenderer } from 'three/webgpu'
import { asin, atan, exp, float, max, mix, renderGroup, smoothstep, texture, uniform, vec2 } from 'three/tsl'
import type { Env } from '../core/env'
import type { Assets } from '../core/assets'
import { SKIES } from '../core/texindex'
import type { Clouds } from './clouds'
import { TOP } from './photo-pack'
const BLANK = new Uint8Array(4)
/** Wind turns the far picture this much a second, in turns: a heap 15 km off in a wind of 10 m/s. */
const TURN = 10 / 15000 / 6.2831853
export class Photo {
  tex: DataTexture; /** 0 until the picture is on the GPU, then 1 within two seconds */ on = uniform(0).setGroup(renderGroup); private turn = uniform(0).setGroup(renderGroup); private env: Env; ready = false; failed = ''
  constructor(env: Env) {
    this.env = env; const t = this.tex = new DataTexture(BLANK, 1, 1, RGBAFormat, UnsignedByteType); t.colorSpace = NoColorSpace; t.wrapS = RepeatWrapping; t.wrapT = ClampToEdgeWrapping; t.magFilter = LinearFilter; t.minFilter = LinearMipmapLinearFilter; t.generateMipmaps = true; t.name = 'photographed clouds'; t.needsUpdate = true
  }
  /** Fetches and unpacks beside the game. Without it (an old browser, a lost file) the sky is the computed one. */
  async load(assets: Assets, renderer: WebGPURenderer, large: boolean) {
    try {
      const pics = await Promise.all(['cloudy', 'monsoon', 'night'].map(async n => { const s = SKIES.find(k => k.name === n)!; return new Blob([await assets.bin(large ? s.back : s.backPhone)], { type: 'image/avif' }) }))
      const got = await new Promise<{ data: Uint8Array; width: number; height: number }>((yes, no) => { const w = new Worker(new URL('./photo.worker.ts', import.meta.url), { type: 'module' }); w.onmessage = e => { w.terminate(); if (e.data.error) no(new Error(e.data.error)); else yes(e.data) }; w.onerror = e => { w.terminate(); no(new Error(e.message || 'worker')) }; w.postMessage(pics) })
      const t = this.tex; t.dispose(); t.image = got as any; t.needsUpdate = true; renderer.initTexture(t); this.ready = true
    } catch (e) { this.failed = String(e); console.warn('[sky] no photographed clouds:', this.failed) }
  }
  step(dt: number) { this.turn.value = (this.turn.value + dt * TURN) % 1; if (this.ready && this.on.value < 1) this.on.value = Math.min(1, this.on.value + (dt || 0.016) / 2) }
  /** One read: r light on far heaps, g their cover, b overcast, a night, the last two as light over the mean. The light on the city needs no fine detail. */
  read(d: any, eye: boolean): any { const p = texture(this.tex, vec2(atan(d.z, d.x).div(6.2831853).add(0.5).add(this.turn), float(1).sub(asin(max(d.y, 0).min(1)).div(1.5707963)))) as any; return p.level(eye ? 0 : 3) }
  /** Far heaps over the clear sky, lit like the game's own clouds. They thin out upwards, where near clouds with depth take over, and into the haze below. */
  far(col: any, p: any, d: any, clouds: Clouds): any {
    const u = this.env.u, c = clouds.u, amount = smoothstep(0.03, 0.22, u.cloud).mul(smoothstep(0.75, 0.55, u.cloud)).mul(float(1).sub(u.night as any)).mul(this.on)
    const veil = exp(float(2200).div(max(d.y, 0.03)).mul(c.veil)), lit = p.r.mul(p.r)
    const light = (c.sun as any).mul(lit.mul(0.62).add(0.03)).add((c.up as any).mul(lit.mul(0.5).add(0.4)))
    return mix(col, light, p.g.mul(amount).mul(veil).mul(smoothstep(0.03, 0.09, d.y)).mul(smoothstep(0.36, 0.17, d.y)))
  }
  /** What the closed deck is multiplied by: the photo's light and dark, calm towards the haze. Its mean at every height is 1. */
  deck(p: any, d: any): any { return mix(float(1), p.b.mul(TOP), smoothstep(0, 0.1, d.y).mul(this.on)) }
  /** The same for a cloudy night sky lit from below. */
  murk(p: any, d: any): any { const u = this.env.u; return mix(float(1), p.a.mul(TOP), smoothstep(0.02, 0.14, d.y).mul(this.on).mul(smoothstep(0.55, 1, u.night)).mul(smoothstep(0.1, 0.45, u.cloud)).mul(0.8)) }
}
