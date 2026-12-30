// A picture of the ground round the rider for the shaders, one value for each point of the height lattice: 4 km square, however large the map is. It does not move: a point has its place at its number modulo
// the size, so when the rider goes on, only the strip that comes into it is written, over the one that has left it.
import { DataTexture, HalfFloatType, LinearFilter, NoColorSpace, RedFormat, RepeatWrapping, UnsignedByteType, Vector4 } from 'three/webgpu'
import type { Ground } from './ground.ts'
/** Points along a side, and along a square that is written in one go. */
export const SIZE = 1024, SQ = 64
const N = SIZE / SQ
export type Write = (i0: number, j0: number, nx: number, nz: number) => ArrayLike<number>
export class NearMap {
  readonly tex: DataTexture; /** what is in it: x0, z0, x1, z1 in metres, half a cell inside */ readonly box = new Vector4(0, 0, -1, -1); private data: Uint16Array | Uint8Array; private has: (string | null)[] = new Array(N * N).fill(null); private at: [number, number] | null = null
  private g: Ground; private write: Write
  /** `write` gives the values of some points, as half floats or as bytes. */
  constructor(g: Ground, half: boolean, write: Write) {
    this.g = g; this.write = write; this.data = half ? new Uint16Array(SIZE * SIZE) : new Uint8Array(SIZE * SIZE); const t = this.tex = new DataTexture(this.data as Uint16Array<ArrayBuffer>, SIZE, SIZE, RedFormat, half ? HalfFloatType : UnsignedByteType)
    t.magFilter = t.minFilter = LinearFilter; t.wrapS = t.wrapT = RepeatWrapping; t.colorSpace = NoColorSpace; t.generateMipmaps = false; t.needsUpdate = true
    g.follow.push((x, z) => this.go(x, z)); g.given.push(b => this.again(b))
  }
  /** Writes what the picture lacks round this point. */
  go(x: number, z: number) {
    const g = this.g, s = SQ * g.step, u = (x - g.x0) / s, v = (z - g.z0) / s, a = this.at; if (a && Math.abs(u - a[0]) < 0.75 && Math.abs(v - a[1]) < 0.75 || !g.nx) return
    const i = Math.round(u), j = Math.round(v), H = N / 2; this.at = [i, j]; let any = false; for (let b = j - H; b < j + H; b++) for (let c = i - H; c < i + H; c++) if (this.square(c, b)) any = true
    this.box.set(g.x0 + ((i - H) * SQ + 0.5) * g.step, g.z0 + ((j - H) * SQ + 0.5) * g.step, g.x0 + ((i + H) * SQ - 1.5) * g.step, g.z0 + ((j + H) * SQ - 1.5) * g.step); if (any) this.tex.needsUpdate = true
  }
  private slot(i: number, j: number) { return ((j % N + N) % N) * N + (i % N + N) % N }
  private square(i: number, j: number): boolean {
    const g = this.g, k = this.slot(i, j), name = i + '_' + j; if (this.has[k] === name) return false; this.has[k] = name; const X = (k % N) * SQ, Z = Math.floor(k / N) * SQ
    // beyond the lattice its border goes on, as for whoever asks the ground itself
    const cl = (v: number, n: number) => Math.max(0, Math.min(n - 1, v)), i0 = cl(i * SQ, g.nx), i1 = cl(i * SQ + SQ - 1, g.nx), j0 = cl(j * SQ, g.nz), j1 = cl(j * SQ + SQ - 1, g.nz), nx = i1 - i0 + 1, w = this.write(i0, j0, nx, j1 - j0 + 1)
    for (let b = 0; b < SQ; b++) for (let a = 0, o = (Z + b) * SIZE + X, q = (cl(j * SQ + b, g.nz) - j0) * nx; a < SQ; a++) this.data[o + a] = w[q + cl(i * SQ + a, g.nx) - i0]
    return true
  }
  /** The ground in this box has changed: it is 2 km away. */
  private again(b: readonly number[]) {
    if (!this.at) return; const g = this.g, s = SQ * g.step; for (let k = 0; k < this.has.length; k++) { const n = this.has[k]; if (!n) continue; const [i, j] = n.split('_').map(Number); if (g.x0 + (i + 1) * s >= b[0] - s && g.x0 + i * s <= b[2] + s && g.z0 + (j + 1) * s >= b[1] - s && g.z0 + j * s <= b[3] + s) this.has[k] = null }
    this.at = null // the next `go` writes them: not in the frame that has just taken in an area
  }
}
