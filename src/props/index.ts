// Street furniture and roadside things. One library, one material, two or three draws.
import { early } from '../core/early'
import { running } from '../core/engine'
import { Mesh, MeshStandardNodeMaterial, PlaneGeometry, SRGBColorSpace, Texture, CanvasTexture, LinearFilter, LinearMipmapLinearFilter } from 'three/webgpu'
import { LAYER, type Ctx, type System } from '../core/types'
import { ATLAS, NAME0, PIC, rectTable } from './atlas-layout'
import { Field } from './field'
import { Batch, makeMaterials, Shared } from './material'
import { dusk, lampMap } from './lightgrid'
import { META } from './meta'
import { BIG, SMALL } from './kit'
import { SHAPES } from './kinds'
import { makeEverything, type Atlas, type Made, type Pictures } from './make'
import { findTraffic } from './signals'
import { Town } from './town'
let F: Field, big: Batch, small: Batch, cutB: Batch, cutS: Batch, shB: Batch, shS: Batch, made: Made, town: Town | null = null, main: Shared, shade: Shared
let late = 0, shadowLate = 0, uploads = 0
const last = { x: 1e9, y: 0, z: 0, fx: 0, fz: 0, fy: 0, sx: 1e9, sz: 1e9, fov: 0 }, cost = { cull: 0, shadow: 0, live: 0 }
/** Shapes and surface patterns when they are there, and a promise for the picture atlas: vehicles, people and plants wait for this system, and the atlas alone takes most of its time. */
const make = (ctx: Ctx) => new Promise<{ made: Made; pictures: Promise<Pictures> }>((ok, no) => {
  const half = ctx.quality.level === 0, base = new URL(ctx.assets.url(''), location.href).href; let got = false, done!: (p: Pictures) => void, lost!: (e: unknown) => void; const pictures = new Promise<Pictures>((f, g) => { done = f; lost = g }), first = (m: Made) => { if (!got) { got = true; ok({ made: m, pictures }) } }
  const here = () => makeEverything(base, half, first).then(done, e => { lost(e); no(e) }); pictures.catch(() => {}) // who waits for them says so
  if (typeof OffscreenCanvas === 'undefined' || ctx.params.has('noworker')) { here(); return }
  let w: Worker; try { w = new Worker(new URL('./worker.ts', import.meta.url), { type: 'module', name: 'props' }) } catch { here(); return }
  w.onmessage = e => { if (e.data.made) { first(e.data.made); return } w.terminate(); if (e.data.error) { console.warn('[props] worker', e.data.error); here() } else done(e.data.pictures) }; w.onerror = e => { w.terminate(); console.warn('[props] worker', e.message); here() }; w.postMessage({ base, half })
})
const board = (a: Atlas) => { const t = a instanceof ImageBitmap ? new Texture(a as any) : new CanvasTexture(a); t.flipY = false; t.colorSpace = SRGBColorSpace; t.generateMipmaps = true; t.minFilter = LinearMipmapLinearFilter; t.magFilter = LinearFilter; t.anisotropy = 8; t.needsUpdate = true; t.name = 'props atlas'; return t }
/** `debug` is for tests: the field and the living part. */
const sys: System & { debug: () => { F: Field; town: Town | null; lampMap: typeof lampMap; dusk: { value: unknown } } } = {
  name: 'props', first: true, debug: () => ({ F, town, lampMap, dusk }),
  async init(ctx) {
    const all = await make(ctx); made = all.made
    const none = document.createElement('canvas'); none.width = none.height = 4; none.getContext('2d'); const blank = board(none)
    const g = makeMaterials(ctx, made.lib, blank, rectTable(), made.grain); F = new Field(made.lib); F.setScale([0.6, 0.85, 1, 1.2][ctx.quality.level])
    const drawn = all.pictures.then(p => { const at = board(p.atlas); at.userData.once = true; early(ctx, at); g.art.value = at; made.ms = p.ms; town?.plates.open(ctx, at, p.atlas.width < ATLAS.w).catch(e => console.error('[props] street names stay blank', e)) }, e => console.error('[props] boards stay blank', e)); running.engine?.need(drawn)
    const few = ctx.params.get('few') !== '0'; main = new Shared(4, 6000, few); shade = new Shared(2, 3000, few); big = new Batch(g.solid, BIG, main, 'props'); small = new Batch(g.solid, SMALL, main, 'props small'); cutB = new Batch(g.cut, BIG, main, 'props cut'); cutS = new Batch(g.cut, SMALL, main, 'props cut small'); shB = new Batch(g.solid, BIG, shade, 'props shadow'); shS = new Batch(g.solid, SMALL, shade, 'props shadow small')
    for (const b of [big, small, cutB, cutS]) ctx.scene.add(b.mesh); for (const b of [shB, shS]) { b.mesh.layers.set(LAYER.SHADOW_NEAR); b.mesh.castShadow = true; ctx.scene.add(b.mesh) }
    if (ctx.params.has('sheet')) sheet(ctx); else { town = new Town(ctx, F); void findTraffic() }
  },
  tile(t, on) { return town?.tile(t, on) },
  fixed(dt) { town?.fixed(dt) },
  update(dt, ctx) {
    if (town) { town.plates.paint(ctx); const t = performance.now(); town.update(dt); cost.live += (performance.now() - t - cost.live) * 0.05 }
    const c = ctx.camera, look = (window as any).__cam; if (look) { c.position.set(look[0], look[1], look[2]); c.lookAt(look[3], look[4], look[5]); c.fov = look[6] ?? 40; c.updateProjectionMatrix(); c.updateMatrixWorld() }
    const e = c.matrixWorld.elements, p = c.position, fx = -e[8], fy = -e[9], fz = -e[10], L = last
    const moved = (p.x - L.x) ** 2 + (p.y - L.y) ** 2 + (p.z - L.z) ** 2, turned = 1 - (fx * L.fx + fy * L.fy + fz * L.fz)
    // At most one upload a frame: the view first, then cables, then shadows, each when its turn comes.
    let sent = false; const t = performance.now()
    if (F.dirty || moved > 0.8 || turned > 0.0008 || c.fov !== L.fov) { main.clear(); F.cull(c, 1.9, big, small, cutB, cutS); main.flush(); sent = true; L.x = p.x; L.y = p.y; L.z = p.z; L.fx = fx; L.fy = fy; L.fz = fz; L.fov = c.fov; cost.cull = performance.now() - t; uploads++ }
    if (town && (!sent || late++ > 5)) { if (town.after(fx, fz)) { sent = true; uploads++ } if (late > 5) late = 0 }
    if (!sent || shadowLate++ > 9) if (F.shadowDirty || (p.x - L.sx) ** 2 + (p.z - L.sz) ** 2 > 36) { const t = performance.now(); shade.clear(); F.casters(p.x, p.z, fx, fz, shB, shS); shade.flush(); L.sx = p.x; L.sz = p.z; shadowLate = 0; cost.shadow = performance.now() - t; uploads++ }
  },
  stats: () => ({ uploads, big: big.n, small: small.n, cutBig: cutB.n, cutSmall: cutS.n, live: F.live, seen: F.seen, tris: big.tris + small.tris + cutB.tris + cutS.tris, shadowTris: shB.tris + shS.tris, over: big.over + small.over + cutB.over + cutS.over + shB.over + shS.over, names: town?.plates.drawn ?? 0, namesShort: town?.plates.short ?? 0, namesMs: town?.plates.ms ?? 0, wires: town?.cables ?? 0, bodies: town?.bodies.n ?? 0, liveMs: +cost.live.toFixed(3), lampMs: +(town?.ms.lamps ?? 0).toFixed(2), tileMs: +(town?.ms.tile ?? 0).toFixed(2), cullMs: +cost.cull.toFixed(2), shadowMs: +cost.shadow.toFixed(2), ...Object.fromEntries(Object.entries(made.ms).map(([k, v]) => ['make_' + k, v])), shapesMs: Math.round(made.lib.ms) }),
}
/** Contact sheet: every kind on a grey floor, for looking at. ?sheet=1[&only kinds=a,b][&lv=0..2]. Rows run east, 14 m apart in z. */
function sheet(ctx: Ctx) {
  const want = (ctx.params.get('kinds') ?? '').split(',').filter(Boolean), names = F.names.filter(n => !want.length || want.some(w => n === w || (w.endsWith('*') && n.startsWith(w.slice(0, -1))))), out: any[] = []; let x = 0
  const m = new MeshStandardNodeMaterial({ color: 0x8d8a84, roughness: 0.95 }), f = new Mesh(new PlaneGeometry(4000, 4000), m); f.rotation.x = -Math.PI / 2; f.position.y = 100; f.receiveShadow = true; ctx.scene.add(f)
  const lv = +(ctx.params.get('lv') ?? 0); F.force = lv >= 0 ? lv : -1
  for (const n of names) { const [r, h] = F.lib.bounds[n], M = META[n] ?? {}, w = Math.max(r, 0.4); x += w; const pic = M.pics ? PIC[M.pics[0]] : n === 'gantry_panel' || n === 'dir_board' ? PIC.gan0 : n === 'name_board' ? NAME0 : 0xffffff; F.add(F.id[n], x, 100, 0, 0, 1, 1, M.tints?.[0] ?? 0xffffff, n.startsWith('signal') ? 0b11111111111111100001 : pic === 0xffffff ? M.tintsB?.[0] ?? 0xffffff : pic); out.push({ n, x, r, h, tris: [0, 1, 2].map(l => { const q = F.lib.kinds[n][l]; return (q.solid?.tris ?? 0) + (q.cut?.tris ?? 0) }) }); x += w + 0.5 }
  ;(window as any).__sheet = out
}
void SHAPES
export default sys
