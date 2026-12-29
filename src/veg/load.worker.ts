// Fetches and unpacks everything the plants need, away from the main thread.
import { dated } from '../core/dated.ts'
import { decode, unfold, Packer, CHUNK, BARKED, type Fit } from './expand'
import { Squeezer, pileSize, type Kind } from './squeeze'
import code from './squeeze.wasm?url'
export interface VegMeta { size: number; cols: number; layers: string[]; fits: Fit[]; bark0: number; imp: { w: number; h: number; cols: number; n: number; els: number[] }; plants: { key: string; v: number; box: [number, number, number]; H: number }[]; grass: string[] }
export interface VegData { meta: VegMeta; verts: Uint32Array; texW: number; texH: number; /** per plant and level: first vertex, chunks */ table: Int32Array; col: Uint8Array; dat: Uint8Array; impCol: Uint8Array; impDat: Uint8Array; /** how the pictures are packed, all sizes in one array (squeeze.ts); one pair may have failed */ kind: Kind; impKind: Kind; /** the pictures are this many times smaller than meta says (phones and tablets) */ half: number; bytes: number }
let bytes = 0
/** files that came with the message (core/ahead.ts), by their path */ let held: Record<string, ArrayBuffer> = {}
const get = async (u: string) => { const k = Object.keys(held).find(p => u.endsWith('/' + p)); if (k) { const b = held[k]; delete held[k]; bytes += b.byteLength; return b } for (let t = 0; ; t++) { try { const r = await fetch(u.replace(/assets\/veg\/.*/, dated)); if (!r.ok) throw new Error(u + ' ' + r.status); const b = await r.arrayBuffer(); bytes += b.byteLength; return b } catch (e) { if (t > 2) throw e; await new Promise(f => setTimeout(f, 300 << t)) } } }
const gunzip = async (b: ArrayBuffer) => { const h = new Uint8Array(b, 0, 2); return h[0] === 0x1f && h[1] === 0x8b ? await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer() : b }
/** A picture made of w x h cells; `at` gives the pixels of one (a number each, red lowest), asked for in order. */
async function cells(buf: ArrayBuffer, w: number, h: number, cols: number) {
  const bm = await createImageBitmap(new Blob([buf], { type: new Uint8Array(buf, 0, 1)[0] === 0x52 ? 'image/webp' : 'image/avif' }), { colorSpaceConversion: 'none', premultiplyAlpha: 'none' }), c = new OffscreenCanvas(w * cols, h), g = c.getContext('2d', { willReadFrequently: true })!; g.globalCompositeOperation = 'copy'; let row = -1
  return { at(i: number) { const r = Math.floor(i / cols); if (r !== row) { g.drawImage(bm, 0, r * h, w * cols, h, 0, 0, w * cols, h); row = r } return new Uint32Array(g.getImageData((i - r * cols) * w, 0, w, h).data.buffer) }, close: () => bm.close() }
}
/** Lossy pictures let the neighbours' colours bleed in at the edges; bark repeats, and there it would draw a green or red ring round every trunk. */
const rim = (a: Uint32Array, W: number, H: number, r: number) => { const cp = (x: number, y: number, u: number, v: number) => { a[y * W + x] = a[v * W + u] }; for (let y = 0; y < H; y++) for (let k = 0; k < r; k++) { cp(k, y, r, y); cp(W - 1 - k, y, W - 1 - r, y) } for (let x = 0; x < W; x++) for (let k = 0; k < r; k++) { cp(x, k, x, r); cp(x, H - 1 - k, x, H - 1 - r) } }
/** Colour picture, grey cut-out picture and a grey 2x2 mosaic of four half-size data channels -> two piles of RGBA pictures, packed by `sq` or plain. */
async function sheet(base: string, half: number, w: number, h: number, cols: number, n: number, sq: Promise<Squeezer | null>, bark = n) {
  w /= half; h /= half; const files = ['col', 'cut', 'dat'].map(k => get(`${base}-${k}${half > 1 ? '.s' : ''}.webp`)), W = w >> 1, H = h >> 1, z = await sq; files[2].catch(() => {}) /* reported when its turn comes */; const kind = z ? 'bc7' : '' /* both kinds are of one size */
  const pile = (w: number, h: number, srgb: boolean) => { const all = new Uint8Array(pileSize(kind, w, h, n)), one = new Uint32Array(w * h), px = new Uint8Array(one.buffer); return { all, one, add(i: number) { if (i >= bark) rim(one, w, h, 3); if (z) z.into(all, i, n, px, w, h, srgb); else all.set(px, i * px.length) } } }, col = pile(w, h, true), dat = pile(W, H, false)
  const [a, b] = await Promise.all([files[0], files[1]].map(async f => cells(await f, w, h, cols))); for (let i = 0; i < n; i++) { const o = col.one, p = a.at(i), q = b.at(i); for (let k = 0; k < o.length; k++) o[k] = p[k] & 0xffffff | q[k] << 24; col.add(i) } a.close(); b.close()
  const c = await cells(await files[2], w, h, cols); for (let i = 0; i < n; i++) { const o = dat.one, p = c.at(i); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const q = y * w + x, u = q + H * w; o[y * W + x] = p[q] & 255 | (p[q + W] & 255) << 8 | (p[u] & 255) << 16 | p[u + W] << 24 } dat.add(i) } c.close()
  return { col: col.all, dat: dat.all }
}
/** What to load: everything, or one of the two sheets by itself. Computers use two of these workers side by side, for packing takes about as long as reading. */
export interface Ask { base: string; half: number; kind: Kind; part?: 'leaf' | 'imp'; held?: Record<string, ArrayBuffer> }
/** Answer to `part: 'imp'`. */
export type Far = Pick<VegData, 'impCol' | 'impDat' | 'impKind' | 'bytes'>
onmessage = async (e: MessageEvent<Ask>) => {
  try {
    held = e.data.held ?? {}; const { base, half, kind, part } = e.data, sq = kind ? fetch(code).then(r => r.arrayBuffer()).then(b => Squeezer.open(b, kind)).catch(x => { console.warn('[veg] plain pictures:', x); return null }) : Promise.resolve(null)
    const meta = JSON.parse(new TextDecoder().decode(await get(base + 'veg.json'))) as VegMeta; BARKED.from = meta.bark0; const far = () => sheet(base + 'imp', half, meta.imp.w, meta.imp.h, meta.imp.cols, meta.imp.n, sq)
    if (part === 'imp') { const imp = await far(), out: Far = { impCol: imp.col, impDat: imp.dat, impKind: await sq ? kind : '', bytes }; return (postMessage as any)(out, [imp.col.buffer, imp.dat.buffer]) }
    const [models, leaf, imp] = await Promise.all([get(base + 'models.bin.gz').then(gunzip), sheet(base + 'leaf', half, meta.size, meta.size, meta.cols, meta.layers.length, sq, meta.bark0), part ? null : far()])
    const plants = decode(models), texW = 1024, table = new Int32Array(plants.length * 6); let n = 0; for (const p of plants) for (const q of p.q) n += Math.ceil(q / CHUNK) * CHUNK * 4
    const texH = Math.ceil(n / texW), verts = new Uint32Array(texW * texH * 4), k = new Packer(verts); let at = 0
    plants.forEach((p, i) => { for (const l of [0, 1, 2] as const) { k.n = at; const q = unfold(k, p, l, meta.fits), c = Math.ceil(q / CHUNK); table[i * 6 + l * 2] = at; table[i * 6 + l * 2 + 1] = c; at += c * CHUNK * 4 } })
    const packed = await sq ? kind : '', none = new Uint8Array(0), out: VegData = { meta, verts, texW, texH, table, col: leaf.col, dat: leaf.dat, impCol: imp?.col ?? none, impDat: imp?.dat ?? none, kind: packed, impKind: packed, half, bytes }
    ;(postMessage as any)(out, [verts.buffer, table.buffer, leaf.col.buffer, leaf.dat.buffer, ...(imp ? [imp.col.buffer, imp.dat.buffer] : [])])
  } catch (x) { postMessage({ error: String((x as Error)?.stack ?? x) }) }
}
