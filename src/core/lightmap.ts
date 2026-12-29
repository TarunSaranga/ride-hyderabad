// Baked light: how much of the sky each street and wall sees past the houses, and what the walls round it throw back, from the files of tools/bake-lightmap.mjs. Lanes between tall houses are dim, open roads as
// bright as before, and a red wall warms the one across the street. Only the share is baked; hour, clouds and rain come from the light of the moment, so it holds by day and night. ?light=0 switches it off.
// Like the map for glass (reflect.ts) it is a window of blocks that wraps round and follows the rider: the city may grow, neither memory nor the wait at the start does.
import { Box3, DataArrayTexture, DataTexture, LinearFilter, NoColorSpace, RedFormat, RepeatWrapping, RGBAFormat, UnsignedByteType, Vector3, type Texture } from 'three/webgpu'
import * as TSL from 'three/tsl'
import { type Baked, BLOCK, fileOf, GROUND, hasBlock, HEIGHTS, LAYERS, unpack, WALLS } from './lightmap-file'
import type { Ctx } from './types'
type N = any
const { abs, cameraPosition, clamp, dot, float, length, max, min, mix, select, smoothstep, texture, uniform, renderGroup, vec3, vec4 } = TSL as N
/** Blocks side by side in the window. */ export const SPAN = 4
/** From here on, in metres from the eye, the baked light fades out, and it is gone at the second number: the window reaches at least that far whichever way the rider goes. */ export const FADE = [480, 640]
/** A block may be left behind this far (in blocks) before the window moves on, so that riding to and fro along a border fetches nothing. */ const HOLD = 0.7
export const windowAt = (x: number, z: number, was: { i: number; j: number } | null) => { const one = (v: number, w?: number) => { const c = v / BLOCK - SPAN / 2; return w === undefined || Math.abs(c - w) > HOLD ? Math.round(c) : w }; return { i: one(x, was?.i), j: one(z, was?.j) } }
export const slotOf = (i: number, j: number) => (j & SPAN - 1) * SPAN + (i & SPAN - 1)
/**
 * The light of the sky (env.u.ambient) is already set for a usual street, not for an open field. So these shares count as "all of it": the middle one of the main roads for the ground, of all streets for walls
 * (measured over the points of roads.json: ground 0.91 on primary roads, 0.72 in residential streets; walls 0.73 and 0.52). guess: rounded down a little, so that only what is really hemmed in gets darker.
 */
const USUAL = { ground: 0.85, wall: 0.7 }

export class Lightmap {
  readonly off: boolean; /** 0 until the blocks round the rider are in, then up to 1 */ on = (uniform(0) as N).setGroup(renderGroup)
  private ground: N; private walls: N; private light: N; private big: { ground: Texture; walls: Texture; a: Texture; b: Texture } | null = null
  private have: string[] = Array(SPAN * SPAN).fill(''); private due = new Set<string>(); private come: { i: number; j: number; b: Baked }[] = []; private failed = new Set<string>(); private win: { i: number; j: number } | null = null; private then = 0
  /** what it cost, longest in ms */ times = { blocks: 0, unpack: 0, upload: 0 }
  /** `light`: env.u.bounce */ constructor(light: N, how: string | null = null) {
    this.off = how === '0'; this.light = light
    this.ground = texture(this.plane(new Uint8Array([255]), 1)); this.walls = texture(this.pile(new Uint8Array(LAYERS * 4).fill(255), 1))
  }
  private set<T extends Texture>(t: T, name: string): T { t.magFilter = t.minFilter = LinearFilter; t.wrapS = t.wrapT = RepeatWrapping; t.generateMipmaps = false; t.colorSpace = NoColorSpace; t.unpackAlignment = 1; t.name = name; t.needsUpdate = true; return t }
  private plane(px: Uint8Array | null, n: number) { return this.set(new DataTexture(px as N, n, n, RedFormat, UnsignedByteType), 'baked light, ground') }
  private pile(px: Uint8Array | null, n: number) { const t = new DataArrayTexture(px as N, n, n, LAYERS); t.format = RGBAFormat; t.type = UnsignedByteType; return this.set(t as unknown as Texture, 'baked light, walls') }

