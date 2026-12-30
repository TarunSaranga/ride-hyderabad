// Leaves out of the picture what hidden.ts finds behind houses. Two ways: a mesh that stands for itself loses the layer of the main camera (`veil`); of a mesh that holds many
// buildings only those in view are drawn, from a list of triangles of its own (`Sieve`). Shadow maps, the lake's mirror and what glass reflects look from elsewhere: they go on seeing everything.
import { Box3, BufferAttribute, BufferGeometry, Mesh } from 'three/webgpu'
import { HIDING, hidden } from './hidden.ts'
import { LAYER, type Ctx } from './types.ts'
/** A round thing on the map: middle, radius, highest point. */
export interface Ball { x: number; z: number; r: number; top: number }
/** Cloth, leaves and boards reach a little out of the box of their mesh. */
const MORE = 0.5, box = new Box3()
export const ballOf = (b: Box3): Ball => ({ x: (b.min.x + b.max.x) / 2, z: (b.min.z + b.max.z) / 2, r: Math.hypot(b.max.x - b.min.x, b.max.z - b.min.z) / 2 + MORE, top: b.max.y + MORE })
const veils = new Map<Mesh, Ball>(), sieves: Sieve[] = []
/** The mesh stands still and is drawn only while some of it can be in view. Its matrixWorld must be right already. */
export function veil(m: Mesh, ball?: Ball) { if (!HIDING) return; if (!ball) { const g = m.geometry; if (!g.boundingBox) return; ball = ballOf(box.copy(g.boundingBox).applyMatrix4(m.matrixWorld)) } veils.set(m, ball); m.geometry.addEventListener('dispose', () => veils.delete(m)) }
/** The view from above: eye, direction, and the slope of its sides. Looking far up or down it is all round. */
const view = { x: 0, z: 0, fx: 0, fz: 0, side: 0, all: true }
function aim(ctx: Ctx) {
  const c = ctx.camera, e = c.matrixWorld.elements, l = Math.hypot(e[8], e[10]), t = Math.tan(c.fov * Math.PI / 360) / (c.zoom || 1), up = Math.abs(e[9]); view.all = l < 0.6 || l - t * up < 0.2; if (view.all) return
  view.x = e[12]; view.z = e[14]; view.fx = -e[8] / l; view.fz = -e[10] / l; view.side = t * Math.hypot(c.aspect, 1) / (l - t * up) * 1.15 // the corners of a picture that looks up or down reach further to the side; a little more, so that a small turn of the head changes nothing
}
const inView = (s: Ball) => { if (view.all) return true; const dx = s.x - view.x, dz = s.z - view.z, f = dx * view.fx + dz * view.fz, a = Math.abs(dx * view.fz - dz * view.fx); return f > -s.r && a - Math.max(0, f) * view.side < s.r * Math.hypot(1, view.side) }
/** One building of a joined mesh: its run of the index and where it stands. */
export interface Share extends Ball { from: number; n: number }
/**
 * The triangles of a joined mesh that are to be drawn now. What comes into view is added at the end of the list in the same picture, a few kilobytes; what went out of view stays in it until a third
 * of the list is of no use. So nothing appears late, and a ride costs next to no uploads.
 */
