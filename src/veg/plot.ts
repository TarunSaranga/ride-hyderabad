// The planting by area and block. The packed list of an area stays as it is; only the blocks of 512 m round the rider are unpacked, and distant ones only as far as their plants are tall enough to be seen from there.
// No three.js, no DOM: the page (index.ts), the map for reflections (core/citymap.worker.ts) and the tests use it.
import { AREAS, givesWay } from '../core/geo.ts'
export const CELL = 32, BLOCK = 512, PER = BLOCK / CELL
/** Cells of 32 m round all areas, whole blocks. The files round their area out to tiles of 256 m. */
export const LATTICE = (() => { const lo = (k: number) => Math.floor(Math.min(...AREAS.map(a => a.box[k])) / BLOCK) * BLOCK, hi = (k: number) => Math.ceil(Math.max(...AREAS.map(a => a.box[k])) / BLOCK) * BLOCK, x0 = lo(0), z0 = lo(1); return { x0, z0, nx: (hi(2) - x0) / CELL, nz: (hi(3) - z0) / CELL } })()
const TILE = 256
/** The part of the lattice that the files of area `k` may cover: [x0, z0, x1, z1]. */
export const span = (k: number) => { const b = AREAS[k].box; return [Math.floor(b[0] / TILE) * TILE, Math.floor(b[1] / TILE) * TILE, Math.ceil(b[2] / TILE) * TILE, Math.ceil(b[3] / TILE) * TILE] }
/** Metres from a point to a rectangle [x0, z0, x1, z1]. */
export const gap = (b: ArrayLike<number>, x: number, z: number) => Math.hypot(Math.max(b[0] - x, 0, x - b[2]), Math.max(b[1] - z, 0, z - b[3]))

/** The plants of one area, still packed, with the places where each cell begins. */
export interface Sheet {
  area: number; n: number; x0: number; z0: number; nx: number; nz: number; /** first plant of each cell */ first: Uint32Array; /** height before the first plant of each cell, in 2 cm */ low: Int32Array; plane: Uint8Array[]
  /** plants lopped over a lane, in order, and what was done to them */ lopAt: Uint32Array; lop: Uint16Array
  /** how green the ground is, cells of 16 m */ green: Uint8Array | null; rings: { p: Float32Array; paved: boolean }[]; /** paved blocks of 8 m, 36 bytes each */ floors: DataView | null
}
/** PLT3, written by pack() in pipeline/scatter_plants.py: counts per 32 m cell, then one plane per byte: x and z inside the cell, height difference (2 cm, zigzag), kind, turn, scale (128 more: half bare). */
export function sheet(raw: ArrayBuffer, area: number): Sheet {
  const v = new DataView(raw); if (v.getUint32(0, true) !== 0x33544c50) throw new Error('plants_all.bin is of another format')
  const n = v.getUint32(4, true), x0 = v.getFloat32(8, true), z0 = v.getFloat32(12, true), w = v.getFloat32(16, true), h = v.getFloat32(20, true), nx = Math.round(w / CELL), nz = Math.round(h / CELL), cells = nx * nz, many = new Uint16Array(raw, 24, cells), B = 24 + 2 * cells
  const plane = Array.from({ length: 7 }, (_, k) => new Uint8Array(raw, B + k * n, n)), lo = plane[2], hi = plane[3], first = new Uint32Array(cells + 1), low = new Int32Array(cells); for (let c = 0, i = 0, y = 0; c < cells; c++) { first[c] = i; low[c] = y; for (const end = i + many[c]; i < end; i++) { const d = lo[i] | hi[i] << 8; y += d & 1 ? -(d + 1 >> 1) : d >> 1 } first[c + 1] = i }
  const G = B + 7 * n, gn = nx * nz * 4, R = G + gn, s: Sheet = { area, n, x0, z0, nx, nz, first, low, plane, lopAt: new Uint32Array(0), lop: new Uint16Array(0), green: raw.byteLength >= R ? new Uint8Array(raw, G, gn) : null, rings: [], floors: null }
  if (raw.byteLength > R + 2) {
    let o = R + 2; for (let k = v.getUint16(R, true); k > 0; k--) { const m = v.getUint16(o, true), paved = v.getUint16(o + 2, true) > 0, p = new Float32Array(m * 2); o += 4; for (let i = 0; i < m * 2; i++, o += 4) p[i] = v.getFloat32(o, true); s.rings.push({ p, paved }) }
    const kind = raw.byteLength >= o + 8 ? v.getUint32(o, true) : 0, far = kind === 0x33504f4c /* the joined list: src/core/join.ts */
    if (far || kind === 0x31504f4c) { const m = v.getUint32(o + 4, true), b = new Uint8Array(raw, o + 8); s.lopAt = new Uint32Array(m); s.lop = new Uint16Array(m); for (let i = 0, at = 0; i < m; i++) { at += b[i] | b[m + i] << 8 | (far ? b[4 * m + i] << 16 : 0); s.lopAt[i] = at; s.lop[i] = 16384 | b[2 * m + i] | b[3 * m + i] << 8 } o += 8 + (far ? 5 : 4) * m }
    if (raw.byteLength >= o + 8 && v.getUint32(o, true) === 0x31564150) s.floors = new DataView(raw, o + 8, v.getUint32(o + 4, true) * 36)
  }
  return s
}
/** `i`: number of the plant in its area, by which it always looks the same. scale: 25 is as tall as usual. */
export interface Plant { i: number; x: number; y: number; z: number; kind: number; turn: number; scale: number; bare: boolean; lop: number }
/** The plants in the cell whose corner is at (X, Z), in the order of the file: tallest first. What stands in a neighbour's area gives way. */
export function cell(s: Sheet, X: number, Z: number, each: (p: Plant) => void) {
  const a = (X - s.x0) / CELL, b = (Z - s.z0) / CELL; if (a < 0 || b < 0 || a >= s.nx || b >= s.nz) return
  const c = b * s.nx + a, [px, pz, lo, hi, kd, hd, sc] = s.plane, from = s.first[c], to = s.first[c + 1], p: Plant = { i: 0, x: 0, y: 0, z: 0, kind: 0, turn: 0, scale: 0, bare: false, lop: 0 }; if (from === to) return
  let y = s.low[c], q = 0; { let e = s.lopAt.length; while (q < e) { const m = q + e >> 1; if (s.lopAt[m] < from) q = m + 1; else e = m } }
  for (let i = from; i < to; i++) { const d = lo[i] | hi[i] << 8; y += d & 1 ? -(d + 1 >> 1) : d >> 1; p.lop = s.lopAt[q] === i ? s.lop[q++] : 0; p.x = X + (px[i] + 0.5) / 256 * CELL; p.z = Z + (pz[i] + 0.5) / 256 * CELL; if (givesWay(s.area, p.x, p.z)) continue; p.i = i; p.y = y / 50; p.kind = kd[i]; p.turn = hd[i]; p.scale = (sc[i] & 127) / 25; p.bare = sc[i] > 127; each(p) }
}

