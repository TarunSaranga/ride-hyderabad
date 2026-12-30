// The massings of all places in one mesh per material: 40 places that stand far away are 3 draws instead of 80. A place that comes in detail has its triangles there folded to nothing.
import { Box3, BufferAttribute, type Group, type InterleavedBufferAttribute, type Mesh, Vector3 } from 'three/webgpu'
import type { Built } from '../core/mesh'
import { ballOf, Sieve, type Share as Stand } from '../core/veil.ts'
import { HIDING } from '../core/hidden.ts'
import type { MeshoptSimplifier } from 'meshoptimizer'
import { LAYER, type Ctx } from '../core/types'
import { thinner } from './thin.ts'
/** `all`: length of its place in the index, `n`: how much of that its present form needs; `forms`: those made so far; `no`: its number in the list for the eye */
interface Share { bucket: number; from: number; n: number; all: number; forms: (Uint32Array | undefined)[]; no: number }
/** Joins buffers of the same layout. `at` is what to add to the positions of each: afterwards they are world metres. */
export function join(list: { b: Pick<Built, 'pos' | 'att' | 'index'>; at: readonly number[] }[]): Built & { from: number[] } {
  let nv = 0, ni = 0; for (const { b } of list) { nv += b.pos.length / 3; ni += b.index.length }
  const pos = new Float32Array(nv * 3), att = new Int8Array(nv * 16), index = new Uint32Array(ni), box = [Infinity, Infinity, Infinity, -Infinity, -Infinity, -Infinity], from: number[] = []; let v = 0, i = 0
  for (const { b, at } of list) { from.push(i); for (let k = 0; k < b.pos.length; k++) { const a = k % 3, w = b.pos[k] + at[a]; pos[v * 3 + k] = w; if (w < box[a]) box[a] = w; if (w > box[a + 3]) box[a + 3] = w }
    att.set(b.att, v * 16); for (let k = 0; k < b.index.length; k++) index[i + k] = b.index[k] + v; v += b.pos.length / 3; i += b.index.length }
  return { pos, att, index, nv, ni, box, from }
}
const at = new Vector3()
export class Massings {
  /** the joined meshes, one for each material */ readonly meshes: Mesh[] = []
  /** the index with every place in its present form, also those that stand in detail */ private whole: (Uint32Array | null)[] = [null, null, null]; /** corners of each joined mesh for forms made later: the engine empties the arrays of a mesh once it was drawn (Engine.shed) */ private corners: { pos: Float32Array; att: Int8Array }[] = []; private step = new Map<Group, number>(); private eyes: { sieve: Sieve; list: Stand[] }[] = []; private simplifier: typeof MeshoptSimplifier | null; private index: (BufferAttribute | null)[] = [null, null, null]; private shares = new Map<Group, Share[]>()
  /** Takes the groups whose meshes have the shared far materials out of the scene; one with a material of its own (the painted cable bridge) is left in it. `show` works for both. */
  constructor(ctx: Ctx, groups: Group[], simplifier: typeof MeshoptSimplifier | null = null) {
    this.simplifier = simplifier
    const M = ctx.mats, shared: unknown[] = [M.solidFar, M.glassFar, M.cut], lists: { g: Group; b: { pos: Float32Array; att: Int8Array; index: Uint16Array | Uint32Array }; at: number[] }[][] = [[], [], []]
    for (const g of groups) { const l = g.children as Mesh[]; if (!l.length || !l.every(k => k.material === shared[k.userData.bucket])) continue
      this.shares.set(g, []); for (const k of l) { const G = k.geometry; lists[k.userData.bucket].push({ g, b: { pos: G.attributes.position.array as Float32Array, att: (G.attributes.normal as InterleavedBufferAttribute).data.array as Int8Array, index: G.index!.array as Uint16Array }, at: k.matrixWorld.elements.slice(12, 15) }) } }
    const all = lists.map(l => join(l as Parameters<typeof join>[0])); if (simplifier) this.corners = all.map(b => ({ pos: b.pos as Float32Array, att: b.att as Int8Array }))
    for (const k of M.meshes(all, 'landmarks far', true)) { const b = k.userData.bucket as number, a = new BufferAttribute(all[b].index, 1); a.needsUpdate = true; k.geometry.setIndex(a); this.index[b] = a; this.whole[b] = all[b].index.slice() as Uint32Array // no longer version 0: the engine keeps its copy in memory (Engine.lean). Not DynamicDrawUsage: three.js would send all of it again in every pass
      k.layers.enable(LAYER.SHADOW_FAR); k.updateMatrixWorld(true); ctx.scene.add(k); this.meshes.push(k); lists[b].forEach((s, i) => this.shares.get(s.g)!.push({ bucket: b, from: all[b].from[i], n: s.b.index.length, all: s.b.index.length, forms: [], no: -1 })) }
    for (const g of groups) { g.visible = true; if (this.shares.has(g)) { ctx.scene.remove(g); for (const k of g.children as Mesh[]) k.geometry.dispose() } }
  }
  /** For the eye only the places in view, each in its present form; the meshes made above go on for shadows and reflections. */
  veil(ctx: Ctx) {
    if (!HIDING) return
    for (const m of this.meshes) { const b = m.userData.bucket as number, P = m.geometry.attributes.position.array as Float32Array, I = this.whole[b]!, groups: Group[] = [], list: Stand[] = []
      for (const [g, l] of this.shares) for (const s of l) if (s.bucket === b && s.n) { const box = new Box3(); for (let i = s.from; i < s.from + s.n; i++) { const v = I[i] * 3; box.expandByPoint(at.set(P[v], P[v + 1], P[v + 2])) } s.no = groups.length; groups.push(g); list.push({ from: s.from, n: s.n, ...ballOf(box) }) }
      const sieve = new Sieve(m, I, list, i => groups[i].visible); this.eyes[b] = { sieve, list }; ctx.scene.add(sieve.mesh) }
  }
  /** Can this one change its form? */
  changes(g: Group) { return !!this.simplifier && this.shares.has(g) }
  /** Triangles of one form of a place (thin.ts); it is made when it is first asked for, in a fraction of a millisecond. */
  form(g: Group, step: number): number { let n = 0; for (const s of this.shares.get(g) ?? []) n += this.made(s, step).length / 3; return n }
  private made(s: Share, step: number): Uint32Array {
    const had = s.forms[step]; if (had) return had; const C = this.corners[s.bucket], W = this.whole[s.bucket]!; const first = s.forms[0] ??= W.slice(s.from, s.from + s.all); if (!step || !this.simplifier || !first.length) return s.forms[step] = first
    let a = Infinity, b = 0; for (const v of first) { if (v < a) a = v; if (v > b) b = v } // its corners lie together
    const pos = C.pos.slice(a * 3, b * 3 + 3), att = C.att.slice(a * 16, b * 16 + 16); const o = pos.slice(0, 3); for (let k = 0; k < pos.length; k++) pos[k] -= o[k % 3] // small numbers are finer
    return s.forms[step] = thinner(this.simplifier, pos, att, first.map(v => v - a), step).map(v => v + a)
  }
  /** Shows a place or folds it away, in this form. */
  show(g: Group, on: boolean, step = 0) {
    const was = this.step.get(g) ?? 0, turn = on && step !== was; if (g.visible === on && !turn) return; g.visible = on
    if (turn) { this.step.set(g, step); for (const s of this.shares.get(g) ?? []) { const l = this.made(s, step), W = this.whole[s.bucket]!; W.fill(0, s.from, s.from + s.all); W.set(l, s.from); s.n = l.length; const e = this.eyes[s.bucket]; if (e && s.no >= 0) { e.list[s.no].n = s.n; e.sieve.changed(s.no) } } }
    for (const s of this.shares.get(g) ?? []) { const a = this.index[s.bucket]!, to = a.array as Uint32Array; if (on) to.set(this.whole[s.bucket]!.subarray(s.from, s.from + s.all), s.from); else to.fill(0, s.from, s.from + s.all); a.addUpdateRange(s.from, s.all); a.needsUpdate = true }
  }
}