export class Sieve {
  /** the mesh to put into the scene */ readonly mesh: Mesh; private from: Uint16Array | Uint32Array; private list: readonly Share[]; private on: (i: number) => boolean; private a: BufferAttribute; private at: Int32Array; /** indices in the list, and of those the ones in use */ used = 0; live = 0; /** kilobytes sent since the start */ sent = 0; private stale = false
  /** `source`: the whole index; who changes a run of it calls `changed`; `on`: is this one to be drawn at all, hidden or not? */
  constructor(whole: Mesh, source: Uint16Array | Uint32Array, list: readonly Share[], on: (i: number) => boolean = () => true) {
    this.from = source; this.list = list; this.on = on; this.at = new Int32Array(list.length).fill(-1); const g = new BufferGeometry(), G = whole.geometry; for (const k in G.attributes) g.setAttribute(k, G.attributes[k]); const a = this.a = new BufferAttribute(new Uint32Array(source.length), 1); a.needsUpdate = true /* no longer version 0: the engine keeps its copy (Engine.lean) */
    g.setIndex(a); g.setDrawRange(0, 0); g.boundingBox = G.boundingBox; g.boundingSphere = G.boundingSphere; const m = this.mesh = new Mesh(g, whole.material); m.name = whole.name + ' in view'; m.matrixAutoUpdate = false; m.matrix.copy(whole.matrix); m.updateMatrixWorld(true); m.frustumCulled = false; m.castShadow = false; m.receiveShadow = whole.receiveShadow; m.renderOrder = whole.renderOrder; m.userData = { ...whole.userData, sieve: true }
    G.userData.users = g.userData.users = 2 /* they share the corners, and both may let go of them once they are on the chip (Engine.release) */; whole.layers.disable(LAYER.MAIN); this.fill(false); sieves.push(this)
  }
  private put(i: number) { const s = this.list[i], a = this.a.array as Uint32Array; for (let k = 0; k < s.n; k++) a[this.used + k] = this.from[s.from + k]; this.at[i] = this.used; this.used += s.n; this.live += s.n }
  private send(from: number) { const n = this.used - from; if (n > 0) { this.a.addUpdateRange(from, n); this.a.needsUpdate = true; this.sent += n * 4 / 1024 } this.mesh.geometry.setDrawRange(0, this.used); this.mesh.visible = this.used > 0 }
  /** Writes the list anew. */
  private fill(hiding: boolean) { this.used = this.live = 0; this.at.fill(-1); for (let i = 0; i < this.list.length; i++) if (this.wanted(i, hiding)) this.put(i); this.a.clearUpdateRanges(); this.send(0) }
  private wanted(i: number, hiding: boolean) { const s = this.list[i]; return s.n > 0 && this.on(i) && (!hiding || inView(s)) && !(hiding && hidden.covers(s.x, s.z, s.r, s.top)) }
  /** `n` or the triangles of one in the list have changed. */
  changed(i: number) { if (this.at[i] >= 0) this.stale = true }
  step(hiding: boolean) {
    if (this.stale) { this.stale = false; this.fill(hiding); return }
    let more = 0, live = 0, gone = false; const at = this.at, l = this.list
    for (let i = 0; i < l.length; i++) if (this.wanted(i, hiding)) { live += l[i].n; if (at[i] < 0) more += l[i].n } else if (at[i] >= 0 && !this.on(i)) gone = true // its detailed self stands there now: both at once would flicker
    if (gone || this.used + more > this.a.count || this.used + more > 6000 && live < (this.used + more) * 0.66) { this.fill(hiding); return }
    if (more) { const from = this.used; for (let i = 0; i < l.length; i++) if (at[i] < 0 && this.wanted(i, hiding)) this.put(i); this.send(from) } this.live = live
  }
}
/** Is the lake's mirror drawn in this picture? It shows what stands behind the houses on the shore too. Set by the water. */ export const mirror = { on: false }
/** For tests: true draws everything again, from the next picture on. */ export const bare = { on: false }
let started = false; const seen = { veiled: 0 }
/** Is anything left out now? Not behind the loading screen, where one of every kind has to be drawn once (warm.ts). */
export const hiding = () => HIDING && !bare.on && (started ||= document.documentElement.dataset.ready === '1')
/** Just before each picture, when the eye stands where it will be. */
export function hideStep(ctx: Ctx) {
  const on = hiding(), c = ctx.camera; c.updateMatrixWorld(); const e = c.matrixWorld.elements; if (on) { hidden.look(e[12], e[13], e[14]); aim(ctx) }
  seen.veiled = 0; for (const [m, b] of veils) if (on && hidden.covers(b.x, b.z, b.r, b.top)) { m.layers.disable(LAYER.MAIN); seen.veiled++ } else m.layers.enable(LAYER.MAIN); for (const s of sieves) s.step(on)
}
export const hideStats = () => ({ hideMs: +hidden.ms.toFixed(2), houses: hidden.n, veiled: seen.veiled, veils: veils.size, sieved: sieves.reduce((n, s) => n + s.used / 3, 0), sieveKB: Math.round(sieves.reduce((n, s) => n + s.sent, 0)) })