/** Plants of a block that are unpacked: 0 all, then only those taller than this many metres, NONE: not here. From REACH[r] on, what rank r leaves out is too small to be drawn (limits.ts: a plant is seen up to 330 of its heights). */
export const TALL = [0, 1, 2.6, 4, 5.6, 7.6], NONE = TALL.length, SEEN = 330, REACH = TALL.map(h => h * SEEN + 10)
const KEEP = 70, LEAD = 5
/** Rank of a block `d` metres away; `was`: the rank it has. More comes at once, less only when the rider is well past the limit, so that nobody rides to and fro over it. */
export function rankOf(d: number, far: number, was: number): number { const at = (d: number) => { if (d > far) return NONE; let r = NONE - 1; while (r && d < REACH[r]) r--; return r }, r = at(d); return r < was ? r : Math.min(r, Math.max(was, at(d - KEEP))) }
/** The nearest that a block comes in the next seconds. */
export const near = (b: ArrayLike<number>, p: { x: number; z: number; vx: number; vz: number }) => Math.min(gap(b, p.x, p.z), gap(b, p.x + p.vx * LEAD, p.z + p.vz * LEAD))

/** Rows of 512 plants in the table: on phones and on "low", and elsewhere. It must hold what is seen from the fullest place of the map; tests/veg-plot.test.ts measures that and wants 15 % to spare. */
export const ROWS = [384, 768]
/** Rows of a table given out in runs. */
export class Rows {
  private free: number[][]; constructor(n: number) { this.free = [[0, n]] }
  /** First of `n` rows on end, or -1. */
  take(n: number): number { const k = this.free.findIndex(f => f[1] >= n); if (k < 0) return -1; const f = this.free[k], at = f[0]; if (f[1] === n) this.free.splice(k, 1); else { f[0] += n; f[1] -= n } return at }
  give(at: number, n: number) { if (!n) return; const l = this.free; let k = l.findIndex(f => f[0] > at); if (k < 0) k = l.length; l.splice(k, 0, [at, n]); if (k + 1 < l.length && at + n === l[k + 1][0]) { l[k][1] += l[k + 1][1]; l.splice(k + 1, 1) } if (k && l[k - 1][0] + l[k - 1][1] === at) { l[k - 1][1] += l[k][1]; l.splice(k, 1) } }
  get left() { return this.free.reduce((s, f) => s + f[1], 0) }
}