  // ---- shader
  private uv(p: N): N { return p.xz.div(SPAN * BLOCK) }
  private near(p: N): N { const d = p.xz.sub(cameraPosition.xz); return smoothstep(FADE[1], FADE[0], length(d)).mul(this.on) }
  /** What the walls in the way throw back; `shut` is their share. */
  private back(p: N, shut: N): N { const c = this.walls.sample(this.uv(p)).depth(LAYERS - 1).level(0).rgb; return c.mul(c).mul(this.light).mul(shut) }
  /** Level ground at `p`. xyz: light to add, before the colour of the ground; w: factor for the light of the sky. */
  street(p: N): N {
    if (this.off) return vec4(0, 0, 0, 1)
    const v = this.ground.sample(this.uv(p)).level(0).r.toVar(), k = this.near(p).toVar(); return vec4(this.back(p, v.oneMinus()).mul(k), mix(float(1), min(v.div(USUAL.ground), 1), k))
  }
  /** A surface of a building, `h` metres above the street, facing `n`. `cheap`: one height and one colour, for what is far away and for weak machines. */
  wall(p: N, n: N, h: N, cheap = false): N {
    if (this.off) return vec4(0, 0, 0, 1)
    // Asked a little in front of the wall: the bake knows both sides of a house, but not which one is meant.
    const q = p.add(vec3(n.x, 0, n.z).mul(3)).toVar(), uv = this.uv(q), a = max(vec4(n.x, n.z, n.x.negate(), n.z.negate()), 0), w = a.mul(a).toVar(), flat = max(dot(w, vec4(1)), 1e-3), up = clamp(abs(n.y), 0, 1).toVar()
    const sees = (l: N): N => { const t = this.walls.sample(uv).depth(l).level(0).toVar(); return mix(dot(t, w).div(flat), dot(t, vec4(0.25)), up) }, [H0, H1, H2] = HEIGHTS
    const v = (cheap ? sees(select(h.lessThan((H0 + H1) / 2), 0, select(h.lessThan((H1 + H2) / 2), 1, 2)).toInt()) : (() => { const low = h.lessThan(H1), t = select(low, h.sub(H0).div(H1 - H0), h.sub(H1).div(H2 - H1)).clamp(0, 1), l = select(low, 0, 1).toInt().toVar(); return mix(sees(l), sees(l.add(1)), t) })()).toVar()
    // Above the highest layer the houses across the street end one after the other.
    v.assign(mix(v, float(1), smoothstep(H2, H2 * 3, h))); const k = this.near(p).toVar()
    return vec4((cheap ? this.light.mul(0.4).mul(v.oneMinus()) : this.back(q, v.oneMinus())).mul(k), mix(float(1), min(v.div(USUAL.wall), 1), k))
  }

  // ---- upkeep
  /** Once a frame: asks for what is missing, nearest first and three at a time, and gives at most one block (80 kB) to the graphics card. */
  tick(ctx: Ctx) {
    if (this.off) return; const now = performance.now(), dt = Math.min(0.1, (now - this.then) / 1000), { x, z } = ctx.camera.position; this.then = now; const w = this.win = windowAt(x, z, this.win)
    if (this.due.size < 3) {
      const list: [number, number, number][] = []; for (let j = w.j; j < w.j + SPAN; j++) for (let i = w.i; i < w.i + SPAN; i++) { const k = i + '_' + j; if (this.have[slotOf(i, j)] !== k && !this.due.has(k)) list.push([Math.hypot((i + 0.5) * BLOCK - x, (j + 0.5) * BLOCK - z), i, j]) }
      if (list.length) { list.sort((a, b) => a[0] - b[0]); for (const [, i, j] of list.slice(0, 3 - this.due.size)) this.fetch(ctx, i, j) }
    }
    this.lay(ctx); let all = true; for (let j = Math.floor((z - FADE[1]) / BLOCK); j <= Math.floor((z + FADE[1]) / BLOCK); j++) for (let i = Math.floor((x - FADE[1]) / BLOCK); i <= Math.floor((x + FADE[1]) / BLOCK); i++) if (this.have[slotOf(i, j)] !== i + '_' + j) all = false
    // After a jump the window still shows the place left behind.
    if (!all || !this.big) this.on.value = 0; else { if (this.ground.value !== this.big.ground) { this.ground.value = this.big.ground; this.walls.value = this.big.walls } if (this.on.value < 1) this.on.value = Math.min(1, this.on.value + dt * 2) }
  }
  private fetch(ctx: Ctx, i: number, j: number) {
    const k = i + '_' + j, open = () => ({ ground: new Uint8Array(GROUND * GROUND).fill(255), walls: new Uint8Array(WALLS * WALLS * 4 * LAYERS).fill(255) }); this.due.add(k)
    if (!hasBlock(i, j) || this.failed.has(k)) { this.come.push({ i, j, b: open() }); return }
    ctx.assets.bin(fileOf(i, j)).then(b => { const t0 = performance.now(), px = unpack(b); this.times.unpack = Math.max(this.times.unpack, performance.now() - t0); this.come.push({ i, j, b: px }) }).catch(e => { console.warn('[light]', k, 'is missing:', String(e)); this.failed.add(k); this.come.push({ i, j, b: open() }) }) // without its file a block is lit as if it stood in the open
  }
  private lay(ctx: Ctx) {
    const m = this.come[0], R = ctx.renderer as N; if (!m) return; const t0 = performance.now()
    if (!this.big) { const space = (t: Texture) => { t.source.dataReady = false; return t }; this.big = { ground: space(this.plane(null, GROUND * SPAN)), walls: space(this.pile(null, WALLS * SPAN)), a: this.plane(m.b.ground, GROUND), b: this.pile(m.b.walls, WALLS) }; R.initTexture(this.big.ground); R.initTexture(this.big.walls); return } // the first block goes in the next frame
    this.come.shift(); this.due.delete(m.i + '_' + m.j); const w = this.win!; if (m.i < w.i || m.i >= w.i + SPAN || m.j < w.j || m.j >= w.j + SPAN) return
    const s = slotOf(m.i, m.j), u = s % SPAN, v = Math.floor(s / SPAN), B = this.big, give = (t: Texture, px: Uint8Array, to: Texture, n: number, d: number) => { (t.image as N).data = px; t.needsUpdate = true; R.copyTextureToTexture(t, to, new Box3(new Vector3(0, 0, 0), new Vector3(n, n, d)), new Vector3(u * n, v * n, 0)) }
    give(B.a, m.b.ground, B.ground, GROUND, 1); give(B.b, m.b.walls, B.walls, WALLS, LAYERS); this.have[s] = m.i + '_' + m.j; this.times.blocks++; this.times.upload = Math.max(this.times.upload, performance.now() - t0)
  }
}
